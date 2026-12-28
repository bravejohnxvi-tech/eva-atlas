import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CutPlaneAxis, DisplayMode } from '../data/skeletal/types';
import type { AnatomyStructure, SystemDefinition } from '../data/anatomyTypes';

export interface CutPlaneState {
  axis: CutPlaneAxis;
  position: number; // -1..1 normalized within axis range
  flipped: boolean;
}

export interface HoverPayload {
  structureId: string;
  x: number;
  y: number;
}

interface SceneBoundsInfo {
  floorY: number;
  cutRanges: Record<Exclude<CutPlaneAxis, 'none'>, { min: number; max: number }>;
  planeSize: number;
  center: [number, number, number];
}

const DEFAULT_BOUNDS: SceneBoundsInfo = {
  floorY: -2.06,
  cutRanges: {
    sagital: { min: -0.9, max: 0.9 },
    coronal: { min: -0.6, max: 0.6 },
    transversal: { min: -2.05, max: 2.05 },
  },
  planeSize: 4.6,
  center: [0, 0, 0],
};

const POSTERIOR_SUBGROUPS = new Set([
  'Columna cervical',
  'Columna torácica',
  'Columna lumbar',
  'Sacro',
  'Discos intervertebrales',
  'Dorso superficial',
  'Dorso intermedio',
  'Dorso profundo',
  'Suboccipitales',
  'Rotadores profundos de cadera',
  'Muslo posterior (isquiotibiales)',
  'Pierna posterior (tríceps sural)',
  'Pierna posterior profunda',
  'Cerebelo',
]);

const POSTERIOR_IDS = new Set([
  'occipital-bone',
  'right-scapula',
  'left-scapula',
  'right-calcaneus',
  'left-calcaneus',
  'cor-left-atrium',
  'enc-cerebellum',
  'enc-left-occipital',
  'enc-right-occipital',
  'res-right-posterior-basal',
  'res-left-posterior-basal',
  'res-right-superior',
  'res-left-superior',
]);

function getRibNumber(id: string): number {
  const words = [
    'first', 'second', 'third', 'fourth', 'fifth', 'sixth',
    'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth',
  ];
  for (let i = 0; i < words.length; i++) {
    if (id.includes(`-${words[i]}-`)) return i + 1;
  }
  if (id.includes('lower-costal-cartilages')) return 9;
  return 0;
}

interface MeshMeta {
  mesh: THREE.Mesh;
  structure: AnatomyStructure;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: THREE.Vector3;
  worldCenter: THREE.Vector3;
  regionCenter: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseColor: THREE.Color;
  material: THREE.MeshStandardMaterial;
  ribIndex: number;
  sideSign: number;
}

interface InnerProps {
  system: SystemDefinition;
  selectedId: string | null;
  hoveredId: string | null;
  hiddenIds: Set<string>;
  displayMode: DisplayMode;
  showRelated: boolean;
  explodeAmount: number;
  cutPlane: CutPlaneState;
  animationActive: boolean;
  darkTheme: boolean;
  suppressHover: boolean;
  isMobile: boolean;
  quizHighlightId: string | null;
  quizFlash: { structureId: string; correct: boolean } | null;
  tourHighlightIds: Set<string>;
  activeCameraGoal: { position: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  focusRequest: { structureId: string; nonce: number } | null;
  onSelect: (structureId: string) => void;
  onHover: (payload: HoverPayload | null) => void;
  onLoadProgress: (pct: number) => void;
  onLoadReady: (info: SceneBoundsInfo) => void;
  onLoadError: (msg: string) => void;
  onSceneStartLoad: () => void;
}

const SystemSceneInner: React.FC<InnerProps> = ({
  system,
  selectedId,
  hoveredId,
  hiddenIds,
  displayMode,
  showRelated,
  explodeAmount,
  cutPlane,
  animationActive,
  darkTheme,
  suppressHover,
  isMobile,
  quizHighlightId,
  quizFlash,
  tourHighlightIds,
  activeCameraGoal,
  focusRequest,
  onSelect,
  onHover,
  onLoadProgress,
  onLoadReady,
  onLoadError,
  onSceneStartLoad,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [sceneWrapper, setSceneWrapper] = useState<THREE.Group | null>(null);
  const [boundsInfo, setBoundsInfo] = useState<SceneBoundsInfo>(DEFAULT_BOUNDS);
  const metasRef = useRef<MeshMeta[]>([]);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...system.cameraPresets[0].position),
    target: new THREE.Vector3(...system.cameraPresets[0].target),
    active: false,
  });

  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100), []);
  const currentExplodeRef = useRef(0);
  const animPhaseRef = useRef(0);
  const pulseRef = useRef(0);

  // Load GLB cleanly whenever system.id changes
  useEffect(() => {
    let cancelled = false;
    onSceneStartLoad();
    onLoadProgress(4);

    // Clear previous scene meshes
    const prevMetas = metasRef.current;
    metasRef.current = [];
    setSceneWrapper(null);
    for (const m of prevMetas) {
      m.material.dispose();
      m.mesh.geometry?.dispose();
    }
    currentExplodeRef.current = 0;
    animPhaseRef.current = 0;

    async function load() {
      try {
        await MeshoptDecoder.ready;
        if (cancelled) return;

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        loader.load(
          system.modelUrl,
          (gltf) => {
            if (cancelled) {
              gltf.scene.traverse((obj) => {
                if ((obj as THREE.Mesh).isMesh) {
                  (obj as THREE.Mesh).geometry?.dispose();
                }
              });
              return;
            }

            const rawRoot = gltf.scene;
            const wrapper = new THREE.Group();
            wrapper.add(rawRoot);

            if (!system.useNativeTransform) {
              rawRoot.updateMatrixWorld(true);
              const rawBox = new THREE.Box3().setFromObject(rawRoot);
              const rawCenter = new THREE.Vector3();
              const rawSize = new THREE.Vector3();
              rawBox.getCenter(rawCenter);
              rawBox.getSize(rawSize);
              const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
              const uniformScale = system.canonicalSize / maxDim;
              rawRoot.scale.setScalar(uniformScale);
              rawRoot.position.set(
                -rawCenter.x * uniformScale,
                -rawCenter.y * uniformScale,
                -rawCenter.z * uniformScale
              );
            }

            wrapper.updateMatrixWorld(true);
            const fullBox = new THREE.Box3().setFromObject(wrapper);
            const fullSize = new THREE.Vector3();
            const fullCenter = new THREE.Vector3();
            fullBox.getSize(fullSize);
            fullBox.getCenter(fullCenter);

            const info: SceneBoundsInfo = {
              floorY: system.useNativeTransform ? -2.06 : fullBox.min.y - 0.06,
              cutRanges: {
                sagital: { min: fullBox.min.x - 0.05, max: fullBox.max.x + 0.05 },
                coronal: { min: fullBox.min.z - 0.05, max: fullBox.max.z + 0.05 },
                transversal: { min: fullBox.min.y - 0.05, max: fullBox.max.y + 0.05 },
              },
              planeSize: Math.max(2.2, fullSize.x, fullSize.y, fullSize.z) * 1.15,
              center: [fullCenter.x, fullCenter.y, fullCenter.z],
            };

            const regionBoxes: Record<string, THREE.Box3> = {};
            const collected: MeshMeta[] = [];

            wrapper.traverse((obj) => {
              if (!(obj as THREE.Mesh).isMesh) return;
              const mesh = obj as THREE.Mesh;
              const rawId =
                (mesh.userData && typeof mesh.userData.structureId === 'string'
                  ? mesh.userData.structureId
                  : null) ||
                mesh.name ||
                mesh.parent?.name ||
                '';

              const structure = system.structureByMeshId[rawId];
              if (!structure) {
                mesh.visible = false;
                return;
              }

              const worldBox = new THREE.Box3().setFromObject(mesh);
              const worldCenter = new THREE.Vector3();
              worldBox.getCenter(worldCenter);

              const rKey =
                system.id === 'esqueletico' &&
                (structure.regionKey === 'miembro-superior' ||
                  structure.regionKey === 'pelvis-miembro-inferior')
                  ? `${structure.regionKey}-${structure.laterality}`
                  : structure.regionKey;
              if (!regionBoxes[rKey]) regionBoxes[rKey] = new THREE.Box3();
              regionBoxes[rKey].expandByPoint(worldCenter);

              const baseColor = new THREE.Color(structure.baseColorHex);
              const mat = new THREE.MeshStandardMaterial({
                color: baseColor,
                roughness: structure.roughness ?? 0.54,
                metalness: 0.04,
                side: THREE.FrontSide,
                clipShadows: false,
              });

              mesh.material = mat;
              mesh.userData.structureId = structure.id;

              const sideSign =
                structure.meshId.startsWith('right-') || structure.laterality === 'derecho'
                  ? -1
                  : structure.meshId.startsWith('left-') || structure.laterality === 'izquierdo'
                    ? 1
                    : 0;

              collected.push({
                mesh,
                structure,
                basePos: mesh.position.clone(),
                baseRot: mesh.rotation.clone(),
                baseScale: mesh.scale.clone(),
                worldCenter,
                regionCenter: new THREE.Vector3(),
                explodeDir: new THREE.Vector3(),
                baseColor,
                material: mat,
                ribIndex: getRibNumber(structure.meshId),
                sideSign,
              });
            });

            // Compute explode displacement in mesh parent's local coordinate scale
            const invRootScale = rawRoot.scale.x > 0 ? 1 / rawRoot.scale.x : 1;
            const globalCenter = fullCenter.clone();

            for (const m of collected) {
              const s = m.structure;
              let dir: THREE.Vector3;

              if (system.id === 'esqueletico') {
                const rKey =
                  s.regionKey === 'miembro-superior' || s.regionKey === 'pelvis-miembro-inferior'
                    ? `${s.regionKey}-${s.laterality}`
                    : s.regionKey;
                const rBox = regionBoxes[rKey];
                if (rBox) rBox.getCenter(m.regionCenter);
                dir = m.worldCenter.clone().sub(m.regionCenter);
                if (s.regionKey === 'craneo') {
                  dir.multiplyScalar(1.35);
                  dir.y += 0.42;
                } else if (s.regionKey === 'torax') {
                  dir.multiplyScalar(0.95);
                  if (s.animRole === 'sternum') dir.z += 0.35;
                  dir.y += 0.08;
                  dir.z += 0.2;
                } else if (s.regionKey === 'columna') {
                  dir.multiplyScalar(0.5);
                  dir.y = (m.worldCenter.y - 0.6) * 0.45;
                  dir.z -= 0.25;
                } else if (s.regionKey === 'miembro-superior') {
                  dir.multiplyScalar(0.6);
                  dir.x += m.sideSign * 0.28;
                } else if (s.regionKey === 'pelvis-miembro-inferior') {
                  dir.multiplyScalar(0.42);
                  dir.x += m.sideSign * 0.14;
                  dir.y -= 0.25;
                }
              } else {
                // Clean radial explosion away from organ/body center for all other 5 systems
                dir = m.worldCenter.clone().sub(globalCenter);
                if (dir.lengthSq() < 0.0001) dir.set(0, 0.2, 0);
                if (system.id === 'muscular' || system.id === 'vascular') {
                  dir.multiplyScalar(0.65);
                  dir.x *= 1.3;
                } else if (system.id === 'respiratorio') {
                  dir.multiplyScalar(m.structure.animRole === 'airway' ? 0.18 : 0.85);
                } else if (system.id === 'corazon') {
                  dir.multiplyScalar(0.8);
                } else if (system.id === 'encefalo') {
                  dir.multiplyScalar(0.95);
                }
              }

              // Convert world-space displacement into local units of mesh.position parent
              dir.multiplyScalar(invRootScale);
              m.explodeDir.copy(dir);
            }

            metasRef.current = collected;
            setBoundsInfo(info);
            setSceneWrapper(wrapper);
            onLoadProgress(100);
            onLoadReady(info);

            // Reset camera cleanly to system default preset
            const preset = system.cameraPresets[0];
            if (preset) {
              cameraGoalRef.current = {
                pos: new THREE.Vector3(...preset.position),
                target: new THREE.Vector3(...preset.target),
                active: true,
              };
            }
          },
          (evt) => {
            if (cancelled) return;
            if (evt.total > 0) {
              onLoadProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
            }
          },
          (err) => {
            if (cancelled) return;
            console.error(`Error cargando ${system.modelUrl}:`, err);
            onLoadError(`No se pudo cargar el modelo 3D de ${system.name}. Verifica tu conexión.`);
          }
        );
      } catch (err) {
        if (!cancelled) {
          console.error('Error inicializando Meshopt:', err);
          onLoadError('Error al inicializar el decodificador 3D local.');
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [system.id]);

  // Dispose on unmount
  useEffect(() => {
    return () => {
      for (const m of metasRef.current) {
        m.material.dispose();
        m.mesh.geometry?.dispose();
      }
      metasRef.current = [];
    };
  }, []);

  // Update camera goal from preset
  useEffect(() => {
    if (!activeCameraGoal) return;
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...activeCameraGoal.position),
      target: new THREE.Vector3(...activeCameraGoal.target),
      active: true,
    };
  }, [activeCameraGoal]);

  // Focus single structure
  useEffect(() => {
    if (!focusRequest || metasRef.current.length === 0) return;
    const meta = metasRef.current.find((m) => m.structure.id === focusRequest.structureId);
    if (!meta) return;
    const s = meta.structure;
    const box = new THREE.Box3().setFromObject(meta.mesh);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(0.18, size.length() * 0.5);
    const distFactor = isMobile ? 3.6 : 3.05;
    const dist = Math.max(0.8, Math.min(5.2, radius * distFactor));

    const isPosterior =
      POSTERIOR_IDS.has(s.id) || POSTERIOR_SUBGROUPS.has(s.subgroup);
    const offset = isPosterior
      ? new THREE.Vector3(dist * 0.25, radius * 0.3, -dist)
      : new THREE.Vector3(dist * 0.25, radius * 0.26, dist);

    cameraGoalRef.current = {
      pos: center.clone().add(offset),
      target: center,
      active: true,
    };
  }, [focusRequest, isMobile]);

  // Cutting plane math
  const cutPlaneActive = cutPlane.axis !== 'none';
  useEffect(() => {
    if (cutPlane.axis === 'none') {
      clipPlane.set(new THREE.Vector3(0, -1, 0), 100);
      return;
    }
    const range = boundsInfo.cutRanges[cutPlane.axis];
    const t = (cutPlane.position + 1) / 2;
    const coord = range.min + t * (range.max - range.min);
    const sign = cutPlane.flipped ? 1 : -1;
    if (cutPlane.axis === 'sagital') {
      clipPlane.set(new THREE.Vector3(sign, 0, 0), -sign * coord);
    } else if (cutPlane.axis === 'coronal') {
      clipPlane.set(new THREE.Vector3(0, 0, sign), -sign * coord);
    } else {
      clipPlane.set(new THREE.Vector3(0, sign, 0), -sign * coord);
    }
  }, [cutPlane, clipPlane, boundsInfo]);

  const relatedSet = useMemo(() => {
    const set = new Set<string>();
    if (showRelated && selectedId && system.structureById[selectedId]) {
      for (const r of system.structureById[selectedId].relatedIds) set.add(r);
    }
    return set;
  }, [showRelated, selectedId, system]);

  const revealBrainActive =
    system.animation?.id === 'reveal-brain' && animationActive;

  // Apply material state
  useEffect(() => {
    const hasSelection = Boolean(selectedId);
    const hasQuizTarget = Boolean(quizHighlightId);
    const hasTourHighlights = tourHighlightIds.size > 0;
    const useGhostContext =
      displayMode === 'xray' ||
      ((hasSelection || hasQuizTarget || hasTourHighlights) && displayMode === 'normal');

    const tintFactor = darkTheme ? 1.0 : system.id === 'esqueletico' ? 0.93 : 0.97;
    const selectedColor = new THREE.Color(darkTheme ? '#e07259' : '#c2543e');
    const relatedColor = new THREE.Color(darkTheme ? '#d4a03e' : '#b8862d');
    const hoverColor = new THREE.Color(darkTheme ? '#e5957e' : '#d4745c');
    const tourColor = new THREE.Color(darkTheme ? '#d49048' : '#b87638');
    const correctColor = new THREE.Color('#2f7d64');
    const wrongColor = new THREE.Color('#c84b4b');

    for (const m of metasRef.current) {
      const mat = m.material;
      const id = m.structure.id;
      const isHidden = hiddenIds.has(id) || (revealBrainActive && m.structure.animRole === 'left-cortex');
      const isSelected = id === selectedId;
      const isQuizTarget = id === quizHighlightId;
      const isRelated = relatedSet.has(id);
      const isTour = tourHighlightIds.has(id);
      const isHovered = !suppressHover && id === hoveredId;
      const isFlash = quizFlash && quizFlash.structureId === id;

      if (isHidden) {
        m.mesh.visible = false;
        continue;
      }

      if (displayMode === 'isolate' && (hasSelection || hasQuizTarget)) {
        const keep = isSelected || isQuizTarget || (showRelated && isRelated);
        m.mesh.visible = keep;
      } else {
        m.mesh.visible = true;
      }

      mat.clippingPlanes = cutPlaneActive ? [clipPlane] : [];
      mat.side = cutPlaneActive ? THREE.DoubleSide : THREE.FrontSide;

      const baseCol = m.baseColor.clone().multiplyScalar(tintFactor);
      mat.emissive.set('#000000');
      mat.emissiveIntensity = 0;

      if (isFlash) {
        mat.color.copy(quizFlash.correct ? correctColor : wrongColor);
        mat.emissive.copy(quizFlash.correct ? correctColor : wrongColor);
        mat.emissiveIntensity = 0.42;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isQuizTarget) {
        mat.color.copy(selectedColor);
        mat.emissive.copy(selectedColor);
        mat.emissiveIntensity = 0.48;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isSelected) {
        mat.color.copy(baseCol).lerp(selectedColor, system.id === 'esqueletico' ? 0.58 : 0.36);
        mat.emissive.copy(selectedColor);
        mat.emissiveIntensity = darkTheme ? 0.3 : 0.24;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isRelated) {
        mat.color.copy(baseCol).lerp(relatedColor, 0.52);
        mat.emissive.copy(relatedColor);
        mat.emissiveIntensity = darkTheme ? 0.24 : 0.16;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isTour) {
        mat.color.copy(baseCol).lerp(tourColor, 0.44);
        mat.emissive.copy(tourColor);
        mat.emissiveIntensity = darkTheme ? 0.22 : 0.16;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isHovered && (!useGhostContext || displayMode === 'normal')) {
        mat.color.copy(baseCol).lerp(hoverColor, 0.3);
        mat.emissive.copy(hoverColor);
        mat.emissiveIntensity = darkTheme ? 0.16 : 0.12;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (displayMode === 'xray') {
        mat.color.copy(baseCol);
        mat.transparent = true;
        mat.opacity = isHovered ? 0.48 : darkTheme ? 0.17 : 0.22;
        mat.depthWrite = false;
      } else if ((hasSelection || hasQuizTarget || hasTourHighlights) && displayMode === 'normal') {
        mat.color.copy(baseCol);
        mat.transparent = true;
        mat.opacity = isHovered ? 0.52 : darkTheme ? 0.18 : 0.23;
        mat.depthWrite = false;
      } else {
        mat.color.copy(baseCol);
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }

      mat.needsUpdate = true;
    }
  }, [
    sceneWrapper,
    system,
    selectedId,
    hoveredId,
    hiddenIds,
    displayMode,
    showRelated,
    relatedSet,
    cutPlaneActive,
    clipPlane,
    darkTheme,
    suppressHover,
    quizHighlightId,
    quizFlash,
    tourHighlightIds,
    revealBrainActive,
  ]);

  // Animation loop
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (cameraGoalRef.current.active && controlsRef.current) {
      const alpha = 1 - Math.exp(-dt * 6.5);
      camera.position.lerp(cameraGoalRef.current.pos, alpha);
      controlsRef.current.target.lerp(cameraGoalRef.current.target, alpha);
      controlsRef.current.update();
      if (
        camera.position.distanceTo(cameraGoalRef.current.pos) < 0.015 &&
        controlsRef.current.target.distanceTo(cameraGoalRef.current.target) < 0.015
      ) {
        cameraGoalRef.current.active = false;
      }
    }

    currentExplodeRef.current = THREE.MathUtils.lerp(
      currentExplodeRef.current,
      explodeAmount,
      1 - Math.exp(-dt * 9)
    );

    const animId = system.animation?.id;
    if (animationActive && animId && animId !== 'reveal-brain') {
      const speed = animId === 'heartbeat' ? 7.54 : animId === 'ventilation' ? 1.55 : 1.45;
      animPhaseRef.current += dt * speed;
    } else {
      animPhaseRef.current = THREE.MathUtils.lerp(
        animPhaseRef.current,
        0,
        1 - Math.exp(-dt * 5)
      );
    }

    if (quizHighlightId) pulseRef.current += dt * 4.2;

    const exp = currentExplodeRef.current;
    const ph = animPhaseRef.current;

    // Precompute physiological wave scalars
    let breathWave = 0;
    let atrialBeat = 0;
    let ventBeat = 0;
    let vesselPulse = 0;
    let lungWave = 0;

    if (animationActive && animId === 'breathing') {
      breathWave = (Math.sin(ph) + 1) * 0.5;
    } else if (animationActive && animId === 'heartbeat') {
      // 72 bpm realistic biphasic cycle
      const t = (ph / (Math.PI * 2)) % 1;
      atrialBeat = t > 0.04 && t < 0.22 ? Math.sin(((t - 0.04) / 0.18) * Math.PI) : 0;
      ventBeat = t > 0.18 && t < 0.48 ? Math.sin(((t - 0.18) / 0.3) * Math.PI) : 0;
      vesselPulse = t > 0.24 && t < 0.6 ? Math.sin(((t - 0.24) / 0.36) * Math.PI) : 0;
    } else if (animationActive && animId === 'ventilation') {
      lungWave = (Math.sin(ph) + 1) * 0.5;
    }

    for (const m of metasRef.current) {
      let dx = m.explodeDir.x * exp;
      let dy = m.explodeDir.y * exp;
      let dz = m.explodeDir.z * exp;
      let rx = m.baseRot.x;
      let ry = m.baseRot.y;
      let rz = m.baseRot.z;
      let sx = m.baseScale.x;
      let sy = m.baseScale.y;
      let sz = m.baseScale.z;

      const role = m.structure.animRole;

      if (breathWave > 0.0005 && (role === 'rib' || role === 'cartilage' || role === 'sternum')) {
        if (role === 'sternum') {
          dy += breathWave * 0.035;
          dz += breathWave * 0.055;
        } else {
          const ribFactor = Math.min(1, Math.max(0.25, m.ribIndex / 9));
          dx += m.sideSign * breathWave * 0.052 * ribFactor;
          dy += breathWave * 0.026 * (1.1 - ribFactor * 0.35);
          dz += breathWave * 0.044 * (role === 'cartilage' ? 1.15 : 0.72);
          rz += m.sideSign * breathWave * 0.045 * ribFactor;
        }
      } else if (animId === 'heartbeat' && (atrialBeat > 0 || ventBeat > 0 || vesselPulse > 0)) {
        if (role === 'atrium') {
          const f = 1 - atrialBeat * 0.065;
          sx *= f; sy *= f; sz *= f;
        } else if (role === 'ventricle') {
          const f = 1 - ventBeat * 0.075;
          sx *= f; sy *= 1 - ventBeat * 0.05; sz *= f;
        } else if (role === 'great-vessel') {
          const f = 1 + vesselPulse * 0.025;
          sx *= f; sz *= f;
        }
      } else if (lungWave > 0.0005 && role === 'lung-lobe') {
        const f = 1 + lungWave * 0.055;
        sx *= f;
        sy *= 1 + lungWave * 0.045;
        sz *= f;
      }

      m.mesh.position.set(m.basePos.x + dx, m.basePos.y + dy, m.basePos.z + dz);
      m.mesh.rotation.set(rx, ry, rz);
      m.mesh.scale.set(sx, sy, sz);

      if (quizHighlightId && m.structure.id === quizHighlightId) {
        m.material.emissiveIntensity = 0.28 + (Math.sin(pulseRef.current) + 1) * 0.3;
      }
    }
  });

  // Visual cutting plane overlay
  const cutVisualTransform = useMemo(() => {
    if (cutPlane.axis === 'none') return null;
    const range = boundsInfo.cutRanges[cutPlane.axis];
    const t = (cutPlane.position + 1) / 2;
    const coord = range.min + t * (range.max - range.min);
    const sz = boundsInfo.planeSize;
    if (cutPlane.axis === 'sagital') {
      return {
        position: [coord, boundsInfo.center[1], 0] as [number, number, number],
        rotation: [0, Math.PI / 2, 0] as [number, number, number],
        size: [sz * 0.55, sz] as [number, number],
      };
    }
    if (cutPlane.axis === 'coronal') {
      return {
        position: [0, boundsInfo.center[1], coord] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        size: [sz * 0.65, sz] as [number, number],
      };
    }
    return {
      position: [0, coord, 0] as [number, number, number],
      rotation: [Math.PI / 2, 0, 0] as [number, number, number],
      size: [sz * 0.65, sz * 0.65] as [number, number],
    };
  }, [cutPlane, boundsInfo]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const down = pointerDownPos.current;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (isMobile ? 10 : 6)) {
      return;
    }
    const id = e.object.userData?.structureId as string | undefined;
    if (id && system.structureById[id] && e.object.visible) {
      onSelect(id);
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isMobile) return;
    e.stopPropagation();
    const id = e.object.userData?.structureId as string | undefined;
    if (id && system.structureById[id] && e.object.visible) {
      document.body.style.cursor = 'pointer';
      if (!suppressHover) onHover({ structureId: id, x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerOut = () => {
    if (isMobile) return;
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  return (
    <>
      <ambientLight intensity={darkTheme ? 0.44 : 0.7} color={darkTheme ? '#f5e8d6' : '#fffaf2'} />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={darkTheme ? 1.75 : 1.55} color="#fff4e2" />
      <directionalLight position={[-5, 2.5, 3]} intensity={darkTheme ? 0.54 : 0.66} color={darkTheme ? '#9bb0c4' : '#ebe5dc'} />
      <directionalLight position={[0, 3.5, -5.5]} intensity={darkTheme ? 1.1 : 0.72} color="#fde6c4" />
      <directionalLight position={[0, -4, 3]} intensity={0.28} color="#c2b29f" />

      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        <Lightformer form="ring" intensity={1.35} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#fff7eb" />
        <Lightformer form="rect" intensity={1.75} position={[6, 2, 5]} rotation={[0, -Math.PI / 4, 0]} scale={[6, 8, 1]} color="#fde6c4" />
        <Lightformer form="rect" intensity={0.95} position={[-6, 1.5, -4]} rotation={[0, Math.PI * 0.75, 0]} scale={[6, 8, 1]} color="#efe5d5" />
      </Environment>

      {/* Single-frame baked contact shadow for smooth 60fps on phones and laptops */}
      {sceneWrapper && (
        <ContactShadows
          key={system.id}
          frames={1}
          position={[0, boundsInfo.floorY, 0]}
          opacity={darkTheme ? 0.52 : 0.32}
          scale={Math.max(4.4, system.canonicalSize * 1.45)}
          blur={2.4}
          far={system.canonicalSize * 0.85}
          resolution={isMobile ? 256 : 512}
          color={darkTheme ? '#050403' : '#4a3d30'}
        />
      )}

      {sceneWrapper && (
        <primitive
          object={sceneWrapper}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerOut={handlePointerOut}
        />
      )}

      {cutVisualTransform && (
        <mesh position={cutVisualTransform.position} rotation={cutVisualTransform.rotation} renderOrder={2}>
          <planeGeometry args={cutVisualTransform.size} />
          <meshBasicMaterial color="#c2543e" transparent opacity={0.11} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        enablePan
        rotateSpeed={isMobile ? 0.78 : 0.88}
        zoomSpeed={isMobile ? 0.92 : 1.0}
        minDistance={Math.max(0.35, system.canonicalSize * 0.22)}
        maxDistance={Math.max(9, system.canonicalSize * 2.8)}
        onStart={() => {
          cameraGoalRef.current.active = false;
        }}
      />
    </>
  );
};

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
          <p className="font-display text-2xl">El visor 3D no está disponible aquí.</p>
          <p className="mt-2 max-w-md text-xs text-[var(--text-secondary)]">
            Aún puedes explorar todas las láminas anatómicas desde el índice y resolver los cuestionarios clínicos.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface Viewport3DProps {
  system: SystemDefinition;
  selectedId: string | null;
  hoveredId: string | null;
  hiddenIds: Set<string>;
  displayMode: DisplayMode;
  showRelated: boolean;
  explodeAmount: number;
  cutPlane: CutPlaneState;
  animationActive: boolean;
  darkTheme: boolean;
  suppressHover: boolean;
  quizHighlightId: string | null;
  quizFlash: { structureId: string; correct: boolean } | null;
  tourHighlightIds: Set<string>;
  activeCameraGoal: { position: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  focusRequest: { structureId: string; nonce: number } | null;
  onSelect: (structureId: string) => void;
  onHover: (payload: HoverPayload | null) => void;
}

export const Viewport3D: React.FC<Viewport3DProps> = (props) => {
  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px), (pointer: coarse)');
    const sync = () => setIsMobile(mq.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="atelier-stage relative h-full w-full touch-none select-none overflow-hidden">
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: props.system.cameraPresets[0].position, fov: 38, near: 0.04, far: 60 }}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          gl={{
            antialias: true,
            localClippingEnabled: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          <SystemSceneInner
            system={props.system}
            selectedId={props.selectedId}
            hoveredId={props.hoveredId}
            hiddenIds={props.hiddenIds}
            displayMode={props.displayMode}
            showRelated={props.showRelated}
            explodeAmount={props.explodeAmount}
            cutPlane={props.cutPlane}
            animationActive={props.animationActive}
            darkTheme={props.darkTheme}
            suppressHover={props.suppressHover}
            isMobile={isMobile}
            quizHighlightId={props.quizHighlightId}
            quizFlash={props.quizFlash}
            tourHighlightIds={props.tourHighlightIds}
            activeCameraGoal={props.activeCameraGoal}
            focusRequest={props.focusRequest}
            onSelect={props.onSelect}
            onHover={props.onHover}
            onLoadProgress={setLoadPct}
            onLoadReady={() => setLoaded(true)}
            onLoadError={setLoadError}
            onSceneStartLoad={() => {
              setLoaded(false);
              setLoadError(null);
            }}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {!loaded && !loadError && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-canvas)]/55 backdrop-blur-md">
          <div className="animate-glass-pop cupertino-glass-strong w-72 max-w-[85vw] rounded-[22px] p-5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="font-display text-lg text-[var(--text-primary)]">
                Cargando {props.system.shortName}…
              </span>
              <span className="font-mono-code text-[var(--accent)]">{loadPct}%</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                style={{ width: `${Math.max(4, loadPct)}%` }}
              />
            </div>
            <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
              {props.system.structures.length} estructuras · Atelier Anatómico
            </p>
          </div>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-canvas)]/80 p-6 backdrop-blur-sm">
          <div className="cupertino-glass-strong max-w-sm rounded-[24px] border-[var(--accent-rose)]/35 p-6 text-center">
            <p className="text-sm font-semibold text-[var(--accent-rose)]">Error de carga 3D</p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{loadError}</p>
          </div>
        </div>
      )}
    </div>
  );
};
