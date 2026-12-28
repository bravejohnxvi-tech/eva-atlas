import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BONE_BY_ID } from '../data/skeletal/bones';
import type { CameraPreset, CutPlaneAxis, DisplayMode } from '../data/skeletal/types';

export interface CutPlaneState {
  axis: CutPlaneAxis;
  position: number; // -1..1 normalized within axis range
  flipped: boolean;
}

export interface HoverPayload {
  boneId: string;
  x: number;
  y: number;
}

interface SkeletonSceneProps {
  selectedBoneId: string | null;
  hoveredBoneId: string | null;
  hiddenIds: Set<string>;
  displayMode: DisplayMode;
  showArticulations: boolean;
  explodeAmount: number;
  cutPlane: CutPlaneState;
  breathingActive: boolean;
  darkTheme: boolean;
  suppressHover: boolean;
  quizHighlightBoneId: string | null;
  quizFlash: { boneId: string; correct: boolean } | null;
  tourHighlightIds: Set<string>;
  activeCameraGoal: { position: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  focusBoneRequest: { boneId: string; nonce: number } | null;
  onSelectBone: (boneId: string) => void;
  onHoverBone: (payload: HoverPayload | null) => void;
  onLoadProgress: (pct: number) => void;
  onLoadComplete: (boundsMap: Record<string, { center: [number, number, number]; radius: number }>) => void;
  onLoadError: (msg: string) => void;
}

const REGION_BASE_EXPLODE: Record<string, THREE.Vector3> = {
  craneo: new THREE.Vector3(0, 0.42, 0),
  columna: new THREE.Vector3(0, 0.0, -0.25),
  torax: new THREE.Vector3(0, 0.08, 0.2),
  'miembro-superior': new THREE.Vector3(0, 0, 0),
  'pelvis-miembro-inferior': new THREE.Vector3(0, -0.25, 0),
};

const CUT_RANGES: Record<Exclude<CutPlaneAxis, 'none'>, { min: number; max: number }> = {
  sagital: { min: -0.85, max: 0.85 },
  coronal: { min: -0.55, max: 0.55 },
  transversal: { min: -2.05, max: 2.05 },
};

const POSTERIOR_SUBGROUPS = new Set([
  'Columna cervical',
  'Columna torácica',
  'Columna lumbar',
  'Sacro',
  'Discos intervertebrales',
]);

const POSTERIOR_IDS = new Set([
  'occipital-bone',
  'right-scapula',
  'left-scapula',
  'right-calcaneus',
  'left-calcaneus',
]);

interface MeshMeta {
  mesh: THREE.Mesh;
  boneId: string;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  worldCenter: THREE.Vector3;
  regionCenter: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseColor: THREE.Color;
  material: THREE.MeshStandardMaterial;
  ribIndex: number;
  sideSign: number;
  isRib: boolean;
  isCostalCartilage: boolean;
  isSternum: boolean;
}

function getRibNumber(id: string): number {
  const words = [
    'first',
    'second',
    'third',
    'fourth',
    'fifth',
    'sixth',
    'seventh',
    'eighth',
    'ninth',
    'tenth',
    'eleventh',
    'twelfth',
  ];
  for (let i = 0; i < words.length; i++) {
    if (id.includes(`-${words[i]}-`)) return i + 1;
  }
  if (id.includes('lower-costal-cartilages')) return 9;
  return 0;
}

const SkeletonInner: React.FC<SkeletonSceneProps> = ({
  selectedBoneId,
  hoveredBoneId,
  hiddenIds,
  displayMode,
  showArticulations,
  explodeAmount,
  cutPlane,
  breathingActive,
  darkTheme,
  suppressHover,
  quizHighlightBoneId,
  quizFlash,
  tourHighlightIds,
  activeCameraGoal,
  focusBoneRequest,
  onSelectBone,
  onHoverBone,
  onLoadProgress,
  onLoadComplete,
  onLoadError,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const rootGroupRef = useRef<THREE.Group>(null);
  const [sceneRoot, setSceneRoot] = useState<THREE.Object3D | null>(null);
  const metasRef = useRef<MeshMeta[]>([]);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(0, 0.15, 6.2),
    target: new THREE.Vector3(0, 0, 0),
    active: false,
  });

  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100), []);
  const currentExplodeRef = useRef(0);
  const breathPhaseRef = useRef(0);
  const pulseRef = useRef(0);

  // Load GLB once with local MeshoptDecoder
  useEffect(() => {
    let cancelled = false;
    let loadedRoot: THREE.Object3D | null = null;

    async function load() {
      try {
        await MeshoptDecoder.ready;
        if (cancelled) return;

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        loader.load(
          '/models/skeleton.glb',
          (gltf) => {
            if (cancelled) return;
            loadedRoot = gltf.scene;
            loadedRoot.updateMatrixWorld(true);

            const regionBoxes: Record<string, THREE.Box3> = {};
            const collected: MeshMeta[] = [];
            const boundsMap: Record<string, { center: [number, number, number]; radius: number }> = {};

            loadedRoot.traverse((obj) => {
              if (!(obj as THREE.Mesh).isMesh) return;
              const mesh = obj as THREE.Mesh;
              const rawId =
                (mesh.userData && typeof mesh.userData.structureId === 'string'
                  ? mesh.userData.structureId
                  : null) ||
                mesh.name ||
                mesh.parent?.name ||
                '';
              const bone = BONE_BY_ID[rawId];
              const boneId = bone ? bone.id : rawId;

              const worldBox = new THREE.Box3().setFromObject(mesh);
              const worldCenter = new THREE.Vector3();
              const size = new THREE.Vector3();
              worldBox.getCenter(worldCenter);
              worldBox.getSize(size);
              const radius = Math.max(0.06, size.length() * 0.5);
              boundsMap[boneId] = {
                center: [worldCenter.x, worldCenter.y, worldCenter.z],
                radius,
              };

              if (bone) {
                const rKey =
                  bone.region === 'miembro-superior'
                    ? `${bone.region}-${bone.laterality}`
                    : bone.region === 'pelvis-miembro-inferior'
                      ? `${bone.region}-${bone.laterality}`
                      : bone.region;
                if (!regionBoxes[rKey]) regionBoxes[rKey] = new THREE.Box3();
                regionBoxes[rKey].expandByPoint(worldCenter);
              }

              // Choose warm museum atelier anatomical base tint
              let baseHex = '#e6dac4';
              let roughness = 0.54;
              let metalness = 0.03;
              if (bone?.subgroup === 'Cartílagos costales') {
                baseHex = '#8eb5ac';
                roughness = 0.42;
              } else if (bone?.subgroup === 'Discos intervertebrales') {
                baseHex = '#7790a6';
                roughness = 0.48;
              }

              const mat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(baseHex),
                roughness,
                metalness,
                side: THREE.FrontSide,
                clipShadows: true,
              });

              mesh.material = mat;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              mesh.userData.boneId = boneId;

              const isRib = bone?.subgroup === 'Costillas';
              const isCostalCartilage = bone?.subgroup === 'Cartílagos costales';
              const isSternum = bone?.subgroup === 'Esternón';
              const sideSign = boneId.startsWith('right-') ? -1 : boneId.startsWith('left-') ? 1 : 0;

              collected.push({
                mesh,
                boneId,
                basePos: mesh.position.clone(),
                baseRot: mesh.rotation.clone(),
                worldCenter,
                regionCenter: new THREE.Vector3(),
                explodeDir: new THREE.Vector3(),
                baseColor: new THREE.Color(baseHex),
                material: mat,
                ribIndex: getRibNumber(boneId),
                sideSign,
                isRib,
                isCostalCartilage,
                isSternum,
              });
            });

            // Compute regional explode centers & radial vectors
            for (const m of collected) {
              const bone = BONE_BY_ID[m.boneId];
              const rKey = bone
                ? bone.region === 'miembro-superior' || bone.region === 'pelvis-miembro-inferior'
                  ? `${bone.region}-${bone.laterality}`
                  : bone.region
                : 'torax';
              const rBox = regionBoxes[rKey];
              if (rBox) {
                rBox.getCenter(m.regionCenter);
              }
              const dir = m.worldCenter.clone().sub(m.regionCenter);
              if (bone?.region === 'craneo') {
                dir.multiplyScalar(1.35);
                dir.add(REGION_BASE_EXPLODE.craneo);
              } else if (bone?.region === 'torax') {
                dir.multiplyScalar(0.95);
                if (m.isSternum) dir.z += 0.35;
                dir.add(REGION_BASE_EXPLODE.torax);
              } else if (bone?.region === 'columna') {
                dir.multiplyScalar(0.5);
                dir.y = (m.worldCenter.y - 0.6) * 0.45;
                dir.add(REGION_BASE_EXPLODE.columna);
              } else if (bone?.region === 'miembro-superior') {
                dir.multiplyScalar(0.6);
                dir.x += m.sideSign * 0.28;
              } else if (bone?.region === 'pelvis-miembro-inferior') {
                dir.multiplyScalar(0.42);
                dir.x += m.sideSign * 0.14;
                dir.add(REGION_BASE_EXPLODE['pelvis-miembro-inferior']);
              }
              m.explodeDir.copy(dir);
            }

            metasRef.current = collected;
            setSceneRoot(loadedRoot);
            onLoadProgress(100);
            onLoadComplete(boundsMap);
          },
          (evt) => {
            if (cancelled) return;
            if (evt.total > 0) {
              onLoadProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
            }
          },
          (err) => {
            if (cancelled) return;
            console.error('Error cargando skeleton.glb:', err);
            onLoadError('No se pudo cargar el modelo 3D del esqueleto. Verifica tu conexión y recarga la página.');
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
      for (const m of metasRef.current) {
        m.material.dispose();
        m.mesh.geometry?.dispose();
      }
      metasRef.current = [];
      loadedRoot = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update camera goal from preset request
  useEffect(() => {
    if (!activeCameraGoal) return;
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...activeCameraGoal.position),
      target: new THREE.Vector3(...activeCameraGoal.target),
      active: true,
    };
  }, [activeCameraGoal]);

  // Update camera goal when focusing a single bone
  useEffect(() => {
    if (!focusBoneRequest || metasRef.current.length === 0) return;
    const meta = metasRef.current.find((m) => m.boneId === focusBoneRequest.boneId);
    if (!meta) return;
    const bone = BONE_BY_ID[meta.boneId];
    const box = new THREE.Box3().setFromObject(meta.mesh);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(0.14, size.length() * 0.5);
    const dist = Math.max(0.65, Math.min(3.8, radius * 3.1));

    const isPosterior =
      POSTERIOR_IDS.has(meta.boneId) || (bone ? POSTERIOR_SUBGROUPS.has(bone.subgroup) : false);
    const offset = isPosterior
      ? new THREE.Vector3(dist * 0.25, radius * 0.35, -dist)
      : new THREE.Vector3(dist * 0.25, radius * 0.28, dist);

    cameraGoalRef.current = {
      pos: center.clone().add(offset),
      target: center,
      active: true,
    };
  }, [focusBoneRequest]);

  // Compute cutting plane normal & constant
  const cutPlaneActive = cutPlane.axis !== 'none';
  useEffect(() => {
    if (cutPlane.axis === 'none') {
      clipPlane.set(new THREE.Vector3(0, -1, 0), 100);
      return;
    }
    const range = CUT_RANGES[cutPlane.axis];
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
  }, [cutPlane, clipPlane]);

  // Active articulating set
  const articulatingSet = useMemo(() => {
    const set = new Set<string>();
    const activeId = selectedBoneId;
    if (showArticulations && activeId && BONE_BY_ID[activeId]) {
      for (const a of BONE_BY_ID[activeId].articulations) set.add(a);
    }
    return set;
  }, [selectedBoneId, showArticulations]);

  // Apply material state whenever selection/visibility/mode/plane/theme changes
  useEffect(() => {
    const hasSelection = Boolean(selectedBoneId);
    const hasQuizTarget = Boolean(quizHighlightBoneId);
    const hasTourHighlights = tourHighlightIds.size > 0;
    const useGhostContext = displayMode === 'xray' || ((hasSelection || hasQuizTarget || hasTourHighlights) && displayMode === 'normal');

    const boneTintFactor = darkTheme ? 1.0 : 0.93;
    const selectedColor = new THREE.Color(darkTheme ? '#e07259' : '#c2543e');
    const articulateColor = new THREE.Color(darkTheme ? '#d4a03e' : '#b8862d');
    const hoverColor = new THREE.Color(darkTheme ? '#e5957e' : '#d4745c');
    const tourColor = new THREE.Color(darkTheme ? '#d49048' : '#b87638');
    const correctColor = new THREE.Color('#2f7d64');
    const wrongColor = new THREE.Color('#c84b4b');

    for (const m of metasRef.current) {
      const mat = m.material;
      const isHidden = hiddenIds.has(m.boneId);
      const isSelected = m.boneId === selectedBoneId;
      const isQuizTarget = m.boneId === quizHighlightBoneId;
      const isArticulating = articulatingSet.has(m.boneId);
      const isTour = tourHighlightIds.has(m.boneId);
      const isHovered = !suppressHover && m.boneId === hoveredBoneId;
      const isFlash = quizFlash && quizFlash.boneId === m.boneId;

      if (isHidden) {
        m.mesh.visible = false;
        continue;
      }

      if (displayMode === 'isolate' && (hasSelection || hasQuizTarget)) {
        const keep = isSelected || isQuizTarget || (showArticulations && isArticulating);
        m.mesh.visible = keep;
      } else {
        m.mesh.visible = true;
      }

      // Clipping planes
      mat.clippingPlanes = cutPlaneActive ? [clipPlane] : [];
      mat.side = cutPlaneActive ? THREE.DoubleSide : THREE.FrontSide;

      // Reset base color
      const baseCol = m.baseColor.clone().multiplyScalar(boneTintFactor);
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
        mat.color.copy(baseCol).lerp(selectedColor, 0.58);
        mat.emissive.copy(selectedColor);
        mat.emissiveIntensity = darkTheme ? 0.3 : 0.22;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isArticulating) {
        mat.color.copy(baseCol).lerp(articulateColor, 0.54);
        mat.emissive.copy(articulateColor);
        mat.emissiveIntensity = darkTheme ? 0.24 : 0.16;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isTour) {
        mat.color.copy(baseCol).lerp(tourColor, 0.46);
        mat.emissive.copy(tourColor);
        mat.emissiveIntensity = darkTheme ? 0.22 : 0.15;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (isHovered && (!useGhostContext || displayMode === 'normal')) {
        mat.color.copy(baseCol).lerp(hoverColor, 0.34);
        mat.emissive.copy(hoverColor);
        mat.emissiveIntensity = darkTheme ? 0.16 : 0.12;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      } else if (displayMode === 'xray') {
        mat.color.copy(baseCol);
        mat.transparent = true;
        mat.opacity = isHovered ? 0.48 : darkTheme ? 0.17 : 0.24;
        mat.depthWrite = false;
      } else if ((hasSelection || hasQuizTarget || hasTourHighlights) && displayMode === 'normal') {
        mat.color.copy(baseCol);
        mat.transparent = true;
        mat.opacity = isHovered ? 0.52 : darkTheme ? 0.19 : 0.25;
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
    sceneRoot,
    selectedBoneId,
    hoveredBoneId,
    hiddenIds,
    displayMode,
    showArticulations,
    articulatingSet,
    cutPlaneActive,
    clipPlane,
    darkTheme,
    suppressHover,
    quizHighlightBoneId,
    quizFlash,
    tourHighlightIds,
  ]);

  // Animation loop: camera lerp, explode view, breathing kinematics, quiz pulse
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Camera transition
    if (cameraGoalRef.current.active && controlsRef.current) {
      const lerpAlpha = 1 - Math.exp(-dt * 6.5);
      camera.position.lerp(cameraGoalRef.current.pos, lerpAlpha);
      controlsRef.current.target.lerp(cameraGoalRef.current.target, lerpAlpha);
      controlsRef.current.update();
      if (
        camera.position.distanceTo(cameraGoalRef.current.pos) < 0.015 &&
        controlsRef.current.target.distanceTo(cameraGoalRef.current.target) < 0.015
      ) {
        cameraGoalRef.current.active = false;
      }
    }

    // Smoothly interpolate explode factor
    currentExplodeRef.current = THREE.MathUtils.lerp(
      currentExplodeRef.current,
      explodeAmount,
      1 - Math.exp(-dt * 9)
    );

    // Breathing phase (~14 breaths/min)
    if (breathingActive) {
      breathPhaseRef.current += dt * 1.45;
    } else {
      breathPhaseRef.current = THREE.MathUtils.lerp(breathPhaseRef.current, 0, 1 - Math.exp(-dt * 5));
    }
    const breathWave = breathingActive ? (Math.sin(breathPhaseRef.current) + 1) * 0.5 : 0;

    // Pulse quiz target
    if (quizHighlightBoneId) {
      pulseRef.current += dt * 4.2;
    }

    const exp = currentExplodeRef.current;

    for (const m of metasRef.current) {
      let dx = m.explodeDir.x * exp;
      let dy = m.explodeDir.y * exp;
      let dz = m.explodeDir.z * exp;
      let rx = m.baseRot.x;
      let ry = m.baseRot.y;
      let rz = m.baseRot.z;

      if (breathWave > 0.0005 && (m.isRib || m.isCostalCartilage || m.isSternum)) {
        if (m.isSternum) {
          // Pump-handle anterior/superior elevation
          dy += breathWave * 0.035;
          dz += breathWave * 0.055;
        } else {
          // Bucket-handle lateral widening + slight anterior/superior lift
          const ribFactor = Math.min(1, Math.max(0.25, m.ribIndex / 9));
          dx += m.sideSign * breathWave * 0.052 * ribFactor;
          dy += breathWave * 0.026 * (1.1 - ribFactor * 0.35);
          dz += breathWave * 0.044 * (m.isCostalCartilage ? 1.15 : 0.72);
          rz += m.sideSign * breathWave * 0.045 * ribFactor;
        }
      }

      // Compute in local space directly from basePos + delta (skeleton root is identity scaled)
      m.mesh.position.set(m.basePos.x + dx, m.basePos.y + dy, m.basePos.z + dz);
      m.mesh.rotation.set(rx, ry, rz);

      if (quizHighlightBoneId && m.boneId === quizHighlightBoneId) {
        m.material.emissiveIntensity = 0.32 + (Math.sin(pulseRef.current) + 1) * 0.32;
      }
    }
  });

  // Visual plane helper position
  const cutVisualTransform = useMemo(() => {
    if (cutPlane.axis === 'none') return null;
    const range = CUT_RANGES[cutPlane.axis];
    const t = (cutPlane.position + 1) / 2;
    const coord = range.min + t * (range.max - range.min);
    if (cutPlane.axis === 'sagital') {
      return {
        position: [coord, 0, 0] as [number, number, number],
        rotation: [0, Math.PI / 2, 0] as [number, number, number],
        size: [2.2, 4.6] as [number, number],
      };
    }
    if (cutPlane.axis === 'coronal') {
      return {
        position: [0, 0, coord] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        size: [2.2, 4.6] as [number, number],
      };
    }
    return {
      position: [0, coord, 0] as [number, number, number],
      rotation: [Math.PI / 2, 0, 0] as [number, number, number],
      size: [2.2, 2.2] as [number, number],
    };
  }, [cutPlane]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const down = pointerDownPos.current;
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist > 6) return;
    }
    const boneId = e.object.userData?.boneId as string | undefined;
    if (boneId && BONE_BY_ID[boneId] && e.object.visible) {
      onSelectBone(boneId);
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const boneId = e.object.userData?.boneId as string | undefined;
    if (boneId && BONE_BY_ID[boneId] && e.object.visible) {
      document.body.style.cursor = 'pointer';
      if (!suppressHover) {
        onHoverBone({ boneId, x: e.clientX, y: e.clientY });
      }
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
    onHoverBone(null);
  };

  return (
    <>
      {/* Warm sculptural 3-point museum lighting */}
      <ambientLight intensity={darkTheme ? 0.42 : 0.68} color={darkTheme ? '#f5e8d6' : '#fffaf2'} />
      <directionalLight
        position={[4.5, 6.5, 5.5]}
        intensity={darkTheme ? 1.75 : 1.55}
        color="#fff4e2"
      />
      <directionalLight
        position={[-5, 2.5, 3]}
        intensity={darkTheme ? 0.52 : 0.65}
        color={darkTheme ? '#9bb0c4' : '#ebe5dc'}
      />
      <directionalLight
        position={[0, 3.5, -5.5]}
        intensity={darkTheme ? 1.1 : 0.72}
        color="#fde6c4"
      />
      <directionalLight position={[0, -4, 3]} intensity={0.28} color="#c2b29f" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="ring" intensity={1.35} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#fff7eb" />
        <Lightformer form="rect" intensity={1.75} position={[6, 2, 5]} rotation={[0, -Math.PI / 4, 0]} scale={[6, 8, 1]} color="#fde6c4" />
        <Lightformer form="rect" intensity={0.95} position={[-6, 1.5, -4]} rotation={[0, Math.PI * 0.75, 0]} scale={[6, 8, 1]} color="#efe5d5" />
      </Environment>

      {/* Soft grounded studio shadow replacing the technical grid */}
      <ContactShadows
        position={[0, -2.06, 0]}
        opacity={darkTheme ? 0.55 : 0.34}
        scale={5.8}
        blur={2.3}
        far={3.2}
        resolution={512}
        color={darkTheme ? '#050403' : '#4a3d30'}
      />

      <group ref={rootGroupRef}>
        {sceneRoot && (
          <primitive
            object={sceneRoot}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            onPointerMove={handlePointerMove}
            onPointerOut={handlePointerOut}
          />
        )}
      </group>

      {cutVisualTransform && (
        <mesh position={cutVisualTransform.position} rotation={cutVisualTransform.rotation} renderOrder={2}>
          <planeGeometry args={cutVisualTransform.size} />
          <meshBasicMaterial
            color="#c2543e"
            transparent
            opacity={0.11}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        minDistance={0.35}
        maxDistance={11}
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
          <p className="text-base font-semibold">El visor 3D no está disponible en este navegador.</p>
          <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            Aún puedes explorar las fichas anatómicas completas desde el panel lateral y resolver los cuestionarios clínicos.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface Viewport3DProps {
  selectedBoneId: string | null;
  hoveredBoneId: string | null;
  hiddenIds: Set<string>;
  displayMode: DisplayMode;
  showArticulations: boolean;
  explodeAmount: number;
  cutPlane: CutPlaneState;
  breathingActive: boolean;
  darkTheme: boolean;
  suppressHover: boolean;
  quizHighlightBoneId: string | null;
  quizFlash: { boneId: string; correct: boolean } | null;
  tourHighlightIds: Set<string>;
  activeCameraGoal: { position: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  focusBoneRequest: { boneId: string; nonce: number } | null;
  activePreset: CameraPreset | null;
  onSelectBone: (boneId: string) => void;
  onHoverBone: (payload: HoverPayload | null) => void;
  onClearHover?: () => void;
}

export const Viewport3D: React.FC<Viewport3DProps> = (props) => {
  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  return (
    <div className="atelier-stage relative h-full w-full overflow-hidden">
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0.15, 6.2], fov: 38, near: 0.04, far: 60 }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            localClippingEnabled: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          <SkeletonInner
            selectedBoneId={props.selectedBoneId}
            hoveredBoneId={props.hoveredBoneId}
            hiddenIds={props.hiddenIds}
            displayMode={props.displayMode}
            showArticulations={props.showArticulations}
            explodeAmount={props.explodeAmount}
            cutPlane={props.cutPlane}
            breathingActive={props.breathingActive}
            darkTheme={props.darkTheme}
            suppressHover={props.suppressHover}
            quizHighlightBoneId={props.quizHighlightBoneId}
            quizFlash={props.quizFlash}
            tourHighlightIds={props.tourHighlightIds}
            activeCameraGoal={props.activeCameraGoal}
            focusBoneRequest={props.focusBoneRequest}
            onSelectBone={props.onSelectBone}
            onHoverBone={props.onHoverBone}
            onLoadProgress={setLoadPct}
            onLoadComplete={() => setLoaded(true)}
            onLoadError={setLoadError}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {!loaded && !loadError && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-canvas)]/55 backdrop-blur-md">
          <div className="animate-glass-pop cupertino-glass-strong w-68 rounded-[22px] p-5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="font-display text-lg text-[var(--text-primary)]">
                Preparando lámina 3D…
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
              242 estructuras anatómicas · Atelier Anatómico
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
