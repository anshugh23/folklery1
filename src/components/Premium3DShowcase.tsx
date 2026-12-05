import {
  ChevronDown,
  ChevronUp,
  Eye,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Premium3DModelId } from '../types/jewelry';

type MetalFinishId = 'royal_gold' | 'antique_gold' | 'platinum' | 'rose_gold';
type LightingMoodId = 'temple_diya' | 'travertine_daylight' | 'royal_vault';
type CameraPresetId = 'royal_three_quarter' | 'front' | 'crown' | 'pedestal';

interface Premium3DShowcaseProps {
  activeModel: Premium3DModelId;
  onSelectModel: (model: Premium3DModelId) => void;
}

const MODEL_META: Record<
  Premium3DModelId,
  { label: string; subtitle: string; specs: string }
> = {
  ganesha: {
    label: 'Ganesha Murti',
    subtitle: 'Siddhi Vinayaka · 22K Temple Gold & 214 VVS Diamonds',
    specs: '148 g 22K Gold · Ekadanta Tusks · Mooshika · Diamond Torana',
  },
  lakshmi: {
    label: 'Mahalakshmi Murti',
    subtitle: 'Ashtalakshmi · 22K Chased Gold & Polki Diamonds',
    specs: '162.5 g 22K Gold · Kanakadhara Coins · Kalash · 24-Ray Halo',
  },
  nataraja: {
    label: 'Nataraja Statue',
    subtitle: 'Ananda Nataraja · 22K Chola Gold & Prabhamandala',
    specs: '184 g 22K Gold · Apasmara Base · 28 Agni Flames · 260 Diamonds',
  },
  solitaire: {
    label: 'Solitaire Ring',
    subtitle: 'Tara-Padma · 950 Platinum & 1.20ct VVS1',
    specs: '5.4 g Platinum · 18K Lotus Gallery · Hearts & Arrows Facets',
  },
};

const METAL_FINISHES: Array<{
  id: MetalFinishId;
  label: string;
  swatchHex: string;
  color: number;
  roughness: number;
  metalness: number;
}> = [
  {
    id: 'royal_gold',
    label: '22K Royal Gold',
    swatchHex: '#D4A838',
    color: 0xd9ad3c,
    roughness: 0.22,
    metalness: 0.94,
  },
  {
    id: 'antique_gold',
    label: 'Antique Temple',
    swatchHex: '#A67A1E',
    color: 0xb28422,
    roughness: 0.34,
    metalness: 0.9,
  },
  {
    id: 'platinum',
    label: '950 Platinum',
    swatchHex: '#D9DDE2',
    color: 0xdbe0e6,
    roughness: 0.16,
    metalness: 0.96,
  },
  {
    id: 'rose_gold',
    label: 'Rose Heritage',
    swatchHex: '#D49A7A',
    color: 0xd99e7d,
    roughness: 0.24,
    metalness: 0.92,
  },
];

const LIGHTING_MOODS: Array<{
  id: LightingMoodId;
  label: string;
  bgHex: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
}> = [
  {
    id: 'travertine_daylight',
    label: 'Travertine Studio',
    bgHex: 0xfaf8f4,
    keyColor: 0xfff5e4,
    keyIntensity: 2.35,
    hemiSky: 0xffffff,
    hemiGround: 0xd8c8a4,
    hemiIntensity: 1.05,
    rimColor: 0xffdf9a,
    rimIntensity: 1.45,
  },
  {
    id: 'temple_diya',
    label: 'Temple Diya',
    bgHex: 0xf4ece0,
    keyColor: 0xffcf86,
    keyIntensity: 2.55,
    hemiSky: 0xfff0d4,
    hemiGround: 0x9b7028,
    hemiIntensity: 0.95,
    rimColor: 0xffb85c,
    rimIntensity: 1.75,
  },
  {
    id: 'royal_vault',
    label: 'Royal Vault',
    bgHex: 0x201c16,
    keyColor: 0xfff0cc,
    keyIntensity: 2.65,
    hemiSky: 0xdcd6cb,
    hemiGround: 0x45351b,
    hemiIntensity: 0.85,
    rimColor: 0xe6be53,
    rimIntensity: 1.95,
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  royal_three_quarter: {
    label: 'Royal 3/4',
    pos: [2.65, 2.35, 3.85],
    target: [0, 1.28, 0],
  },
  front: {
    label: 'Front View',
    pos: [0, 1.52, 4.3],
    target: [0, 1.28, 0],
  },
  crown: {
    label: 'Crown & Halo',
    pos: [1.3, 2.52, 2.25],
    target: [0, 1.88, 0],
  },
  pedestal: {
    label: 'Lotus Base',
    pos: [2.05, 0.92, 2.45],
    target: [0, 0.56, 0],
  },
};

const _camTargetPos = new THREE.Vector3();
const _controlsTargetPos = new THREE.Vector3();

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    grad.addColorStop(0, 'rgba(26, 24, 21, 0.44)');
    grad.addColorStop(0.55, 'rgba(26, 24, 21, 0.16)');
    grad.addColorStop(1, 'rgba(26, 24, 21, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural 512x512 Chola filigree, silk brocade ribbing, and rawa granulation
 * micro-relief bump/roughness texture so every pixel of gold catches light realistically.
 */
function createGoldFiligreeTextures(maxAnisotropy: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (bCtx && rCtx) {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#555555';
    rCtx.fillRect(0, 0, size, size);

    // Fine vertical silk drape / chased gold chisel grooves
    for (let x = 0; x < size; x += 8) {
      bCtx.strokeStyle = x % 16 === 0 ? '#9c9c9c' : '#6c6c6c';
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, size);
      bCtx.stroke();

      rCtx.strokeStyle = x % 16 === 0 ? '#3e3e3e' : '#707070';
      rCtx.lineWidth = 1.4;
      rCtx.beginPath();
      rCtx.moveTo(x, 0);
      rCtx.lineTo(x, size);
      rCtx.stroke();
    }

    // Stippled rawa micro-granulation & mandala scrolls across 8x8 tile grid
    const cell = 64;
    for (let gx = 0; gx < size; gx += cell) {
      for (let gy = 0; gy < size; gy += cell) {
        const cx = gx + cell / 2;
        const cy = gy + cell / 2;

        bCtx.strokeStyle = '#bcbcbc';
        bCtx.lineWidth = 1.5;
        bCtx.beginPath();
        bCtx.arc(cx, cy, 18, 0, Math.PI * 2);
        bCtx.stroke();

        bCtx.strokeStyle = '#5c5c5c';
        bCtx.lineWidth = 1.1;
        bCtx.beginPath();
        bCtx.arc(cx, cy, 10, 0, Math.PI * 2);
        bCtx.stroke();

        // 8 floral granulation beads around each rosette
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const bx = cx + Math.cos(ang) * 14;
          const by = cy + Math.sin(ang) * 14;
          bCtx.fillStyle = '#dedede';
          bCtx.beginPath();
          bCtx.arc(bx, by, 2.2, 0, Math.PI * 2);
          bCtx.fill();

          rCtx.fillStyle = '#2d2d2d';
          rCtx.beginPath();
          rCtx.arc(bx, by, 2.2, 0, Math.PI * 2);
          rCtx.fill();
        }
      }
    }

    // Fine deterministic micro-hammered specular variation
    for (let i = 0; i < 1600; i++) {
      const px = ((i * 73 + 19) % size);
      const py = ((i * 137 + 41) % size);
      const bright = i % 2 === 0;
      bCtx.fillStyle = bright ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)';
      bCtx.fillRect(px, py, 2, 2);
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 4);
  roughnessMap.anisotropy = maxAnisotropy;

  return { bumpMap, roughnessMap };
}

function createTravertineTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#ece5d6';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#8a8a8a';
    bCtx.fillRect(0, 0, size, size);

    // Subtle sedimentary stone veins
    for (let y = 0; y < size; y += 6) {
      const tone = 222 + Math.floor(Math.sin(y * 0.08) * 10);
      cCtx.fillStyle = `rgb(${tone}, ${tone - 8}, ${tone - 22})`;
      cCtx.fillRect(0, y, size, 3);
    }

    // Natural travertine pores
    for (let i = 0; i < 420; i++) {
      const px = (i * 97) % size;
      const py = (i * 53) % size;
      const w = 4 + (i % 14);
      const h = 1.5 + (i % 3);
      cCtx.fillStyle = 'rgba(175, 162, 138, 0.36)';
      cCtx.fillRect(px, py, w, h);
      bCtx.fillStyle = 'rgba(40, 40, 40, 0.5)';
      bCtx.fillRect(px, py, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function createLotusPetalGeometry(
  width = 0.24,
  height = 0.42,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    width * 0.7,
    height * 0.22,
    width * 0.58,
    height * 0.72,
    0,
    height,
  );
  shape.bezierCurveTo(
    -width * 0.58,
    height * 0.72,
    -width * 0.7,
    height * 0.22,
    0,
    0,
  );
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geom.center();
  return geom;
}

function createBrilliantGemGroup(
  size: number,
  diamondMat: THREE.Material,
  colletMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const collet = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 1.18, size * 0.92, size * 0.58, 12),
    colletMat,
  );
  collet.rotation.x = Math.PI / 2;
  collet.castShadow = true;

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.58, size, size * 0.34, 12),
    diamondMat,
  );
  crown.rotation.x = Math.PI / 2;
  crown.position.z = size * 0.36;

  const pavilion = new THREE.Mesh(
    new THREE.ConeGeometry(size, size * 0.62, 12),
    diamondMat,
  );
  pavilion.rotation.x = -Math.PI / 2;
  pavilion.position.z = -size * 0.06;

  g.add(collet, crown, pavilion);
  return g;
}

function createDiamondRingGroup(
  radius: number,
  count: number,
  diamondSize: number,
  diamondMat: THREE.Material,
  colletMat: THREE.Material,
  arcAngle = Math.PI * 2,
  startAngle = 0,
): THREE.Group {
  const ring = new THREE.Group();
  const crownGeo = new THREE.CylinderGeometry(
    diamondSize * 0.58,
    diamondSize,
    diamondSize * 0.36,
    10,
  );
  const colletGeo = new THREE.CylinderGeometry(
    diamondSize * 1.2,
    diamondSize * 0.92,
    diamondSize * 0.62,
    10,
  );

  for (let i = 0; i < count; i++) {
    const t =
      arcAngle >= Math.PI * 2 - 0.01 ? i / count : i / Math.max(1, count - 1);
    const angle = startAngle + t * arcAngle;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    const collet = new THREE.Mesh(colletGeo, colletMat);
    collet.position.set(x, y, 0);
    collet.rotation.x = Math.PI / 2;
    collet.castShadow = true;

    const gem = new THREE.Mesh(crownGeo, diamondMat);
    gem.position.set(x, y, diamondSize * 0.42);
    gem.rotation.x = Math.PI / 2;
    ring.add(collet, gem);
  }
  return ring;
}

function createHandWithMudra(
  pos: [number, number, number],
  rot: [number, number, number],
  goldPrimaryMat: THREE.Material,
  diamondMat: THREE.Material,
  platinumMat: THREE.Material,
  bangleRadius = 0.062,
): THREE.Group {
  const hand = new THREE.Group();
  hand.position.set(...pos);
  hand.rotation.set(...rot);

  // Sculpted Wrist Bangles (Kankana)
  const bangle = new THREE.Mesh(
    new THREE.TorusGeometry(bangleRadius, 0.015, 10, 24),
    platinumMat,
  );
  bangle.rotation.x = Math.PI / 2;
  bangle.position.y = -0.025;
  hand.add(bangle);

  // Palm
  const palm = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 16, 14),
    goldPrimaryMat,
  );
  palm.scale.set(0.95, 1.1, 0.52);
  palm.castShadow = true;
  hand.add(palm);

  // 4 Delicate Articulated Fingers + Thumb
  const fingerOffsets = [-0.032, -0.011, 0.011, 0.031];
  const fingerLens = [0.058, 0.072, 0.068, 0.052];
  fingerOffsets.forEach((fx, i) => {
    const f = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.01, fingerLens[i], 6, 8),
      goldPrimaryMat,
    );
    f.position.set(fx, 0.06, 0);
    hand.add(f);
  });

  const thumb = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.011, 0.042, 6, 8),
    goldPrimaryMat,
  );
  thumb.position.set(-0.048, 0.018, 0.014);
  thumb.rotation.z = 0.65;
  hand.add(thumb);

  // Tiny Palm Chakra Diamond
  const chakra = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.018, 0),
    diamondMat,
  );
  chakra.position.set(0, 0.005, 0.032);
  hand.add(chakra);

  return hand;
}

function createBloomingLotusFlower(
  scale: number,
  goldMat: THREE.Material,
  accentMat: THREE.Material,
  diamondMat: THREE.Material,
): THREE.Group {
  const lotus = new THREE.Group();
  const petalGeo = createLotusPetalGeometry(0.09 * scale, 0.16 * scale);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? goldMat : accentMat);
    p.position.set(Math.cos(a) * 0.07 * scale, 0.04 * scale, Math.sin(a) * 0.07 * scale);
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = 0.65;
    lotus.add(p);
  }
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.045 * scale, 0),
    diamondMat,
  );
  core.position.y = 0.07 * scale;
  lotus.add(core);
  return lotus;
}

interface ExplodableLayers {
  plinth: THREE.Object3D | null;
  crown: THREE.Object3D | null;
  halo: THREE.Object3D | null;
}

interface BuildMaterials {
  goldPrimaryMat: THREE.MeshPhysicalMaterial;
  goldAccentMat: THREE.MeshStandardMaterial;
  diamondMat: THREE.MeshPhysicalMaterial;
  platinumMat: THREE.MeshPhysicalMaterial;
  rubyMat: THREE.MeshPhysicalMaterial;
  ivoryMat: THREE.MeshStandardMaterial;
  onyxMat: THREE.MeshStandardMaterial;
  stonePlinthMat: THREE.MeshStandardMaterial;
}

function buildSculpture(
  modelId: Premium3DModelId,
  mats: BuildMaterials,
): { root: THREE.Group; layers: ExplodableLayers } {
  const {
    goldPrimaryMat,
    goldAccentMat,
    diamondMat,
    platinumMat,
    rubyMat,
    ivoryMat,
    onyxMat,
    stonePlinthMat,
  } = mats;

  const root = new THREE.Group();
  const layers: ExplodableLayers = { plinth: null, crown: null, halo: null };

  // Shared Multi-Tiered Chola Lotus Peetham Pedestal grounded at y = 0
  const plinthGroup = new THREE.Group();
  const travertineBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 1.26, 0.14, 64),
    stonePlinthMat,
  );
  travertineBase.position.y = 0.07;
  travertineBase.receiveShadow = true;
  travertineBase.castShadow = true;
  plinthGroup.add(travertineBase);

  // Brass / Gold Moulded Fillet Rim around Travertine Slab
  const filletRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.018, 12, 64),
    goldAccentMat,
  );
  filletRim.rotation.x = Math.PI / 2;
  filletRim.position.y = 0.14;
  plinthGroup.add(filletRim);

  // Stepped Temple Bhadrapeetha Profile
  const lotusProfile = [
    new THREE.Vector2(0.01, 0.14),
    new THREE.Vector2(1.02, 0.14),
    new THREE.Vector2(1.04, 0.2),
    new THREE.Vector2(0.92, 0.28),
    new THREE.Vector2(0.84, 0.36),
    new THREE.Vector2(0.76, 0.42),
    new THREE.Vector2(0.88, 0.5),
    new THREE.Vector2(0.82, 0.56),
    new THREE.Vector2(0.01, 0.56),
  ];
  const lotusPedestal = new THREE.Mesh(
    new THREE.LatheGeometry(lotusProfile, 48),
    goldAccentMat,
  );
  lotusPedestal.castShadow = true;
  lotusPedestal.receiveShadow = true;
  plinthGroup.add(lotusPedestal);

  // Outer 16 Sculpted Upturned Lotus Petals
  const outerPetalGeo = createLotusPetalGeometry(0.2, 0.32);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(outerPetalGeo, goldPrimaryMat);
    petal.position.set(Math.cos(a) * 0.85, 0.36, Math.sin(a) * 0.85);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.48;
    petal.castShadow = true;
    plinthGroup.add(petal);
  }

  // Inner 16 Cupped Gold Lotus Petals
  const innerPetalGeo = createLotusPetalGeometry(0.15, 0.24);
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(innerPetalGeo, goldAccentMat);
    petal.position.set(Math.cos(a) * 0.78, 0.48, Math.sin(a) * 0.78);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.25;
    petal.castShadow = true;
    plinthGroup.add(petal);
  }

  // Waist Diamond Collar around the Lotus Throne
  const baseDiamonds = createDiamondRingGroup(
    0.85,
    24,
    0.022,
    diamondMat,
    platinumMat,
  );
  baseDiamonds.rotation.x = Math.PI / 2;
  baseDiamonds.position.y = 0.53;
  plinthGroup.add(baseDiamonds);

  root.add(plinthGroup);
  layers.plinth = plinthGroup;

  if (modelId === 'ganesha') {
    const bodyGroup = new THREE.Group();

    // Seated Lalitasana Legs & Pleated Gold Silk Dhoti
    const foldedLeftLeg = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, 0.66, -0.02),
          new THREE.Vector3(-0.42, 0.64, 0.14),
          new THREE.Vector3(-0.2, 0.62, 0.36),
          new THREE.Vector3(0.08, 0.62, 0.34),
        ]),
        24,
        0.105,
        14,
        false,
      ),
      goldAccentMat,
    );
    foldedLeftLeg.castShadow = true;
    bodyGroup.add(foldedLeftLeg);

    const rightLeg = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.22, 0.66, -0.02),
          new THREE.Vector3(0.42, 0.7, 0.16),
          new THREE.Vector3(0.28, 0.58, 0.38),
        ]),
        20,
        0.1,
        14,
        false,
      ),
      goldAccentMat,
    );
    rightLeg.castShadow = true;
    bodyGroup.add(rightLeg);

    // Dhoti Front Pleated Fan & Diamond Waistband (Kamarbandh)
    const dhotiPleat = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.28, 12),
      goldPrimaryMat,
    );
    dhotiPleat.position.set(0, 0.64, 0.3);
    dhotiPleat.rotation.x = 0.35;
    bodyGroup.add(dhotiPleat);

    const waistBand = createDiamondRingGroup(
      0.43,
      18,
      0.024,
      diamondMat,
      platinumMat,
    );
    waistBand.rotation.x = Math.PI / 2;
    waistBand.position.set(0, 0.78, 0.02);
    bodyGroup.add(waistBand);

    // Sculpted Belly & Broad Shoulders Torso
    const torsoPts = [
      new THREE.Vector2(0.01, 0.6),
      new THREE.Vector2(0.43, 0.66),
      new THREE.Vector2(0.48, 0.88),
      new THREE.Vector2(0.41, 1.12),
      new THREE.Vector2(0.35, 1.32),
      new THREE.Vector2(0.25, 1.42),
      new THREE.Vector2(0.01, 1.44),
    ];
    const torso = new THREE.Mesh(
      new THREE.LatheGeometry(torsoPts, 40),
      goldPrimaryMat,
    );
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Sacred Diagonal Yajnopavita Thread with Diamond Clasp
    const sacredThread = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.24, 1.38, 0.14),
          new THREE.Vector3(-0.04, 1.15, 0.42),
          new THREE.Vector3(0.24, 0.88, 0.36),
          new THREE.Vector3(0.32, 0.82, 0.04),
        ]),
        24,
        0.018,
        10,
        false,
      ),
      platinumMat,
    );
    bodyGroup.add(sacredThread);

    // Sculpted Elephant Head with Cheek Contours & Brow Ridge
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 36, 30),
      goldPrimaryMat,
    );
    head.position.set(0, 1.6, 0.04);
    head.scale.set(1.04, 1.08, 1.08);
    head.castShadow = true;
    bodyGroup.add(head);

    // Temple Forehead Dome (Kumbha)
    const forehead = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 20),
      goldPrimaryMat,
    );
    forehead.position.set(0, 1.72, 0.12);
    forehead.scale.set(1.15, 0.85, 0.9);
    bodyGroup.add(forehead);

    // Sculpted Eyes (Almond Rim + Onyx Pupil)
    [-1, 1].forEach((side) => {
      const brow = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.01, 8, 16, Math.PI * 0.8),
        goldAccentMat,
      );
      brow.position.set(side * 0.11, 1.65, 0.25);
      brow.rotation.z = side * -0.15;
      brow.rotation.y = side * 0.28;
      bodyGroup.add(brow);

      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 14, 12),
        onyxMat,
      );
      eye.position.set(side * 0.105, 1.62, 0.268);
      eye.scale.set(1.1, 0.8, 0.6);
      bodyGroup.add(eye);
    });

    // Twin Curved Ivory/Gold Tusks (Ekadanta: Right slightly chipped, Left intact)
    const leftTusk = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.1, 1.5, 0.22),
          new THREE.Vector3(-0.18, 1.4, 0.34),
          new THREE.Vector3(-0.15, 1.36, 0.44),
        ]),
        16,
        0.026,
        12,
        false,
      ),
      ivoryMat,
    );
    leftTusk.castShadow = true;
    bodyGroup.add(leftTusk);

    const rightTusk = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, 1.5, 0.22),
          new THREE.Vector3(0.16, 1.43, 0.32),
        ]),
        12,
        0.026,
        12,
        false,
      ),
      ivoryMat,
    );
    rightTusk.castShadow = true;
    bodyGroup.add(rightTusk);

    // Fluted S-Curved Trunk with Concentric Ring Creases holding a Golden Modak
    const trunkPts = [
      new THREE.Vector3(0, 1.58, 0.24),
      new THREE.Vector3(0.02, 1.42, 0.39),
      new THREE.Vector3(-0.04, 1.24, 0.39),
      new THREE.Vector3(-0.14, 1.14, 0.31),
      new THREE.Vector3(-0.24, 1.13, 0.24),
    ];
    const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 32, 0.064, 16, false),
      goldPrimaryMat,
    );
    trunk.castShadow = true;
    bodyGroup.add(trunk);

    // Concentric trunk gold bands for anatomical texture
    [0.2, 0.38, 0.56, 0.74].forEach((t, idx) => {
      const pt = trunkCurve.getPoint(t);
      const tan = trunkCurve.getTangent(t);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.068 - idx * 0.005, 0.007, 8, 20),
        goldAccentMat,
      );
      band.position.copy(pt);
      band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      bodyGroup.add(band);
    });

    // Fluted Golden Modak Sweet at Trunk Tip
    const modak = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.09, 12),
      goldPrimaryMat,
    );
    modak.position.set(-0.27, 1.13, 0.23);
    bodyGroup.add(modak);

    // Ornate Sculpted Fan Ears + Filigree Rims + Kundala Diamond Ear Drops
    const earGeo = createLotusPetalGeometry(0.3, 0.42);
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, goldAccentMat);
      ear.position.set(side * 0.33, 1.59, -0.02);
      ear.rotation.z = side * -0.42;
      ear.rotation.y = side * 0.24;
      ear.castShadow = true;
      bodyGroup.add(ear);

      const earDrop = createBrilliantGemGroup(0.026, diamondMat, platinumMat);
      earDrop.position.set(side * 0.34, 1.38, 0.04);
      bodyGroup.add(earDrop);
    });

    // Ruby & Diamond Tripundra Tilak
    const rubyTilak = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 14, 12),
      rubyMat,
    );
    rubyTilak.position.set(0, 1.71, 0.295);
    rubyTilak.scale.set(0.9, 1.25, 0.6);
    bodyGroup.add(rubyTilak);

    [-1, 0, 1].forEach((offset) => {
      const d = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.016, 0),
        diamondMat,
      );
      d.position.set(offset * 0.036, 1.745, 0.288);
      bodyGroup.add(d);
    });

    // Two-Tier VVS Diamond Garland Necklaces
    [0, 1].forEach((tier) => {
      const garland = createDiamondRingGroup(
        0.24 + tier * 0.07,
        13 + tier * 4,
        0.024,
        diamondMat,
        platinumMat,
        Math.PI * 1.15,
        Math.PI * 1.42,
      );
      garland.position.set(0, 1.31 - tier * 0.08, 0.2 + tier * 0.06);
      garland.rotation.x = 0.56;
      bodyGroup.add(garland);
    });

    // Four Sculpted Arms with Keyura Armlets, Articulated Hands & Sacred Weapons
    const armConfigs: Array<[number, number, number, number, number, number]> = [
      [-0.31, 1.32, 0.02, -0.58, 1.62, 0.14], // Upper Right (viewer left) -> Parashu Axe
      [0.31, 1.32, 0.02, 0.58, 1.62, 0.14], // Upper Left -> Pasha Noose
      [-0.33, 1.24, 0.06, -0.48, 0.96, 0.26], // Lower Right -> Abhaya Blessing
      [0.33, 1.24, 0.06, 0.44, 0.94, 0.28], // Lower Left -> Modak Bowl
    ];
    armConfigs.forEach(([x1, y1, z1, x2, y2, z2]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, y1, z1),
        new THREE.Vector3(
          (x1 + x2) * 0.58,
          (y1 + y2) * 0.47,
          (z1 + z2) * 0.5 + 0.08,
        ),
        new THREE.Vector3(x2, y2, z2),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.056, 14, false),
        goldPrimaryMat,
      );
      arm.castShadow = true;
      bodyGroup.add(arm);

      // Shoulder Keyura Armlet Band
      const keyura = new THREE.Mesh(
        new THREE.TorusGeometry(0.062, 0.012, 8, 18),
        goldAccentMat,
      );
      keyura.position.copy(curve.getPoint(0.25));
      keyura.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        curve.getTangent(0.25),
      );
      bodyGroup.add(keyura);
    });

    // Articulated Hands + Parashu Axe + Pasha Loop + Modak Bowl
    bodyGroup.add(
      createHandWithMudra([-0.6, 1.66, 0.15], [0.2, 0.1, 0.25], goldPrimaryMat, diamondMat, platinumMat),
      createHandWithMudra([0.6, 1.66, 0.15], [0.2, -0.1, -0.25], goldPrimaryMat, diamondMat, platinumMat),
      createHandWithMudra([-0.49, 0.96, 0.29], [0.15, 0.2, 0.1], goldPrimaryMat, diamondMat, platinumMat),
      createHandWithMudra([0.45, 0.92, 0.3], [1.1, 0, -0.3], goldPrimaryMat, diamondMat, platinumMat),
    );

    // Sacred Parashu (Golden Temple Axe) in Upper Right Hand
    const axeShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.44, 12),
      goldAccentMat,
    );
    axeShaft.position.set(-0.62, 1.72, 0.16);
    axeShaft.rotation.z = 0.24;
    const axeBlade = new THREE.Mesh(
      createLotusPetalGeometry(0.16, 0.22),
      goldPrimaryMat,
    );
    axeBlade.position.set(-0.71, 1.88, 0.16);
    axeBlade.rotation.z = 1.45;
    bodyGroup.add(axeShaft, axeBlade);

    // Sacred Pasha (Golden Noose) in Upper Left Hand
    const pashaLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.016, 12, 28),
      goldPrimaryMat,
    );
    pashaLoop.position.set(0.64, 1.78, 0.15);
    pashaLoop.rotation.y = 0.4;
    bodyGroup.add(pashaLoop);

    // Sacred Mooshika (Mouse Companion) Seated Reverently at Front-Right of Pedestal
    const mooshika = new THREE.Group();
    mooshika.position.set(0.54, 0.59, 0.56);
    mooshika.rotation.y = -0.65;
    const mBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 14),
      goldAccentMat,
    );
    mBody.scale.set(0.85, 0.8, 1.3);
    const mHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.042, 0.085, 14),
      goldPrimaryMat,
    );
    mHead.rotation.x = Math.PI / 2;
    mHead.position.set(0, 0.02, 0.09);
    const mTail = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.02, -0.07),
          new THREE.Vector3(0.05, -0.02, -0.14),
          new THREE.Vector3(0.11, -0.01, -0.1),
        ]),
        10,
        0.008,
        8,
        false,
      ),
      goldAccentMat,
    );
    mooshika.add(mBody, mHead, mTail);
    bodyGroup.add(mooshika);

    root.add(bodyGroup);

    // Explodable Multi-Tiered Kiritamukuta Crown (Layer: crown)
    const crownGroup = new THREE.Group();
    const mukutPts = [
      new THREE.Vector2(0.22, 1.78),
      new THREE.Vector2(0.25, 1.85),
      new THREE.Vector2(0.21, 1.94),
      new THREE.Vector2(0.22, 1.98),
      new THREE.Vector2(0.17, 2.08),
      new THREE.Vector2(0.13, 2.18),
      new THREE.Vector2(0.09, 2.27),
      new THREE.Vector2(0.04, 2.38),
      new THREE.Vector2(0.01, 2.46),
    ];
    const mukut = new THREE.Mesh(
      new THREE.LatheGeometry(mukutPts, 36),
      goldPrimaryMat,
    );
    mukut.castShadow = true;
    crownGroup.add(mukut);

    // Twin Crown Diamond Tiers + Ruby Kirtimukha Centerpiece
    const crownDiamonds1 = createDiamondRingGroup(
      0.245,
      16,
      0.028,
      diamondMat,
      platinumMat,
    );
    crownDiamonds1.rotation.x = Math.PI / 2;
    crownDiamonds1.position.y = 1.85;
    crownGroup.add(crownDiamonds1);

    const crownDiamonds2 = createDiamondRingGroup(
      0.185,
      12,
      0.022,
      diamondMat,
      platinumMat,
    );
    crownDiamonds2.rotation.x = Math.PI / 2;
    crownDiamonds2.position.y = 2.04;
    crownGroup.add(crownDiamonds2);

    const crownCrest = createBrilliantGemGroup(0.046, rubyMat, goldAccentMat);
    crownCrest.position.set(0, 1.94, 0.23);
    crownGroup.add(crownCrest);

    const crownApex = createBrilliantGemGroup(0.042, diamondMat, platinumMat);
    crownApex.rotation.x = -Math.PI / 2;
    crownApex.position.y = 2.48;
    crownGroup.add(crownApex);

    root.add(crownGroup);
    layers.crown = crownGroup;

    // Explodable Ornate Makara Torana & Twin Diamond Halo Arch (Layer: halo)
    const haloGroup = new THREE.Group();
    const archOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.042, 16, 64, Math.PI * 1.24),
      goldPrimaryMat,
    );
    archOuter.position.set(0, 1.44, -0.32);
    archOuter.rotation.z = -Math.PI * 0.12;
    archOuter.castShadow = true;
    haloGroup.add(archOuter);

    const archInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.026, 14, 56, Math.PI * 1.22),
      goldAccentMat,
    );
    archInner.position.set(0, 1.44, -0.32);
    archInner.rotation.z = -Math.PI * 0.11;
    haloGroup.add(archInner);

    // Radiating Scalloped Gold Crests around outer Torana
    const crestGeo = createLotusPetalGeometry(0.11, 0.2);
    for (let i = 0; i < 19; i++) {
      const a = -Math.PI * 0.08 + (i / 18) * Math.PI * 1.16;
      const crest = new THREE.Mesh(crestGeo, goldAccentMat);
      crest.position.set(
        Math.cos(a) * 1.11,
        1.44 + Math.sin(a) * 1.11,
        -0.32,
      );
      crest.rotation.z = a - Math.PI / 2;
      haloGroup.add(crest);
    }

    const haloDiamonds = createDiamondRingGroup(
      0.95,
      21,
      0.032,
      diamondMat,
      platinumMat,
      Math.PI * 1.18,
      -Math.PI * 0.09,
    );
    haloDiamonds.position.set(0, 1.44, -0.28);
    haloGroup.add(haloDiamonds);

    root.add(haloGroup);
    layers.halo = haloGroup;
  } else if (modelId === 'lakshmi') {
    const bodyGroup = new THREE.Group();

    // Crossed Padmasana Legs & Pleated Kanjeevaram Saree Drape
    const padmaLegs = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.11, 16, 40),
      goldAccentMat,
    );
    padmaLegs.rotation.x = Math.PI / 2;
    padmaLegs.position.set(0, 0.66, 0.03);
    padmaLegs.scale.set(1.1, 0.92, 0.85);
    padmaLegs.castShadow = true;
    bodyGroup.add(padmaLegs);

    const drapePts = [
      new THREE.Vector2(0.01, 0.56),
      new THREE.Vector2(0.5, 0.62),
      new THREE.Vector2(0.4, 0.82),
      new THREE.Vector2(0.22, 1.05),
      new THREE.Vector2(0.28, 1.28),
      new THREE.Vector2(0.22, 1.41),
      new THREE.Vector2(0.01, 1.44),
    ];
    const bodyMesh = new THREE.Mesh(
      new THREE.LatheGeometry(drapePts, 44),
      goldPrimaryMat,
    );
    bodyMesh.castShadow = true;
    bodyGroup.add(bodyMesh);

    // Sculpted Diamond Waist Belt (Oddiyanam)
    const oddiyanam = createDiamondRingGroup(
      0.24,
      14,
      0.02,
      diamondMat,
      platinumMat,
    );
    oddiyanam.rotation.x = Math.PI / 2;
    oddiyanam.position.set(0, 1.04, 0.01);
    bodyGroup.add(oddiyanam);

    // Graceful Saree Pallu Sash across Torso
    const pallu = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, 1.39, 0.1),
          new THREE.Vector3(-0.02, 1.18, 0.28),
          new THREE.Vector3(0.24, 0.98, 0.25),
          new THREE.Vector3(0.36, 0.72, 0.15),
        ]),
        24,
        0.03,
        12,
        false,
      ),
      goldAccentMat,
    );
    bodyGroup.add(pallu);

    // Expressive Head with Almond Eyes, Ruby Bindu & Diamond Nath Nose-Ring
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 32, 28),
      goldPrimaryMat,
    );
    head.position.set(0, 1.62, 0.02);
    head.scale.set(0.92, 1.12, 0.96);
    head.castShadow = true;
    bodyGroup.add(head);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 12, 10),
        onyxMat,
      );
      eye.position.set(side * 0.062, 1.63, 0.175);
      eye.scale.set(1.2, 0.75, 0.5);
      bodyGroup.add(eye);

      // Jhumko Ear Ornament
      const jhumko = new THREE.Mesh(
        new THREE.ConeGeometry(0.04, 0.075, 14),
        goldAccentMat,
      );
      jhumko.position.set(side * 0.185, 1.54, 0.02);
      bodyGroup.add(jhumko);
    });

    const rubyBindu = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 10),
      rubyMat,
    );
    rubyBindu.position.set(0, 1.68, 0.185);
    bodyGroup.add(rubyBindu);

    const nathRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.005, 8, 20),
      platinumMat,
    );
    nathRing.position.set(-0.032, 1.58, 0.182);
    bodyGroup.add(nathRing);

    // Multi-layered Bridal Chik & Satlada Diamond Haar
    [0, 1].forEach((tier) => {
      const haar = createDiamondRingGroup(
        0.18 + tier * 0.065,
        12 + tier * 4,
        0.022,
        diamondMat,
        platinumMat,
        Math.PI * 1.12,
        Math.PI * 1.44,
      );
      haar.position.set(0, 1.38 - tier * 0.09, 0.12 + tier * 0.06);
      haar.rotation.x = 0.52;
      bodyGroup.add(haar);
    });

    // Four Sacred Arms + Blooming Padma Lotuses + Kanakadhara Gold Coin Waterfall into Kalash
    const arms: Array<[number, number, number, number, number, number]> = [
      [-0.24, 1.36, 0.02, -0.56, 1.66, 0.12],
      [0.24, 1.36, 0.02, 0.56, 1.66, 0.12],
      [-0.26, 1.3, 0.04, -0.44, 0.94, 0.3],
      [0.26, 1.3, 0.04, 0.42, 0.96, 0.28],
    ];
    arms.forEach(([x1, y1, z1, x2, y2, z2]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, y1, z1),
        new THREE.Vector3(
          (x1 + x2) * 0.55,
          (y1 + y2) * 0.48,
          (z1 + z2) * 0.5 + 0.06,
        ),
        new THREE.Vector3(x2, y2, z2),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 18, 0.044, 14, false),
        goldPrimaryMat,
      );
      arm.castShadow = true;
      bodyGroup.add(arm);
    });

    bodyGroup.add(
      createHandWithMudra([-0.57, 1.7, 0.13], [0.1, 0, 0.15], goldPrimaryMat, diamondMat, platinumMat, 0.05),
      createHandWithMudra([0.57, 1.7, 0.13], [0.1, 0, -0.15], goldPrimaryMat, diamondMat, platinumMat, 0.05),
      createHandWithMudra([-0.45, 0.91, 0.32], [2.4, 0, 0.2], goldPrimaryMat, diamondMat, platinumMat, 0.05),
      createHandWithMudra([0.43, 0.96, 0.3], [0.4, -0.3, -0.2], goldPrimaryMat, diamondMat, platinumMat, 0.05),
    );

    // Twin Full Multi-Petal Blooming Padma Lotuses in Upper Hands
    [-0.58, 0.58].forEach((x) => {
      const lotus = createBloomingLotusFlower(
        1.15,
        goldPrimaryMat,
        goldAccentMat,
        diamondMat,
      );
      lotus.position.set(x, 1.82, 0.14);
      bodyGroup.add(lotus);
    });

    // Overflowing Golden Kalash Pot at Front-Right Base & Cascading Kanakadhara Gold Coins
    const kalashProfile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.14, 0.08),
      new THREE.Vector2(0.12, 0.16),
      new THREE.Vector2(0.07, 0.2),
      new THREE.Vector2(0.1, 0.24),
    ];
    const kalash = new THREE.Mesh(
      new THREE.LatheGeometry(kalashProfile, 24),
      goldPrimaryMat,
    );
    kalash.position.set(-0.34, 0.56, 0.58);
    kalash.castShadow = true;
    bodyGroup.add(kalash);

    const coinGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.008, 16);
    for (let c = 0; c < 9; c++) {
      const t = c / 8;
      const coin = new THREE.Mesh(coinGeo, goldPrimaryMat);
      coin.position.set(
        THREE.MathUtils.lerp(-0.44, -0.34, t),
        THREE.MathUtils.lerp(0.86, 0.78, t) - Math.sin(t * Math.PI) * 0.02,
        THREE.MathUtils.lerp(0.35, 0.58, t),
      );
      coin.rotation.x = 0.6 + c * 0.25;
      coin.rotation.z = c * 0.35;
      bodyGroup.add(coin);
    }

    root.add(bodyGroup);

    // Tiered Ratnamukuta Crown (Layer: crown)
    const crownGroup = new THREE.Group();
    const crownPts = [
      new THREE.Vector2(0.16, 1.74),
      new THREE.Vector2(0.185, 1.82),
      new THREE.Vector2(0.15, 1.94),
      new THREE.Vector2(0.125, 2.06),
      new THREE.Vector2(0.08, 2.18),
      new THREE.Vector2(0.035, 2.28),
      new THREE.Vector2(0.01, 2.34),
    ];
    const crown = new THREE.Mesh(
      new THREE.LatheGeometry(crownPts, 32),
      goldPrimaryMat,
    );
    crown.castShadow = true;
    crownGroup.add(crown);

    const crownGems = createDiamondRingGroup(
      0.18,
      14,
      0.024,
      diamondMat,
      platinumMat,
    );
    crownGems.rotation.x = Math.PI / 2;
    crownGems.position.y = 1.82;
    crownGroup.add(crownGems);

    const crownRuby = createBrilliantGemGroup(0.038, rubyMat, goldAccentMat);
    crownRuby.position.set(0, 1.92, 0.165);
    crownGroup.add(crownRuby);

    root.add(crownGroup);
    layers.crown = crownGroup;

    // 24-Ray Surya-Chandra Polki Diamond Prabhamandala Halo (Layer: halo)
    const haloGroup = new THREE.Group();
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.036, 16, 64),
      goldAccentMat,
    );
    haloRing.position.set(0, 1.72, -0.2);
    haloRing.castShadow = true;
    haloGroup.add(haloRing);

    const rayGeo = createLotusPetalGeometry(0.07, 0.16);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, goldPrimaryMat);
      ray.position.set(
        Math.cos(a) * 0.72,
        1.72 + Math.sin(a) * 0.72,
        -0.2,
      );
      ray.rotation.z = a - Math.PI / 2;
      haloGroup.add(ray);
    }

    const polkiGems = createDiamondRingGroup(
      0.62,
      24,
      0.03,
      diamondMat,
      platinumMat,
    );
    polkiGems.position.set(0, 1.72, -0.17);
    haloGroup.add(polkiGems);

    root.add(haloGroup);
    layers.halo = haloGroup;
  } else if (modelId === 'nataraja') {
    const bodyGroup = new THREE.Group();

    // Sculpted Apasmara Dwarf Base beneath Standing Right Foot
    const apasmara = new THREE.Group();
    apasmara.position.set(0.04, 0.62, 0.02);
    const apBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.34, 10, 14),
      goldAccentMat,
    );
    apBody.rotation.z = Math.PI / 2;
    const apHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 14),
      goldPrimaryMat,
    );
    apHead.position.set(-0.23, 0.03, 0.03);
    apasmara.add(apBody, apHead);
    bodyGroup.add(apasmara);

    // Standing Right Leg & Sculpted Silambu Anklet
    const rightLeg = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.06, 0.72, 0),
          new THREE.Vector3(0.12, 0.96, 0.04),
          new THREE.Vector3(0.04, 1.2, 0),
        ]),
        20,
        0.056,
        14,
        false,
      ),
      goldPrimaryMat,
    );
    rightLeg.castShadow = true;
    bodyGroup.add(rightLeg);

    // Raised Left Cosmic Dance Leg (Kunchita Pada)
    const leftLeg = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.04, 1.2, 0),
          new THREE.Vector3(-0.24, 1.07, 0.18),
          new THREE.Vector3(0.2, 0.96, 0.24),
        ]),
        22,
        0.05,
        14,
        false,
      ),
      goldPrimaryMat,
    );
    leftLeg.castShadow = true;
    bodyGroup.add(leftLeg);

    // Twin Flowing Pataka Waist Ribbons
    [-1, 1].forEach((side) => {
      const sash = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.14, 1.2, 0),
            new THREE.Vector3(side * 0.44, 1.08, -0.02),
            new THREE.Vector3(side * 0.72, 0.94, 0.04),
          ]),
          16,
          0.022,
          10,
          false,
        ),
        goldAccentMat,
      );
      bodyGroup.add(sash);
    });

    // Sculpted Chola Torso + Pectoral Contour + Yajnopavita
    const torso = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, 1.16),
          new THREE.Vector2(0.17, 1.22),
          new THREE.Vector2(0.135, 1.4),
          new THREE.Vector2(0.23, 1.62),
          new THREE.Vector2(0.11, 1.72),
          new THREE.Vector2(0.01, 1.74),
        ],
        36,
      ),
      goldPrimaryMat,
    );
    torso.castShadow = true;
    bodyGroup.add(torso);

    const rudrakshaMala = createDiamondRingGroup(
      0.16,
      12,
      0.016,
      diamondMat,
      goldAccentMat,
      Math.PI * 1.15,
      Math.PI * 1.42,
    );
    rudrakshaMala.position.set(0, 1.56, 0.13);
    rudrakshaMala.rotation.x = 0.5;
    bodyGroup.add(rudrakshaMala);

    // Head with Third Eye Diamond (Trinetra) & Serene Eyes
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 28, 24),
      goldPrimaryMat,
    );
    head.position.set(0, 1.87, 0.02);
    head.scale.set(0.94, 1.14, 0.96);
    head.castShadow = true;
    bodyGroup.add(head);

    const thirdEye = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.018, 0),
      diamondMat,
    );
    thirdEye.position.set(0, 1.92, 0.155);
    bodyGroup.add(thirdEye);

    // Four Sacred Chola Arms with Damaru, Sacred Fire, Abhaya Naga & Gajahasta
    const armPaths: Array<THREE.Vector3[]> = [
      [
        new THREE.Vector3(0.2, 1.58, 0.02),
        new THREE.Vector3(0.46, 1.72, 0.08),
        new THREE.Vector3(0.64, 1.86, 0.02),
      ],
      [
        new THREE.Vector3(-0.2, 1.58, 0.02),
        new THREE.Vector3(-0.46, 1.72, 0.08),
        new THREE.Vector3(-0.64, 1.86, 0.02),
      ],
      [
        new THREE.Vector3(0.2, 1.54, 0.04),
        new THREE.Vector3(0.32, 1.38, 0.2),
        new THREE.Vector3(0.22, 1.46, 0.28),
      ],
      [
        new THREE.Vector3(-0.2, 1.54, 0.04),
        new THREE.Vector3(0.05, 1.35, 0.24),
        new THREE.Vector3(0.28, 1.16, 0.22),
      ],
    ];
    armPaths.forEach((pts) => {
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.042, 14, false),
        goldPrimaryMat,
      );
      arm.castShadow = true;
      bodyGroup.add(arm);
    });

    // Hourglass Damaru Drum in Upper Left (viewer right) Hand & Sacred Agni Flame in Upper Right
    const damaru = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.055, -0.06),
          new THREE.Vector2(0.018, 0),
          new THREE.Vector2(0.055, 0.06),
        ],
        18,
      ),
      goldAccentMat,
    );
    damaru.position.set(0.67, 1.89, 0.02);
    damaru.rotation.z = -0.35;
    bodyGroup.add(damaru);

    const agni = createBloomingLotusFlower(
      0.7,
      goldPrimaryMat,
      rubyMat,
      diamondMat,
    );
    agni.position.set(-0.66, 1.9, 0.02);
    bodyGroup.add(agni);

    // 8 Undulating Cosmic Hair Locks (Jata) with Diamond Stars
    [-1, 1].forEach((side) => {
      for (let k = 0; k < 4; k++) {
        const lockCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.12, 1.88 - k * 0.045, 0),
          new THREE.Vector3(side * 0.44, 1.93 - k * 0.08, -0.02),
          new THREE.Vector3(side * 0.78, 1.97 - k * 0.11, 0.02),
        ]);
        const lock = new THREE.Mesh(
          new THREE.TubeGeometry(lockCurve, 14, 0.02, 10, false),
          goldAccentMat,
        );
        bodyGroup.add(lock);

        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.016, 0),
          diamondMat,
        );
        star.position.copy(lockCurve.getPoint(0.7));
        bodyGroup.add(star);
      }
    });

    root.add(bodyGroup);

    // Jatamukuta Crown with Crescent Moon & Ganga Jewel (Layer: crown)
    const crownGroup = new THREE.Group();
    const jatamukuta = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.115, 1.97),
          new THREE.Vector2(0.135, 2.06),
          new THREE.Vector2(0.095, 2.2),
          new THREE.Vector2(0.045, 2.34),
          new THREE.Vector2(0.01, 2.42),
        ],
        28,
      ),
      goldPrimaryMat,
    );
    crownGroup.add(jatamukuta);

    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.01, 10, 20, Math.PI * 1.1),
      platinumMat,
    );
    crescent.position.set(-0.08, 2.15, 0.09);
    crescent.rotation.z = 2.4;
    crownGroup.add(crescent);

    const crownDiamond = createBrilliantGemGroup(0.035, diamondMat, platinumMat);
    crownDiamond.position.set(0, 2.08, 0.14);
    crownGroup.add(crownDiamond);

    root.add(crownGroup);
    layers.crown = crownGroup;

    // Double-Beaded Prabhamandala Ring with 28 Three-Pronged Chola Flames & 32 VVS Diamonds (Layer: halo)
    const haloGroup = new THREE.Group();
    const archCenterY = 1.56;
    const archRadius = 1.04;
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(archRadius, 0.046, 18, 72),
      goldPrimaryMat,
    );
    archRing.position.set(0, archCenterY, -0.04);
    archRing.castShadow = true;
    haloGroup.add(archRing);

    const archInner = new THREE.Mesh(
      new THREE.TorusGeometry(archRadius - 0.09, 0.022, 12, 64),
      goldAccentMat,
    );
    archInner.position.set(0, archCenterY, -0.04);
    haloGroup.add(archInner);

    const flameGeo = createLotusPetalGeometry(0.11, 0.25);
    const flameCount = 28;
    for (let i = 0; i < flameCount; i++) {
      const a = (i / flameCount) * Math.PI * 2;
      if (a > Math.PI * 1.32 && a < Math.PI * 1.68) continue;
      const flame = new THREE.Mesh(flameGeo, goldAccentMat);
      flame.position.set(
        Math.cos(a) * (archRadius + 0.12),
        archCenterY + Math.sin(a) * (archRadius + 0.12),
        -0.04,
      );
      flame.rotation.z = a - Math.PI / 2;
      haloGroup.add(flame);
    }

    const prabhaDiamonds = createDiamondRingGroup(
      archRadius,
      32,
      0.03,
      diamondMat,
      platinumMat,
    );
    prabhaDiamonds.position.set(0, archCenterY, 0.01);
    haloGroup.add(prabhaDiamonds);

    root.add(haloGroup);
    layers.halo = haloGroup;
  } else {
    // 'solitaire' — Tara-Padma 950 Platinum & 18K Gold Lotus Solitaire Ring
    const ringGroup = new THREE.Group();
    const shank = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.088, 28, 72),
      platinumMat,
    );
    shank.position.set(0, 1.24, 0);
    shank.castShadow = true;
    ringGroup.add(shank);

    const paveDiamonds = createDiamondRingGroup(
      0.66,
      16,
      0.024,
      diamondMat,
      platinumMat,
      Math.PI * 0.72,
      Math.PI * 0.14,
    );
    paveDiamonds.position.set(0, 1.24, 0.05);
    ringGroup.add(paveDiamonds);
    root.add(ringGroup);

    const galleryGroup = new THREE.Group();
    const galleryPetalGeo = createLotusPetalGeometry(0.14, 0.28);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(galleryPetalGeo, goldPrimaryMat);
      petal.position.set(Math.cos(a) * 0.16, 1.94, Math.sin(a) * 0.16);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = 0.45;
      petal.castShadow = true;
      galleryGroup.add(petal);
    }
    root.add(galleryGroup);
    layers.crown = galleryGroup;

    const diamondGroup = new THREE.Group();
    const crownCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.26, 0.11, 18),
      diamondMat,
    );
    crownCone.position.set(0, 2.12, 0);
    const pavilionCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.19, 18),
      diamondMat,
    );
    pavilionCone.rotation.x = Math.PI;
    pavilionCone.position.set(0, 1.97, 0);
    diamondGroup.add(crownCone, pavilionCone);
    root.add(diamondGroup);
    layers.halo = diamondGroup;
  }

  return { root, layers };
}

export function Premium3DShowcase({
  activeModel,
  onSelectModel,
}: Premium3DShowcaseProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [metalFinish, setMetalFinish] = useState<MetalFinishId>('royal_gold');
  const [lightingMood, setLightingMood] = useState<LightingMoodId>(
    'travertine_daylight',
  );
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>(
    'royal_three_quarter',
  );
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    activeModel,
    metalFinish,
    lightingMood,
    explodeFactor,
    autoRotate,
  });
  stateRef.current = {
    activeModel,
    metalFinish,
    lightingMood,
    explodeFactor,
    autoRotate,
  };

  const cameraMoveRef = useRef<{
    active: boolean;
    preset: CameraPresetId;
  }>({ active: false, preset: 'royal_three_quarter' });

  const rebuildSculptureRef = useRef<((id: Premium3DModelId) => void) | null>(
    null,
  );
  const updateAppearanceRef = useRef<(() => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Interactive 3D view is unavailable in this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused. Reload or scroll to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfaf8f4);
    scene.fog = new THREE.Fog(0xfaf8f4, 8, 20);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(2.65, 2.35, 3.85);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.28, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.9;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI * 0.49;

    controls.addEventListener('start', () => {
      cameraMoveRef.current.active = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8c8a4, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    keyLight.position.set(3.5, 5.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const d = 2.4;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffdf9a, 1.45);
    rimLight.position.set(-3.8, 3.2, -3.5);
    scene.add(rimLight);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const goldTex = createGoldFiligreeTextures(maxAnisotropy);
    const stoneTex = createTravertineTextures(maxAnisotropy);

    const mats: BuildMaterials = {
      goldPrimaryMat: new THREE.MeshPhysicalMaterial({
        color: 0xd9ad3c,
        metalness: 0.94,
        roughness: 0.22,
        bumpMap: goldTex.bumpMap,
        bumpScale: 0.012,
        roughnessMap: goldTex.roughnessMap,
        clearcoat: 0.35,
        clearcoatRoughness: 0.16,
      }),
      goldAccentMat: new THREE.MeshStandardMaterial({
        color: 0xb68621,
        metalness: 0.88,
        roughness: 0.36,
        bumpMap: goldTex.bumpMap,
        bumpScale: 0.018,
      }),
      platinumMat: new THREE.MeshPhysicalMaterial({
        color: 0xdbe0e6,
        metalness: 0.96,
        roughness: 0.16,
        clearcoat: 0.35,
      }),
      diamondMat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.08,
        roughness: 0.04,
        ior: 2.38,
        flatShading: true,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        reflectivity: 1.0,
        transmission: isSoftwareGl ? 0 : 0.72,
        thickness: 0.45,
        transparent: isSoftwareGl,
        opacity: isSoftwareGl ? 0.92 : 1,
      }),
      rubyMat: new THREE.MeshPhysicalMaterial({
        color: 0x9b111e,
        metalness: 0.1,
        roughness: 0.08,
        ior: 1.77,
        clearcoat: 1.0,
      }),
      ivoryMat: new THREE.MeshStandardMaterial({
        color: 0xf7f1e1,
        metalness: 0.05,
        roughness: 0.32,
      }),
      onyxMat: new THREE.MeshStandardMaterial({
        color: 0x1a1714,
        metalness: 0.2,
        roughness: 0.14,
      }),
      stonePlinthMat: new THREE.MeshStandardMaterial({
        map: stoneTex.map,
        bumpMap: stoneTex.bumpMap,
        bumpScale: 0.014,
        roughness: 0.78,
        metalness: 0.04,
      }),
    };

    let currentGroup: THREE.Group | null = null;
    let currentLayers: ExplodableLayers = {
      plinth: null,
      crown: null,
      halo: null,
    };
    let currentExplode = 0;

    const disposeGroup = (group: THREE.Group | null) => {
      if (!group) return;
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).geometry.dispose();
        }
      });
      scene.remove(group);
    };

    const loadSculpture = (modelId: Premium3DModelId) => {
      disposeGroup(currentGroup);
      const built = buildSculpture(modelId, mats);
      currentGroup = built.root;
      currentLayers = built.layers;
      scene.add(currentGroup);
      currentExplode = stateRef.current.explodeFactor;
    };

    const applyAppearance = () => {
      const finish =
        METAL_FINISHES.find((f) => f.id === stateRef.current.metalFinish) ??
        METAL_FINISHES[0];
      mats.goldPrimaryMat.color.setHex(finish.color);
      mats.goldPrimaryMat.roughness = finish.roughness;
      mats.goldPrimaryMat.metalness = finish.metalness;

      mats.goldAccentMat.color.setHex(finish.color).multiplyScalar(0.84);
      mats.goldAccentMat.roughness = Math.min(0.55, finish.roughness + 0.16);

      const mood =
        LIGHTING_MOODS.find((m) => m.id === stateRef.current.lightingMood) ??
        LIGHTING_MOODS[0];
      (scene.background as THREE.Color).setHex(mood.bgHex);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.setHex(mood.bgHex);
      }
      keyLight.color.setHex(mood.keyColor);
      keyLight.intensity = mood.keyIntensity;
      hemiLight.color.setHex(mood.hemiSky);
      hemiLight.groundColor.setHex(mood.hemiGround);
      hemiLight.intensity = mood.hemiIntensity;
      rimLight.color.setHex(mood.rimColor);
      rimLight.intensity = mood.rimIntensity;
    };

    loadSculpture(stateRef.current.activeModel);
    applyAppearance();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    rebuildSculptureRef.current = (id) => {
      loadSculpture(id);
      requestRender();
    };
    updateAppearanceRef.current = () => {
      applyAppearance();
      requestRender();
    };

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync
        ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(dt: number): boolean {
      let needsMore = false;
      const targetExplode = stateRef.current.explodeFactor;
      if (Math.abs(currentExplode - targetExplode) > 0.001) {
        currentExplode = THREE.MathUtils.damp(
          currentExplode,
          targetExplode,
          7,
          dt,
        );
        needsMore = true;
      } else {
        currentExplode = targetExplode;
      }

      if (currentLayers.crown) {
        currentLayers.crown.position.y = currentExplode * 0.42;
      }
      if (currentLayers.halo) {
        currentLayers.halo.position.z = -currentExplode * 0.48;
        currentLayers.halo.position.y = currentExplode * 0.16;
      }
      if (currentLayers.plinth) {
        currentLayers.plinth.position.y = -currentExplode * 0.18;
      }

      if (cameraMoveRef.current.active) {
        const preset = CAMERA_PRESETS[cameraMoveRef.current.preset];
        _camTargetPos.set(...preset.pos);
        _controlsTargetPos.set(...preset.target);
        camera.position.lerp(_camTargetPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(_controlsTargetPos, 1 - Math.exp(-6 * dt));
        if (
          camera.position.distanceTo(_camTargetPos) < 0.02 &&
          controls.target.distanceTo(_controlsTargetPos) < 0.02
        ) {
          cameraMoveRef.current.active = false;
        } else {
          needsMore = true;
        }
      }

      if (stateRef.current.autoRotate && !isSoftwareGl && currentGroup) {
        currentGroup.rotation.y += dt * 0.34;
        needsMore = true;
      }

      controls.update();
      return needsMore;
    }

    let renderBusy = false;
    let renderDirty = false;
    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const keepAnimating = stepScene(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || keepAnimating || stateRef.current.autoRotate) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );
      disposeGroup(currentGroup);
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      shadowTex.dispose();
      goldTex.bumpMap.dispose();
      goldTex.roughnessMap.dispose();
      stoneTex.map.dispose();
      stoneTex.bumpMap.dispose();
      mats.goldPrimaryMat.dispose();
      mats.goldAccentMat.dispose();
      mats.platinumMat.dispose();
      mats.diamondMat.dispose();
      mats.rubyMat.dispose();
      mats.ivoryMat.dispose();
      mats.onyxMat.dispose();
      mats.stonePlinthMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    rebuildSculptureRef.current?.(activeModel);
  }, [activeModel]);

  useEffect(() => {
    updateAppearanceRef.current?.();
  }, [metalFinish, lightingMood]);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [explodeFactor, autoRotate]);

  const handleSelectCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    cameraMoveRef.current = { active: true, preset };
    requestRenderRef.current?.();
  };

  const currentMeta = MODEL_META[activeModel];

  return (
    <div
      id="premium-3d-studio"
      className="mt-10 overflow-hidden rounded-lg border border-[#C59B27]/65 bg-white shadow-[0_20px_50px_-28px_rgba(140,101,17,0.3)]"
    >
      {/* Top 3D Model Selector Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DEC8] bg-[#FAF8F4] px-5 py-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
            Interactive 3D Sanctuary · Micro-Sculpted Chola &amp; Temple Details
          </p>
          <h3 className="mt-0.5 text-2xl font-semibold text-[#1A1815]">
            Inspect Gold &amp; Diamond Deities &amp; Solitaires in 3D
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(MODEL_META) as Premium3DModelId[]).map((modelId) => {
            const active = activeModel === modelId;
            return (
              <button
                key={modelId}
                type="button"
                onClick={() => onSelectModel(modelId)}
                className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-[#8C6511] bg-[#8C6511] text-white'
                    : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511] hover:text-[#1A1815]'
                }`}
              >
                {MODEL_META[modelId].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Canvas Viewport with Unobstructed Center & Collapsible Bottom Dock */}
      <div className="relative h-[460px] w-full bg-[#FAF8F4] sm:h-[520px]">
        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <Sparkles className="h-8 w-8 text-[#8C6511]" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-[#1A1815]">
              {currentMeta.subtitle}
            </p>
            <p className="mt-1 text-xs text-[#5C564B]">{webglError}</p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* Minimal Top-Left Info Overlay (No Backdrop Blur over WebGL) */}
        <div className="pointer-events-none absolute top-4 left-4 z-10 max-w-xs rounded-md border border-[#E6DEC8] bg-white/92 px-3.5 py-2.5 shadow-sm">
          <p className="text-xs font-semibold text-[#8C6511]">
            {currentMeta.subtitle}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C564B]">
            {currentMeta.specs}
          </p>
          <p className="mt-1 text-[10px] font-medium text-[#5C564B]">
            Drag to orbit · Scroll to zoom
          </p>
        </div>

        {/* Collapsible Bottom Control Dock (Solid/RGBA, Zero Backdrop Blur) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-4">
          <button
            type="button"
            onClick={() => setDockExpanded((prev) => !prev)}
            className="pointer-events-auto mb-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6DEC8] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#1A1815] shadow-sm transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
          >
            {dockExpanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show 3D Controls</span>
              </>
            )}
          </button>

          {dockExpanded && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6DEC8] bg-white/95 px-4 py-3 shadow-lg"
            >
              {/* Metal Finish Swatches */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-[#5C564B] whitespace-nowrap">
                  Metal:
                </span>
                <div className="flex items-center gap-1.5">
                  {METAL_FINISHES.map((finish) => (
                    <button
                      key={finish.id}
                      type="button"
                      title={finish.label}
                      aria-label={finish.label}
                      onClick={() => setMetalFinish(finish.id)}
                      className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 ${
                        metalFinish === finish.id
                          ? 'border-[#1A1815] scale-110'
                          : 'border-[#E6DEC8]'
                      }`}
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Lighting Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#5C564B] whitespace-nowrap">
                  Light:
                </span>
                {LIGHTING_MOODS.map((mood) => (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setLightingMood(mood.id)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      lightingMood === mood.id
                        ? 'bg-[#8C6511] text-white'
                        : 'bg-[#FAF8F4] text-[#5C564B] hover:text-[#1A1815]'
                    }`}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>

              {/* Camera Angle Presets */}
              <div className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map(
                  (presetId) => (
                    <button
                      key={presetId}
                      type="button"
                      onClick={() => handleSelectCameraPreset(presetId)}
                      className={`cursor-pointer rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        cameraPreset === presetId
                          ? 'bg-[#1A1815] text-white'
                          : 'bg-[#FAF8F4] text-[#5C564B] hover:text-[#1A1815]'
                      }`}
                    >
                      {CAMERA_PRESETS[presetId].label}
                    </button>
                  ),
                )}
              </div>

              {/* Explode Layers + Auto Rotate */}
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-[11px] font-medium text-[#5C564B] whitespace-nowrap">
                  <span>Explode Layers</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explodeFactor}
                    onChange={(e) => setExplodeFactor(Number(e.target.value))}
                    className="gold-range w-20"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    autoRotate
                      ? 'bg-[#8C6511] text-white'
                      : 'bg-[#FAF8F4] text-[#5C564B] hover:text-[#1A1815]'
                  }`}
                >
                  <RotateCw className="h-3 w-3" aria-hidden="true" />
                  <span>{autoRotate ? 'Spin On' : 'Spin Off'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
