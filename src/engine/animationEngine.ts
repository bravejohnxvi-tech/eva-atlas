import {
  calcium,
  endplate,
  excitation,
  fusion,
  muscleSpike,
  nodalSpike,
  slide,
  tension,
} from './neuromuscular';
import * as THREE from 'three';
import type { AnatomyStructure, SystemDefinition } from '../data/anatomyTypes';
import type { Playback } from './playback';
import { phaseAt, protagonist } from './simulations';
import { activity, pressure } from './telemetry';

export interface MeshMeta {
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

// All transforms are evaluated from the original mesh pose and an absolute phase.
// Seeking backwards, pausing and stepping therefore produce the same pose.
export function animateMeshes(
  metas: MeshMeta[],
  system: SystemDefinition,
  playback: Playback | null,
  invS: number,
  exp: number,
  quizHighlightId: string | null,
  pulseTime: number
) {
  const sim = playback?.simulation;
  const mode = sim?.id;
  const animId = system.animation?.id;
  const cyc = playback?.snapshot().t ?? 0;
  const phase = sim && phaseAt(sim, cyc);
  const ph = cyc * Math.PI * 2;
  const sin01 = sim ? activity(cyc, sim) : 0;
  const highlight = playback?.snapshot().highlight;
  const retract =
    mode === 'reveal' || (system.id === 'ganglio' && sim) ? Math.min(1, cyc / 0.28, (1 - cyc) / 0.2) : 0;

  // Precompute heartbeat waves
  const atrialBeat = animId === 'heartbeat' && cyc < 0.16 ? Math.sin((cyc / 0.16) * Math.PI) : 0;
  // Chamber volume stays constant during both isovolumetric intervals.
  const ventBeat =
    animId !== 'heartbeat'
      ? 0
      : cyc < 0.25
        ? 0
        : cyc < 0.52
          ? THREE.MathUtils.smoothstep(cyc, 0.25, 0.52)
          : 1 - THREE.MathUtils.smoothstep(cyc, 0.62, 1);
  const vesselPulse =
    animId === 'heartbeat' && cyc > 0.25 && cyc < 0.62 ? Math.sin(((cyc - 0.25) / 0.37) * Math.PI) : 0;

  for (const m of metas) {
    let dx = m.explodeDir.x * exp;
    let dy = m.explodeDir.y * exp;
    let dz = m.explodeDir.z * exp;
    const rx = m.baseRot.x;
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

    if (animId === 'neuromuscular') {
      const key = m.structure.meshId;
      if (key === 'internode') {
        const loss = mode === 'block';
        m.material.opacity = loss ? m.baseOpacity * 0.12 : m.baseOpacity;
        m.material.transparent = loss || m.baseTransparent;
        m.material.depthWrite = !loss && m.baseDepthWrite;
      }
      if (key === 'heads' && m.mesh.morphTargetInfluences) {
        m.mesh.morphTargetInfluences[0] = sim ? tension(cyc) * (0.5 - 0.5 * Math.cos(ph * 5)) : 0;
      }
      if (sim) {
        glowCol = GLOW_GOLD;
        if (key.startsWith('node')) {
          const spike = Math.max(0, nodalSpike(cyc, Number(key.at(-1)) - 1, mode === 'block'));
          glowInt = spike * 1.6;
          sy *= 1 + 0.12 * spike;
          sz *= 1 + 0.12 * spike;
        } else if (key === 'calcium') {
          glowCol = GLOW_TEAL;
          glowInt = calcium(cyc) * sim.gain;
          sy *= 1 + glowInt * 0.25;
        } else if (key === 'docked' || key === 'ach') {
          const amount = key === 'ach' ? fusion(cyc + 0.12) : fusion(cyc) * sim.gain;
          dy -= amount * 0.065;
          sy *= 1 - 0.5 * amount;
          glowInt = amount;
        } else if (key === 'ampa' || key === 'nachr') {
          const response = key === 'ampa' ? excitation(cyc) : endplate(cyc);
          glowInt = response * sim.gain;
          sy *= 1 + 0.3 * glowInt;
        } else if (key === 'fiber' && mode === 'endplate') {
          glowInt = muscleSpike(cyc);
        } else if (system.id === 'sarcomero') {
          const displacement = mode === 'sliding' ? slide(cyc) : 0;
          if (key === 'z-left' || key === 'thin-left') dx += displacement;
          if (key === 'z-right' || key === 'thin-right') dx -= displacement;
          if (key === 'heads') glowInt = tension(cyc) * 0.7;
        }
      }
    } else if (sim) {
      if (mode === 'perfusion') {
        const w = phase && protagonist(phase, m.structure) ? 1 : 0;
        glowCol = role === 'vein' ? GLOW_BLUE : GLOW_WARM;
        glowInt = w * 0.32;
        sx *= 1 + 0.025 * w;
        sz *= 1 + 0.025 * w;
      } else if (mode === 'brainstem' || animId === 'neural-impulse') {
        const along = mode === 'sensory' ? 1 - cyc : mode === 'reflex' ? Math.abs(cyc * 2 - 1) : cyc;
        const node = Math.round(along * 12);
        if (role === 'cord' || role === 'nerve-root' || (phase && protagonist(phase, m.structure))) {
          glowCol = GLOW_GOLD;
          glowInt = 0.06 + 0.6 * Math.exp(-Math.abs(node - order));
        }
      } else if (animId === 'breathing') {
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
          sx *= f;
          sy *= 1 + sin01 * 0.04;
          sz *= f;
          glowCol = GLOW_TEAL;
          glowInt = sin01 * 0.14;
        } else if (role === 'gi-segment') {
          sx *= 1 - sin01 * 0.035;
          sz *= 1 - sin01 * 0.035;
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.2;
        } else if (role === 'artery' || role === 'vein') {
          glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
          glowInt = sin01 * 0.2;
        }
      } else if (animId === 'heartbeat') {
        if (role === 'atrium') {
          const f = 1 - atrialBeat * 0.075;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_WARM;
          glowInt = atrialBeat * 0.24;
        } else if (role === 'ventricle') {
          const f = 1 - ventBeat * 0.088;
          sx *= f;
          sy *= 1 - ventBeat * 0.055;
          sz *= f;
          rz += ventBeat * 0.035;
          glowCol = GLOW_WARM;
          glowInt = ventBeat * 0.3;
        } else if (role === 'great-vessel') {
          const f = 1 + vesselPulse * 0.032;
          sx *= f;
          sz *= f;
          glowCol = GLOW_WARM;
          glowInt = vesselPulse * 0.16;
        }
        if (mode === 'blood' && m.structure.meshId !== 'ventricular-wall') {
          const venous = ['right-atrium', 'right-ventricle', 'superior-vena-cava', 'pulmonary-trunk'].includes(
            m.structure.meshId
          );
          glowCol = venous ? GLOW_BLUE : GLOW_WARM;
          glowInt += 0.26;
        }
      } else if (animId === 'ventilation') {
        if (role === 'lung-lobe') {
          const f = 1 + sin01 * 0.068;
          sx *= f;
          sy *= 1 + sin01 * 0.055;
          sz *= f;
          glowCol = GLOW_TEAL;
          glowInt = sin01 * 0.14;
        } else if (role === 'airway') {
          const f = 1 + sin01 * 0.028;
          sx *= f;
          sz *= f;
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
        } else if (m.structure.regionKey !== 'lobulos') {
          glowCol = m.structure.regionKey === 'ventriculos' ? GLOW_BLUE : GLOW_VIOLET;
          glowInt = 0.08 + sin01 * 0.14;
        }
      } else if (animId === 'muscle-contraction') {
        const wAg = mode === 'forced' ? sin01 : Math.max(0, Math.sin(ph));
        const wAnt = Math.max(0, -Math.sin(ph));
        if (mode === 'forced' && (role === 'muscle-respiratory' || m.structure.meshId === 'sternocleidomastoid')) {
          dy -= wAg * 0.025 * invS;
          sx *= 1 + wAg * 0.03;
          sz *= 1 + wAg * 0.03;
          glowCol = GLOW_TEAL;
          glowInt = wAg * 0.18;
        } else if (mode !== 'forced' && role === 'muscle-agonist') {
          sx *= 1 + wAg * 0.045;
          sz *= 1 + wAg * 0.045;
          sy *= 1 - wAg * 0.025;
          glowCol = GLOW_WARM;
          glowInt = wAg * 0.22;
        } else if (mode !== 'forced' && role === 'muscle-antagonist') {
          sx *= 1 + wAnt * 0.045;
          sz *= 1 + wAnt * 0.045;
          sy *= 1 - wAnt * 0.025;
          glowCol = GLOW_GOLD;
          glowInt = wAnt * 0.18;
        } else if (role === 'joint-ligament') {
          const w = sin01;
          sx *= 1 + w * 0.025;
          sz *= 1 + w * 0.025;
          glowCol = GLOW_GOLD;
          glowInt = w * 0.24;
        }
      } else if (animId === 'pulse-wave') {
        if (role === 'artery') {
          const wave = (pressure((cyc + 1 - order * 0.035) % 1) - 80) / 40;
          sx *= 1 + wave * 0.045;
          sz *= 1 + wave * 0.045;
          glowCol = GLOW_WARM;
          glowInt = wave * 0.32;
        } else if (role === 'vein') {
          const wave = (Math.sin(ph * 0.5 + Math.PI) + 1) * 0.5;
          glowCol = GLOW_BLUE;
          glowInt = wave * 0.14;
        }
      } else if (animId === 'phonation') {
        if (mode === 'quiet') {
          if (role === 'airway' || role === 'vocal-fold') {
            sx *= 1 + 0.08 * sin01;
            glowCol = GLOW_TEAL;
            glowInt = sin01 * 0.3;
          }
        } else if (role === 'vocal-fold') {
          dx += Math.sin(ph * 6) * 0.015 * invS;
          sx *= 1 + Math.sin(ph * 6) * 0.04;
          glowCol = GLOW_GOLD;
          glowInt = 0.15 + sin01 * 0.22;
        } else if (role === 'larynx-muscle') {
          const w = (Math.sin(ph * 0.4) + 1) * 0.5;
          sx *= 1 + w * 0.03;
          sz *= 1 + w * 0.03;
          glowCol = GLOW_WARM;
          glowInt = w * 0.18;
        }
      } else if (animId === 'airflow') {
        if (role === 'airway' || role === 'sinus' || role === 'nerve-root') {
          const w = Math.max(0, Math.sin(ph - order * 0.85));
          glowCol = role === 'nerve-root' ? GLOW_GOLD : GLOW_TEAL;
          glowInt = w * 0.3;
        }
      } else if (animId === 'peristalsis' || mode === 'bolus') {
        if (role === 'gi-segment') {
          const w =
            mode === 'mix'
              ? (1 - Math.cos(2 * ph + order * Math.PI)) * 0.5
              : Math.exp(-(((cyc - (order + 0.5) / (system.id === 'intestinos' ? 8 : 3)) / 0.18) ** 2));
          const squeeze = 1 - w * 0.065;
          sx *= squeeze;
          sz *= squeeze;
          glowCol = GLOW_WARM;
          glowInt = w * 0.26;
        } else if (role === 'artery') {
          glowCol = GLOW_WARM;
          glowInt = sin01 * 0.18;
        }
      } else if (animId === 'swallowing') {
        if (role === 'gi-segment') {
          if (system.id === 'dientes') {
            const bite = mode === 'chew' ? sin01 : Math.max(0, Math.sin(ph * 1.5)) * Number(cyc < 0.32);
            dy += (m.structure.meshId.startsWith('upper') ? 0 : 1) * bite * 0.018 * invS;
            glowCol = GLOW_GOLD;
            glowInt = bite * 0.22;
          } else {
            const local =
              system.id === 'faringe'
                ? (cyc - 0.32) / 0.23
                : system.id === 'esofago'
                  ? (cyc - 0.55) / 0.45
                  : cyc / 0.32;
            const w = mode === 'chew' ? sin01 : Math.exp(-(((local - (order + 0.5) / 3) / 0.22) ** 2));
            const squeeze = 1 - w * 0.055;
            sx *= squeeze;
            sz *= squeeze;
            glowCol = GLOW_WARM;
            glowInt = w * 0.28;
          }
        } else if (role === 'salivary-duct') {
          const w = Math.max(0, Math.sin(ph - order * 0.5));
          glowCol = GLOW_TEAL;
          glowInt = w * 0.32;
        } else if (role === 'nerve-root') {
          const w = Math.max(0, Math.sin(ph - order * 0.6));
          glowCol = GLOW_GOLD;
          glowInt = w * 0.3;
        } else if (role === 'artery' || role === 'vein') {
          glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
          glowInt = sin01 * 0.2;
        }
      } else if (animId === 'hepato-flow') {
        if (role === 'gland') {
          const f = 1 + sin01 * 0.025;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_WARM;
          glowInt = sin01 * 0.1;
        } else if (role === 'duct' || role === 'salivary-duct') {
          const w =
            mode === 'hormone' || mode === 'portal' ? 0 : Math.max(0, Math.sin(ph + Math.PI - order * 0.6));
          glowCol = role === 'salivary-duct' || system.id === 'salivales' ? GLOW_TEAL : GLOW_BILE;
          glowInt = w * 0.34;
        } else if (role === 'artery' || role === 'vein') {
          const w = Math.max(0, Math.sin(ph - order * 0.65));
          glowCol = role === 'artery' ? GLOW_WARM : GLOW_VIOLET;
          glowInt = w * 0.26;
        }
      } else if (animId === 'renal-flow') {
        if (role === 'kidney') {
          const f = 1 + Math.max(0, Math.sin(ph)) * 0.032;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_WARM;
          glowInt = Math.max(0, Math.sin(ph)) * 0.18;
        } else if (role === 'ureter') {
          const start = mode === 'filter' ? 0.7 : 0.25;
          const w = Math.sin((Math.PI * Math.max(0, cyc - start)) / (1 - start));
          sx *= 1 - w * 0.06;
          sz *= 1 - w * 0.06;
          glowCol = GLOW_GOLD;
          glowInt = w * 0.3;
        } else if (role === 'artery') {
          glowCol = GLOW_WARM;
          glowInt = Math.max(0, Math.sin(ph + 0.5)) * 0.28;
        }
      } else if (animId === 'bladder-cycle') {
        if (role === 'bladder') {
          const f = 1 + (sin01 - 0.5) * 0.14;
          sx *= f;
          sy *= 1 + (sin01 - 0.5) * 0.12;
          sz *= f;
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.14;
        } else if (role === 'ureter') {
          glowCol = GLOW_GOLD;
          glowInt = (1 - sin01) * 0.24;
        } else if (role === 'duct') {
          glowCol = GLOW_TEAL;
          glowInt = (1 - sin01) * 0.28;
        }
      } else if (animId === 'endocrine-pulse') {
        if (role === 'gland') {
          const f = 1 + sin01 * 0.035;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.18;
        } else if (role === 'artery' || role === 'vein') {
          glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
          glowInt = sin01 * 0.25;
        } else if (role === 'nerve-root') {
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.24;
        }
      } else if (animId === 'lymph-flow') {
        if (role === 'capsule' && system.id === 'ganglio') {
          dz += retract * 0.48 * invS;
          if (m.canAnimateEmissive) {
            m.material.transparent = retract > 0.02 || m.baseTransparent;
            m.material.opacity = THREE.MathUtils.lerp(m.baseOpacity, 0.12, retract);
            m.material.depthWrite = retract < 0.05 ? m.baseDepthWrite : false;
          }
        } else if (role === 'lymph-node-zone' || role === 'artery' || role === 'vein') {
          const w = mode === 'lymph' ? Math.exp(-(((cyc - order / 4) / 0.16) ** 2)) : sin01;
          glowCol = role === 'artery' ? GLOW_WARM : role === 'vein' ? GLOW_BLUE : GLOW_VIOLET;
          glowInt = 0.05 + w * 0.34;
        }
      } else if (animId === 'eye-reflex') {
        if (
          mode === 'gaze' &&
          ['iris', 'lens', 'cornea', 'anterior-chamber', 'retina', 'sclera', 'choroid', 'vitreous-body'].includes(
            m.structure.meshId
          )
        ) {
          ry += Math.sin(ph) * 0.18;
        } else if (mode === 'light' && role === 'iris') {
          const f = 1 - sin01 * 0.18;
          sx *= f;
          sy *= f;
          glowCol = GLOW_BLUE;
          glowInt = sin01 * 0.18;
        } else if (mode === 'lens' && role === 'lens') {
          const f = 1 + sin01 * 0.08;
          sz *= f;
          glowCol = GLOW_TEAL;
          glowInt = sin01 * 0.22;
        } else if (mode === 'gaze' && role === 'eye-muscle') {
          const w = Math.sin(ph);
          const isLat = m.structure.meshId.includes('lateral');
          const factor = isLat ? Math.max(0, w) : Math.max(0, -w);
          sx *= 1 + factor * 0.035;
          glowCol = GLOW_WARM;
          glowInt = factor * 0.22;
        } else if (role === 'nerve-root') {
          glowCol = GLOW_GOLD;
          glowInt = 0.08 + sin01 * 0.2;
        }
      } else if (animId === 'auditory-wave') {
        if (role === 'tympanum') {
          dx += Math.sin(ph * 3.0) * 0.018 * invS * sim.gain;
          glowCol = GLOW_GOLD;
          glowInt = Math.max(0, Math.sin(ph)) * 0.3;
        } else if (role === 'ossicle') {
          const w = Math.max(0, Math.sin(ph - order * 0.55));
          dx += Math.sin(ph * 3.0 - order * 0.4) * 0.012 * invS * sim.gain;
          glowCol = GLOW_GOLD;
          glowInt = w * 0.3;
        } else if (role === 'cochlea' || role === 'nerve-root') {
          const w = Math.max(0, Math.sin(ph - order * 0.7));
          glowCol = role === 'cochlea' ? GLOW_TEAL : GLOW_GOLD;
          glowInt = 0.05 + w * 0.34;
        }
      } else if (animId === 'thermoregulation') {
        if (role === 'skin-vessel') {
          const f = 1 + sin01 * (mode === 'cold' ? -0.09 : 0.06);
          sx *= f;
          sz *= f;
          glowCol = m.structure.meshId === 'arteries' ? GLOW_WARM : GLOW_BLUE;
          glowInt = sin01 * 0.32;
        } else if (m.structure.meshId === (mode === 'cold' ? 'arrector-pili' : 'sweat-gland')) {
          const f = 1 + sin01 * 0.05;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_TEAL;
          glowInt = sin01 * 0.24;
        } else if (role === 'nerve-root') {
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.2;
        }
      } else if (animId === 'pelvic-perfusion') {
        if (role === 'artery' || role === 'vein') {
          const w = Math.max(0, Math.sin(ph - order * 0.65));
          glowCol = role === 'artery' ? GLOW_WARM : GLOW_BLUE;
          glowInt = w * 0.28;
        } else if (role === 'uterus-organ' || role === 'gland') {
          const f = 1 + sin01 * (mode === 'uterine' ? -0.075 : 0.022);
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_WARM;
          glowInt = sin01 * 0.1;
        } else if (role === 'duct') {
          const w = Math.max(0, Math.sin(ph - order * 0.7));
          glowCol = GLOW_GOLD;
          glowInt = w * 0.22;
        }
      } else if (animId === 'cellular-activity') {
        if (role === 'organelle') {
          const w =
            mode === 'protein' || mode === 'atp' ? Number(phase && protagonist(phase, m.structure)) : sin01;
          const f = 1 + w * 0.042;
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = order % 3 === 0 ? GLOW_VIOLET : order % 3 === 1 ? GLOW_TEAL : GLOW_GOLD;
          glowInt = 0.06 + w * 0.26;
        } else if (role === 'artery' || role === 'vein' || role === 'duct') {
          const w = Math.max(0, Math.sin(ph - order * 0.65));
          glowCol = role === 'artery' ? GLOW_WARM : role === 'vein' ? GLOW_BLUE : GLOW_BILE;
          glowInt = w * 0.3;
        }
      } else if (animId === 'placental-exchange') {
        if (role === 'placental-vessel') {
          const w = Math.max(0, Math.sin(ph - order * 0.75));
          sx *= 1 + w * 0.032;
          sz *= 1 + w * 0.032;
          glowCol = order % 2 === 0 ? GLOW_WARM : GLOW_BLUE;
          glowInt = 0.05 + w * 0.3;
        } else if (role === 'gland') {
          const f = 1 + sin01 * (mode === 'milk' ? -0.05 : 0.038);
          sx *= f;
          sy *= f;
          sz *= f;
          glowCol = GLOW_GOLD;
          glowInt = sin01 * 0.22;
        } else if (role === 'duct') {
          const w = Math.max(0, Math.sin(ph - order * 0.65));
          sx *= 1 + w * 0.03;
          sz *= 1 + w * 0.03;
          glowCol = GLOW_TEAL;
          glowInt = w * 0.32;
        }
      }
    }

    if (phase && protagonist(phase, m.structure)) {
      if (highlight) glowCol = GLOW_GOLD;
      glowCol ??= GLOW_TEAL;
      glowInt = highlight ? 0.65 : Math.max(0.09, glowInt);
    } else if (sim && !highlight) {
      glowInt *= 0.4;
    }

    // Restore retracted material transparency cleanly if retract reaches 0
    if ((role === 'left-cortex' || role === 'capsule') && retract <= 0.01 && m.canAnimateEmissive) {
      m.material.transparent = m.baseTransparent;
      m.material.opacity = m.baseOpacity;
      m.material.depthWrite = m.baseDepthWrite;
    }

    applyCenteredScale(m.mesh, m.basePos, m.localCenter, dx, dy, dz, sx, sy, sz);
    m.mesh.rotation.set(rx, ry, rz);

    if (quizHighlightId && m.structure.id === quizHighlightId) {
      m.material.emissiveIntensity = 0.28 + (Math.sin(pulseTime) + 1) * 0.3;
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
}
