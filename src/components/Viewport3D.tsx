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
  'Paratiroides (4)',
  'Nervios recurrentes',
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
  'lar-posterior-crico-arytenoid',
  'eye-optic-nerve',
  'ojo-optic-nerve',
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

function resolveMeshStructure(
  obj: THREE.Object3D,
  byMeshId: Record<string, AnatomyStructure>
): AnatomyStructure | undefined {
  if (obj.userData && typeof obj.userData.structureId === 'string' && byMeshId[obj.userData.structureId]) {
    return byMeshId[obj.userData.structureId];
  }
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.name && byMeshId[cur.name]) return byMeshId[cur.name];
    cur = cur.parent;
  }
  return undefined;
}

interface MeshMeta {
  mesh: THREE.Mesh;
  structure: AnatomyStructure;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: THREE.Vector3;
  localCenter: THREE.Vector3;
  worldCenter: THREE.Vector3;
  regionCenter: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseColor: THREE.Color;
  material: THREE.MeshStandardMaterial;
  ribIndex: number;
  sideSign: number;
  baseEmissive: THREE.Color;
  baseEmissiveInt: number;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
  canAnimateEmissive: boolean;
}

const GLOW_WARM = new THREE.Color('#e0684f');
const GLOW_GOLD = new THREE.Color('#e5b449');
const GLOW_TEAL = new THREE.Color('#4ca989');
const GLOW_BLUE = new THREE.Color('#5c96c4');
const GLOW_BILE = new THREE.Color('#86b058');
const GLOW_VIOLET = new THREE.Color('#9a78c4');

function applyCenteredScale(
  mesh: THREE.Mesh,
  basePos: THREE.Vector3,
  localCenter: THREE.Vector3,
  dx: number,
  dy: number,
  dz: number,
  sx: number,
  sy: number,
  sz: number
) {
  mesh.position.set(
    basePos.x + dx + localCenter.x * (1 - sx),
    basePos.y + dy + localCenter.y * (1 - sy),
    basePos.z + dz + localCenter.z * (1 - sz)
  );
  mesh.scale.set(sx, sy, sz);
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
  animationSpeed: number;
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
  onAnimationPhase?: (phase: string | null) => void;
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
  animationSpeed,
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
  onAnimationPhase,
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
  const retractFactorRef = useRef(0);
  const pulseRef = useRef(0);
  const lastPhaseStrRef = useRef<string | null>(null);
  const invRootScaleRef = useRef(1);

  const reportPhase = (next: string | null) => {
    if (next !== lastPhaseStrRef.current) {
      lastPhaseStrRef.current = next;
      onAnimationPhase?.(next);
    }
  };

  // Load GLB cleanly whenever system.id changes
  useEffect(() => {
    let cancelled = false;
    onSceneStartLoad();
    onLoadProgress(4);
    reportPhase(null);

    const prevMetas = metasRef.current;
    metasRef.current = [];
    setSceneWrapper(null);
    for (const m of prevMetas) {
      m.material.dispose();
      m.mesh.geometry?.dispose();
    }
    currentExplodeRef.current = 0;
    animPhaseRef.current = 0;
    retractFactorRef.current = 0;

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
              const structure = resolveMeshStructure(mesh, system.structureByMeshId);
              if (!structure) {
                mesh.visible = false;
                return;
              }

              const localCenter = new THREE.Vector3();
              if (mesh.geometry) {
                if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
                mesh.geometry.boundingBox?.getCenter(localCenter);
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
                roughness: structure.roughness ?? 0.52,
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
                localCenter,
                worldCenter,
                regionCenter: new THREE.Vector3(),
                explodeDir: new THREE.Vector3(),
                baseColor,
                material: mat,
                ribIndex: getRibNumber(structure.meshId),
                sideSign,
                baseEmissive: new THREE.Color('#000000'),
                baseEmissiveInt: 0,
                baseOpacity: 1,
                baseTransparent: false,
                baseDepthWrite: true,
                canAnimateEmissive: true,
              });
            });

            const invRootScale = rawRoot.scale.x > 0 ? 1 / rawRoot.scale.x : 1;
            invRootScaleRef.current = invRootScale;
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
                dir = m.worldCenter.clone().sub(globalCenter);
                if (dir.lengthSq() < 0.0001) dir.set(0, 0.2, 0);
                if (system.id === 'muscular' || system.id === 'vascular' || system.id === 'medula') {
                  dir.multiplyScalar(0.65);
                  dir.x *= 1.3;
                } else if (system.id === 'respiratorio') {
                  dir.multiplyScalar(m.structure.animRole === 'airway' ? 0.18 : 0.85);
                } else {
                  dir.multiplyScalar(0.88);
                }
              }

              dir.multiplyScalar(invRootScale);
              m.explodeDir.copy(dir);
            }

            metasRef.current = collected;
            setBoundsInfo(info);
            setSceneWrapper(wrapper);
            onLoadProgress(100);
            onLoadReady(info);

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

  // Focus single structure (union Box3 across all matching meshes)
  useEffect(() => {
    if (!focusRequest || metasRef.current.length === 0) return;
    const matches = metasRef.current.filter((m) => m.structure.id === focusRequest.structureId);
    if (matches.length === 0) return;
    const s = matches[0].structure;
    const unionBox = new THREE.Box3();
    for (const m of matches) {
      unionBox.expandByObject(m.mesh);
    }
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    unionBox.getCenter(center);
    unionBox.getSize(size);
    const radius = Math.max(0.18, size.length() * 0.5);
    const distFactor = isMobile ? 3.8 : 3.1;
    const dist = Math.max(0.85, Math.min(5.4, radius * distFactor));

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

  // Clear phase string when animation turns off
  useEffect(() => {
    if (!animationActive) reportPhase(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationActive, system.id]);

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
      const isHidden = hiddenIds.has(id);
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
      let emCol = new THREE.Color('#000000');
      let emInt = 0;
      let op = 1;
      let tr = false;
      let dw = true;
      let canAnimEm = true;

      if (isFlash) {
        mat.color.copy(quizFlash.correct ? correctColor : wrongColor);
        emCol.copy(quizFlash.correct ? correctColor : wrongColor);
        emInt = 0.42;
        canAnimEm = false;
      } else if (isQuizTarget) {
        mat.color.copy(selectedColor);
        emCol.copy(selectedColor);
        emInt = 0.48;
        canAnimEm = false;
      } else if (isSelected) {
        mat.color.copy(baseCol).lerp(selectedColor, system.id === 'esqueletico' ? 0.58 : 0.34);
        emCol.copy(selectedColor);
        emInt = darkTheme ? 0.3 : 0.22;
        canAnimEm = false;
      } else if (isRelated) {
        mat.color.copy(baseCol).lerp(relatedColor, 0.52);
        emCol.copy(relatedColor);
        emInt = darkTheme ? 0.24 : 0.16;
        canAnimEm = false;
      } else if (isTour) {
        mat.color.copy(baseCol).lerp(tourColor, 0.44);
        emCol.copy(tourColor);
        emInt = darkTheme ? 0.22 : 0.16;
        canAnimEm = false;
      } else if (isHovered && (!useGhostContext || displayMode === 'normal')) {
        mat.color.copy(baseCol).lerp(hoverColor, 0.3);
        emCol.copy(hoverColor);
        emInt = darkTheme ? 0.16 : 0.12;
        canAnimEm = false;
      } else if (displayMode === 'xray') {
        mat.color.copy(baseCol);
        tr = true;
        op = isHovered ? 0.48 : darkTheme ? 0.17 : 0.22;
        dw = false;
      } else if ((hasSelection || hasQuizTarget || hasTourHighlights) && displayMode === 'normal') {
        mat.color.copy(baseCol);
        tr = true;
        op = isHovered ? 0.52 : darkTheme ? 0.18 : 0.23;
        dw = false;
      } else {
        mat.color.copy(baseCol);
      }

      mat.emissive.copy(emCol);
      mat.emissiveIntensity = emInt;
      mat.transparent = tr;
      mat.opacity = op;
      mat.depthWrite = dw;
      mat.needsUpdate = true;

      m.baseEmissive.copy(emCol);
      m.baseEmissiveInt = emInt;
      m.baseOpacity = op;
      m.baseTransparent = tr;
      m.baseDepthWrite = dw;
      m.canAnimateEmissive = canAnimEm;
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
  ]);

  // Upgraded biomechanical & physiological animation loop (22 modes)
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
    const isRetractMode = animId === 'reveal-brain' || (animId === 'lymph-flow' && system.id === 'ganglio');

    const targetRetract = animationActive && isRetractMode ? 1 : 0;
    retractFactorRef.current = THREE.MathUtils.lerp(
      retractFactorRef.current,
      targetRetract,
      1 - Math.exp(-dt * 5.2)
    );

    if (animationActive && animId && animId !== 'reveal-brain') {
      const baseSpeed =
        animId === 'heartbeat' ? 7.54
        : animId === 'phonation' ? 16.0
        : animId === 'auditory-wave' ? 3.2
        : animId === 'muscle-contraction' ? 2.4
        : animId === 'pulse-wave' ? 3.8
        : animId === 'neural-impulse' ? 3.0
        : animId === 'swallowing' ? 1.9
        : animId === 'peristalsis' ? 1.85
        : animId === 'cellular-activity' ? 1.65
        : animId === 'placental-exchange' ? 1.95
        : animId === 'hepato-flow' || animId === 'renal-flow' || animId === 'lymph-flow' ? 2.1
        : animId === 'eye-reflex' ? 1.5
        : animId === 'bladder-cycle' ? 1.25
        : animId === 'thermoregulation' ? 1.4
        : 1.55;
      animPhaseRef.current += dt * baseSpeed * animationSpeed;
    } else if (!animationActive) {
      animPhaseRef.current = THREE.MathUtils.lerp(
        animPhaseRef.current,
        0,
        1 - Math.exp(-dt * 6)
      );
    }

    if (quizHighlightId) pulseRef.current += dt * 4.2;

    const exp = currentExplodeRef.current;
    const ph = animPhaseRef.current;
    const retract = retractFactorRef.current;
    const cyc = ((ph / (Math.PI * 2)) % 1 + 1) % 1;
    const sin01 = (Math.sin(ph) + 1) * 0.5;
    const invS = invRootScaleRef.current;

    // Live physiological phase label updates (only triggers React when string changes)
    if (animationActive && animId) {
      switch (animId) {
        case 'breathing':
          reportPhase(
            system.id === 'diafragma'
              ? Math.cos(ph) >= 0 ? 'Inspiración · descenso diafragmático' : 'Espiración · ascenso en cúpula'
              : Math.cos(ph) >= 0 ? 'Inspiración · elevación costal' : 'Espiración · retroceso elástico'
          );
          break;
        case 'muscle-contraction':
          reportPhase(
            system.id === 'articulaciones'
              ? Math.sin(ph) >= 0 ? 'Tensión ligamentaria y cápsula' : 'Descarga articular / reposo'
              : Math.sin(ph) >= 0 ? 'Contracción agonista' : 'Relajación / antagonistas'
          );
          break;
        case 'heartbeat':
          reportPhase(
            cyc < 0.18 ? 'Sístole auricular'
            : cyc < 0.42 ? 'Sístole ventricular (S1)'
            : cyc < 0.62 ? 'Eyección arterial'
            : 'Diástole ventricular (S2)'
          );
          break;
        case 'pulse-wave':
          reportPhase(cyc < 0.55 ? '120/80 mmHg · Onda sistólica' : 'Diástole y retorno venoso');
          break;
        case 'reveal-brain':
          reportPhase('Corteza izq. retraída · Interior');
          break;
        case 'neural-impulse':
          reportPhase(
            system.id === 'nervios'
              ? cyc < 0.38 ? 'Impulso craneal y plexo braquial' : cyc < 0.72 ? 'Conducción toracoabdominal' : 'Conducción ciática / miembro inf.'
              : cyc < 0.45 ? 'Impulso cervical (C1–C8)' : cyc < 0.78 ? 'Impulso torácico (T1–T12)' : 'Cola de caballo (L2–S5)'
          );
          break;
        case 'ventilation':
          reportPhase(Math.cos(ph) >= 0 ? 'Inspiración alveolar' : 'Espiración pasiva');
          break;
        case 'phonation':
          reportPhase(sin01 > 0.5 ? 'Fonación · Vibración glótica' : 'Ciclo glótico activo');
          break;
        case 'airflow':
          reportPhase(cyc < 0.5 ? 'Inspiración · Ventilación sinusal' : 'Espiración nasal');
          break;
        case 'peristalsis':
          reportPhase('Onda peristáltica · Propulsión');
          break;
        case 'swallowing':
          reportPhase(
            system.id === 'dientes'
              ? cyc < 0.5 ? 'Fase oral · Oclusión masticatoria' : 'Relajación y trituración'
              : system.id === 'lengua'
                ? cyc < 0.45 ? 'Impulsión lingual del bolo' : 'Elevación del dorso lingual'
                : system.id === 'faringe'
                  ? cyc < 0.4 ? 'Fase faríngea · Cierre velofaríngeo' : 'Onda constrictora faríngea'
                  : cyc < 0.45 ? 'Peristalsis primaria esofágica' : 'Relajación EEI · paso gástrico'
          );
          break;
        case 'hepato-flow':
          reportPhase(
            system.id === 'salivales'
              ? cyc < 0.5 ? 'Secreción acinar seromucosa' : 'Flujo por conductos salivales'
              : system.id === 'vesicula'
                ? cyc < 0.5 ? 'Llenado biliar vesicular' : 'Contracción y flujo al colédoco'
                : cyc < 0.5 ? 'Perfusión portal y arterial' : 'Secreción biliar / pancreática'
          );
          break;
        case 'renal-flow':
          reportPhase(cyc < 0.48 ? 'Filtración glomerular renal' : 'Peristalsis ureteral');
          break;
        case 'bladder-cycle':
          reportPhase(Math.cos(ph) >= 0 ? 'Llenado vesical (relajación)' : 'Vaciamiento (detrusor)');
          break;
        case 'endocrine-pulse':
          reportPhase(
            system.id === 'hipofisis'
              ? 'Pulsos hipotálamo-hipofisarios'
              : system.id === 'pineal'
                ? 'Secreción circadiana de melatonina'
                : 'Perfusión y secreción hormonal'
          );
          break;
        case 'lymph-flow':
          reportPhase(
            system.id === 'ganglio'
              ? cyc < 0.35 ? 'Aferentes → Corteza (B)'
              : cyc < 0.68 ? 'Paracorteza (T) → Médula'
              : 'Salida por hilio eferente'
              : system.id === 'timo'
                ? 'Maduración linfocitaria T tímica'
                : system.id === 'amigdalas'
                  ? 'Vigilancia inmune · anillo de Waldeyer'
                  : 'Filtración esplénica activa'
          );
          break;
        case 'eye-reflex':
          reportPhase(Math.sin(ph) >= 0 ? 'Miosis y acomodación cercana' : 'Midriasis y visión lejana');
          break;
        case 'auditory-wave':
          reportPhase(
            cyc < 0.32 ? 'Vibración timpánica'
            : cyc < 0.65 ? 'Amplificación osicular'
            : 'Transducción coclear (VIII)'
          );
          break;
        case 'thermoregulation':
          reportPhase(Math.sin(ph) >= 0 ? 'Vasodilatación y sudoración' : 'Termoconservación cutánea');
          break;
        case 'pelvic-perfusion':
          reportPhase('Perfusión pelviana activa');
          break;
        case 'cellular-activity':
          reportPhase(
            system.id === 'celula'
              ? cyc < 0.35 ? 'Respiración mitocondrial (ATP)'
                : cyc < 0.7 ? 'Síntesis RE → aparato de Golgi'
                : 'Transporte vesicular y membrana'
              : system.id === 'lobulillo'
                ? cyc < 0.5 ? 'Tríada portal → vena central' : 'Secreción biliar al canalículo'
                : cyc < 0.5 ? 'Hematopoyesis mieloide / eritroide' : 'Migración al sinusoide venoso'
          );
          break;
        case 'placental-exchange':
          reportPhase(
            system.id === 'placenta'
              ? cyc < 0.5 ? 'Perfusión materna · intervelloso' : 'Intercambio O₂ y nutrientes fetales'
              : cyc < 0.5 ? 'Síntesis alveolar (prolactina)' : 'Eyección ductal (oxitocina)'
          );
          break;
      }
    }

    // Precompute heartbeat waves
    const atrialBeat = animId === 'heartbeat' && animationActive && cyc > 0.03 && cyc < 0.2 ? Math.sin(((cyc - 0.03) / 0.17) * Math.PI) : 0;
    const ventBeat = animId === 'heartbeat' && animationActive && cyc > 0.16 && cyc < 0.46 ? Math.sin(((cyc - 0.16) / 0.3) * Math.PI) : 0;
    const vesselPulse = animId === 'heartbeat' && animationActive && cyc > 0.25 && cyc < 0.62 ? Math.sin(((cyc - 0.25) / 0.37) * Math.PI) : 0;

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
      const order = m.structure.animOrder ?? 0;

      // Reset animated material baseline safely when inactive
      let glowCol: THREE.Color | null = null;
      let glowInt = 0;

      if (animationActive || retract > 0.01) {
        if (animId === 'breathing' && animationActive) {
          if (role === 'sternum') {
            dy += sin01 * 0.035;
            dz += sin01 * 0.055;
          } else if (role === 'rib' || role === 'cartilage') {
            const ribFactor = Math.min(1, Math.max(0.25, m.ribIndex / 9));
            dx += m.sideSign * sin01 * 0.055 * ribFactor;
            dy += sin01 * 0.028 * (1.1 - ribFactor * 0.35);
            dz += sin01 * 0.048 * (role === 'cartilage' ? 1.15 : 0.72);
            rz += m.sideSign * sin01 * 0.048 * ribFactor;
          } else if (role === 'diaphragm-dome') {
            dy -= sin01 * 0.095 * invS;
            sx *= 1 + sin01 * 0.035;
            sz *= 1 + sin01 * 0.035;
            sy *= 1 - sin01 * 0.045;
            glowCol = GLOW_TEAL;
            glowInt = sin01 * 0.22;
          } else if (role === 'lung-lobe') {
            const f = 1 + sin01 * 0.05;
            sx *= f; sy *= 1 + sin01 * 0.04; sz *= f;
            glowCol = GLOW_TEAL;
            glowInt = sin01 * 0.14;
          } else if (role === 'gi-segment') {
            sx *= 1 - sin01 * 0.035; sz *= 1 - sin01 * 0.035;
            glowCol = GLOW_GOLD;
            glowInt = sin01 * 0.2;
          } else if (role === 'artery' || role === 'vein') {
            glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
            glowInt = sin01 * 0.2;
          }
        } else if (animId === 'heartbeat' && animationActive) {
          if (role === 'atrium') {
            const f = 1 - atrialBeat * 0.075;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_WARM;
            glowInt = atrialBeat * 0.24;
          } else if (role === 'ventricle') {
            const f = 1 - ventBeat * 0.088;
            sx *= f; sy *= 1 - ventBeat * 0.055; sz *= f;
            rz += ventBeat * 0.035;
            glowCol = GLOW_WARM;
            glowInt = ventBeat * 0.3;
          } else if (role === 'great-vessel') {
            const f = 1 + vesselPulse * 0.032;
            sx *= f; sz *= f;
            glowCol = GLOW_WARM;
            glowInt = vesselPulse * 0.16;
          }
        } else if (animId === 'ventilation' && animationActive) {
          if (role === 'lung-lobe') {
            const f = 1 + sin01 * 0.068;
            sx *= f; sy *= 1 + sin01 * 0.055; sz *= f;
            glowCol = GLOW_TEAL;
            glowInt = sin01 * 0.14;
          } else if (role === 'airway') {
            const f = 1 + sin01 * 0.028;
            sx *= f; sz *= f;
            glowCol = GLOW_BLUE;
            glowInt = sin01 * 0.12;
          }
        } else if (animId === 'reveal-brain') {
          if (role === 'left-cortex') {
            dx -= retract * 0.55 * invS;
            dy += retract * 0.08 * invS;
            if (m.canAnimateEmissive) {
              m.material.transparent = retract > 0.02 || m.baseTransparent;
              m.material.opacity = THREE.MathUtils.lerp(m.baseOpacity, 0.12, retract);
              m.material.depthWrite = retract < 0.05 ? m.baseDepthWrite : false;
            }
          } else if (animationActive && m.structure.regionKey !== 'lobulos') {
            glowCol = m.structure.regionKey === 'ventriculos' ? GLOW_BLUE : GLOW_VIOLET;
            glowInt = 0.08 + sin01 * 0.14;
          }
        } else if (animId === 'muscle-contraction' && animationActive) {
          const wAg = (Math.sin(ph) + 1) * 0.5;
          const wAnt = (Math.sin(ph + Math.PI) + 1) * 0.5;
          if (role === 'muscle-respiratory') {
            dy -= wAg * 0.025 * invS;
            sx *= 1 + wAg * 0.03; sz *= 1 + wAg * 0.03;
            glowCol = GLOW_TEAL; glowInt = wAg * 0.18;
          } else if (role === 'muscle-agonist') {
            sx *= 1 + wAg * 0.045; sz *= 1 + wAg * 0.045; sy *= 1 - wAg * 0.025;
            glowCol = GLOW_WARM; glowInt = wAg * 0.22;
          } else if (role === 'muscle-antagonist') {
            sx *= 1 + wAnt * 0.045; sz *= 1 + wAnt * 0.045; sy *= 1 - wAnt * 0.025;
            glowCol = GLOW_GOLD; glowInt = wAnt * 0.18;
          } else if (role === 'joint-ligament') {
            const w = Math.max(0, Math.sin(ph - order * 0.35));
            sx *= 1 + w * 0.025; sz *= 1 + w * 0.025;
            glowCol = GLOW_GOLD; glowInt = w * 0.24;
          }
        } else if (animId === 'pulse-wave' && animationActive) {
          if (role === 'artery') {
            const wave = Math.max(0, Math.sin(ph - order * 0.72));
            sx *= 1 + wave * 0.045; sz *= 1 + wave * 0.045;
            glowCol = GLOW_WARM; glowInt = wave * 0.32;
          } else if (role === 'vein') {
            const wave = (Math.sin(ph * 0.5 + Math.PI) + 1) * 0.5;
            glowCol = GLOW_BLUE; glowInt = wave * 0.14;
          }
        } else if (animId === 'neural-impulse' && animationActive) {
          if (role === 'cord' || role === 'nerve-root') {
            const w = Math.max(0, Math.sin(ph - order * 0.55));
            const pulse = w * w;
            sx *= 1 + pulse * 0.02; sz *= 1 + pulse * 0.02;
            glowCol = GLOW_GOLD; glowInt = 0.06 + pulse * 0.42;
          }
        } else if (animId === 'phonation' && animationActive) {
          if (role === 'vocal-fold') {
            dx += Math.sin(ph * 2.5) * 0.015 * invS;
            sx *= 1 + Math.sin(ph * 2.0) * 0.04;
            glowCol = GLOW_GOLD; glowInt = 0.15 + sin01 * 0.22;
          } else if (role === 'larynx-muscle') {
            const w = (Math.sin(ph * 0.4) + 1) * 0.5;
            sx *= 1 + w * 0.03; sz *= 1 + w * 0.03;
            glowCol = GLOW_WARM; glowInt = w * 0.18;
          }
        } else if (animId === 'airflow' && animationActive) {
          if (role === 'airway' || role === 'sinus' || role === 'nerve-root') {
            const w = Math.max(0, Math.sin(ph - order * 0.85));
            glowCol = role === 'nerve-root' ? GLOW_GOLD : GLOW_TEAL;
            glowInt = w * 0.3;
          }
        } else if (animId === 'peristalsis' && animationActive) {
          if (role === 'gi-segment') {
            const w = Math.max(0, Math.sin(ph - order * 0.9));
            const squeeze = 1 - w * 0.065;
            sx *= squeeze; sz *= squeeze;
            glowCol = GLOW_WARM; glowInt = w * 0.26;
          } else if (role === 'artery') {
            glowCol = GLOW_WARM; glowInt = sin01 * 0.18;
          }
        } else if (animId === 'swallowing' && animationActive) {
          if (role === 'gi-segment') {
            if (system.id === 'dientes') {
              const bite = Math.max(0, Math.sin(ph));
              dy += (order % 2 === 0 ? -1 : 1) * bite * 0.018 * invS;
              glowCol = GLOW_GOLD; glowInt = bite * 0.22;
            } else {
              const w = Math.max(0, Math.sin(ph - order * 0.72));
              const squeeze = 1 - w * 0.055;
              sx *= squeeze; sz *= squeeze;
              glowCol = GLOW_WARM; glowInt = w * 0.28;
            }
          } else if (role === 'salivary-duct') {
            const w = Math.max(0, Math.sin(ph - order * 0.5));
            glowCol = GLOW_TEAL; glowInt = w * 0.32;
          } else if (role === 'nerve-root') {
            const w = Math.max(0, Math.sin(ph - order * 0.6));
            glowCol = GLOW_GOLD; glowInt = w * 0.3;
          } else if (role === 'artery' || role === 'vein') {
            glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
            glowInt = sin01 * 0.2;
          }
        } else if (animId === 'hepato-flow' && animationActive) {
          if (role === 'gland') {
            const f = 1 + sin01 * 0.025;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_WARM; glowInt = sin01 * 0.1;
          } else if (role === 'duct' || role === 'salivary-duct') {
            const w = Math.max(0, Math.sin(ph + Math.PI - order * 0.6));
            glowCol = role === 'salivary-duct' || system.id === 'salivales' ? GLOW_TEAL : GLOW_BILE;
            glowInt = w * 0.34;
          } else if (role === 'artery' || role === 'vein') {
            const w = Math.max(0, Math.sin(ph - order * 0.65));
            glowCol = role === 'artery' ? GLOW_WARM : GLOW_VIOLET;
            glowInt = w * 0.26;
          }
        } else if (animId === 'renal-flow' && animationActive) {
          if (role === 'kidney') {
            const f = 1 + Math.max(0, Math.sin(ph)) * 0.032;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_WARM; glowInt = Math.max(0, Math.sin(ph)) * 0.18;
          } else if (role === 'ureter') {
            const w = Math.max(0, Math.sin(ph - 1.1));
            sx *= 1 - w * 0.06; sz *= 1 - w * 0.06;
            glowCol = GLOW_GOLD; glowInt = w * 0.3;
          } else if (role === 'artery') {
            glowCol = GLOW_WARM; glowInt = Math.max(0, Math.sin(ph + 0.5)) * 0.28;
          }
        } else if (animId === 'bladder-cycle' && animationActive) {
          if (role === 'bladder') {
            const f = 1 + (sin01 - 0.5) * 0.14;
            sx *= f; sy *= 1 + (sin01 - 0.5) * 0.12; sz *= f;
            glowCol = GLOW_GOLD; glowInt = sin01 * 0.14;
          } else if (role === 'ureter') {
            glowCol = GLOW_GOLD; glowInt = (1 - sin01) * 0.24;
          } else if (role === 'duct') {
            glowCol = GLOW_TEAL; glowInt = (1 - sin01) * 0.28;
          }
        } else if (animId === 'endocrine-pulse' && animationActive) {
          if (role === 'gland') {
            const f = 1 + sin01 * 0.035;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_GOLD; glowInt = sin01 * 0.18;
          } else if (role === 'artery' || role === 'vein') {
            glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
            glowInt = sin01 * 0.25;
          } else if (role === 'nerve-root') {
            glowCol = GLOW_GOLD; glowInt = sin01 * 0.24;
          }
        } else if (animId === 'lymph-flow') {
          if (role === 'capsule' && system.id === 'ganglio') {
            dz += retract * 0.48 * invS;
            if (m.canAnimateEmissive) {
              m.material.transparent = retract > 0.02 || m.baseTransparent;
              m.material.opacity = THREE.MathUtils.lerp(m.baseOpacity, 0.12, retract);
              m.material.depthWrite = retract < 0.05 ? m.baseDepthWrite : false;
            }
          } else if (animationActive && (role === 'lymph-node-zone' || role === 'artery' || role === 'vein')) {
            const w = Math.max(0, Math.sin(ph - order * 0.85));
            glowCol = role === 'artery' ? GLOW_WARM : role === 'vein' ? GLOW_BLUE : GLOW_VIOLET;
            glowInt = 0.05 + w * 0.34;
          }
        } else if (animId === 'eye-reflex' && animationActive) {
          if (role === 'iris') {
            const f = 1 - sin01 * 0.06;
            sx *= f; sy *= f;
            glowCol = GLOW_BLUE; glowInt = sin01 * 0.18;
          } else if (role === 'lens') {
            const f = 1 + sin01 * 0.08;
            sz *= f;
            glowCol = GLOW_TEAL; glowInt = sin01 * 0.22;
          } else if (role === 'eye-muscle') {
            const w = Math.sin(ph * 0.8);
            const isLat = m.structure.meshId.includes('lateral');
            const factor = isLat ? Math.max(0, w) : Math.max(0, -w);
            sx *= 1 + factor * 0.035;
            glowCol = GLOW_WARM; glowInt = factor * 0.22;
          } else if (role === 'nerve-root') {
            glowCol = GLOW_GOLD; glowInt = 0.08 + sin01 * 0.2;
          }
        } else if (animId === 'auditory-wave' && animationActive) {
          if (role === 'tympanum') {
            dx += Math.sin(ph * 3.0) * 0.018 * invS;
            glowCol = GLOW_GOLD; glowInt = Math.max(0, Math.sin(ph)) * 0.3;
          } else if (role === 'ossicle') {
            const w = Math.max(0, Math.sin(ph - order * 0.55));
            dx += Math.sin(ph * 3.0 - order * 0.4) * 0.012 * invS;
            glowCol = GLOW_GOLD; glowInt = w * 0.3;
          } else if (role === 'cochlea' || role === 'nerve-root') {
            const w = Math.max(0, Math.sin(ph - order * 0.7));
            glowCol = role === 'cochlea' ? GLOW_TEAL : GLOW_GOLD;
            glowInt = 0.05 + w * 0.34;
          }
        } else if (animId === 'thermoregulation' && animationActive) {
          if (role === 'skin-vessel') {
            const f = 1 + sin01 * 0.06;
            sx *= f; sz *= f;
            glowCol = m.structure.meshId === 'arteries' ? GLOW_WARM : GLOW_BLUE;
            glowInt = sin01 * 0.32;
          } else if (role === 'skin-appendage') {
            const f = 1 + sin01 * 0.05;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_TEAL; glowInt = sin01 * 0.24;
          } else if (role === 'nerve-root') {
            glowCol = GLOW_GOLD; glowInt = sin01 * 0.2;
          }
        } else if (animId === 'pelvic-perfusion' && animationActive) {
          if (role === 'artery' || role === 'vein') {
            const w = Math.max(0, Math.sin(ph - order * 0.65));
            glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
            glowInt = w * 0.28;
          } else if (role === 'uterus-organ' || role === 'gland') {
            const f = 1 + sin01 * 0.022;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_WARM; glowInt = sin01 * 0.1;
          } else if (role === 'duct') {
            const w = Math.max(0, Math.sin(ph - order * 0.7));
            glowCol = GLOW_GOLD; glowInt = w * 0.22;
          }
        } else if (animId === 'cellular-activity' && animationActive) {
          if (role === 'organelle') {
            const w = (Math.sin(ph - order * 0.65) + 1) * 0.5;
            const f = 1 + w * 0.042;
            sx *= f; sy *= f; sz *= f;
            glowCol = order % 3 === 0 ? GLOW_VIOLET : order % 3 === 1 ? GLOW_TEAL : GLOW_GOLD;
            glowInt = 0.06 + w * 0.26;
          } else if (role === 'artery' || role === 'vein' || role === 'duct') {
            const w = Math.max(0, Math.sin(ph - order * 0.65));
            glowCol = role === 'artery' ? GLOW_WARM : role === 'vein' ? GLOW_BLUE : GLOW_BILE;
            glowInt = w * 0.3;
          }
        } else if (animId === 'placental-exchange' && animationActive) {
          if (role === 'placental-vessel') {
            const w = Math.max(0, Math.sin(ph - order * 0.75));
            sx *= 1 + w * 0.032; sz *= 1 + w * 0.032;
            glowCol = order % 2 === 0 ? GLOW_WARM : GLOW_BLUE;
            glowInt = 0.05 + w * 0.3;
          } else if (role === 'gland') {
            const f = 1 + sin01 * 0.038;
            sx *= f; sy *= f; sz *= f;
            glowCol = GLOW_GOLD; glowInt = sin01 * 0.22;
          } else if (role === 'duct') {
            const w = Math.max(0, Math.sin(ph - order * 0.65));
            sx *= 1 + w * 0.03; sz *= 1 + w * 0.03;
            glowCol = GLOW_TEAL; glowInt = w * 0.32;
          }
        }
      }

      // Restore retracted material transparency cleanly if retract reaches 0
      if (isRetractMode && (role === 'left-cortex' || role === 'capsule') && retract <= 0.01 && m.canAnimateEmissive) {
        m.material.transparent = m.baseTransparent;
        m.material.opacity = m.baseOpacity;
        m.material.depthWrite = m.baseDepthWrite;
      }

      applyCenteredScale(m.mesh, m.basePos, m.localCenter, dx, dy, dz, sx, sy, sz);
      m.mesh.rotation.set(rx, ry, rz);

      if (quizHighlightId && m.structure.id === quizHighlightId) {
        m.material.emissiveIntensity = 0.28 + (Math.sin(pulseRef.current) + 1) * 0.3;
      } else if (m.canAnimateEmissive) {
        if (glowCol && glowInt > 0.002) {
          m.material.emissive.copy(glowCol);
          m.material.emissiveIntensity = glowInt;
        } else {
          m.material.emissive.copy(m.baseEmissive);
          m.material.emissiveIntensity = m.baseEmissiveInt;
        }
      }
    }
  });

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
      <ambientLight intensity={darkTheme ? 0.46 : 0.72} color={darkTheme ? '#f5e8d6' : '#fffaf2'} />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={darkTheme ? 1.75 : 1.55} color="#fff4e2" />
      <directionalLight position={[-5, 2.5, 3]} intensity={darkTheme ? 0.56 : 0.66} color={darkTheme ? '#9bb0c4' : '#ebe5dc'} />
      <directionalLight position={[0, 3.5, -5.5]} intensity={darkTheme ? 1.15 : 0.72} color="#fde6c4" />
      <directionalLight position={[0, -4, 3]} intensity={0.28} color="#c2b29f" />

      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        <Lightformer form="ring" intensity={1.35} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#fff7eb" />
        <Lightformer form="rect" intensity={1.75} position={[6, 2, 5]} rotation={[0, -Math.PI / 4, 0]} scale={[6, 8, 1]} color="#fde6c4" />
        <Lightformer form="rect" intensity={0.95} position={[-6, 1.5, -4]} rotation={[0, Math.PI * 0.75, 0]} scale={[6, 8, 1]} color="#efe5d5" />
      </Environment>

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
  animationSpeed: number;
  darkTheme: boolean;
  suppressHover: boolean;
  quizHighlightId: string | null;
  quizFlash: { structureId: string; correct: boolean } | null;
  tourHighlightIds: Set<string>;
  activeCameraGoal: { position: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  focusRequest: { structureId: string; nonce: number } | null;
  onSelect: (structureId: string) => void;
  onHover: (payload: HoverPayload | null) => void;
  onAnimationPhase?: (phase: string | null) => void;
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
            animationSpeed={props.animationSpeed}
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
            onAnimationPhase={props.onAnimationPhase}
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
