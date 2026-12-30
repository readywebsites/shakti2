import * as THREE from 'three';

/**
 * Shakti Corporations — Straight-On Photorealistic 3D Land → 4 Development Types
 *
 * Every development type starts on IDENTICAL untouched rough natural soil
 * (zero iron rods, zero footings, zero fences at 0%), then grades flat and builds
 * realistically bottom-up on scroll:
 *   1. 'apartments' : Shree Palace 9-storey twin-balcony residential tower + climbing crane
 *   2. 'resort'     : Lacasa Club & Resort gabled pavilion, deck, palms & filling courtyard pool
 *   3. 'rowhouses'  : Shakti Lake City trio of modern duplex row houses + paved street & lawns
 *   4. 'commercial' : Axiaa Avenue wide glass colonnade + perforated terracotta corner monolith
 *
 * Camera sits STRAIGHT-ON (theta = 0) facing the front elevation cleanly on the RIGHT side.
 */

const THEMES = {
  light: {
    earthTint: new THREE.Color('#9e8f7a'),
    curbColor: new THREE.Color('#bcb5a8'),
    concreteTint: new THREE.Color('#bab5ac'),
    claddingTint: new THREE.Color('#d2c2ad'),
    accentDark: new THREE.Color('#2c2825'),
    woodTint: new THREE.Color('#7a563b'),
    glassEmissive: new THREE.Color('#ffcf8a'),
    glassEmissiveMax: 0.24,
    keyColor: new THREE.Color('#fff1dc'),
    keyIntensity: 2.75,
    hemiSky: new THREE.Color('#cfe0f2'),
    hemiGround: new THREE.Color('#8f7e68'),
    hemiIntensity: 0.94,
    rimColor: new THREE.Color('#b6cce4'),
    rimIntensity: 0.65,
    shadowOpacity: 0.3,
  },
  dark: {
    earthTint: new THREE.Color('#302a23'),
    curbColor: new THREE.Color('#3b3833'),
    concreteTint: new THREE.Color('#5a5650'),
    claddingTint: new THREE.Color('#665b4e'),
    accentDark: new THREE.Color('#191715'),
    woodTint: new THREE.Color('#5c3f2a'),
    glassEmissive: new THREE.Color('#ffbe6b'),
    glassEmissiveMax: 1.75,
    keyColor: new THREE.Color('#d8e2f0'),
    keyIntensity: 1.38,
    hemiSky: new THREE.Color('#3c4a66'),
    hemiGround: new THREE.Color('#141210'),
    hemiIntensity: 0.6,
    rimColor: new THREE.Color('#ffb580'),
    rimIntensity: 0.85,
    shadowOpacity: 0.55,
  },
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function seededRand(seedVal) {
  let s = seedVal;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Realistic poured RCC concrete texture + bump map */
function createConcreteMaps() {
  const size = 512;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  c.fillStyle = '#aba69e';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  const rand = seededRand(19);
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 28;
    const v = 138 + Math.floor(rand() * 52);
    c.fillStyle = `rgba(${v}, ${v - 3}, ${v - 8}, 0.08)`;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    c.fillStyle = rand() > 0.5 ? 'rgba(60,56,50,0.09)' : 'rgba(235,232,226,0.08)';
    c.fillRect(x, y, 2, 2);
    b.fillStyle = rand() > 0.5 ? 'rgba(40,40,40,0.16)' : 'rgba(220,220,220,0.14)';
    b.fillRect(x, y, 2, 2);
  }
  for (let y = 0; y < size; y += 128) {
    c.fillStyle = 'rgba(55,50,45,0.22)';
    c.fillRect(0, y, size, 2);
    b.fillStyle = 'rgba(20,20,20,0.6)';
    b.fillRect(0, y, size, 2);
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Realistic warm sandstone/travertine facade cladding */
function createCladdingMaps() {
  const size = 512;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  c.fillStyle = '#c8b49a';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  const rand = seededRand(88);
  for (let y = 0; y < size; y += 64) {
    for (let x = 0; x < size; x += 128) {
      const shade = Math.floor((rand() - 0.5) * 18);
      c.fillStyle = `rgb(${198 + shade}, ${178 + shade}, ${152 + shade})`;
      c.fillRect(x + 1, y + 1, 126, 62);
    }
    c.fillStyle = 'rgba(72, 56, 40, 0.24)';
    c.fillRect(0, y, size, 2);
    b.fillStyle = 'rgba(30, 30, 30, 0.55)';
    b.fillRect(0, y, size, 2);
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Realistic perforated terracotta screen texture (Axiaa Avenue & Resort roof tiles) */
function createTerracottaMaps() {
  const size = 256;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  c.fillStyle = '#9c4c2c';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 16) {
    c.fillStyle = 'rgba(50,20,10,0.28)';
    c.fillRect(0, y, size, 2);
    b.fillStyle = 'rgba(20,20,20,0.6)';
    b.fillRect(0, y, size, 2);
    for (let x = (y % 32 === 0 ? 0 : 8); x < size; x += 16) {
      c.fillStyle = 'rgba(35,14,6,0.42)';
      c.fillRect(x + 4, y + 5, 5, 6);
      b.fillStyle = 'rgba(10,10,10,0.8)';
      b.fillRect(x + 4, y + 5, 5, 6);
    }
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  return { map, bumpMap };
}

/** Realistic compacted soil & gravel earth texture */
function createEarthMaps() {
  const size = 512;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  c.fillStyle = '#917f69';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  const rand = seededRand(303);
  for (let i = 0; i < 520; i++) {
    c.fillStyle = rand() > 0.5 ? 'rgba(72, 58, 44, 0.14)' : 'rgba(182, 162, 134, 0.12)';
    c.beginPath();
    c.arc(rand() * size, rand() * size, 6 + rand() * 34, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 9500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const sz = 1 + rand() * 2.4;
    const t = rand();
    c.fillStyle =
      t < 0.35
        ? 'rgba(56,45,35,0.28)'
        : t < 0.72
          ? 'rgba(130,114,94,0.24)'
          : 'rgba(205,190,168,0.22)';
    c.fillRect(x, y, sz, sz);
    b.fillStyle = t < 0.5 ? 'rgba(40,40,40,0.34)' : 'rgba(220,220,220,0.3)';
    b.fillRect(x, y, sz, sz);
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  return { map, bumpMap };
}

/** Realistic dark-bronze architectural apartment/commercial glazing */
function createGlassMaps() {
  const w = 512;
  const h = 128;
  const cc = document.createElement('canvas');
  cc.width = w;
  cc.height = h;
  const c = cc.getContext('2d');
  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const e = ec.getContext('2d');

  c.fillStyle = '#1c2026';
  c.fillRect(0, 0, w, h);
  e.fillStyle = '#000000';
  e.fillRect(0, 0, w, h);

  const rand = seededRand(512);
  const cols = 6;
  const cw = w / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw + 6;
    const ww = cw - 12;
    const grad = c.createLinearGradient(x, 6, x, h - 8);
    grad.addColorStop(0, '#364452');
    grad.addColorStop(0.55, '#1e2730');
    grad.addColorStop(1, '#12161b');
    c.fillStyle = grad;
    c.fillRect(x, 6, ww, h - 14);
    c.fillStyle = 'rgba(218, 210, 196, 0.14)';
    c.fillRect(x + 2, 6, 10, h - 14);
    c.fillRect(x + ww - 12, 6, 10, h - 14);
    c.fillStyle = 'rgba(210, 228, 245, 0.08)';
    c.beginPath();
    c.moveTo(x + 8, 6);
    c.lineTo(x + 34, 6);
    c.lineTo(x + 12, h - 8);
    c.lineTo(x + 2, h - 8);
    c.closePath();
    c.fill();
    if (rand() > 0.35) {
      const eg = e.createLinearGradient(x, 8, x, h - 8);
      eg.addColorStop(0, '#ffdca8');
      eg.addColorStop(0.6, '#d99a56');
      eg.addColorStop(1, '#4a2a14');
      e.fillStyle = eg;
      e.globalAlpha = 0.5 + rand() * 0.45;
      e.fillRect(x + 5, 10, ww - 10, h - 20);
      e.globalAlpha = 1;
    }
    c.fillStyle = '#181614';
    c.fillRect(x + ww * 0.5 - 1.5, 6, 3, h - 14);
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

/** Dark espresso architectural shingle roof texture (crisp Lacasa Resort roof) */
function createShingleMaps() {
  const size = 512;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  c.fillStyle = '#4e3528';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#707070';
  b.fillRect(0, 0, size, size);

  const rand = seededRand(901);
  const rows = 16;
  const rowH = size / rows;
  const cols = 12;
  const colW = size / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (colW * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * colW + off;
      const y = r * rowH;
      const dv = Math.floor((rand() - 0.5) * 26);
      c.fillStyle = `rgb(${84 + dv}, ${56 + Math.floor(dv * 0.7)}, ${42 + Math.floor(dv * 0.55)})`;
      c.fillRect(x + 1, y + 1, colW - 2, rowH - 3);
      // Dark shingle overlap lip shadow
      c.fillStyle = 'rgba(20, 12, 8, 0.55)';
      c.fillRect(x, y + rowH - 3, colW, 3);
      b.fillStyle = `rgb(${155 + dv}, ${155 + dv}, ${155 + dv})`;
      b.fillRect(x + 1, y + 1, colW - 2, rowH - 4);
      b.fillStyle = '#181818';
      b.fillRect(x, y + rowH - 3, colW, 3);
    }
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  return { map, bumpMap };
}

/** Rustic stacked river-stone masonry cladding for resort feature bays */
function createRiverStoneMaps() {
  const size = 512;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const b = bc.getContext('2d');

  // Deep warm mortar bed
  c.fillStyle = '#2d241c';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#1a1a1a';
  b.fillRect(0, 0, size, size);

  const rand = seededRand(417);
  const palette = ['#8f7b65', '#6e5847', '#9e8d77', '#5a4d42', '#b09373', '#7a6856'];
  let y = 2;
  while (y < size) {
    const h = 22 + Math.floor(rand() * 24);
    let x = 2;
    while (x < size) {
      const w = 32 + Math.floor(rand() * 48);
      const col = palette[Math.floor(rand() * palette.length)];
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x, y, Math.min(w, size - x - 2), Math.min(h, size - y - 2), 6);
      c.fill();
      // Subtle highlight top edge on each stone
      c.fillStyle = 'rgba(255, 240, 220, 0.16)';
      c.fillRect(x + 4, y + 2, Math.max(4, Math.min(w, size - x - 8) - 6), 4);
      const bv = 165 + Math.floor(rand() * 75);
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.beginPath();
      b.roundRect(x, y, Math.min(w, size - x - 2), Math.min(h, size - y - 2), 6);
      b.fill();
      x += w + 4;
    }
    y += h + 4;
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.5, 1.5);
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.5, 1.5);
  return { map, bumpMap };
}

/** Curved perforated copper-bronze mesh + backlit CRYSTAL ICON signage (hub.png) */
function createCrystalSignTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');

  // Rich copper-bronze background with warm bottom-edge LED wash
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#5a3220');
  bg.addColorStop(0.55, '#8c4c2f');
  bg.addColorStop(0.88, '#c27746');
  bg.addColorStop(1, '#f0aa6e');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  // Fine architectural perforated mesh grid
  c.fillStyle = 'rgba(30, 12, 6, 0.34)';
  for (let y = 0; y < h; y += 10) {
    for (let x = (y % 20 === 0 ? 0 : 5); x < w; x += 10) {
      c.fillRect(x, y, 4, 4);
    }
  }
  // Subtle vertical seam bands
  c.fillStyle = 'rgba(40, 18, 8, 0.25)';
  for (let x = 0; x < w; x += 64) {
    c.fillRect(x, 0, 2, h);
  }

  // Crisp glowing backlit signage: CRYSTAL ICON (with signature cyan triangle 'A')
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '600 94px "Plus Jakarta Sans", system-ui, sans-serif';
  c.shadowColor = 'rgba(255, 240, 210, 0.72)';
  c.shadowBlur = 18;
  c.fillStyle = '#fdfaf4';

  const cy = 128;
  // Left letters
  c.fillText('CRYST', 238, cy);
  // Iconic blue triangle 'A'
  c.save();
  c.shadowColor = 'rgba(66, 198, 255, 0.85)';
  c.shadowBlur = 16;
  c.fillStyle = '#38b6ff';
  c.beginPath();
  c.moveTo(436, cy - 35);
  c.lineTo(476, cy + 32);
  c.lineTo(396, cy + 32);
  c.closePath();
  c.fill();
  c.fillStyle = '#a24e2f';
  c.beginPath();
  c.moveTo(436, cy + 2);
  c.lineTo(450, cy + 24);
  c.lineTo(422, cy + 24);
  c.closePath();
  c.fill();
  c.restore();
  // Right letters
  c.fillText('L  ICON', 706, cy);
  c.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Warm illuminated double-height boutique showroom storefront (hub.png lower floors) */
function createRetailStorefrontTexture() {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');

  // Warm cozy retail interior wash
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fff2d8');
  bg.addColorStop(0.28, '#e3caa2');
  bg.addColorStop(0.75, '#8c6f52');
  bg.addColorStop(1, '#3b2e24');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  const rand = seededRand(707);
  // Subtle boutique shelving bays, ceiling spotlights & interior warmth
  for (let i = 0; i < 8; i++) {
    const bx = i * 128;
    // Soft ceiling spotlight cone
    const sg = c.createRadialGradient(bx + 64, 24, 4, bx + 64, 48, 86);
    sg.addColorStop(0, 'rgba(255, 250, 232, 0.85)');
    sg.addColorStop(1, 'rgba(255, 230, 185, 0)');
    c.fillStyle = sg;
    c.fillRect(bx, 0, 128, 180);

    // Interior back shelves / display racks
    c.fillStyle = 'rgba(72, 54, 40, 0.42)';
    c.fillRect(bx + 18, 130, 92, 6);
    c.fillRect(bx + 18, 165, 92, 6);
    c.fillRect(bx + 20 + rand() * 30, 175, 28, 60);

    // Subtle mid-level mezzanine slab line across double-height storefront
    c.fillStyle = '#252424';
    c.fillRect(bx, 120, 128, 10);
    // Vertical dark aluminum mullion
    c.fillStyle = '#232222';
    c.fillRect(bx, 0, 6, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Cool blue-slate upper office multi-pane grid texture (hub.png upper wings) */
function createOfficeWindowTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');

  c.fillStyle = '#232629';
  c.fillRect(0, 0, w, h);

  const cols = 4;
  const rows = 2;
  const cw = w / cols;
  const ch = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw + 6;
      const y = r * ch + 8;
      const ww = cw - 12;
      const hh = ch - 16;
      const g = c.createLinearGradient(x, y, x, y + hh);
      g.addColorStop(0, '#9fb0c2');
      g.addColorStop(0.55, '#596d82');
      g.addColorStop(1, '#313d49');
      c.fillStyle = g;
      c.fillRect(x, y, ww, hh);
      // Faint diagonal sky sheen
      c.fillStyle = 'rgba(255, 255, 255, 0.14)';
      c.beginPath();
      c.moveTo(x + 8, y);
      c.lineTo(x + 36, y);
      c.lineTo(x + 12, y + hh);
      c.lineTo(x, y + hh);
      c.closePath();
      c.fill();
      // Fine interior divider
      c.fillStyle = '#202226';
      c.fillRect(x + ww * 0.5 - 2, y, 4, hh);
    }
    c.fillStyle = '#1f2124';
    c.fillRect(0, r * ch, w, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Champagne-gold perforated vertical accent pier texture (hub.png) */
function createGoldMeshTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext('2d');
  const g = c.createLinearGradient(0, 0, size, 0);
  g.addColorStop(0, '#997136');
  g.addColorStop(0.5, '#d4b068');
  g.addColorStop(1, '#8c6630');
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  c.fillStyle = 'rgba(42, 28, 12, 0.28)';
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      c.fillRect(x + 2, y + 2, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp angled concrete entrance gate banner: AL NOOR RESIDENCY (al-noor.png) */
function createAlNoorGateTexture() {
  const w = 512;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = '#5c5a56';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#3f3d39';
  c.fillRect(0, 0, w, 10);
  c.fillRect(0, h - 10, w, 10);
  c.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#f2ce7e';
  c.fillText('AL NOOR RESIDENCY', w / 2, h / 2 + 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Crisp 7-floor residential facade texture for Al-Noor campus towers */
function createAlNoorFacadeTexture(isHeroRust = false) {
  const w = 256;
  const h = 512;
  const cc = document.createElement('canvas');
  cc.width = w;
  cc.height = h;
  const c = cc.getContext('2d');
  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const e = ec.getContext('2d');

  // Main exterior masonry paint (terracotta-rust hero vs warm off-white towers)
  c.fillStyle = isHeroRust ? '#9e5336' : '#ebe5db';
  c.fillRect(0, 0, w, h);
  e.fillStyle = '#000000';
  e.fillRect(0, 0, w, h);

  // Subtle recessed beige center panel on hero tower
  if (isHeroRust) {
    c.fillStyle = '#c8ae8d';
    c.fillRect(72, 0, 112, h);
  }

  const rand = seededRand(isHeroRust ? 123 : 456);
  const floors = 7;
  const fh = h / floors;
  const cols = [24, 96, 172];
  for (let f = 0; f < floors; f++) {
    const y = f * fh + 14;
    cols.forEach((cx) => {
      const cw = 54;
      const ch = fh - 26;
      // Dark interior balcony recess
      c.fillStyle = '#2a221d';
      c.fillRect(cx, y, cw, ch);
      // Warm apartment window glow
      const glow = rand();
      if (glow > 0.35) {
        c.fillStyle = '#5e4b38';
        c.fillRect(cx + 4, y + 4, cw - 8, ch * 0.56);
        e.fillStyle = glow > 0.72 ? '#ffd28e' : '#cc8a4e';
        e.globalAlpha = 0.65;
        e.fillRect(cx + 6, y + 6, cw - 12, ch * 0.5);
        e.globalAlpha = 1;
      } else {
        c.fillStyle = '#33404c';
        c.fillRect(cx + 4, y + 4, cw - 8, ch * 0.56);
      }
      // Balcony horizontal brown metal rail
      c.fillStyle = isHeroRust ? '#3b241a' : '#5e4535';
      c.fillRect(cx, y + ch * 0.64, cw, 5);
      c.fillRect(cx, y + ch * 0.8, cw, 3);
      c.fillRect(cx, y + ch - 4, cw, 4);
    });
    // Crisp projecting floor slab edge
    c.fillStyle = isHeroRust ? '#d8c5aa' : '#dfd8cc';
    c.fillRect(0, f * fh, w, 8);
  }
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

/** Realistic wood deck plank texture for Lacasa Resort */
function createWoodDeckTexture() {
  const size = 256;
  const cc = document.createElement('canvas');
  cc.width = size;
  cc.height = size;
  const c = cc.getContext('2d');
  c.fillStyle = '#7d5b3e';
  c.fillRect(0, 0, size, size);
  const rand = seededRand(44);
  for (let y = 0; y < size; y += 16) {
    const d = Math.floor((rand() - 0.5) * 20);
    c.fillStyle = `rgb(${124 + d}, ${90 + d}, ${60 + d})`;
    c.fillRect(0, y + 1, size, 14);
    c.fillStyle = 'rgba(42,26,14,0.35)';
    c.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(cc);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Sky-gradient reflection environment map */
function createEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(24, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vD;
        void main() {
          float y = vD.y;
          vec3 ground = vec3(0.32, 0.28, 0.24);
          vec3 horizon = vec3(0.95, 0.88, 0.78);
          vec3 sky = vec3(0.46, 0.62, 0.82);
          vec3 col = mix(ground, horizon, smoothstep(-0.2, 0.05, y));
          col = mix(col, sky, smoothstep(0.05, 0.65, y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  envScene.add(dome);
  const rt = pmrem.fromScene(envScene, 0.03);
  dome.geometry.dispose();
  dome.material.dispose();
  pmrem.dispose();
  return rt;
}

/** Lattice tower crane for the apartment construction sequence */
function createTowerCrane(steelMat, amberMat) {
  const root = new THREE.Group();
  const mastGroup = new THREE.Group();
  root.add(mastGroup);
  const mastH = 6.9;
  const half = 0.16;
  [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ].forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, mastH, 0.035), steelMat);
    leg.position.set(cx, mastH * 0.5, cz);
    leg.castShadow = true;
    mastGroup.add(leg);
  });
  const pts = [];
  const bays = 16;
  const bh = mastH / bays;
  for (let i = 0; i < bays; i++) {
    const y0 = i * bh;
    const y1 = y0 + bh;
    pts.push(
      new THREE.Vector3(-half, y0, half),
      new THREE.Vector3(half, y1, half),
      new THREE.Vector3(-half, y0, -half),
      new THREE.Vector3(half, y1, -half),
      new THREE.Vector3(half, y0, -half),
      new THREE.Vector3(half, y1, half),
      new THREE.Vector3(-half, y0, -half),
      new THREE.Vector3(-half, y1, half)
    );
  }
  mastGroup.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x3b3e42 })
    )
  );
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.88), steelMat);
  pad.position.y = 0.07;
  root.add(pad);

  const jibPivot = new THREE.Group();
  jibPivot.position.y = mastH;
  mastGroup.add(jibPivot);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), amberMat);
  cab.position.set(0.2, -0.04, 0.12);
  jibPivot.add(cab);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.14), amberMat);
  boom.position.set(-1.55, 0.12, 0);
  boom.castShadow = true;
  jibPivot.add(boom);
  const cJib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.14), steelMat);
  cJib.position.set(0.8, 0.12, 0);
  jibPivot.add(cJib);
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.28), steelMat);
  ballast.position.set(1.36, 0.22, 0);
  jibPivot.add(ballast);
  const hoist = new THREE.Group();
  hoist.position.set(-2.25, 0.08, 0);
  jibPivot.add(hoist);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.85, 6), steelMat);
  cable.position.y = -0.925;
  hoist.add(cable);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.09), amberMat);
  hook.position.y = -1.85;
  hoist.add(hook);

  return { root, mastGroup, jibPivot, hoist };
}

/** High-detail transparent alpha-cutout feathered palm frond texture */
function createPalmFrondTexture() {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  // Tapered central rachis stem
  const stemGrad = c.createLinearGradient(cx, h, cx, 12);
  stemGrad.addColorStop(0, '#5a6130');
  stemGrad.addColorStop(0.5, '#4b6b2f');
  stemGrad.addColorStop(1, '#688a3c');
  c.strokeStyle = stemGrad;
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx, h - 8);
  c.lineTo(cx, 18);
  c.stroke();

  // 28 pairs of finely tapered botanical pinnate leaflets
  const rand = seededRand(612);
  const pairs = 28;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1); // 0 = base, 1 = tip
    const y = h - 34 - t * (h - 62);
    // Natural teardrop frond outline width
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const len = 18 + env * 102;
    const width = 4.2 + env * 3.8;
    const tilt = 22 + t * 44;

    [-1, 1].forEach((side) => {
      const tipX = cx + side * len * (0.94 + rand() * 0.1);
      const tipY = y - tilt * (0.75 + rand() * 0.35);
      const ctrlX = cx + side * len * 0.52;
      const ctrlY = y - tilt * 0.18;

      const shade = Math.floor((rand() - 0.5) * 18);
      const g = c.createLinearGradient(cx, y, tipX, tipY);
      g.addColorStop(0, `rgb(${44 + shade}, ${76 + shade}, ${34 + Math.floor(shade * 0.5)})`);
      g.addColorStop(0.65, `rgb(${64 + shade}, ${106 + shade}, ${44 + Math.floor(shade * 0.5)})`);
      g.addColorStop(1, `rgb(${94 + shade}, ${134 + shade}, ${58 + Math.floor(shade * 0.5)})`);

      c.fillStyle = g;
      c.beginPath();
      c.moveTo(cx, y + width * 0.45);
      c.quadraticCurveTo(ctrlX, ctrlY + width * 0.6, tipX, tipY);
      c.quadraticCurveTo(ctrlX, ctrlY - width * 0.7, cx, y - width * 0.55);
      c.closePath();
      c.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Realistic ringed palm bark texture */
function createPalmBarkTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = '#6f5a46';
  c.fillRect(0, 0, w, h);

  const rand = seededRand(249);
  for (let y = 0; y < h; y += 12) {
    const dv = Math.floor((rand() - 0.5) * 18);
    c.fillStyle = `rgb(${112 + dv}, ${91 + dv}, ${72 + dv})`;
    c.fillRect(0, y, w, 9);
    c.fillStyle = 'rgba(42, 32, 22, 0.55)';
    c.fillRect(0, y + 9, w, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.5);
  return tex;
}

/** Organic leafy hedge foliage texture */
function createHedgeTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext('2d');
  c.fillStyle = '#334d25';
  c.fillRect(0, 0, size, size);

  const rand = seededRand(818);
  const colors = ['#3f612d', '#4f7634', '#2c4420', '#638a3d', '#47682e'];
  for (let i = 0; i < 1800; i++) {
    c.fillStyle = colors[Math.floor(rand() * colors.length)];
    c.beginPath();
    c.ellipse(
      rand() * size,
      rand() * size,
      3 + rand() * 6,
      2 + rand() * 4,
      rand() * Math.PI,
      0,
      Math.PI * 2
    );
    c.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/** Realistic arched botanical palm tree with ringed trunk & 12 feathered fronds */
function createSlenderPalm(height, trunkMat, frondMat, frondGeo, seedOffset = 0) {
  const g = new THREE.Group();
  const rand = seededRand(301 + seedOffset * 41);

  // Graceful slightly curved trunk with organic taper (wider base, slender crown)
  const leanX = (rand() - 0.5) * 0.18;
  const leanZ = (rand() - 0.5) * 0.12;
  const segs = 10;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.45, height * 0.45, leanZ * 0.45),
    new THREE.Vector3(leanX, height, leanZ),
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, segs, 0.048, 8, false);
  // Subtle natural trunk taper from wider base to narrower neck
  const pos = trunkGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const t = clamp(py / height, 0, 1);
    const center = curve.getPoint(t);
    const taper = lerp(1.28, 0.68, t);
    pos.setX(i, center.x + (pos.getX(i) - center.x) * taper);
    pos.setZ(i, center.z + (pos.getZ(i) - center.z) * taper);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  // Crown base node
  const crown = new THREE.Group();
  crown.position.set(leanX, height, leanZ);
  g.add(crown);

  // Scale fronds proportionally to tree height
  const fScale = 0.62 + (height / 1.8) * 0.46;

  // Tier 1: 7 full gracefully drooping outer fronds
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.rotation.order = 'YXZ';
    f.rotation.y = a;
    f.rotation.x = 1.18 + (rand() - 0.5) * 0.16; // drooping gracefully outward
    f.scale.setScalar(fScale * (0.94 + rand() * 0.16));
    f.castShadow = true;
    crown.add(f);
  }

  // Tier 2: 5 slightly higher young upright fronds
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.35 + (rand() - 0.5) * 0.28;
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.rotation.order = 'YXZ';
    f.rotation.y = a;
    f.rotation.x = 0.72 + (rand() - 0.5) * 0.14;
    f.scale.setScalar(fScale * (0.76 + rand() * 0.14));
    f.castShadow = true;
    crown.add(f);
  }

  return g;
}

export function createShaktiScene(canvas, options = {}) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentTheme = options.theme || 'light';
  let currentType = options.type || 'apartments';
  let targetProgress = clamp(options.progress ?? 0, 0, 1);
  let visualProgress = targetProgress;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const t0 = THEMES[currentTheme];
  const scene = new THREE.Scene();
  const envRT = createEnvMap(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.82;

  const camera = new THREE.PerspectiveCamera(29, 16 / 9, 0.5, 130);

  const hemiLight = new THREE.HemisphereLight(t0.hemiSky, t0.hemiGround, t0.hemiIntensity);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(t0.keyColor, t0.keyIntensity);
  keyLight.position.set(11, 15, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 48;
  const sc = 9.5;
  keyLight.shadow.camera.left = -sc;
  keyLight.shadow.camera.right = sc;
  keyLight.shadow.camera.top = sc;
  keyLight.shadow.camera.bottom = -sc;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.024;
  keyLight.shadow.radius = 1.6;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(t0.rimColor, t0.rimIntensity);
  rimLight.position.set(-11, 9, -10);
  scene.add(rimLight);

  // Shared realistic PBR materials
  const concreteMaps = createConcreteMaps();
  const claddingMaps = createCladdingMaps();
  const terracottaMaps = createTerracottaMaps();
  const shingleMaps = createShingleMaps();
  const riverStoneMaps = createRiverStoneMaps();
  const earthMaps = createEarthMaps();
  const glassMaps = createGlassMaps();
  const woodDeckTex = createWoodDeckTexture();
  const crystalSignTex = createCrystalSignTexture();
  const retailTex = createRetailStorefrontTexture();
  const officeWinTex = createOfficeWindowTexture();
  const goldMeshTex = createGoldMeshTexture();

  const crystalSignMat = new THREE.MeshStandardMaterial({
    map: crystalSignTex,
    emissiveMap: crystalSignTex,
    emissive: 0xffd7b0,
    emissiveIntensity: 0.48,
    roughness: 0.42,
    metalness: 0.36,
  });
  const retailMat = new THREE.MeshStandardMaterial({
    map: retailTex,
    emissiveMap: retailTex,
    emissive: 0xffe4b8,
    emissiveIntensity: 0.55,
    roughness: 0.16,
    metalness: 0.25,
  });
  const officeWinMat = new THREE.MeshStandardMaterial({
    map: officeWinTex,
    roughness: 0.18,
    metalness: 0.72,
  });
  const goldPierMat = new THREE.MeshStandardMaterial({
    map: goldMeshTex,
    roughness: 0.34,
    metalness: 0.72,
  });
  const copperFasciaMat = new THREE.MeshStandardMaterial({
    color: 0x8f5637,
    roughness: 0.46,
    metalness: 0.4,
  });
  const ledStripMat = new THREE.MeshBasicMaterial({
    color: 0xffe0aa,
  });

  const shingleMat = new THREE.MeshStandardMaterial({
    map: shingleMaps.map,
    bumpMap: shingleMaps.bumpMap,
    bumpScale: 0.055,
    roughness: 0.84,
    metalness: 0.04,
  });
  const riverStoneMat = new THREE.MeshStandardMaterial({
    map: riverStoneMaps.map,
    bumpMap: riverStoneMaps.bumpMap,
    bumpScale: 0.075,
    roughness: 0.9,
    metalness: 0.02,
  });
  const creamStuccoMat = new THREE.MeshStandardMaterial({
    color: 0xefe8da,
    roughness: 0.82,
    metalness: 0.02,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c28,
    roughness: 0.52,
    metalness: 0.14,
  });
  const slateDeckMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.025,
    color: 0x5c6064,
    roughness: 0.78,
    metalness: 0.08,
  });
  const warmWinMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c20,
    emissive: 0xffc675,
    emissiveIntensity: 0.88,
    roughness: 0.16,
    metalness: 0.45,
  });
  const goldMedallionMat = new THREE.MeshStandardMaterial({
    color: 0xd9b56c,
    roughness: 0.34,
    metalness: 0.72,
  });
  const umbrellaMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4,
    roughness: 0.75,
  });
  const hedgeTex = createHedgeTexture();
  const hedgeMat = new THREE.MeshStandardMaterial({
    map: hedgeTex,
    roughness: 0.92,
  });
  const palmFrondTex = createPalmFrondTexture();
  const palmBarkTex = createPalmBarkTexture();
  const palmBarkMat = new THREE.MeshStandardMaterial({
    map: palmBarkTex,
    roughness: 0.9,
  });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    map: palmFrondTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.02,
  });
  // Shared gracefully arched parabolic frond geometry (pivot at stem base)
  const sharedFrondGeo = new THREE.PlaneGeometry(0.56, 1.05, 2, 10);
  sharedFrondGeo.translate(0, 0.525, 0);
  const fPos = sharedFrondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fy = fPos.getY(i);
    const fx = fPos.getX(i);
    const t = fy / 1.05; // 0 = base, 1 = tip
    // Natural outward parabolic arch + slight V-cup cross section
    const archZ = Math.pow(t, 1.85) * 0.36;
    const cupZ = -Math.abs(fx) * 0.18;
    fPos.setZ(i, archZ + cupZ);
  }
  sharedFrondGeo.computeVertexNormals();

  const earthMat = new THREE.MeshStandardMaterial({
    map: earthMaps.map,
    bumpMap: earthMaps.bumpMap,
    bumpScale: 0.06,
    color: t0.earthTint.clone(),
    roughness: 0.94,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.035,
    color: t0.concreteTint.clone(),
    roughness: 0.86,
  });
  const apronMat = new THREE.MeshStandardMaterial({
    map: concreteMaps.map,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.02,
    color: t0.curbColor.clone(),
    roughness: 0.85,
  });
  const claddingMat = new THREE.MeshStandardMaterial({
    map: claddingMaps.map,
    bumpMap: claddingMaps.bumpMap,
    bumpScale: 0.03,
    color: t0.claddingTint.clone(),
    roughness: 0.72,
  });
  const alNoorGateTex = createAlNoorGateTexture();
  const alNoorRustMaps = createAlNoorFacadeTexture(true);
  const alNoorWhiteMaps = createAlNoorFacadeTexture(false);

  const alNoorGateMat = new THREE.MeshStandardMaterial({
    map: alNoorGateTex,
    roughness: 0.62,
  });
  const alNoorRustMat = new THREE.MeshStandardMaterial({
    map: alNoorRustMaps.map,
    emissiveMap: alNoorRustMaps.emissiveMap,
    emissive: 0xffcb84,
    emissiveIntensity: 0.25,
    roughness: 0.72,
  });
  const alNoorWhiteMat = new THREE.MeshStandardMaterial({
    map: alNoorWhiteMaps.map,
    emissiveMap: alNoorWhiteMaps.emissiveMap,
    emissive: 0xffd79e,
    emissiveIntensity: 0.22,
    roughness: 0.76,
  });
  const rustWallMat = new THREE.MeshStandardMaterial({
    color: 0x9b5235,
    roughness: 0.76,
  });
  const offWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xeae4d9,
    roughness: 0.78,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x4b4e52,
    roughness: 0.9,
  });
  const cypressMat = new THREE.MeshStandardMaterial({
    map: hedgeTex,
    color: 0x486932,
    roughness: 0.9,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: woodDeckTex,
    roughness: 0.78,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: t0.accentDark.clone(),
    roughness: 0.42,
    metalness: 0.55,
  });
  const woodBronzeMat = new THREE.MeshStandardMaterial({
    color: t0.woodTint.clone(),
    roughness: 0.45,
    metalness: 0.28,
  });
  const craneSteelMat = new THREE.MeshStandardMaterial({
    color: 0x303438,
    roughness: 0.46,
    metalness: 0.68,
  });
  const craneAmberMat = new THREE.MeshStandardMaterial({
    color: 0xc47b27,
    roughness: 0.42,
    metalness: 0.4,
  });
  const rebarMat = new THREE.MeshStandardMaterial({
    color: 0x5c4234,
    roughness: 0.65,
    metalness: 0.75,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xcf2424,
    roughness: 0.3,
    metalness: 0.22,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    map: glassMaps.map,
    emissiveMap: glassMaps.emissiveMap,
    emissive: t0.glassEmissive.clone(),
    emissiveIntensity: 0.0,
    roughness: 0.14,
    metalness: 0.8,
  });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x5a6e47, roughness: 0.95 });
  const poolWaterUniforms = { uTime: { value: 0 } };
  const poolWaterMat = new THREE.ShaderMaterial({
    uniforms: poolWaterUniforms,
    transparent: true,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv * 8.0;
        float w = sin(uv.x * 2.1 + uTime * 1.3) * cos(uv.y * 1.8 - uTime * 1.1);
        vec3 deep = vec3(0.08, 0.44, 0.64);
        vec3 light = vec3(0.32, 0.78, 0.9);
        vec3 col = mix(deep, light, smoothstep(-0.6, 0.95, w) * 0.65 + 0.15);
        float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        col = mix(vec3(0.84, 0.92, 0.95), col, smoothstep(0.0, 0.05, edge));
        gl_FragColor = vec4(col, 0.94);
      }
    `,
  });

  // =========================================================
  // SHARED BASE: ROUGH NATURAL LAND PLOT (IDENTICAL AT 0%!)
  // =========================================================
  const plotW = 6.2;
  const plotD = 4.6;

  const shadowCatchMat = new THREE.ShadowMaterial({
    opacity: t0.shadowOpacity,
    color: 0x1a1510,
    depthWrite: false,
  });
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), shadowCatchMat);
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = -0.002;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  const earthPad = new THREE.Mesh(new THREE.BoxGeometry(plotW, 0.14, plotD), earthMat);
  earthPad.position.y = 0.07;
  earthPad.receiveShadow = true;
  earthPad.castShadow = true;
  scene.add(earthPad);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(plotW + 0.36, 0.16, 1.05), apronMat);
  apron.position.set(0, 0.08, plotD * 0.5 + 0.42);
  apron.receiveShadow = true;
  apron.castShadow = true;
  scene.add(apron);

  const curbH = 0.24;
  [
    [plotW + 0.36, 0.18, 0, -plotD * 0.5 - 0.09],
    [0.18, plotD + 0.18, -plotW * 0.5 - 0.09, 0],
    [0.18, plotD + 0.18, plotW * 0.5 + 0.09, 0],
  ].forEach(([w, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, curbH, d), apronMat);
    m.position.set(x, curbH * 0.5, z);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  });

  // Untouched rough soil mounds, clods & scrub (ZERO rods/fences at 0%!)
  const roughGeo = new THREE.PlaneGeometry(plotW - 0.12, plotD - 0.12, 48, 36);
  roughGeo.rotateX(-Math.PI / 2);
  const posAttr = roughGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const ex = Math.max(0, 1 - Math.pow(Math.abs(x) / ((plotW - 0.12) * 0.5), 4));
    const ez = Math.max(0, 1 - Math.pow(Math.abs(z) / ((plotD - 0.12) * 0.5), 4));
    const h =
      0.08 +
      0.11 * Math.sin(x * 1.45 + 0.4) * Math.cos(z * 1.35 - 0.6) +
      0.065 * Math.sin(x * 3.1 - z * 2.4 + 1.2) +
      0.04 * Math.cos(x * 5.2 + z * 4.7);
    posAttr.setY(i, Math.max(0.01, h * ex * ez));
  }
  roughGeo.computeVertexNormals();
  const roughLandGroup = new THREE.Group();
  roughLandGroup.position.y = 0.135;
  scene.add(roughLandGroup);
  const roughMesh = new THREE.Mesh(roughGeo, earthMat);
  roughMesh.castShadow = true;
  roughMesh.receiveShadow = true;
  roughLandGroup.add(roughMesh);

  const clodRand = seededRand(712);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x7c7060, roughness: 0.96 });
  const scrubMat = new THREE.MeshStandardMaterial({ color: 0x7c7450, roughness: 0.95 });
  const clodGeo = new THREE.DodecahedronGeometry(0.11, 0);
  for (let i = 0; i < 34; i++) {
    const isScrub = i > 23;
    const m = new THREE.Mesh(clodGeo, isScrub ? scrubMat : i % 2 === 0 ? rockMat : earthMat);
    m.scale.set(
      isScrub ? 0.9 + clodRand() * 1.4 : 0.45 + clodRand() * 1.25,
      isScrub ? 0.45 + clodRand() * 0.55 : 0.25 + clodRand() * 0.55,
      isScrub ? 0.9 + clodRand() * 1.2 : 0.45 + clodRand() * 1.15
    );
    m.position.set((clodRand() - 0.5) * (plotW - 0.8), 0.09, (clodRand() - 0.5) * (plotD - 0.8));
    m.rotation.set(clodRand() * 3, clodRand() * 3, clodRand() * 3);
    m.castShadow = true;
    m.receiveShadow = true;
    roughLandGroup.add(m);
  }

  // Site hoarding posts appear only during active construction
  const hoardingGroup = new THREE.Group();
  scene.add(hoardingGroup);
  const postGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6);
  [
    [-3.05, -2.25],
    [0, -2.25],
    [3.05, -2.25],
    [-3.05, 2.25],
    [3.05, 2.25],
  ].forEach(([hx, hz]) => {
    const p = new THREE.Mesh(postGeo, craneSteelMat);
    p.position.set(hx, 0.42, hz);
    p.castShadow = true;
    hoardingGroup.add(p);
  });
  const ribbonBack = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.045, 0.015), crimsonMat);
  ribbonBack.position.set(0, 0.62, -2.25);
  hoardingGroup.add(ribbonBack);

  // =========================================================
  // TYPE 1: APARTMENTS — AL-NOOR RESIDENCY (faithful to al-noor.png!)
  // 5-tower gated residential campus: hero terracotta-rust tower,
  // 4 white/cream towers, asphalt courtyard, gardens, cypress row
  // & signature golden-lettered 'AL NOOR RESIDENCY' gate arch!
  // =========================================================
  const aptGroup = new THREE.Group();
  aptGroup.position.y = 0.14;
  scene.add(aptGroup);

  const rebarGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.52, 6);
  const aptFootings = new THREE.Group();
  aptGroup.add(aptFootings);
  [-1.95, -0.25, 1.85].forEach((fx) => {
    [-0.95, 0.45].forEach((fz) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.55), concreteMat);
      pad.position.set(fx, 0.05, fz);
      pad.castShadow = true;
      aptFootings.add(pad);
      [-0.08, 0.08].forEach((rx) => {
        const bar = new THREE.Mesh(rebarGeo, rebarMat);
        bar.position.set(fx + rx, 0.24, fz);
        aptFootings.add(bar);
      });
    });
  });

  // Campus asphalt driveway & internal garden islands
  const aptCampusBase = new THREE.Group();
  aptGroup.add(aptCampusBase);
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.08, 4.35).translate(0, 0.04, 0),
    asphaltMat
  );
  asphalt.receiveShadow = true;
  aptCampusBase.add(asphalt);

  const gardenCenter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 1.65), lawnMat);
  gardenCenter.position.set(0.95, 0.09, -0.35);
  aptCampusBase.add(gardenCenter);
  const gardenLeft = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 1.15), lawnMat);
  gardenLeft.position.set(-1.35, 0.09, 0.65);
  aptCampusBase.add(gardenLeft);
  const frontLawnL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.65), lawnMat);
  frontLawnL.position.set(-1.6, 0.09, 1.85);
  aptCampusBase.add(frontLawnL);

  const crane = createTowerCrane(craneSteelMat, craneAmberMat);
  crane.root.position.set(1.05, 0.08, -1.45);
  crane.mastGroup.scale.y = 0.72;
  aptGroup.add(crane.root);

  // Helper: build one realistic Al-Noor multi-storey residential tower
  const makeCampusTower = (w, h, d, x, z, isHeroRust) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0.08, z);

    const facadeMat = isHeroRust ? alNoorRustMat : alNoorWhiteMat;
    const solidMat = isHeroRust ? rustWallMat : offWhiteMat;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d).translate(0, h * 0.5, 0),
      [facadeMat, facadeMat, solidMat, solidMat, facadeMat, facadeMat]
    );
    body.castShadow = true;
    body.receiveShadow = true;
    tg.add(body);

    // Projecting dark balcony stacks on front corners
    const balcStack = new THREE.BoxGeometry(0.28, h * 0.9, 0.14).translate(0, h * 0.45, 0);
    [-w * 0.34, w * 0.34].forEach((bx) => {
      const b = new THREE.Mesh(balcStack, isHeroRust ? walnutMat : solidMat);
      b.position.set(bx, h * 0.06, d * 0.5 + 0.04);
      b.castShadow = true;
      tg.add(b);
    });

    // Clean roof parapet & stair bulkhead
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), offWhiteMat);
    cap.position.y = h + 0.05;
    cap.castShadow = true;
    tg.add(cap);

    const bulkhead = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.36, 0.34, d * 0.36).translate(0, 0.17, 0),
      solidMat
    );
    bulkhead.position.set(isHeroRust ? 0.12 : -0.1, h + 0.1, -0.05);
    bulkhead.castShadow = true;
    tg.add(bulkhead);

    aptGroup.add(tg);
    return tg;
  };

  // Exact 5-tower composition mirroring al-noor.png!
  const aptRearLeft = makeCampusTower(1.38, 2.58, 1.05, -0.58, -1.32, false);
  const aptRearRight = makeCampusTower(1.75, 2.68, 1.02, 1.02, -1.38, false);
  const aptFrontLeft = makeCampusTower(1.42, 2.28, 1.18, -2.18, 0.12, false);
  const aptFrontCenter = makeCampusTower(1.48, 2.42, 1.24, -0.25, 0.35, true); // HERO TERRACOTTA TOWER
  const aptFrontRight = makeCampusTower(1.32, 2.38, 1.48, 2.18, 0.28, false);

  // Signature angled concrete 'AL NOOR RESIDENCY' gated entrance portal
  const aptGate = new THREE.Group();
  aptGate.position.set(0.95, 0.08, 1.62);
  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.24), walnutMat);
  gatePillarL.position.set(-0.68, 0.31, 0);
  aptGate.add(gatePillarL);
  const gatePillarR = gatePillarL.clone();
  gatePillarR.position.x = 0.68;
  aptGate.add(gatePillarR);
  const gateGuard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.22), offWhiteMat);
  gateGuard.position.set(0, 0.21, 0);
  aptGate.add(gateGuard);
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 0.28), alNoorGateMat);
  gateBeam.position.set(0, 0.68, 0);
  gateBeam.castShadow = true;
  aptGate.add(gateBeam);
  aptGroup.add(aptGate);

  // Neat front row of upright cypress/ashoka trees + botanical palm by the gate
  const aptGreenery = new THREE.Group();
  aptGroup.add(aptGreenery);
  const cypressGeo = new THREE.ConeGeometry(0.11, 0.56, 7).translate(0, 0.28, 0);
  [-2.7, -2.35, -2.0, -1.65, -1.3, -0.95, -0.6, -0.2, 0.12].forEach((tx, idx) => {
    const cy = new THREE.Mesh(cypressGeo, cypressMat);
    cy.position.set(tx, 0.1, 1.48 + (idx % 2) * 0.04);
    cy.scale.y = 0.85 + (idx % 3) * 0.16;
    cy.castShadow = true;
    aptGreenery.add(cy);
  });
  const gatePalm = createSlenderPalm(1.18, palmBarkMat, palmFrondMat, sharedFrondGeo, 21);
  gatePalm.position.set(1.38, 0.1, 0.48);
  aptGreenery.add(gatePalm);

  // =========================================================
  // TYPE 2: RESORT — FAITHFUL LACASA CLUB & RESORT (from resort.png!)
  // Crisp L-shaped architecture: long left wing + 5 arched dormers +
  // stacked-stone medallion gable + 2-tier entrance rotunda + right
  // grand gable wing w/ oculus & turret + slate pool, cabana & palms!
  // =========================================================
  const resortGroup = new THREE.Group();
  resortGroup.position.y = 0.14;
  scene.add(resortGroup);

  const resBase = new THREE.Group();
  resortGroup.add(resBase);

  // Elevated slate stone courtyard terrace & front warm timber planter border
  const resDeck = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.24, 4.35).translate(0, 0.12, 0),
    slateDeckMat
  );
  resDeck.castShadow = true;
  resDeck.receiveShadow = true;
  resBase.add(resDeck);

  // Low stepped front timber planter retaining strip wrapping the pool deck
  const resFrontPlanter = new THREE.Mesh(
    new THREE.BoxGeometry(5.95, 0.34, 0.22).translate(0, 0.17, 0),
    deckMat
  );
  resFrontPlanter.position.set(0, 0.0, 2.08);
  resFrontPlanter.castShadow = true;
  resBase.add(resFrontPlanter);

  // Courtyard pool rim + shimmering turquoise water
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.38), claddingMat);
  poolRim.position.set(-0.35, 0.24, 1.15);
  poolRim.receiveShadow = true;
  resortGroup.add(poolRim);

  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(3.58, 1.18), poolWaterMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(-0.35, 0.285, 1.15);
  resortGroup.add(poolWater);

  // Helper: framed warm window with dark walnut mullions
  const makeResortWin = (w, h, x, y, z, parent) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.05), walnutMat);
    wg.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), warmWinMat);
    wg.add(pane);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.028, h, 0.07), walnutMat);
    wg.add(mullion);
    parent.add(wg);
  };

  // --- LEFT LONG WING (cream stucco + stone bay + shingle roof + 5 arched dormers) ---
  const resLeftWalls = new THREE.Group();
  resortGroup.add(resLeftWalls);

  const lwBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 1.68, 1.48).translate(0, 0.84, 0),
    creamStuccoMat
  );
  lwBody.position.set(-0.92, 0.24, -1.08);
  lwBody.castShadow = true;
  lwBody.receiveShadow = true;
  resLeftWalls.add(lwBody);

  // Horizontal walnut timber belt dividing ground & first floor
  const lwBelt = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.1, 1.62), walnutMat);
  lwBelt.position.set(-0.92, 1.04, -1.08);
  lwBelt.castShadow = true;
  resLeftWalls.add(lwBelt);

  // Ground-floor dark walnut veranda columns along left wing
  [-2.68, -2.18, -1.35, -0.5, 0.28].forEach((cx) => {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.8, 0.11).translate(0, 0.4, 0),
      walnutMat
    );
    col.position.set(cx, 0.24, -0.26);
    col.castShadow = true;
    resLeftWalls.add(col);
  });

  // Rustic stacked-stone feature bay projection on left wing + balcony
  const stoneBay = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.72, 1.62).translate(0, 0.86, 0),
    riverStoneMat
  );
  stoneBay.position.set(-1.68, 0.24, -1.05);
  stoneBay.castShadow = true;
  stoneBay.receiveShadow = true;
  resLeftWalls.add(stoneBay);

  const stoneBalc = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.22), creamStuccoMat);
  stoneBalc.position.set(-1.68, 1.12, -0.22);
  resLeftWalls.add(stoneBalc);

  // Crisp glowing upper windows across left wing
  [-2.42, -1.85, -1.5, -0.95, -0.35, 0.22].forEach((wx) => {
    makeResortWin(0.32, 0.36, wx, 1.44, -0.32, resLeftWalls);
  });
  [-2.42, -1.68, -0.92, -0.32].forEach((wx) => {
    makeResortWin(0.38, 0.44, wx, 0.62, -0.32, resLeftWalls);
  });

  // Left Wing Roof Group: pitched shingle gable + stone medallion gable + 5 arched dormers + ridge vents
  const resLeftRoof = new THREE.Group();
  resortGroup.add(resLeftRoof);

  // True crisp triangular prism gable roof extruded cleanly!
  const leftRoofShape = new THREE.Shape();
  leftRoofShape.moveTo(-0.88, 0);
  leftRoofShape.lineTo(0, 0.88);
  leftRoofShape.lineTo(0.88, 0);
  leftRoofShape.closePath();
  const leftRoofGeo = new THREE.ExtrudeGeometry(leftRoofShape, {
    depth: 4.18,
    bevelEnabled: false,
  });
  leftRoofGeo.rotateY(Math.PI / 2);
  const leftRoofMesh = new THREE.Mesh(leftRoofGeo, shingleMat);
  leftRoofMesh.position.set(-3.0, 1.9, -1.08);
  leftRoofMesh.castShadow = true;
  leftRoofMesh.receiveShadow = true;
  resLeftRoof.add(leftRoofMesh);

  // Walnut roof fascia ridge cap
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, 0.08), walnutMat);
  ridgeCap.position.set(-0.91, 2.79, -1.08);
  resLeftRoof.add(ridgeCap);

  // 4 subtle rooftop ridge vents
  [-2.45, -1.45, -0.35, 0.65].forEach((vx) => {
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.09, 6), darkMetalMat);
    vent.position.set(vx, 2.84, -1.08);
    resLeftRoof.add(vent);
  });

  // Signature stacked-stone gable peak + circular GOLD MEDALLION emblem!
  const stoneGableShape = new THREE.Shape();
  stoneGableShape.moveTo(-0.46, 0);
  stoneGableShape.lineTo(0, 0.62);
  stoneGableShape.lineTo(0.46, 0);
  stoneGableShape.closePath();
  const stoneGableMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(stoneGableShape, { depth: 0.65, bevelEnabled: false }),
    riverStoneMat
  );
  stoneGableMesh.position.set(-1.68, 1.9, -0.84);
  stoneGableMesh.castShadow = true;
  resLeftRoof.add(stoneGableMesh);

  const goldDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 24), goldMedallionMat);
  goldDisc.rotation.x = Math.PI / 2;
  goldDisc.position.set(-1.68, 2.18, -0.18);
  resLeftRoof.add(goldDisc);

  // 5 razor-sharp cream Arched Dormer Windows marching across the roof slope!
  [-2.38, -1.0, -0.42, 0.16, 0.74].forEach((dx) => {
    const dormer = new THREE.Group();
    dormer.position.set(dx, 2.14, -0.56);

    const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.36), creamStuccoMat);
    dBody.castShadow = true;
    dormer.add(dBody);

    const dHoodGeo = new THREE.ConeGeometry(0.28, 0.2, 4);
    dHoodGeo.rotateY(Math.PI / 4);
    dHoodGeo.scale(0.95, 1, 1.15);
    const dHood = new THREE.Mesh(dHoodGeo, shingleMat);
    dHood.position.y = 0.22;
    dHood.castShadow = true;
    dormer.add(dHood);

    const archWin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 12), warmWinMat);
    archWin.rotation.x = Math.PI / 2;
    archWin.position.set(0, 0.04, 0.175);
    dormer.add(archWin);

    const rectWin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.04), warmWinMat);
    rectWin.position.set(0, -0.04, 0.175);
    dormer.add(rectWin);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.09, 6), walnutMat);
    finial.position.y = 0.34;
    dormer.add(finial);

    resLeftRoof.add(dormer);
  });

  // --- CENTER TWO-TIER ROTUNDA / ENTRANCE PORCH ---
  const resCenterPorch = new THREE.Group();
  resCenterPorch.position.set(0.45, 0.24, -0.15);
  resortGroup.add(resCenterPorch);

  const porchSteps = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.95), slateDeckMat);
  porchSteps.position.set(0, 0.07, 0.12);
  resCenterPorch.add(porchSteps);

  const porchLobby = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.65), warmWinMat);
  porchLobby.position.set(0, 0.44, -0.25);
  resCenterPorch.add(porchLobby);

  [-0.52, -0.18, 0.18, 0.52].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.86, 0.09), walnutMat);
    p.position.set(px, 0.43, 0.34);
    p.castShadow = true;
    resCenterPorch.add(p);
  });

  // Lower hipped canopy roof
  const hip1 = new THREE.Mesh(new THREE.ConeGeometry(0.98, 0.52, 6), shingleMat);
  hip1.position.set(0, 1.12, -0.04);
  hip1.scale.set(1.18, 1, 0.92);
  hip1.castShadow = true;
  resCenterPorch.add(hip1);

  // Upper cupola lantern tier
  const cupBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.42), creamStuccoMat);
  cupBase.position.set(0, 1.38, -0.04);
  resCenterPorch.add(cupBase);
  const hip2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.3, 4), shingleMat);
  hip2.rotation.y = Math.PI / 4;
  hip2.position.set(0, 1.62, -0.04);
  hip2.castShadow = true;
  resCenterPorch.add(hip2);

  // --- RIGHT GRAND DOUBLE-STORY GABLE WING (signature oculus + 4 walnut columns + turret!) ---
  const resRightWalls = new THREE.Group();
  resortGroup.add(resRightWalls);

  const rwBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 1.88, 2.32).translate(0, 0.94, 0),
    creamStuccoMat
  );
  rwBody.position.set(1.88, 0.24, -0.58);
  rwBody.castShadow = true;
  rwBody.receiveShadow = true;
  resRightWalls.add(rwBody);

  // Stone recessed front facade inside the right grand wing
  const rwStoneFace = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 1.82, 0.12).translate(0, 0.91, 0),
    riverStoneMat
  );
  rwStoneFace.position.set(1.88, 0.24, 0.56);
  resRightWalls.add(rwStoneFace);

  // 4 tall bold dark walnut pilasters framing the right grand entrance
  [1.06, 1.24, 2.52, 2.7].forEach((px) => {
    const pil = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 1.88, 0.18).translate(0, 0.94, 0),
      walnutMat
    );
    pil.position.set(px, 0.24, 0.56);
    pil.castShadow = true;
    resRightWalls.add(pil);
  });

  // Grand double-story glowing windows + mid planter balcony
  makeResortWin(0.76, 0.52, 1.88, 1.54, 0.62, resRightWalls);
  makeResortWin(0.76, 0.56, 1.88, 0.68, 0.62, resRightWalls);
  const rwMidBalc = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.24), creamStuccoMat);
  rwMidBalc.position.set(1.88, 1.16, 0.66);
  resRightWalls.add(rwMidBalc);
  const rwGreenery = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.2, 0.16), hedgeMat);
  rwGreenery.position.set(1.88, 1.24, 0.72);
  resRightWalls.add(rwGreenery);

  // Side windows along right wing facing courtyard
  [1.05, 1.52].forEach((wz) => {
    makeResortWin(0.28, 0.36, 0.9, 1.48, wz - 1.5, resRightWalls);
  });

  // Right Wing Grand Triangular Pediment Gable + Circular Oculus + Clerestory + Roof Turret
  const resRightRoof = new THREE.Group();
  resortGroup.add(resRightRoof);

  // Cream triangular pediment gable facing forward
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.05, 0);
  pedShape.lineTo(0, 0.88);
  pedShape.lineTo(1.05, 0);
  pedShape.closePath();
  const pedMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedShape, { depth: 0.16, bevelEnabled: false }),
    creamStuccoMat
  );
  pedMesh.position.set(1.88, 2.1, 0.48);
  pedMesh.castShadow = true;
  resRightRoof.add(pedMesh);

  // Circular oculus window centered inside right pediment gable!
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20), walnutMat);
  oculusRing.position.set(1.88, 2.48, 0.65);
  resRightRoof.add(oculusRing);
  const oculusPane = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), darkMetalMat);
  oculusPane.position.set(1.88, 2.48, 0.645);
  resRightRoof.add(oculusPane);

  // Grand pitched shingle roof extending behind pediment
  const rightRoofGeo = new THREE.ExtrudeGeometry(pedShape, {
    depth: 2.35,
    bevelEnabled: false,
  });
  const rightRoofMesh = new THREE.Mesh(rightRoofGeo, shingleMat);
  rightRoofMesh.position.set(1.88, 2.12, -1.78);
  rightRoofMesh.scale.set(1.08, 1.08, 1.0);
  rightRoofMesh.castShadow = true;
  rightRoofMesh.receiveShadow = true;
  resRightRoof.add(rightRoofMesh);

  // Upper clerestory setback box with 6 small glowing windows + roof skylight strip
  const clereBox = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.34, 1.1), creamStuccoMat);
  clereBox.position.set(1.56, 2.74, -0.78);
  resRightRoof.add(clereBox);
  for (let i = 0; i < 6; i++) {
    const cw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), warmWinMat);
    cw.position.set(0.98 + i * 0.22, 2.74, -0.22);
    resRightRoof.add(cw);
  }

  // Signature rooftop square cupola turret atop right wing!
  const turretBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), creamStuccoMat);
  turretBase.position.set(1.25, 3.16, -0.92);
  turretBase.castShadow = true;
  resRightRoof.add(turretBase);
  const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.26, 4), shingleMat);
  turretRoof.rotation.y = Math.PI / 4;
  turretRoof.position.set(1.25, 3.46, -0.92);
  turretRoof.castShadow = true;
  resRightRoof.add(turretRoof);

  // --- FOREGROUND POOLSIDE CABANA GAZEBO, UMBRELLAS, LOUNGERS, HEDGES & PALMS ---
  const resExtras = new THREE.Group();
  resortGroup.add(resExtras);

  // Foreground corner poolside cabana gazebo
  const cabana = new THREE.Group();
  cabana.position.set(-1.35, 0.24, 1.56);
  const cabBase = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 0.92), deckMat);
  cabBase.position.y = 0.07;
  cabana.add(cabBase);
  [
    [-0.44, -0.36],
    [0.44, -0.36],
    [-0.44, 0.36],
    [0.44, 0.36],
  ].forEach(([cx, cz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), walnutMat);
    p.position.set(cx, 0.42, cz);
    p.castShadow = true;
    cabana.add(p);
  });
  const cabRoof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.34, 4), shingleMat);
  cabRoof.rotation.y = Math.PI / 4;
  cabRoof.scale.set(1.12, 1, 0.98);
  cabRoof.position.y = 0.9;
  cabRoof.castShadow = true;
  cabana.add(cabRoof);
  // Subtle lounge sofa inside cabana
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.26), darkMetalMat);
  sofa.position.set(0, 0.2, -0.16);
  cabana.add(sofa);
  resExtras.add(cabana);

  // 2 crisp cream patio umbrellas on slate pool terrace
  [
    [-0.55, 0.24, 0.34],
    [0.85, 0.24, 0.56],
  ].forEach(([ux, uy, uz]) => {
    const um = new THREE.Group();
    um.position.set(ux, uy, uz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), walnutMat);
    pole.position.y = 0.275;
    um.add(pole);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.13, 8), umbrellaMat);
    top.position.y = 0.56;
    top.castShadow = true;
    um.add(top);
    resExtras.add(um);
  });

  // Minimalist poolside sun loungers
  [-2.25, -1.98, 0.25, 0.5].forEach((lx) => {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.38), umbrellaMat);
    ch.position.set(lx, 0.28, 0.36);
    resExtras.add(ch);
  });

  // Crisp trimmed green hedge strips lining the pool terrace
  [
    [-2.42, 0.36, -0.05, 0.65, 0.24, 0.22],
    [-1.68, 0.36, 0.06, 0.68, 0.22, 0.2],
    [-0.25, 0.36, 1.88, 1.15, 0.26, 0.2],
    [1.15, 0.36, 1.88, 1.4, 0.24, 0.2],
  ].forEach(([x, y, z, w, h, d]) => {
    const hg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hedgeMat);
    hg.position.set(x, y, z);
    hg.castShadow = true;
    resExtras.add(hg);
  });

  // Lush realistic botanical curved palm trees framing the resort
  const resPalms = [];
  [
    [-2.78, 1.1, 1.65],
    [-2.05, 0.72, 1.25],
    [2.78, 0.95, 1.55],
    [0.05, 1.72, 0.9],
    [0.65, 1.7, 0.86],
  ].forEach(([px, pz, h], idx) => {
    const palm = createSlenderPalm(h, palmBarkMat, palmFrondMat, sharedFrondGeo, idx);
    palm.position.set(px, 0.24, pz);
    resortGroup.add(palm);
    resPalms.push(palm);
  });

  // =========================================================
  // TYPE 3: ROW HOUSES — SHAKTI LAKE CITY (faithful to row-house.png!)
  // Two facing rows of 6 modern duplex villas lining a wide paved
  // boulevard wrapping a central park w/ curved turquoise fountain,
  // octagonal timber pergola, flowering Gulmohar trees & palm avenue!
  // =========================================================
  const rowGroup = new THREE.Group();
  rowGroup.position.y = 0.14;
  scene.add(rowGroup);

  // Full wide concrete boulevard loop road
  const rowRoad = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.08, 4.35).translate(0, 0.04, 0),
    concreteMat
  );
  rowRoad.receiveShadow = true;
  rowGroup.add(rowRoad);

  // Helper: build one modern Gujarat duplex villa facing inward toward the park
  const villaCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x4f524f, roughness: 0.78 });
  const makeLakeVilla = (side, zPos) => {
    const v = new THREE.Group();
    // side = -1 (left row faces +X), +1 (right row faces -X)
    v.position.set(side * 2.34, 0.08, zPos);
    v.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

    // White ground + first floor shell
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.92, 0.92).translate(0, 0.46, 0),
      offWhiteMat
    );
    body.castShadow = true;
    body.receiveShadow = true;
    v.add(body);

    // Subtle upper stair-tower box with warm golden window
    const stair = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.34).translate(0, 0.17, 0),
      offWhiteMat
    );
    stair.position.set(-0.1, 0.92, -0.18);
    stair.castShadow = true;
    v.add(stair);

    const stairWin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.03), warmWinMat);
    stairWin.position.set(-0.1, 1.08, 0.0);
    v.add(stairWin);

    // Signature projecting matte charcoal-gray upper box frame facing the park
    const grayBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.38), villaCharcoalMat);
    grayBox.position.set(0.1, 0.68, 0.38);
    grayBox.castShadow = true;
    v.add(grayBox);

    const grayWin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.04), darkMetalMat);
    grayWin.position.set(0.1, 0.68, 0.57);
    v.add(grayWin);

    // Tall vertical walnut-brown architectural fin rising beside upper box
    const brownFin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.34), walnutMat);
    brownFin.position.set(-0.16, 0.78, 0.36);
    brownFin.castShadow = true;
    v.add(brownFin);

    // Crisp recessed ground floor warm door/window + low compound wall
    const gDoor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.04), walnutMat);
    gDoor.position.set(-0.12, 0.2, 0.47);
    v.add(gDoor);
    const gWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.04), warmWinMat);
    gWin.position.set(0.12, 0.24, 0.47);
    v.add(gWin);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.05), offWhiteMat);
    frontWall.position.set(0, 0.07, 0.68);
    v.add(frontWall);

    rowGroup.add(v);
    return v;
  };

  const rowVillas = [];
  const zSlots = [1.56, 0.94, 0.32, -0.3, -0.92, -1.54];
  zSlots.forEach((zp, i) => {
    rowVillas.push({ mesh: makeLakeVilla(-1, zp), order: i });
    rowVillas.push({ mesh: makeLakeVilla(1, zp), order: i });
  });

  // --- GRAND CENTRAL PARK ISLAND (lawn, curved fountain, pergola, mid-court) ---
  const rowParkGroup = new THREE.Group();
  rowGroup.add(rowParkGroup);

  const parkCurb = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.1, 3.35).translate(0, 0.05, 0),
    offWhiteMat
  );
  parkCurb.position.set(0, 0.08, -0.18);
  parkCurb.receiveShadow = true;
  rowParkGroup.add(parkCurb);

  const centralLawn = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 2.95), lawnMat);
  centralLawn.position.set(0, 0.17, -0.18);
  centralLawn.receiveShadow = true;
  rowParkGroup.add(centralLawn);

  // Foreground circular white paved plaza & semi-circular turquoise fountain
  const frontPlaza = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 28), offWhiteMat);
  frontPlaza.position.set(0, 0.13, 1.32);
  frontPlaza.receiveShadow = true;
  rowParkGroup.add(frontPlaza);

  const fountainRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 0.14, 28, 1, false, -1.4, 2.8),
    offWhiteMat
  );
  fountainRim.position.set(0, 0.15, 1.46);
  rowParkGroup.add(fountainRim);

  const rowFountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.04, 24, 1, false, -1.3, 2.6),
    poolWaterMat
  );
  rowFountainWater.position.set(0, 0.21, 1.46);
  rowParkGroup.add(rowFountainWater);

  // Signature octagonal dark-walnut timber Pergola Gazebo centered in front plaza!
  const pergola = new THREE.Group();
  pergola.position.set(0, 0.18, 1.24);
  const pergR = 0.44;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, 0.56, 6).translate(0, 0.28, 0),
      walnutMat
    );
    post.position.set(Math.cos(a) * pergR, 0, Math.sin(a) * pergR);
    post.castShadow = true;
    pergola.add(post);
  }
  // Open pergola slat ring roof
  const pergRoof = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.18, 6), walnutMat);
  pergRoof.position.y = 0.62;
  pergRoof.castShadow = true;
  pergola.add(pergRoof);
  rowParkGroup.add(pergola);

  // Mid-park circular white decorative fountain court
  const midCourt = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 24), offWhiteMat);
  midCourt.position.set(0, 0.18, -0.58);
  rowParkGroup.add(midCourt);
  const midWater = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), poolWaterMat);
  midWater.position.set(0, 0.22, -0.58);
  rowParkGroup.add(midWater);

  // --- FLOWERING GULMOHAR TREES & SYMMETRICAL AVENUE PALMS ---
  const rowTrees = new THREE.Group();
  rowGroup.add(rowTrees);

  const blossomMat1 = new THREE.MeshStandardMaterial({ color: 0xc93b1f, roughness: 0.85 });
  const blossomMat2 = new THREE.MeshStandardMaterial({ color: 0xe25a27, roughness: 0.85 });
  const makeGulmoharTree = (x, z, scale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0.18, z);
    // Natural curved multi-branch dark trunk
    const tr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.048, 0.52, 7).translate(0, 0.26, 0),
      walnutMat
    );
    tr.castShadow = true;
    tg.add(tr);
    const leafBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), hedgeMat);
    leafBase.scale.set(1.45, 0.55, 1.35);
    leafBase.position.y = 0.5;
    leafBase.castShadow = true;
    tg.add(leafBase);
    // Vibrant layered crimson-orange Gulmohar blossom canopy clusters
    [
      [0, 0.6, 0, 0.22],
      [-0.2, 0.56, 0.1, 0.16],
      [0.2, 0.57, -0.08, 0.17],
      [-0.08, 0.62, -0.15, 0.15],
      [0.12, 0.61, 0.14, 0.15],
    ].forEach(([bx, by, bz, r], i) => {
      const bl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        i % 2 === 0 ? blossomMat1 : blossomMat2
      );
      bl.scale.set(1.3, 0.52, 1.25);
      bl.position.set(bx, by, bz);
      bl.castShadow = true;
      tg.add(bl);
    });
    tg.scale.setScalar(scale);
    rowTrees.add(tg);
    return tg;
  };

  // Signature twin red-blossom Gulmohar trees framing the front pergola
  makeGulmoharTree(-0.62, 1.18, 1.0);
  makeGulmoharTree(0.62, 1.18, 1.0);
  makeGulmoharTree(-0.56, -0.95, 0.78);
  makeGulmoharTree(0.56, -1.35, 0.72);

  // Two symmetrical rows of lush botanical palms lining the central park!
  const rowPalms = [];
  [-0.78, 0.78].forEach((px, sIdx) => {
    [0.52, -0.12, -0.78, -1.42].forEach((pz, pIdx) => {
      const palm = createSlenderPalm(
        0.92 + (pIdx % 2) * 0.14,
        palmBarkMat,
        palmFrondMat,
        sharedFrondGeo,
        30 + sIdx * 10 + pIdx
      );
      palm.position.set(px, 0.18, pz);
      rowTrees.add(palm);
      rowPalms.push(palm);
    });
  });

  // =========================================================
  // TYPE 4: COMMERCIAL HUB — CURVED CRYSTAL ICON (hub.png!)
  // True sweeping convex crescent: bowed open-arc copper drum
  // w/ crisp CRYSTAL ICON backlit sign + left & right wings
  // angled smoothly back (-15° / +15°) around the center arc!
  // =========================================================
  const comGroup = new THREE.Group();
  comGroup.position.y = 0.14;
  scene.add(comGroup);

  const comPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(6.25, 0.24, 3.25).translate(0, 0.12, 0),
    slateDeckMat
  );
  comPlinth.castShadow = true;
  comPlinth.receiveShadow = true;
  comGroup.add(comPlinth);

  const comFootings = new THREE.Group();
  comGroup.add(comFootings);
  [-2.25, -0.75, 0.75, 2.25].forEach((fx) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.55), concreteMat);
    pad.position.set(fx, 0.06, 0);
    comFootings.add(pad);
    [-0.08, 0.08].forEach((rx) => {
      const bar = new THREE.Mesh(rebarGeo, rebarMat);
      bar.position.set(fx + rx, 0.28, 0);
      comFootings.add(bar);
    });
  });

  // Helper: build one wing hinged cleanly at the drum column edge, angling back gracefully
  const buildCurvedWing = (side) => {
    // side = -1 (left wing extends -X, yaw -0.26), +1 (right wing extends +X, yaw +0.26)
    const wing = new THREE.Group();
    wing.position.set(side * 1.06, 0, 0.52);
    wing.rotation.y = side * 0.27;
    const wLen = 2.08;
    const cx = side * (wLen * 0.5);

    const retail = new THREE.Group();
    const rBox = new THREE.Mesh(
      new THREE.BoxGeometry(wLen, 1.38, 1.72).translate(cx, 0.69, -0.86),
      retailMat
    );
    rBox.position.y = 0.24;
    rBox.castShadow = true;
    rBox.receiveShadow = true;
    retail.add(rBox);
    // Dark vertical storefront mullions along wing
    [0.06, 0.68, 1.36, 2.02].forEach((mx) => {
      const mul = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 1.42, 0.14).translate(0, 0.71, 0),
        darkMetalMat
      );
      mul.position.set(side * mx, 0.24, 0.02);
      mul.castShadow = true;
      retail.add(mul);
    });
    wing.add(retail);

    // Mid copper-bronze fascia belt + warm LED under-glow
    const belt = new THREE.Group();
    const bMesh = new THREE.Mesh(
      new THREE.BoxGeometry(wLen + 0.08, 0.26, 1.84).translate(cx, 0, -0.84),
      copperFasciaMat
    );
    bMesh.position.y = 1.74;
    bMesh.castShadow = true;
    belt.add(bMesh);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(wLen - 0.12, 0.032, 0.04).translate(cx, 0, 0),
      ledStripMat
    );
    led.position.set(0, 1.59, 0.08);
    belt.add(led);
    wing.add(belt);

    // Upper 2-story blue-slate office grid + champagne-gold perforated piers
    const upper = new THREE.Group();
    const uBox = new THREE.Mesh(
      new THREE.BoxGeometry(wLen, 1.24, 1.66).translate(cx, 0.62, -0.86),
      officeWinMat
    );
    uBox.position.y = 1.86;
    uBox.castShadow = true;
    upper.add(uBox);
    [0.68, 1.36, 2.0].forEach((px) => {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 1.28, 0.18).translate(0, 0.64, 0),
        goldPierMat
      );
      pier.position.set(side * px, 1.85, 0.0);
      pier.castShadow = true;
      upper.add(pier);
    });
    wing.add(upper);

    // Upper copper crown cornice
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(wLen + 0.1, 0.28, 1.86).translate(cx, 0, -0.84),
      copperFasciaMat
    );
    crown.position.y = 3.22;
    crown.castShadow = true;
    wing.add(crown);

    return { wing, retail, belt, upper, crown };
  };

  const leftWing = buildCurvedWing(-1);
  const rightWing = buildCurvedWing(1);
  comGroup.add(leftWing.wing);
  comGroup.add(rightWing.wing);

  const comRetailArc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.22, 1.38, 40, 1, true, -0.96, 1.92),
    retailMat
  );
  comRetailArc.position.set(0, 0.24 + 0.69, 0.22);
  comRetailArc.scale.set(1.06, 1, 0.72);
  comRetailArc.material.side = THREE.DoubleSide;
  comRetailArc.castShadow = true;
  comGroup.add(comRetailArc);

  const comAtriumBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.38, 1.45).translate(0, 0.69, 0),
    darkMetalMat
  );
  comAtriumBack.position.set(0, 0.24, -0.5);
  comGroup.add(comAtriumBack);

  const comBeltArc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.27, 1.27, 0.26, 40, 1, true, -0.98, 1.96),
    darkMetalMat
  );
  comBeltArc.position.set(0, 1.74, 0.22);
  comBeltArc.scale.set(1.07, 1, 0.74);
  comBeltArc.material.side = THREE.DoubleSide;
  comGroup.add(comBeltArc);

  // --- SIGNATURE BOWED COPPER DRUM WITH RAZOR-SHARP 'CRYSTAL ICON' SIGNAGE ---
  const comDrumGroup = new THREE.Group();
  comGroup.add(comDrumGroup);

  const drumBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.26, 1.54, 48, 1, true, -0.98, 1.96),
    crystalSignMat
  );
  drumBody.position.set(0, 2.6, 0.22);
  drumBody.scale.set(1.06, 1, 0.74);
  drumBody.material.side = THREE.DoubleSide;
  drumBody.castShadow = true;
  drumBody.receiveShadow = true;
  comDrumGroup.add(drumBody);

  // Solid dark backing volume behind curved drum so rear orbits stay watertight
  const drumCore = new THREE.Mesh(
    new THREE.BoxGeometry(2.12, 1.54, 1.52).translate(0, 0.77, 0),
    darkMetalMat
  );
  drumCore.position.set(0, 1.83, -0.52);
  comDrumGroup.add(drumCore);

  // Bold vertical matte-charcoal flanking columns framing the curved center drum
  [-1.08, 1.08].forEach((cx) => {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 3.28, 0.28).translate(0, 1.64, 0),
      darkMetalMat
    );
    col.position.set(cx, 0.24, 0.62);
    col.castShadow = true;
    comDrumGroup.add(col);
  });

  // Curved overhanging charcoal crown arch capping the drum
  const comCrownArc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.32, 0.24, 48, 1, true, -1.0, 2.0),
    darkMetalMat
  );
  comCrownArc.position.set(0, 3.44, 0.22);
  comCrownArc.scale.set(1.07, 1, 0.76);
  comCrownArc.material.side = THREE.DoubleSide;
  comCrownArc.castShadow = true;
  comGroup.add(comCrownArc);

  const drumCapTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.31, 1.31, 0.08, 40, 1, false, -1.0, 2.0),
    darkMetalMat
  );
  drumCapTop.position.set(0, 3.52, 0.22);
  drumCapTop.scale.set(1.07, 1, 0.76);
  comGroup.add(drumCapTop);

  // --- STREETSCAPE PLANTER HEDGES & BOTANICAL PALMS (curved slightly with hub!) ---
  const comExtras = new THREE.Group();
  comGroup.add(comExtras);

  [
    [-2.25, 0.34, 0.85, 0.88, 0.2, 0.26, -0.25],
    [-1.05, 0.34, 1.24, 0.72, 0.2, 0.26, -0.1],
    [1.05, 0.34, 1.24, 0.72, 0.2, 0.26, 0.1],
    [2.25, 0.34, 0.85, 0.88, 0.2, 0.26, 0.25],
  ].forEach(([x, y, z, w, h, d, ry]) => {
    const hg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hedgeMat);
    hg.position.set(x, y, z);
    hg.rotation.y = ry;
    hg.castShadow = true;
    comExtras.add(hg);
  });

  const comPalms = [];
  [
    [-2.92, 0.78, 1.52],
    [-1.55, 1.16, 1.18],
    [1.55, 1.16, 1.22],
    [2.92, 0.78, 1.54],
  ].forEach(([px, pz, h], idx) => {
    const palm = createSlenderPalm(h, palmBarkMat, palmFrondMat, sharedFrondGeo, idx + 10);
    palm.position.set(px, 0.24, pz);
    comExtras.add(palm);
    comPalms.push(palm);
  });

  // Horizontal drag-orbit offset (default 0 = STRAIGHT-ON front elevation!)
  let dragThetaOffset = 0;
  let dragThetaGoal = 0;
  let dragging = false;
  let lastX = 0;

  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!dragging) return;
    dragThetaGoal = clamp(dragThetaGoal - (e.clientX - lastX) * 0.0055, -1.25, 1.25);
    lastX = e.clientX;
  };
  const onUp = (e) => {
    dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
  };

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  let isMobile = false;
  const handleResize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    isMobile = w < 900;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  const ro = new ResizeObserver(handleResize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  // =========================================================
  // REAL CONSTRUCTION ENGINE (ALL 4 MODELS!)
  // Uses true world-space horizontal WebGL clipping planes
  // so walls, windows, roofs & signage build course-by-course
  // at 100% TRUE UNSTRETCHED proportions — ZERO Play-Doh scale!
  // Plus a shared climbing steel scaffold, green safety net,
  // exposed iron rebar starters & swinging lattice tower crane!
  // =========================================================
  const buildClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
  const clippedMatMap = new Map();
  const getClippedMat = (mat) => {
    if (!mat) return mat;
    if (mat === poolWaterMat || mat === palmFrondMat || mat === palmBarkMat || mat === hedgeMat) {
      return mat; // water & greenery stay unclipped and grow smoothly at finish
    }
    if (!clippedMatMap.has(mat)) {
      const c = mat.clone();
      c.clippingPlanes = [buildClipPlane];
      c.clipShadows = true;
      c.side = THREE.DoubleSide; // solid interior walls during active cut!
      clippedMatMap.set(mat, c);
    }
    return clippedMatMap.get(mat);
  };

  // Attach buildClipPlane ONLY to the 4 building assemblies (never ground/crane/scaffold!)
  const attachConstructionClip = (group, excludeSet = new Set()) => {
    group.traverse((obj) => {
      if (excludeSet.has(obj)) return;
      // Skip objects inside excluded subtrees (like palms, water, crane, footings)
      let cur = obj;
      while (cur) {
        if (excludeSet.has(cur)) return;
        cur = cur.parent;
      }
      if (obj.isMesh && obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(getClippedMat);
        } else {
          obj.material = getClippedMat(obj.material);
        }
      }
    });
  };

  // Note: hide old per-group mini crane so ONE unified climbing Tower Crane serves all 4 sites!
  crane.root.visible = false;

  attachConstructionClip(aptGroup, new Set([aptFootings, crane.root, aptCampusBase, aptGreenery]));
  attachConstructionClip(resortGroup, new Set([resBase, poolRim, poolWater, resExtras, ...resPalms]));
  attachConstructionClip(rowGroup, new Set([rowRoad, rowParkGroup, rowFountainWater, midWater, rowTrees, ...rowPalms]));
  attachConstructionClip(comGroup, new Set([comPlinth, comFootings, comExtras, ...comPalms]));

  // Shared active climbing Construction Zone Rig (scaffolding + safety mesh + exposed rebar + crane!)
  const RIG_SPECS = {
    apartments: { w: 5.85, d: 3.35, z: -0.25, maxY: 3.35, craneX: 2.55, craneZ: -1.35 },
    resort: { w: 5.75, d: 2.9, z: -0.58, maxY: 3.75, craneX: 2.68, craneZ: -1.45 },
    rowhouses: { w: 5.55, d: 3.75, z: -0.02, maxY: 1.8, craneX: 2.65, craneZ: -1.65 },
    commercial: { w: 6.05, d: 2.55, z: -0.1, maxY: 3.8, craneX: 2.75, craneZ: -1.15 },
  };

  const activeRig = new THREE.Group();
  scene.add(activeRig);

  const scaffoldFrameMat = new THREE.MeshStandardMaterial({
    color: 0x35393e,
    roughness: 0.5,
    metalness: 0.65,
  });
  const formworkLipMat = new THREE.MeshStandardMaterial({
    color: 0xc28a40,
    roughness: 0.58,
    metalness: 0.2,
  });
  const safetyNetMat = new THREE.MeshStandardMaterial({
    color: 0x2f5b42,
    roughness: 0.9,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Active formwork band collar (unit 1×1 box scaled per building type)
  const collarGroup = new THREE.Group();
  activeRig.add(collarGroup);

  const collarNet = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.42, 1.04),
    safetyNetMat
  );
  collarNet.position.y = -0.08;
  collarGroup.add(collarNet);

  // Crisp glowing/amber steel formwork rim right on the active rising construction line
  const collarRim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.05, 0.06, 1.05)),
    new THREE.LineBasicMaterial({ color: 0xc47b27 })
  );
  collarRim.position.y = 0.03;
  collarGroup.add(collarRim);

  // Active steel formwork edge planks around perimeter
  const rimBarGeo = new THREE.BoxGeometry(1.05, 0.045, 0.045);
  const rimFront = new THREE.Mesh(rimBarGeo, formworkLipMat);
  rimFront.position.set(0, 0.0, 0.52);
  collarGroup.add(rimFront);
  const rimBack = rimFront.clone();
  rimBack.position.z = -0.52;
  collarGroup.add(rimBack);

  // Exposed steel starter rebar rods & concrete column stubs rising ABOVE active build plane!
  const activeRebars = new THREE.Group();
  activeRig.add(activeRebars);
  const starterRebarGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6);
  const starterColGeo = new THREE.BoxGeometry(0.11, 0.34, 0.11);
  [
    [-0.46, -0.44],
    [-0.15, -0.44],
    [0.15, -0.44],
    [0.46, -0.44],
    [-0.46, 0.44],
    [-0.15, 0.44],
    [0.15, 0.44],
    [0.46, 0.44],
  ].forEach(([rx, rz]) => {
    const colStub = new THREE.Mesh(starterColGeo, scaffoldFrameMat);
    colStub.position.set(rx, 0.14, rz);
    colStub.castShadow = true;
    activeRebars.add(colStub);
    [
      [-0.025, 0],
      [0.025, 0],
    ].forEach(([dx, dz]) => {
      const rb = new THREE.Mesh(starterRebarGeo, rebarMat);
      rb.position.set(rx + dx, 0.28, rz + dz);
      activeRebars.add(rb);
    });
  });

  // Shared active lattice Tower Crane rising & swinging over EVERY construction site!
  const siteCrane = createTowerCrane(craneSteelMat, craneAmberMat);
  scene.add(siteCrane.root);

  const scaleUp = (mesh, t) => {
    mesh.visible = t > 0.015;
    mesh.scale.y = Math.max(0.001, t);
  };

  const applyBuild = (p) => {
    // 0. Pure untouched rough natural soil at 0%, grades cleanly flat by 18%
    const roughRemain = 1 - smoothstep(0.04, 0.18, p);
    roughLandGroup.visible = roughRemain > 0.015;
    roughLandGroup.scale.y = Math.max(0.001, roughRemain);

    // Site hoarding fence erects during work (0.10 → 0.18), cleared on handover (0.86 → 0.96)
    const hoardIn = easeOutCubic(smoothstep(0.1, 0.18, p));
    const hoardOut = 1 - smoothstep(0.86, 0.96, p);
    scaleUp(hoardingGroup, hoardIn * hoardOut);

    // Activate ONLY the selected development type group
    aptGroup.visible = currentType === 'apartments';
    resortGroup.visible = currentType === 'resort';
    rowGroup.visible = currentType === 'rowhouses';
    comGroup.visible = currentType === 'commercial';

    const spec = RIG_SPECS[currentType] || RIG_SPECS.apartments;
    // True unstretched horizontal build plane rising smoothly from ground (0.18 → 0.84)!
    const riseFrac = smoothstep(0.18, 0.84, p);
    const clipY = 0.14 + riseFrac * (spec.maxY + 0.15);
    buildClipPlane.constant = p >= 0.86 ? 20.0 : clipY;

    // Active scaffolding collar & exposed rebar starters hug the rising build plane!
    const rigIn = smoothstep(0.16, 0.24, p);
    const rigOut = 1 - smoothstep(0.8, 0.88, p);
    const rigVis = rigIn * rigOut;
    activeRig.visible = rigVis > 0.02;
    activeRig.position.set(0, Math.min(clipY, spec.maxY), spec.z);
    collarGroup.scale.set(spec.w, 1, spec.d);
    activeRebars.scale.set(spec.w, Math.max(0.01, rigOut), spec.d);

    // Shared Tower Crane rises right behind the active site, rotates jib, & dismantles on finish!
    siteCrane.root.position.set(spec.craneX, 0.14, spec.craneZ);
    const crUp = easeOutCubic(smoothstep(0.14, 0.3, p));
    const crDown = 1 - smoothstep(0.84, 0.96, p);
    const crScale = crUp * crDown;
    siteCrane.root.visible = crScale > 0.02;
    siteCrane.mastGroup.scale.y = Math.max(0.001, crScale * (currentType === 'rowhouses' ? 0.56 : 0.72));
    siteCrane.jibPivot.rotation.y = lerp(-0.55, 0.65, smoothstep(0.22, 0.84, p));
    siteCrane.hoist.position.x = lerp(-1.8, -3.1, smoothstep(0.25, 0.8, p));

    // Per-type base pads, water fill, landscaping & lighting (ALL buildings stay at scale.y = 1!)
    if (currentType === 'apartments') {
      const fIn = easeOutCubic(smoothstep(0.12, 0.2, p));
      const fOut = 1 - smoothstep(0.24, 0.32, p);
      aptFootings.visible = fIn * fOut > 0.02;
      aptFootings.scale.y = Math.max(0.001, fIn);

      scaleUp(aptCampusBase, easeOutCubic(smoothstep(0.14, 0.26, p)));
      aptRearLeft.scale.y = 1;
      aptRearRight.scale.y = 1;
      aptFrontLeft.scale.y = 1;
      aptFrontCenter.scale.y = 1;
      aptFrontRight.scale.y = 1;
      aptGate.scale.y = 1;
      scaleUp(aptGreenery, easeOutCubic(smoothstep(0.78, 0.96, p)));

      const rustMat = clippedMatMap.get(alNoorRustMat) || alNoorRustMat;
      const whiteMat = clippedMatMap.get(alNoorWhiteMat) || alNoorWhiteMat;
      rustMat.emissiveIntensity = lerp(0.08, currentTheme === 'dark' ? 1.45 : 0.28, smoothstep(0.76, 1.0, p));
      whiteMat.emissiveIntensity = lerp(0.06, currentTheme === 'dark' ? 1.35 : 0.24, smoothstep(0.76, 1.0, p));
    } else if (currentType === 'resort') {
      scaleUp(resBase, easeOutCubic(smoothstep(0.14, 0.26, p)));
      scaleUp(poolRim, easeOutCubic(smoothstep(0.22, 0.34, p)));
      const waterT = smoothstep(0.78, 0.96, p);
      poolWater.visible = waterT > 0.02;
      poolWater.position.y = lerp(0.18, 0.285, waterT);
      scaleUp(resExtras, easeOutCubic(smoothstep(0.8, 0.95, p)));
      resPalms.forEach((palm, idx) => {
        const pt = easeOutCubic(smoothstep(0.8 + idx * 0.025, 0.97, p));
        palm.visible = pt > 0.02;
        palm.scale.setScalar(Math.max(0.001, pt));
      });
      const wwMat = clippedMatMap.get(warmWinMat) || warmWinMat;
      wwMat.emissiveIntensity = lerp(0.12, currentTheme === 'dark' ? 1.85 : 0.95, smoothstep(0.72, 1.0, p));
    } else if (currentType === 'rowhouses') {
      scaleUp(rowRoad, easeOutCubic(smoothstep(0.12, 0.24, p)));
      scaleUp(rowParkGroup, easeOutCubic(smoothstep(0.6, 0.8, p)));
      const waterT = smoothstep(0.78, 0.96, p);
      rowFountainWater.visible = waterT > 0.02;
      midWater.visible = waterT > 0.02;
      scaleUp(rowTrees, easeOutCubic(smoothstep(0.78, 0.96, p)));
      rowPalms.forEach((palm, idx) => {
        const pt = easeOutCubic(smoothstep(0.8 + (idx % 4) * 0.03, 0.98, p));
        palm.visible = pt > 0.02;
        palm.scale.setScalar(Math.max(0.001, pt));
      });
    } else if (currentType === 'commercial') {
      const fIn = easeOutCubic(smoothstep(0.12, 0.2, p));
      const fOut = 1 - smoothstep(0.24, 0.32, p);
      comFootings.visible = fIn * fOut > 0.02;
      comFootings.scale.y = Math.max(0.001, fIn);

      scaleUp(comPlinth, easeOutCubic(smoothstep(0.14, 0.26, p)));
      scaleUp(comExtras, easeOutCubic(smoothstep(0.8, 0.95, p)));
      comPalms.forEach((palm, idx) => {
        const pt = easeOutCubic(smoothstep(0.8 + idx * 0.03, 0.97, p));
        palm.visible = pt > 0.02;
        palm.scale.setScalar(Math.max(0.001, pt));
      });
      const csMat = clippedMatMap.get(crystalSignMat) || crystalSignMat;
      const rtMat = clippedMatMap.get(retailMat) || retailMat;
      csMat.emissiveIntensity = lerp(0.1, currentTheme === 'dark' ? 1.15 : 0.52, smoothstep(0.78, 1.0, p));
      rtMat.emissiveIntensity = lerp(0.1, currentTheme === 'dark' ? 1.25 : 0.58, smoothstep(0.72, 1.0, p));
    }

    const th = THEMES[currentTheme] || THEMES.light;
    const gm = clippedMatMap.get(glassMat) || glassMat;
    gm.emissiveIntensity = th.glassEmissiveMax * smoothstep(0.84, 1.0, p);
    glassMat.emissiveIntensity = gm.emissiveIntensity;
  };

  applyBuild(visualProgress);

  let rafId = 0;
  let elapsed = 0;
  let lastT = performance.now();
  const camTargetVec = new THREE.Vector3();

  const animate = (now) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    elapsed += dt;
    poolWaterUniforms.uTime.value = elapsed;

    const pDamp = prefersReduced ? 1 : Math.min(1, dt * 7.5);
    visualProgress += (targetProgress - visualProgress) * pDamp;
    applyBuild(visualProgress);

    dragThetaOffset += (dragThetaGoal - dragThetaOffset) * Math.min(1, dt * 6);

    const th = THEMES[currentTheme] || THEMES.light;
    const k = Math.min(1, dt * 4.5);
    earthMat.color.lerp(th.earthTint, k);
    concreteMat.color.lerp(th.concreteTint, k);
    claddingMat.color.lerp(th.claddingTint, k);
    darkMetalMat.color.lerp(th.accentDark, k);
    woodBronzeMat.color.lerp(th.woodTint, k);
    apronMat.color.lerp(th.curbColor, k);
    glassMat.emissive.lerp(th.glassEmissive, k);
    keyLight.color.lerp(th.keyColor, k);
    keyLight.intensity += (th.keyIntensity - keyLight.intensity) * k;
    hemiLight.color.lerp(th.hemiSky, k);
    hemiLight.groundColor.lerp(th.hemiGround, k);
    hemiLight.intensity += (th.hemiIntensity - hemiLight.intensity) * k;
    rimLight.color.lerp(th.rimColor, k);
    rimLight.intensity += (th.rimIntensity - rimLight.intensity) * k;
    shadowCatchMat.opacity += (th.shadowOpacity - shadowCatchMat.opacity) * k;

    // STRAIGHT-ON architectural front elevation (theta = 0!)
    // Placed cleanly on the RIGHT side with full view from 0% to 100%.
    const p = visualProgress;
    const theta = 0.0 + dragThetaOffset;
    const endPhi = currentType === 'rowhouses' ? 1.12 : currentType === 'apartments' ? 1.24 : 1.32;
    const phi = lerp(1.06, endPhi, smoothstep(0.0, 1.0, p));

    const maxHeight =
      currentType === 'apartments' ? 2.18 : currentType === 'commercial' ? 1.52 : 1.25;
    const radius = isMobile
      ? lerp(19.5, currentType === 'apartments' ? 21.8 : 19.2, p)
      : lerp(18.0, currentType === 'apartments' ? 18.6 : 16.5, p);

    const tx = isMobile ? 0.0 : -2.85;
    const ty = isMobile ? lerp(0.15, maxHeight + 0.35, p) : lerp(-0.55, maxHeight, smoothstep(0.06, 0.96, p));
    camTargetVec.set(tx, ty, 0);

    camera.position.set(
      camTargetVec.x + Math.sin(phi) * Math.sin(theta) * radius,
      camTargetVec.y + Math.cos(phi) * radius,
      camTargetVec.z + Math.sin(phi) * Math.cos(theta) * radius
    );
    camera.lookAt(camTargetVec);

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    setTheme(t) {
      if (THEMES[t]) currentTheme = t;
    },
    setType(typeId) {
      if (['apartments', 'resort', 'rowhouses', 'commercial'].includes(typeId)) {
        currentType = typeId;
      }
    },
    setProgress(val) {
      targetProgress = clamp(val, 0, 1);
    },
    resetView() {
      dragThetaGoal = 0;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      concreteMaps.map.dispose();
      concreteMaps.bumpMap.dispose();
      claddingMaps.map.dispose();
      claddingMaps.bumpMap.dispose();
      terracottaMaps.map.dispose();
      terracottaMaps.bumpMap.dispose();
      shingleMaps.map.dispose();
      shingleMaps.bumpMap.dispose();
      riverStoneMaps.map.dispose();
      riverStoneMaps.bumpMap.dispose();
      earthMaps.map.dispose();
      earthMaps.bumpMap.dispose();
      glassMaps.map.dispose();
      glassMaps.emissiveMap.dispose();
      woodDeckTex.dispose();
      hedgeTex.dispose();
      palmFrondTex.dispose();
      palmBarkTex.dispose();
      crystalSignTex.dispose();
      retailTex.dispose();
      officeWinTex.dispose();
      goldMeshTex.dispose();
      alNoorGateTex.dispose();
      alNoorRustMaps.map.dispose();
      alNoorRustMaps.emissiveMap.dispose();
      alNoorWhiteMaps.map.dispose();
      alNoorWhiteMaps.emissiveMap.dispose();
      envRT.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
