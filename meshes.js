// High-Detail Procedural 3D Sculpted Mesh Generator for Real-Life Hyper-Scooters, Vehicles & Highway Tunnel
window.TRMeshes = (() => {
  // ---------------- Catalog of Real-Life Hyper-Scooters ----------------
  // Speeds calibrated for realistic progressive acceleration: start ~100 km/h max and climb up to ~190 km/h!
  const SCOOTER_CATALOG = [
    {
      id: 'kukirin-g2',
      name: 'KuKirin G2 Master',
      brand: 'KuKirin',
      price: '$999',
      power: '2,000W Dual',
      voltage: '52V 20.8Ah',
      tagline: 'Nimble off-road dual-motor carver with burnt-orange C-arm swingarms and crisp handling.',
      topKmh: 125,
      accelFactor: 1.00,
      handling: 1.14,
      stats: { speed: 65, accel: 76, handling: 96, stability: 82 },
      defaultPaint: 'obsidian',
      defaultTrim: '#f97316',
      defaultLed: '#ff6a00',
      forkStyle: 'c-arm',
      headlightStyle: 'dual',
      tireR: 0.145, tireW: 0.088, deckW: 0.25, deckL: 0.64, stemH: 1.14
    },
    {
      id: 'kukirin-g4',
      name: 'KuKirin G4 Max',
      brand: 'KuKirin',
      price: '$2,499',
      power: '3,200W Dual',
      voltage: '60V 35.2Ah',
      tagline: 'Heavyweight twin-shock street tank with quad LED projector bar and planted stability.',
      topKmh: 142,
      accelFactor: 1.12,
      handling: 1.00,
      stats: { speed: 76, accel: 84, handling: 84, stability: 90 },
      defaultPaint: 'gunmetal',
      defaultTrim: '#ef4444',
      defaultLed: '#ff3b30',
      forkStyle: 'heavy-twin',
      headlightStyle: 'quad',
      tireR: 0.165, tireW: 0.105, deckW: 0.29, deckL: 0.72, stemH: 1.18
    },
    {
      id: 'kaabo-wolf',
      name: 'Kaabo Wolf Warrior GT',
      brand: 'Kaabo',
      price: '$3,299',
      power: '8,400W Peak',
      voltage: '60V 35Ah',
      tagline: 'Full dual-crown hydraulic motorcycle fork & twin round headlights built for high-speed stability.',
      topKmh: 158,
      accelFactor: 1.24,
      handling: 1.04,
      stats: { speed: 85, accel: 91, handling: 87, stability: 94 },
      defaultPaint: 'crimson',
      defaultTrim: '#eab308',
      defaultLed: '#ff6a00',
      forkStyle: 'dual-crown',
      headlightStyle: 'moto-twin',
      tireR: 0.165, tireW: 0.102, deckW: 0.27, deckL: 0.70, stemH: 1.20
    },
    {
      id: 'dualtron-thunder',
      name: 'Dualtron Thunder 3',
      brand: 'Minimotors',
      price: '$4,499',
      power: '10,800W Peak',
      voltage: '72V 40Ah',
      tagline: 'Iconic Korean hyper-scooter with illuminated twin stem, Ey4 cockpit & razor-sharp agility.',
      topKmh: 176,
      accelFactor: 1.36,
      handling: 1.10,
      stats: { speed: 93, accel: 96, handling: 92, stability: 95 },
      defaultPaint: 'cobalt',
      defaultTrim: '#22d3ee',
      defaultLed: '#00f0ff',
      forkStyle: 'twin-stem',
      headlightStyle: 'dual',
      tireR: 0.162, tireW: 0.106, deckW: 0.30, deckL: 0.74, stemH: 1.22
    },
    {
      id: 'teverun-7260r',
      name: 'Teverun Fighter 7260R',
      brand: 'Teverun',
      price: '$5,799',
      power: '15,000W Peak',
      voltage: '72V 60Ah',
      tagline: 'The $5,799 apex hyper-scooter: forged-carbon aero neck, 13" PMT slicks & 195 km/h top end.',
      topKmh: 195,
      accelFactor: 1.50,
      handling: 1.08,
      stats: { speed: 100, accel: 100, handling: 93, stability: 100 },
      defaultPaint: 'violet',
      defaultTrim: '#22d3ee',
      defaultLed: '#00f0ff',
      forkStyle: 'forged-aero',
      headlightStyle: 'bar',
      tireR: 0.182, tireW: 0.118, deckW: 0.31, deckL: 0.78, stemH: 1.24
    }
  ];

  // ---------------- 5 Photorealistic Real-World 3D Cars (Authentic Real-Life Specs!) ----------------
  const CAR_CATALOG = [
    {
      id: 'bavaria-m340i',
      name: '2022 Porsche 911 GT3',
      brand: 'Porsche',
      price: '$182,900',
      power: '502 HP · 4.0L Flat-6',
      voltage: '7-SPD PDK',
      tagline: 'Naturally aspirated 9,000 RPM 992 GT3 — 0–100 in 3.4s, 318 km/h top speed, razor-sharp track handling.',
      topKmh: 318,
      accelFactor: 1.36,
      handling: 1.18,
      stats: { speed: 96, accel: 92, handling: 99, stability: 96 },
      defaultPaint: 'glacier',
      defaultTrim: '#ef4444',
      defaultLed: '#00f0ff',
      halfW: 0.94, roofH: 1.28, deckLen: 2.28, spoiler: 'wing', exhaust: 'dual'
    },
    {
      id: 'stuttgart-c63',
      name: '2025 Mercedes-AMG G63',
      brand: 'Mercedes-AMG',
      price: '$186,000',
      power: '577 HP · 4.0L V8 Biturbo',
      voltage: '9-SPD AMG',
      tagline: 'Hand-built V8 Biturbo G-Wagon — 0–100 in 4.3s, 240 km/h AMG Driver’s Package, heavy commanding SUV stance.',
      topKmh: 240,
      accelFactor: 1.14,
      handling: 0.94,
      stats: { speed: 74, accel: 82, handling: 76, stability: 90 },
      defaultPaint: 'gunmetal',
      defaultTrim: '#ef4444',
      defaultLed: '#ff6a00',
      halfW: 0.96, roofH: 1.56, deckLen: 2.38, spoiler: 'lip', exhaust: 'quad'
    },
    {
      id: 'ingolstadt-rs5',
      name: '2001 Ferrari 550 Barchetta',
      brand: 'Ferrari',
      price: '$385,000',
      power: '485 HP · 5.5L V12',
      voltage: '6-SPD MANUAL',
      tagline: 'Pininfarina open-top 5.5L V12 grand tourer — 0–100 in 4.2s, 320 km/h top speed, howling naturally aspirated V12.',
      topKmh: 320,
      accelFactor: 1.42,
      handling: 1.20,
      stats: { speed: 98, accel: 95, handling: 98, stability: 97 },
      defaultPaint: 'crimson',
      defaultTrim: '#eab308',
      defaultLed: '#ff2638',
      halfW: 0.98, roofH: 1.24, deckLen: 2.28, spoiler: 'carbon', exhaust: 'quad'
    },
    {
      id: 'modena-giulia',
      name: '2025 Xiaomi YU7 Max',
      brand: 'Xiaomi',
      price: '$46,000',
      power: '681 HP · Dual-Motor AWD',
      voltage: '800V EV',
      tagline: 'Real-spec dual-motor performance SUV — 0–100 in 3.23s, 253 km/h top speed, instant 800V electric torque.',
      topKmh: 253,
      accelFactor: 1.38,
      handling: 1.06,
      stats: { speed: 78, accel: 94, handling: 88, stability: 94 },
      defaultPaint: 'emerald',
      defaultTrim: '#eab308',
      defaultLed: '#22ff66',
      halfW: 0.98, roofH: 1.48, deckLen: 2.44, spoiler: 'carbon', exhaust: 'quad'
    },
    {
      id: 'affalterbach-m5cs',
      name: '2024 Xiaomi SU7 Max',
      brand: 'Xiaomi',
      price: '$42,000',
      power: '663 HP · Dual-Motor AWD',
      voltage: '800V EV',
      tagline: 'Real-spec 800V electric sport saloon — 0–100 in 2.78s, 265 km/h top speed, blistering launch and AWD grip.',
      topKmh: 265,
      accelFactor: 1.46,
      handling: 1.12,
      stats: { speed: 82, accel: 99, handling: 93, stability: 96 },
      defaultPaint: 'cobalt',
      defaultTrim: '#eab308',
      defaultLed: '#00f0ff',
      halfW: 0.96, roofH: 1.38, deckLen: 2.48, spoiler: 'wing', exhaust: 'quad'
    }
  ];

  // ---------------- Customizable Motocross Dirt Helmet & Iridium Goggle Catalogs ----------------
  const HELMET_CATALOG = [
    { id: 'carbon',  name: 'Matte Forged Carbon', base: [0.10, 0.11, 0.13], tint: [0.55, 0.65, 0.80], metal: 0.45, rough: 0.34, hex: '#1e222a' },
    { id: 'white',   name: 'MX Glacier White',    base: [0.90, 0.92, 0.95], tint: [0.85, 0.92, 1.00], metal: 0.30, rough: 0.18, hex: '#e8edf5' },
    { id: 'ember',   name: 'KTM Lava Orange',     base: [0.94, 0.30, 0.04], tint: [1.00, 0.72, 0.30], metal: 0.62, rough: 0.20, hex: '#f9530c' },
    { id: 'crimson', name: 'Fox Racing Red',      base: [0.78, 0.05, 0.09], tint: [1.00, 0.40, 0.45], metal: 0.68, rough: 0.19, hex: '#d41222' },
    { id: 'cobalt',  name: 'Factory Blue',        base: [0.05, 0.26, 0.86], tint: [0.35, 0.88, 1.00], metal: 0.74, rough: 0.18, hex: '#144ce0' },
    { id: 'emerald', name: 'Kawasaki Venom',      base: [0.08, 0.72, 0.22], tint: [0.52, 1.00, 0.60], metal: 0.58, rough: 0.20, hex: '#18c23b' },
    { id: 'gold',    name: 'Championship Gold',   base: [0.86, 0.64, 0.14], tint: [1.00, 0.94, 0.62], metal: 0.90, rough: 0.16, hex: '#e2aa28' },
    { id: 'obsidian',name: 'Stealth Black',       base: [0.04, 0.045, 0.06], tint: [0.45, 0.62, 0.90], metal: 0.82, rough: 0.16, hex: '#0d1017' }
  ];

  const GOGGLE_CATALOG = [
    { id: 'gold',    name: 'Iridium Gold',   rgb: [1.00, 0.78, 0.26], hex: '#f5b832' },
    { id: 'cyan',    name: 'Cyber Mirror',   rgb: [0.22, 0.92, 1.00], hex: '#2ee6ff' },
    { id: 'fire',    name: 'Fire Red Lens',  rgb: [1.00, 0.28, 0.18], hex: '#ff472e' },
    { id: 'emerald', name: 'Emerald Chrome', rgb: [0.22, 0.95, 0.52], hex: '#2ee87c' },
    { id: 'smoke',   name: 'Dark Smoke',     rgb: [0.42, 0.48, 0.58], hex: '#5b6678' },
    { id: 'silver',  name: 'Chrome Silver',  rgb: [0.92, 0.96, 1.00], hex: '#dbe8f5' }
  ];

  const PAINT_CATALOG = [
    { id: 'obsidian',  name: 'Obsidian Pearl',  base: [0.06, 0.07, 0.09], tint: [0.45, 0.68, 1.00], metal: 0.78, rough: 0.24, flake: 0.55 },
    { id: 'orange',    name: 'KuKirin Ember',   base: [0.85, 0.26, 0.03], tint: [1.00, 0.75, 0.35], metal: 0.72, rough: 0.22, flake: 0.75 },
    { id: 'crimson',   name: 'Candy Crimson',   base: [0.68, 0.04, 0.09], tint: [1.00, 0.42, 0.52], metal: 0.80, rough: 0.18, flake: 0.85 },
    { id: 'cobalt',    name: 'Electric Cobalt', base: [0.04, 0.24, 0.82], tint: [0.35, 0.90, 1.00], metal: 0.82, rough: 0.19, flake: 0.82 },
    { id: 'emerald',   name: 'Venom Emerald',   base: [0.03, 0.48, 0.28], tint: [0.45, 1.00, 0.70], metal: 0.76, rough: 0.20, flake: 0.75 },
    { id: 'violet',    name: 'Chameleon Plum',  base: [0.30, 0.07, 0.66], tint: [0.20, 0.95, 1.00], metal: 0.86, rough: 0.17, flake: 0.95 },
    { id: 'glacier',   name: 'Glacier White',   base: [0.84, 0.88, 0.94], tint: [0.75, 0.92, 1.00], metal: 0.42, rough: 0.18, flake: 0.60 },
    { id: 'gold',      name: 'Liquid Gold',     base: [0.84, 0.62, 0.14], tint: [1.00, 0.94, 0.62], metal: 0.92, rough: 0.18, flake: 0.80 },
    { id: 'gunmetal',  name: 'Stealth Titanium',base: [0.26, 0.29, 0.34], tint: [0.74, 0.84, 0.98], metal: 0.88, rough: 0.17, flake: 0.70 }
  ];

  const LED_CATALOG = [
    { id: 'cyan',   name: 'Cyber Cyan',   hex: '#00f0ff', rgb: [0.08, 0.92, 1.00] },
    { id: 'orange', name: 'Lava Orange',  hex: '#ff6a00', rgb: [1.00, 0.42, 0.05] },
    { id: 'pink',   name: 'Hyper Pink',   hex: '#ff2a85', rgb: [1.00, 0.16, 0.54] },
    { id: 'green',  name: 'Acid Green',   hex: '#22ff66', rgb: [0.14, 1.00, 0.42] },
    { id: 'red',    name: 'Laser Red',    hex: '#ff2638', rgb: [1.00, 0.15, 0.22] },
    { id: 'purple', name: 'Ultraviolet',  hex: '#a855f7', rgb: [0.68, 0.32, 1.00] },
    { id: 'white',  name: 'Ice White',    hex: '#e0f2fe', rgb: [0.90, 0.96, 1.00] }
  ];

  const TRIM_CATALOG = [
    { id: 'orange', name: 'Anodized Orange', hex: '#f97316', rgb: [0.95, 0.38, 0.06] },
    { id: 'gold',   name: 'Ohlins Gold',     hex: '#eab308', rgb: [0.92, 0.72, 0.12] },
    { id: 'red',    name: 'Brembo Red',      hex: '#ef4444', rgb: [0.92, 0.12, 0.16] },
    { id: 'cyan',   name: 'CNC Cyan',        hex: '#22d3ee', rgb: [0.10, 0.80, 0.94] },
    { id: 'chrome', name: 'Polished Alloy',  hex: '#cbd5e1', rgb: [0.85, 0.88, 0.92] },
    { id: 'stealth',name: 'Stealth Black',   hex: '#334155', rgb: [0.14, 0.16, 0.20] }
  ];

  // ---------------- Raw Geometry Builder ----------------
  class Builder {
    constructor() {
      this.pos = [];
      this.norm = [];
      this.uv = [];
      this.idx = [];
    }

    pushVert(x, y, z, nx, ny, nz, u, v) {
      const i = this.pos.length / 3;
      this.pos.push(x, y, z);
      this.norm.push(nx, ny, nz);
      this.uv.push(u, v);
      return i;
    }

    addTri(a, b, c) { this.idx.push(a, b, c); }

    addQuad(p0, p1, p2, p3, uvScale = 1) {
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;

      const i0 = this.pushVert(p0[0], p0[1], p0[2], nx, ny, nz, 0, 0);
      const i1 = this.pushVert(p1[0], p1[1], p1[2], nx, ny, nz, uvScale, 0);
      const i2 = this.pushVert(p2[0], p2[1], p2[2], nx, ny, nz, uvScale, uvScale);
      const i3 = this.pushVert(p3[0], p3[1], p3[2], nx, ny, nz, 0, uvScale);
      this.idx.push(i0, i1, i2, i0, i2, i3);
    }

    addBox(cx, cy, cz, w, h, d, bevel = 0) {
      const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
      const b = Math.min(bevel, hw * 0.35, hh * 0.35, hd * 0.35);
      if (b <= 0.0005) {
        const x0 = cx - hw, x1 = cx + hw, y0 = cy - hh, y1 = cy + hh, z0 = cz - hd, z1 = cz + hd;
        this.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
        this.addQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
        this.addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
        this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
        this.addQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
        this.addQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
        return;
      }
      const ring = (w2, h2) => [
        [-w2 + b, -h2], [w2 - b, -h2], [w2, -h2 + b], [w2, h2 - b],
        [w2 - b, h2], [-w2 + b, h2], [-w2, h2 - b], [-w2, -h2 + b]
      ];
      const rOuter = ring(hw, hh);
      const rInner = ring(hw - b * 0.7, hh - b * 0.7);
      this.addLoft([
        { z: cz - hd, pts: rInner.map(p => [cx + p[0], cy + p[1]]) },
        { z: cz - hd + b, pts: rOuter.map(p => [cx + p[0], cy + p[1]]) },
        { z: cz + hd - b, pts: rOuter.map(p => [cx + p[0], cy + p[1]]) },
        { z: cz + hd, pts: rInner.map(p => [cx + p[0], cy + p[1]]) }
      ], true, true);
    }

    // Smooth-shaded curved loft along Z! Computes averaged vertex normals across both profile rings and longitudinal stations
    // so curved car hoods, roofs, fenders & rounded vans catch silky liquid clearcoat specular highlights!
    addSmoothLoft(sections, capFront = true, capBack = true) {
      if (sections.length < 2) return;
      if (sections[0].z > sections[sections.length - 1].z) {
        sections = [...sections].reverse();
      }
      const nS = sections.length;
      const m = sections[0].pts.length;
      const grid = [];
      const norms = [];

      // Allocate vertex positions & zeroed normal accumulators
      for (let s = 0; s < nS; s++) {
        const rowP = [], rowN = [];
        for (let k = 0; k < m; k++) {
          rowP.push([sections[s].pts[k][0], sections[s].pts[k][1], sections[s].z]);
          rowN.push([0, 0, 0]);
        }
        grid.push(rowP);
        norms.push(rowN);
      }

      // Accumulate smooth face normals onto shared vertices
      for (let s = 0; s < nS - 1; s++) {
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const p0 = grid[s][k], p1 = grid[s][kn], p2 = grid[s + 1][kn], p3 = grid[s + 1][k];
          const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
          const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const len = Math.hypot(nx, ny, nz) || 1;
          nx /= len; ny /= len; nz /= len;
          for (const [si, ki] of [[s, k], [s, kn], [s + 1, kn], [s + 1, k]]) {
            norms[si][ki][0] += nx; norms[si][ki][1] += ny; norms[si][ki][2] += nz;
          }
        }
      }

      // Push vertices with normalized smooth normals
      const vIdx = [];
      for (let s = 0; s < nS; s++) {
        const rowI = [];
        const vCoord = s / (nS - 1);
        for (let k = 0; k < m; k++) {
          const p = grid[s][k], n = norms[s][k];
          const len = Math.hypot(n[0], n[1], n[2]) || 1;
          rowI.push(this.pushVert(p[0], p[1], p[2], n[0] / len, n[1] / len, n[2] / len, k / m, vCoord));
        }
        vIdx.push(rowI);
      }
      for (let s = 0; s < nS - 1; s++) {
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          this.idx.push(vIdx[s][k], vIdx[s][kn], vIdx[s + 1][kn], vIdx[s][k], vIdx[s + 1][kn], vIdx[s + 1][k]);
        }
      }

      // Flat crisp end-caps
      if (capBack) {
        const A = sections[0];
        let cx = 0, cy = 0;
        for (const p of A.pts) { cx += p[0]; cy += p[1]; }
        cx /= m; cy /= m;
        const cIdx = this.pushVert(cx, cy, A.z, 0, 0, -1, 0.5, 0.5);
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const i0 = this.pushVert(A.pts[kn][0], A.pts[kn][1], A.z, 0, 0, -1, 0, 0);
          const i1 = this.pushVert(A.pts[k][0], A.pts[k][1], A.z, 0, 0, -1, 1, 0);
          this.addTri(cIdx, i0, i1);
        }
      }
      if (capFront) {
        const B = sections[nS - 1];
        let cx = 0, cy = 0;
        for (const p of B.pts) { cx += p[0]; cy += p[1]; }
        cx /= m; cy /= m;
        const cIdx = this.pushVert(cx, cy, B.z, 0, 0, 1, 0.5, 0.5);
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const i0 = this.pushVert(B.pts[k][0], B.pts[k][1], B.z, 0, 0, 1, 0, 0);
          const i1 = this.pushVert(B.pts[kn][0], B.pts[kn][1], B.z, 0, 0, 1, 1, 0);
          this.addTri(cIdx, i0, i1);
        }
      }
    }

    addLoft(sections, capFront = true, capBack = true) {
      if (sections.length < 2) return;
      if (sections[0].z > sections[sections.length - 1].z) {
        sections = [...sections].reverse();
      }
      const m = sections[0].pts.length;
      for (let s = 0; s < sections.length - 1; s++) {
        const A = sections[s], B = sections[s + 1];
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const p0 = [A.pts[k][0], A.pts[k][1], A.z];
          const p1 = [A.pts[kn][0], A.pts[kn][1], A.z];
          const p2 = [B.pts[kn][0], B.pts[kn][1], B.z];
          const p3 = [B.pts[k][0], B.pts[k][1], B.z];
          this.addQuad(p0, p1, p2, p3, 1);
        }
      }
      if (capBack) {
        const A = sections[0];
        let cx = 0, cy = 0;
        for (const p of A.pts) { cx += p[0]; cy += p[1]; }
        cx /= m; cy /= m;
        const cIdx = this.pushVert(cx, cy, A.z, 0, 0, -1, 0.5, 0.5);
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const i0 = this.pushVert(A.pts[kn][0], A.pts[kn][1], A.z, 0, 0, -1, 0, 0);
          const i1 = this.pushVert(A.pts[k][0], A.pts[k][1], A.z, 0, 0, -1, 1, 0);
          this.addTri(cIdx, i0, i1);
        }
      }
      if (capFront) {
        const B = sections[sections.length - 1];
        let cx = 0, cy = 0;
        for (const p of B.pts) { cx += p[0]; cy += p[1]; }
        cx /= m; cy /= m;
        const cIdx = this.pushVert(cx, cy, B.z, 0, 0, 1, 0.5, 0.5);
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const i0 = this.pushVert(B.pts[k][0], B.pts[k][1], B.z, 0, 0, 1, 0, 0);
          const i1 = this.pushVert(B.pts[kn][0], B.pts[kn][1], B.z, 0, 0, 1, 1, 0);
          this.addTri(cIdx, i0, i1);
        }
      }
    }

    addCylinder(p0, p1, r0, r1, segs = 12, capped = true) {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.0001) return;
      const ax = dx / len, ay = dy / len, az = dz / len;
      const ref = Math.abs(ay) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let ux = ay * ref[2] - az * ref[1];
      let uy = az * ref[0] - ax * ref[2];
      let uz = ax * ref[1] - ay * ref[0];
      const uLen = Math.hypot(ux, uy, uz) || 1;
      ux /= uLen; uy /= uLen; uz /= uLen;
      const vx = ay * uz - az * uy;
      const vy = az * ux - ax * uz;
      const vz = ax * uy - ay * ux;

      const base = this.pos.length / 3;
      for (let i = 0; i <= segs; i++) {
        const ang = (i / segs) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = ux * ca + vx * sa;
        const ny = uy * ca + vy * sa;
        const nz = uz * ca + vz * sa;
        const uCoord = i / segs;
        this.pushVert(p0[0] + nx * r0, p0[1] + ny * r0, p0[2] + nz * r0, nx, ny, nz, uCoord, 0);
        this.pushVert(p1[0] + nx * r1, p1[1] + ny * r1, p1[2] + nz * r1, nx, ny, nz, uCoord, 1);
      }
      for (let i = 0; i < segs; i++) {
        const a = base + i * 2;
        this.idx.push(a, a + 2, a + 3, a, a + 3, a + 1);
      }
      if (capped) {
        const c0 = this.pushVert(p0[0], p0[1], p0[2], -ax, -ay, -az, 0.5, 0.5);
        const c1 = this.pushVert(p1[0], p1[1], p1[2], ax, ay, az, 0.5, 0.5);
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const nx0 = ux * Math.cos(a0) + vx * Math.sin(a0), ny0 = uy * Math.cos(a0) + vy * Math.sin(a0), nz0 = uz * Math.cos(a0) + vz * Math.sin(a0);
          const nx1 = ux * Math.cos(a1) + vx * Math.sin(a1), ny1 = uy * Math.cos(a1) + vy * Math.sin(a1), nz1 = uz * Math.cos(a1) + vz * Math.sin(a1);
          const b0 = this.pushVert(p0[0] + nx0 * r0, p0[1] + ny0 * r0, p0[2] + nz0 * r0, -ax, -ay, -az, 0, 0);
          const b1 = this.pushVert(p0[0] + nx1 * r0, p0[1] + ny1 * r0, p0[2] + nz1 * r0, -ax, -ay, -az, 1, 0);
          this.addTri(c0, b1, b0);
          const t0 = this.pushVert(p1[0] + nx0 * r1, p1[1] + ny0 * r1, p1[2] + nz0 * r1, ax, ay, az, 0, 0);
          const t1 = this.pushVert(p1[0] + nx1 * r1, p1[1] + ny1 * r1, p1[2] + nz1 * r1, ax, ay, az, 1, 0);
          this.addTri(c1, t0, t1);
        }
      }
    }

    addSphere(cx, cy, cz, rx, ry, rz, rings = 8, segs = 12) {
      const base = this.pos.length / 3;
      for (let r = 0; r <= rings; r++) {
        const phi = (r / rings) * Math.PI;
        const sp = Math.sin(phi), cp = Math.cos(phi);
        for (let s = 0; s <= segs; s++) {
          const theta = (s / segs) * Math.PI * 2;
          const nx = sp * Math.cos(theta), ny = cp, nz = sp * Math.sin(theta);
          this.pushVert(cx + nx * rx, cy + ny * ry, cz + nz * rz, nx, ny, nz, s / segs, r / rings);
        }
      }
      const stride = segs + 1;
      for (let r = 0; r < rings; r++) {
        for (let s = 0; s < segs; s++) {
          const a = base + r * stride + s;
          const b = a + stride;
          this.idx.push(a, a + 1, b + 1, a, b + 1, b);
        }
      }
    }

    toMesh(gl) {
      if (this.idx.length === 0) return null;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const vboP = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboP);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.pos), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      const vboN = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboN);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.norm), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      const vboU = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboU);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.uv), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);

      const ebo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
      const use32 = (this.pos.length / 3) > 65535;
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, use32 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), gl.STATIC_DRAW);

      gl.bindVertexArray(null);
      return { vao, count: this.idx.length, type: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
    }
  }

  function makeBucket() {
    return {
      paint: new Builder(),
      trim: new Builder(),
      carbon: new Builder(),
      chrome: new Builder(),
      rubber: new Builder(),
      wheelRubber: new Builder(),
      wheelRim: new Builder(),
      glass: new Builder(),
      led: new Builder(),
      headlight: new Builder(),
      taillight: new Builder(),
      amber: new Builder(),
      turnLeft: new Builder(),
      turnRight: new Builder(),
      policeRed: new Builder(),
      policeBlue: new Builder(),
      whitePlate: new Builder(),
      screen: new Builder(),
      hands: new Builder(),
      handArmor: new Builder()
    };
  }

  // Helper: generates a smooth 16-point rounded automotive cross-section profile (eliminates boxy cube look!)
  function roundedCarProfile(halfW, yBot, yBelt, yTop, topInset = 0.16, crown = 0.05) {
    const r = Math.min(0.16, (yBelt - yBot) * 0.34, halfW * 0.22);
    const wTop = halfW - topInset;
    const wMid = halfW + 0.03; // subtle muscular door flare!
    return [
      [-halfW + r, yBot],
      [ halfW - r, yBot],
      [ halfW,     yBot + r * 0.65],
      [ wMid,      yBot + (yBelt - yBot) * 0.50],
      [ halfW,     yBelt - r * 0.35],
      [ halfW - topInset * 0.32, yBelt + (yTop - yBelt) * 0.18],
      [ wTop + 0.06, yTop - r * 0.45],
      [ wTop * 0.55, yTop + crown * 0.65],
      [ 0.0,         yTop + crown],
      [-wTop * 0.55, yTop + crown * 0.65],
      [-wTop - 0.06, yTop - r * 0.45],
      [-halfW + topInset * 0.32, yBelt + (yTop - yBelt) * 0.18],
      [-halfW,     yBelt - r * 0.35],
      [-wMid,      yBot + (yBelt - yBot) * 0.50],
      [-halfW,     yBot + r * 0.65],
      [-halfW + r * 0.5, yBot + r * 0.12]
    ];
  }

  // Helper: generates a smooth 12-point rounded cabin/greenhouse glass canopy profile
  function roundedCabinProfile(halfW, yBase, yRoof, roofInset = 0.18, crown = 0.045) {
    const wt = Math.max(0.12, halfW - roofInset);
    return [
      [-halfW, yBase],
      [ halfW, yBase],
      [ halfW - roofInset * 0.32, yBase + (yRoof - yBase) * 0.36],
      [ halfW - roofInset * 0.68, yBase + (yRoof - yBase) * 0.72],
      [ wt, yRoof - 0.02],
      [ wt * 0.48, yRoof + crown * 0.75],
      [ 0.0, yRoof + crown],
      [-wt * 0.48, yRoof + crown * 0.75],
      [-wt, yRoof - 0.02],
      [-halfW + roofInset * 0.68, yBase + (yRoof - yBase) * 0.72],
      [-halfW + roofInset * 0.32, yBase + (yRoof - yBase) * 0.36],
      [-halfW + 0.02, yBase + 0.02]
    ];
  }

  function finalizeBucket(gl, b) {
    const out = {};
    for (const k of Object.keys(b)) {
      if (k === '_wheelMeta') { out.wheelMeta = b[k]; continue; }
      const m = b[k].toMesh(gl);
      if (m) out[k] = m;
    }
    return out;
  }

  // ---------------- High-Detail Spinning Scooter Wheel + Rotor + Stationary Caliper (Fast Low-Tri!) ----------------
  function addScooterWheel(B, cy, cz, r, w) {
    B.wheelRubber.addCylinder([-w * 0.5, cy, cz], [w * 0.5, cy, cz], r, r, 16, true);
    B.wheelRim.addCylinder([-w * 0.52, cy, cz], [w * 0.52, cy, cz], r * 0.58, r * 0.58, 12, true);
    B.wheelRim.addCylinder([-w * 0.54, cy, cz], [-w * 0.46, cy, cz], r * 0.65, r * 0.65, 12, true);
    B.wheelRim.addCylinder([w * 0.46, cy, cz], [w * 0.54, cy, cz], r * 0.65, r * 0.65, 12, true);
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      const by = cy + Math.sin(a) * r * 0.42;
      const bz = cz + Math.cos(a) * r * 0.42;
      B.wheelRim.addCylinder([-w * 0.55, by, bz], [w * 0.55, by, bz], 0.009, 0.009, 6);
    }
    B.wheelRim.addCylinder([-w * 0.64, cy, cz], [-w * 0.57, cy, cz], r * 0.56, r * 0.56, 12, true);
    // Stationary CNC hydraulic brake caliper mounted to the fork/swingarm
    B.trim.addBox(-w * 0.64, cy + r * 0.34, cz + r * 0.25, 0.048, 0.078, 0.09, 0.012);
  }

  // ---------------- Sculpt All 5 High-Detail Hyper-Scooters (With Detailed 1st-Person Cockpit & Live TFT Screen!) ----------------
  function buildScooterModel(gl, spec) {
    const B = makeBucket();
    const r = spec.tireR;
    const w = spec.tireW;
    const deckW = spec.deckW;
    const deckL = spec.deckL;
    const deckY = r * 1.18;
    const frontZ = -deckL * 0.5 - r * 1.05;
    const rearZ = deckL * 0.5 + r * 0.92;
    const stemTopY = spec.stemH;
    const stemTopZ = frontZ + 0.16;

    // 1. Dual Hub Motor Spinning Wheels
    addScooterWheel(B, r, frontZ, r, w);
    addScooterWheel(B, r, rearZ, r, w);
    B._wheelMeta = {
      axles: new Float32Array([frontZ, rearZ, 999, r]),
      extra: new Float32Array([999, 999, 0.0, 0.0])
    };

    // 2. Sculpted Chamfered Flared Deck + Carbon Grip Pad + Side Neon Strips
    const dw = deckW * 0.5;
    const dh = 0.092;
    B.paint.addLoft([
      { z: -deckL * 0.54, pts: [[-dw * 0.68, deckY - dh * 0.4], [dw * 0.68, deckY - dh * 0.4], [dw * 0.85, deckY + dh * 0.1], [dw * 0.72, deckY + dh * 0.48], [-dw * 0.72, deckY + dh * 0.48], [-dw * 0.85, deckY + dh * 0.1]] },
      { z: -deckL * 0.36, pts: [[-dw * 0.88, deckY - dh * 0.5], [dw * 0.88, deckY - dh * 0.5], [dw * 1.04, deckY + dh * 0.05], [dw * 0.96, deckY + dh * 0.52], [-dw * 0.96, deckY + dh * 0.52], [-dw * 1.04, deckY + dh * 0.05]] },
      { z: deckL * 0.38,  pts: [[-dw * 0.88, deckY - dh * 0.5], [dw * 0.88, deckY - dh * 0.5], [dw * 1.04, deckY + dh * 0.05], [dw * 0.96, deckY + dh * 0.52], [-dw * 0.96, deckY + dh * 0.52], [-dw * 1.04, deckY + dh * 0.05]] },
      { z: deckL * 0.54,  pts: [[-dw * 0.66, deckY - dh * 0.38], [dw * 0.66, deckY - dh * 0.38], [dw * 0.82, deckY + dh * 0.12], [dw * 0.68, deckY + dh * 0.5], [-dw * 0.68, deckY + dh * 0.5], [-dw * 0.82, deckY + dh * 0.12]] }
    ], true, true);

    B.carbon.addBox(0, deckY + dh * 0.56, 0, deckW * 0.86, 0.018, deckL * 0.90, 0.005);
    B.led.addBox(-dw * 1.04, deckY + 0.005, 0, 0.016, 0.022, deckL * 0.84, 0.003);
    B.led.addBox( dw * 1.04, deckY + 0.005, 0, 0.016, 0.022, deckL * 0.84, 0.003);
    B.led.addBox(0, deckY - dh * 0.54, 0, deckW * 0.62, 0.012, deckL * 0.72, 0.002);

    // Rear Kickplate + Brake Light Bar + Rear Swingarms & Coilovers
    B.paint.addBox(0, deckY + 0.105, deckL * 0.46, deckW * 0.72, 0.11, 0.13, 0.018);
    B.carbon.addBox(0, deckY + 0.16, deckL * 0.50, deckW * 0.60, 0.03, 0.14, 0.008);
    B.taillight.addBox(0, deckY + 0.115, deckL * 0.535, deckW * 0.58, 0.032, 0.024, 0.005);
    B.taillight.addBox(-dw * 0.84, deckY + 0.01, deckL * 0.52, 0.03, 0.035, 0.03, 0.005);
    B.taillight.addBox( dw * 0.84, deckY + 0.01, deckL * 0.52, 0.03, 0.035, 0.03, 0.005);

    const swX = w * 0.68;
    for (const side of [-1, 1]) {
      B.trim.addCylinder([side * swX, deckY - 0.01, deckL * 0.40], [side * swX, r, rearZ], 0.024, 0.020, 8);
      B.chrome.addCylinder([side * (swX * 0.85), deckY + 0.09, deckL * 0.42], [side * swX, r + 0.04, rearZ - 0.05], 0.016, 0.016, 8);
      B.trim.addCylinder([side * (swX * 0.85), deckY + 0.07, deckL * 0.44], [side * swX, r + 0.08, rearZ - 0.07], 0.026, 0.026, 10);
    }
    B.carbon.addBox(0, r * 2.08, rearZ - 0.02, w * 1.18, 0.024, r * 1.35, 0.008);
    B.carbon.addBox(0, r * 1.72, rearZ + r * 0.72, w * 1.15, r * 0.75, 0.024, 0.006);
    B.carbon.addBox(0, r * 2.08, frontZ + 0.03, w * 1.18, 0.024, r * 1.30, 0.008);

    // 3. Brand-Signature Front Suspension, Neck & Stem Geometry
    const neckZ = -deckL * 0.48;
    if (spec.forkStyle === 'dual-crown') {
      B.carbon.addCylinder([-0.06, deckY + 0.02, neckZ], [-0.08, r + 0.25, frontZ + 0.08], 0.028, 0.028, 8);
      B.carbon.addCylinder([ 0.06, deckY + 0.02, neckZ], [ 0.08, r + 0.25, frontZ + 0.08], 0.028, 0.028, 8);
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.74);
        B.chrome.addCylinder([fx, r, frontZ], [fx, stemTopY * 0.56, frontZ + 0.09], 0.021, 0.023, 12);
        B.trim.addCylinder([fx, stemTopY * 0.52, frontZ + 0.085], [fx, stemTopY - 0.02, stemTopZ], 0.029, 0.029, 12);
        // CNC top fork preload adjuster caps!
        B.chrome.addCylinder([fx, stemTopY - 0.02, stemTopZ], [fx, stemTopY + 0.008, stemTopZ + 0.004], 0.018, 0.016, 10);
      }
      B.carbon.addBox(0, stemTopY - 0.04, stemTopZ, w * 1.80, 0.044, 0.088, 0.012);
      B.carbon.addBox(0, stemTopY * 0.54, frontZ + 0.09, w * 1.80, 0.046, 0.09, 0.012);
      B.led.addCylinder([0, stemTopY * 0.56, frontZ + 0.10], [0, stemTopY - 0.06, stemTopZ + 0.01], 0.012, 0.012, 8);
    } else if (spec.forkStyle === 'twin-stem') {
      B.paint.addCylinder([0, deckY + 0.02, neckZ], [0, deckY + 0.22, frontZ + 0.14], 0.062, 0.052, 10);
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.72);
        B.trim.addCylinder([fx, deckY + 0.16, frontZ + 0.13], [fx, r, frontZ], 0.026, 0.022, 8);
        B.carbon.addCylinder([side * 0.038, deckY + 0.20, frontZ + 0.14], [side * 0.038, stemTopY - 0.03, stemTopZ], 0.023, 0.021, 10);
      }
      B.led.addBox(0, (deckY + 0.24 + stemTopY) * 0.5, (frontZ + 0.14 + stemTopZ) * 0.5 - 0.025, 0.022, stemTopY - deckY - 0.34, 0.016, 0.004);
      B.led.addBox(0, (deckY + 0.24 + stemTopY) * 0.5, (frontZ + 0.14 + stemTopZ) * 0.5 + 0.025, 0.018, stemTopY - deckY - 0.38, 0.014, 0.004);
      B.trim.addCylinder([0, deckY + 0.23, frontZ + 0.14], [0, deckY + 0.32, frontZ + 0.145], 0.048, 0.048, 12);
    } else if (spec.forkStyle === 'forged-aero') {
      B.paint.addLoft([
        { z: frontZ + 0.14, pts: [[-0.055, deckY + 0.14], [0.055, deckY + 0.14], [0.048, deckY + 0.30], [-0.048, deckY + 0.30]] },
        { z: neckZ + 0.04, pts: [[-0.06, deckY - 0.02], [0.06, deckY - 0.02], [0.055, deckY + 0.11], [-0.055, deckY + 0.11]] }
      ], true, true);
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.72);
        B.trim.addCylinder([fx, deckY + 0.22, frontZ + 0.12], [fx, r, frontZ], 0.026, 0.022, 10);
        B.chrome.addCylinder([fx * 0.85, deckY + 0.26, frontZ + 0.08], [fx * 0.92, r + 0.07, frontZ + 0.02], 0.016, 0.016, 8);
      }
      B.carbon.addCylinder([0, deckY + 0.24, frontZ + 0.13], [0, stemTopY - 0.03, stemTopZ], 0.046, 0.036, 14);
      B.led.addCylinder([-0.038, deckY + 0.30, frontZ + 0.135], [-0.032, stemTopY - 0.09, stemTopZ], 0.008, 0.008, 6);
      B.led.addCylinder([ 0.038, deckY + 0.30, frontZ + 0.135], [ 0.032, stemTopY - 0.09, stemTopZ], 0.008, 0.008, 6);
    } else if (spec.forkStyle === 'heavy-twin') {
      B.carbon.addBox(0, deckY + 0.12, (neckZ + frontZ) * 0.5 + 0.06, 0.12, 0.16, 0.18, 0.02);
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.76);
        B.carbon.addCylinder([fx, deckY + 0.28, frontZ + 0.09], [fx, r, frontZ], 0.028, 0.024, 10);
        B.trim.addCylinder([fx, deckY + 0.25, frontZ + 0.08], [fx, r + 0.12, frontZ + 0.03], 0.032, 0.032, 10);
      }
      B.carbon.addBox(0, deckY + 0.28, frontZ + 0.10, w * 1.8, 0.044, 0.08, 0.01);
      B.paint.addCylinder([0, deckY + 0.28, frontZ + 0.11], [0, stemTopY - 0.03, stemTopZ], 0.042, 0.034, 12);
      B.trim.addCylinder([0, deckY + 0.30, frontZ + 0.11], [0, deckY + 0.42, frontZ + 0.12], 0.048, 0.048, 12);
    } else {
      B.carbon.addCylinder([0, deckY + 0.03, neckZ], [0, deckY + 0.22, frontZ + 0.12], 0.048, 0.044, 10);
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.72);
        B.trim.addCylinder([fx, deckY + 0.20, frontZ + 0.11], [fx, r + 0.10, frontZ - 0.06], 0.022, 0.020, 8);
        B.trim.addCylinder([fx, r + 0.10, frontZ - 0.06], [fx, r, frontZ], 0.022, 0.019, 8);
        B.chrome.addCylinder([fx * 0.85, deckY + 0.22, frontZ + 0.06], [fx * 0.9, r + 0.05, frontZ - 0.01], 0.016, 0.016, 8);
      }
      B.carbon.addCylinder([0, deckY + 0.20, frontZ + 0.12], [0, stemTopY - 0.03, stemTopZ], 0.034, 0.030, 12);
      B.trim.addCylinder([0, deckY + 0.24, frontZ + 0.125], [0, deckY + 0.34, frontZ + 0.13], 0.044, 0.044, 12);
    }

    // 4. Ultra-Detailed 1st-Person Cockpit: CNC Stem Clamp, Steering Damper, Switchgear, Hydraulic Brakes & Live TFT Screen!
    const barHalf = 0.36;

    // Machined CNC Stem Riser Clamp + 4 Chrome Faceplate Bolts
    B.trim.addBox(0, stemTopY - 0.004, stemTopZ, 0.072, 0.056, 0.064, 0.012);
    for (const bx of [-0.022, 0.022]) {
      for (const by of [-0.015, 0.015]) {
        B.chrome.addCylinder([bx, stemTopY + by, stemTopZ + 0.028], [bx, stemTopY + by, stemTopZ + 0.038], 0.0055, 0.0055, 8);
      }
    }

    // Visible Anodized Hydraulic Steering Damper right below the stem clamp (high-res 18-seg cylinder!)
    B.chrome.addCylinder([-0.14, stemTopY - 0.095, stemTopZ + 0.032], [0.13, stemTopY - 0.095, stemTopZ + 0.032], 0.007, 0.007, 14);
    B.trim.addCylinder([-0.08, stemTopY - 0.095, stemTopZ + 0.032], [0.06, stemTopY - 0.095, stemTopZ + 0.032], 0.015, 0.015, 18);
    B.carbon.addBox(0.0, stemTopY - 0.095, stemTopZ + 0.018, 0.026, 0.028, 0.042, 0.005);

    // Wide Swept Carbon/Alloy MTB Handlebar Tube (24 segments for silky close-up curvature!)
    B.carbon.addCylinder([-barHalf, stemTopY - 0.016, stemTopZ + 0.034], [0, stemTopY, stemTopZ], 0.016, 0.0185, 24);
    B.carbon.addCylinder([0, stemTopY, stemTopZ], [barHalf, stemTopY - 0.016, stemTopZ + 0.034], 0.0185, 0.016, 24);

    // Textured Ergonomic Rubber Grips + Dual Anodized Lock-On Rings + Bar-End Sliders (24 segments!)
    B.rubber.addCylinder([-barHalf - 0.02, stemTopY - 0.018, stemTopZ + 0.036], [-barHalf * 0.56, stemTopY - 0.008, stemTopZ + 0.019], 0.0235, 0.0225, 24);
    B.rubber.addCylinder([ barHalf * 0.56, stemTopY - 0.008, stemTopZ + 0.019], [ barHalf + 0.02, stemTopY - 0.018, stemTopZ + 0.036], 0.0225, 0.0235, 24);
    for (const side of [-1, 1]) {
      B.trim.addCylinder([side * (barHalf * 0.54), stemTopY - 0.008, stemTopZ + 0.018], [side * (barHalf * 0.57), stemTopY - 0.009, stemTopZ + 0.019], 0.025, 0.025, 20);
      B.trim.addCylinder([side * (barHalf + 0.018), stemTopY - 0.018, stemTopZ + 0.035], [side * (barHalf + 0.036), stemTopY - 0.019, stemTopZ + 0.037], 0.0245, 0.022, 20);
      B.led.addCylinder([side * (barHalf + 0.035), stemTopY - 0.019, stemTopZ + 0.037], [side * (barHalf + 0.042), stemTopY - 0.019, stemTopZ + 0.038], 0.016, 0.016, 16);

      B.carbon.addBox(side * (barHalf * 0.48), stemTopY + 0.016, stemTopZ - 0.002, 0.052, 0.034, 0.036, 0.008);
      B.chrome.addCylinder([side * (barHalf * 0.48), stemTopY + 0.018, stemTopZ + 0.014], [side * (barHalf * 0.48), stemTopY + 0.018, stemTopZ + 0.020], 0.008, 0.008, 14);
      B.chrome.addCylinder([side * (barHalf * 0.52), stemTopY - 0.008, stemTopZ - 0.018], [side * (barHalf * 0.86), stemTopY - 0.022, stemTopZ - 0.036], 0.0075, 0.0065, 14);
      B.trim.addSphere(side * (barHalf * 0.87), stemTopY - 0.022, stemTopZ - 0.036, 0.010, 0.010, 0.010, 10, 14);

      B.carbon.addCylinder([side * (barHalf * 0.46), stemTopY + 0.004, stemTopZ - 0.018], [side * 0.09, stemTopY - 0.14, stemTopZ - 0.04], 0.0055, 0.0055, 10);
      B.carbon.addCylinder([side * 0.09, stemTopY - 0.14, stemTopZ - 0.04], [side * 0.03, stemTopY - 0.34, stemTopZ - 0.02], 0.0055, 0.0055, 10);
    }

    // Left Backlit Switchgear Pod (Dual/Single Motor, Eco/Turbo, Horn buttons!)
    B.carbon.addBox(-barHalf * 0.38, stemTopY + 0.006, stemTopZ + 0.016, 0.046, 0.048, 0.042, 0.007);
    B.taillight.addBox(-barHalf * 0.39, stemTopY + 0.018, stemTopZ + 0.036, 0.014, 0.012, 0.008, 0.002); // Red Dual-Motor button
    B.led.addBox(-barHalf * 0.36, stemTopY + 0.018, stemTopZ + 0.036, 0.014, 0.012, 0.008, 0.002);       // Cyan Turbo button
    B.amber.addBox(-barHalf * 0.375, stemTopY - 0.004, stemTopZ + 0.036, 0.024, 0.010, 0.008, 0.002);    // Amber Mode switch

    // Right Thumb/Index Trigger Throttle + Voltmeter Key Switch
    B.carbon.addBox(barHalf * 0.38, stemTopY + 0.004, stemTopZ + 0.016, 0.046, 0.044, 0.040, 0.007);
    B.trim.addBox(barHalf * 0.42, stemTopY - 0.016, stemTopZ + 0.030, 0.028, 0.014, 0.026, 0.004);

    // 5. Large Angled Center TFT LCD Dashboard Display (Positioned prominently for 1st-person view!)
    const scrW = 0.165;
    const scrH = 0.102;
    const scrCY = stemTopY + 0.068;
    const scrCZ = stemTopZ + 0.008;
    // Slight upward tilt (tilted back ~24 degrees so rider looks perpendicular onto the screen!)
    const tilt = 0.42; // radians
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const localPt = (lx, ly, lz) => [
      lx,
      scrCY + ly * ct - lz * st,
      scrCZ + ly * st + lz * ct
    ];

    // Sleek CNC Bezel Housing around the TFT screen
    B.carbon.addBox(0, scrCY - 0.006, scrCZ - 0.012, scrW + 0.026, scrH + 0.022, 0.024, 0.008);
    // Anodized mounting arms connecting display to stem
    B.trim.addCylinder([-0.038, stemTopY + 0.015, stemTopZ], [-0.042, scrCY - 0.02, scrCZ - 0.01], 0.009, 0.009, 8);
    B.trim.addCylinder([ 0.038, stemTopY + 0.015, stemTopZ], [ 0.042, scrCY - 0.02, scrCZ - 0.01], 0.009, 0.009, 8);
    // Subtle glowing accent rim on top of TFT dash
    B.led.addBox(0, scrCY + scrH * 0.5 + 0.008, scrCZ - 0.028, scrW * 0.72, 0.006, 0.008, 0.002);

    // Live UV-mapped 3D TFT Screen Quad (faces +Z/+Y directly toward the rider!)
    const pBL = localPt(-scrW * 0.5, -scrH * 0.5, 0.010);
    const pBR = localPt( scrW * 0.5, -scrH * 0.5, 0.010);
    const pTR = localPt( scrW * 0.5,  scrH * 0.5, 0.010);
    const pTL = localPt(-scrW * 0.5,  scrH * 0.5, 0.010);
    B.screen.addQuad(pBL, pBR, pTR, pTL, 1.0);

    // 6. High-Output LED Headlight Assemblies
    if (spec.headlightStyle === 'moto-twin') {
      for (const side of [-1, 1]) {
        B.carbon.addCylinder([side * 0.078, stemTopY * 0.62, frontZ + 0.08], [side * 0.078, stemTopY * 0.62, frontZ - 0.01], 0.052, 0.054, 12);
        B.headlight.addCylinder([side * 0.078, stemTopY * 0.62, frontZ - 0.008], [side * 0.078, stemTopY * 0.62, frontZ - 0.022], 0.044, 0.044, 12);
      }
    } else if (spec.headlightStyle === 'quad') {
      B.carbon.addBox(0, deckY + 0.34, frontZ + 0.03, 0.24, 0.068, 0.075, 0.012);
      for (const ox of [-0.08, -0.028, 0.028, 0.08]) {
        B.headlight.addCylinder([ox, deckY + 0.34, frontZ - 0.005], [ox, deckY + 0.34, frontZ - 0.02], 0.020, 0.020, 10);
      }
    } else if (spec.headlightStyle === 'bar') {
      B.carbon.addBox(0, stemTopY - 0.14, stemTopZ - 0.055, 0.20, 0.058, 0.072, 0.014);
      B.headlight.addBox(0, stemTopY - 0.14, stemTopZ - 0.092, 0.17, 0.034, 0.014, 0.004);
      B.headlight.addBox(0, deckY + 0.28, frontZ + 0.02, 0.11, 0.032, 0.024, 0.005);
    } else {
      for (const side of [-1, 1]) {
        B.carbon.addCylinder([side * 0.065, deckY + 0.28, frontZ + 0.07], [side * 0.065, deckY + 0.28, frontZ - 0.01], 0.034, 0.036, 10);
        B.headlight.addCylinder([side * 0.065, deckY + 0.28, frontZ - 0.008], [side * 0.065, deckY + 0.28, frontZ - 0.02], 0.028, 0.028, 10);
      }
    }

    // 7. Sculpted 1st-Person Armored Riding Gloves & Forearms Gripping the Handlebars (hidden in Garage Showroom!)
    for (const side of [-1, 1]) {
      const gx = side * (barHalf * 0.80); // ~+-0.288 centered on each rubber grip
      const gy = stemTopY - 0.013;
      const gz = stemTopZ + 0.028;

      // High-FPS Smooth Gloved Forearms, Knuckles & Curled Fingers!
      B.hands.addCylinder([gx + side * 0.015, gy - 0.005, gz + 0.065], [gx + side * 0.11, gy - 0.14, gz + 0.34], 0.044, 0.056, 12);
      B.handArmor.addCylinder([gx + side * 0.008, gy - 0.002, gz + 0.052], [gx + side * 0.020, gy - 0.010, gz + 0.082], 0.046, 0.047, 12);

      B.hands.addSphere(gx, gy + 0.016, gz + 0.016, 0.047, 0.022, 0.040, 7, 10);
      B.handArmor.addSphere(gx, gy + 0.031, gz - 0.004, 0.040, 0.012, 0.016, 6, 10);

      const fingerOffsets = [-0.008, 0.014, 0.034];
      for (const fo of fingerOffsets) {
        const fx = gx + side * fo;
        B.hands.addCylinder([fx, gy + 0.022, gz - 0.016], [fx, gy + 0.006, gz - 0.034], 0.0115, 0.0105, 8);
        B.hands.addCylinder([fx, gy + 0.006, gz - 0.034], [fx, gy - 0.022, gz - 0.024], 0.0105, 0.0095, 8);
        B.hands.addCylinder([fx, gy - 0.022, gz - 0.024], [fx, gy - 0.026, gz + 0.004], 0.0095, 0.009, 8);
      }

      const idxX = gx - side * 0.028;
      B.hands.addCylinder([idxX, gy + 0.022, gz - 0.014], [idxX - side * 0.006, gy + 0.004, gz - 0.048], 0.011, 0.010, 8);
      B.hands.addCylinder([idxX - side * 0.006, gy + 0.004, gz - 0.048], [idxX - side * 0.008, gy - 0.014, gz - 0.062], 0.010, 0.009, 8);

      const thX = gx - side * 0.038;
      B.hands.addCylinder([thX, gy + 0.006, gz + 0.024], [thX - side * 0.026, gy - 0.010, gz + 0.006], 0.013, 0.0115, 8);
      B.hands.addCylinder([thX - side * 0.026, gy - 0.010, gz + 0.006], [thX - side * 0.038, gy - 0.014, gz - 0.010], 0.0115, 0.010, 8);
    }

    return finalizeBucket(gl, B);
  }

  // ---------------- High-FPS Spinning & Steering Multi-Spoke Car & Truck Wheels (6x Lower Tri Count!) ----------------
  function addVehicleWheels(B, halfTrack, wheelR, wheelW, zPositions, dualRear = false, isSports = false) {
    B._wheelMeta = {
      axles: new Float32Array([
        zPositions[0] !== undefined ? zPositions[0] : 999,
        zPositions[1] !== undefined ? zPositions[1] : 999,
        zPositions[2] !== undefined ? zPositions[2] : 999,
        wheelR
      ]),
      extra: new Float32Array([
        zPositions[3] !== undefined ? zPositions[3] : 999,
        zPositions[4] !== undefined ? zPositions[4] : 999,
        halfTrack,
        0.0
      ])
    };
    for (let i = 0; i < zPositions.length; i++) {
      const z = zPositions[i];
      const isDual = dualRear && i > 0;
      for (const side of [-1, 1]) {
        const cx = side * halfTrack;
        const tw = isDual ? wheelW * 1.82 : wheelW;
        const x0 = cx - tw * 0.5, x1 = cx + tw * 0.5;
        // Smooth 20-seg round rubber tire (tread & motion blur rendered in GPU fragment shader!)
        B.wheelRubber.addCylinder([x0, wheelR, z], [x1, wheelR, z], wheelR, wheelR, 20, true);

        const outerX = side > 0 ? (x1 - 0.008) : (x0 + 0.008);
        const innerX = side > 0 ? (x1 - 0.062) : (x0 + 0.062);
        // Flush-recessed spinning machined alloy lip ring + 5 bold diamond-cut alloy spokes + hub cap
        B.wheelRim.addCylinder([outerX - side * 0.018, wheelR, z], [outerX + side * 0.004, wheelR, z], wheelR * 0.65, wheelR * 0.65, 16, true);
        for (let s = 0; s < 5; s++) {
          const ang = (s / 5) * Math.PI * 2;
          const sy = wheelR + Math.sin(ang) * wheelR * 0.60;
          const sz = z + Math.cos(ang) * wheelR * 0.60;
          B.wheelRim.addCylinder([outerX, wheelR, z], [outerX, sy, sz], 0.024, 0.018, 4, false);
        }
        B.wheelRim.addCylinder([innerX, wheelR, z], [outerX + side * 0.008, wheelR, z], wheelR * 0.19, wheelR * 0.19, 10, true);
      }
    }
  }

  // Shared Realism Micro-Details for Every Car: Chrome Trunk Badge, 3rd LED Brake Light, Shark-Fin Antenna, Plate Lamps, Reflectors & Wipers!
  function addCarMicroDetails(B, zRear, yPlate, yBadge, halfW, zWindshield, yWindshield) {
    // Centered chrome manufacturer emblem on trunk/tailgate
    B.chrome.addCylinder([0, yBadge, zRear - 0.01], [0, yBadge, zRear + 0.025], 0.048, 0.048, 12);
    // High-mount 3rd center LED brake strip (CHMSL) above rear deck
    B.taillight.addBox(0, yBadge + 0.36, zRear - 0.52, 0.36, 0.026, 0.035, 0.005);
    // Aerodynamic roof shark-fin GPS antenna
    B.carbon.addLoft([
      { z: zRear - 1.25, pts: [[-0.014, yBadge + 0.54], [0.014, yBadge + 0.54], [0.006, yBadge + 0.62], [-0.006, yBadge + 0.62]] },
      { z: zRear - 0.96, pts: [[-0.022, yBadge + 0.54], [0.022, yBadge + 0.54], [0.008, yBadge + 0.68], [-0.008, yBadge + 0.68]] }
    ], true, true);
    // Tiny bright white license plate down-lamps
    B.headlight.addBox(-0.11, yPlate + 0.08, zRear + 0.01, 0.05, 0.018, 0.02, 0.003);
    B.headlight.addBox( 0.11, yPlate + 0.08, zRear + 0.01, 0.05, 0.018, 0.02, 0.003);
    // Lower rear bumper red reflector strips
    B.taillight.addBox(-halfW * 0.72, 0.36, zRear + 0.01, 0.22, 0.032, 0.02, 0.004);
    B.taillight.addBox( halfW * 0.72, 0.36, zRear + 0.01, 0.22, 0.032, 0.02, 0.004);
    // Front windshield wiper blades
    if (zWindshield !== undefined) {
      B.carbon.addBox(-0.32, yWindshield, zWindshield, 0.50, 0.022, 0.03, 0.004);
      B.carbon.addBox( 0.32, yWindshield, zWindshield, 0.48, 0.022, 0.03, 0.004);
    }
    // Side fuel-filler cap ring on rear right quarter
    B.carbon.addCylinder([halfW - 0.01, yBadge + 0.04, zRear - 0.95], [halfW + 0.02, yBadge + 0.04, zRear - 0.95], 0.068, 0.068, 10);
  }

  // ---------------- Distinct High-FPS NPC Fleet (3 Sedans, 2 Jeeps/SUVs, 1 Van, 2 Trucks — ALL Different From Garage Cars!) ----------------
  function buildSupercar(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_supercar) return buildFromPackedCar(gl, window.TRCarModels.npc_supercar, true);
    const B = makeBucket();
    // Smooth 16-point curved aerodynamic exotic body (zero blocky facets!)
    B.paint.addSmoothLoft([
      { z: -2.32, pts: roundedCarProfile(0.76, 0.18, 0.34, 0.44, 0.18, 0.03) },
      { z: -1.70, pts: roundedCarProfile(0.95, 0.16, 0.46, 0.64, 0.16, 0.04) },
      { z: -0.80, pts: roundedCarProfile(0.98, 0.16, 0.54, 0.74, 0.15, 0.04) },
      { z:  0.85, pts: roundedCarProfile(1.03, 0.18, 0.62, 0.86, 0.16, 0.04) },
      { z:  2.05, pts: roundedCarProfile(0.99, 0.24, 0.66, 0.86, 0.14, 0.03) },
      { z:  2.34, pts: roundedCarProfile(0.86, 0.28, 0.62, 0.78, 0.14, 0.02) }
    ], true, true);

    // Front carbon splitter, side skirts & sculpted side air-intake vents
    B.carbon.addBox(0, 0.15, -2.28, 1.84, 0.045, 0.28, 0.012);
    for (const s of [-1, 1]) {
      B.carbon.addBox(s * 1.00, 0.19, 0.10, 0.07, 0.065, 2.26, 0.01);
      B.carbon.addBox(s * 1.02, 0.52, 0.72, 0.06, 0.24, 0.68, 0.015);
    }

    // Smooth curved teardrop glass canopy + rear engine louver slats
    B.glass.addSmoothLoft([
      { z: -1.06, pts: roundedCabinProfile(0.76, 0.70, 0.80, 0.14, 0.03) },
      { z: -0.22, pts: roundedCabinProfile(0.78, 0.74, 1.15, 0.20, 0.05) },
      { z:  0.76, pts: roundedCabinProfile(0.78, 0.78, 1.14, 0.21, 0.05) },
      { z:  1.82, pts: roundedCabinProfile(0.72, 0.82, 0.90, 0.16, 0.03) }
    ], true, true);
    for (let l = 0; l < 4; l++) {
      B.carbon.addBox(0, 1.08 - l * 0.052, 0.96 + l * 0.20, 1.06 - l * 0.04, 0.02, 0.11, 0.005);
    }

    // Swan-neck Carbon GT Rear Wing + Endplates
    B.carbon.addBox(0, 1.14, 2.15, 1.92, 0.042, 0.28, 0.01);
    B.carbon.addBox(-0.96, 1.12, 2.15, 0.035, 0.20, 0.34, 0.006);
    B.carbon.addBox( 0.96, 1.12, 2.15, 0.035, 0.20, 0.34, 0.006);
    B.carbon.addBox(-0.46, 0.99, 2.08, 0.038, 0.28, 0.14, 0.005);
    B.carbon.addBox( 0.46, 0.99, 2.08, 0.038, 0.28, 0.14, 0.005);

    // Carbon Rear Diffuser + 4 Vertical Strakes + Quad Titanium Exhausts + Plate
    B.carbon.addBox(0, 0.30, 2.30, 1.78, 0.22, 0.16, 0.02);
    for (const fx of [-0.64, -0.22, 0.22, 0.64]) B.carbon.addBox(fx, 0.24, 2.36, 0.03, 0.18, 0.14, 0.005);
    for (const ex of [-0.52, -0.37, 0.37, 0.52]) {
      B.chrome.addCylinder([ex, 0.31, 2.26], [ex, 0.31, 2.42], 0.050, 0.050, 10);
      B.rubber.addCylinder([ex, 0.31, 2.40], [ex, 0.31, 2.43], 0.036, 0.036, 8);
    }
    B.whitePlate.addBox(0, 0.47, 2.35, 0.42, 0.11, 0.02, 0.003);

    // Curved Aero Mirrors + Directional Left & Right Turn Signals!
    for (const s of [-1, 1]) {
      B.carbon.addCylinder([s * 0.88, 0.78, -0.52], [s * 1.04, 0.84, -0.56], 0.022, 0.018, 8);
      B.paint.addSphere(s * 1.09, 0.85, -0.58, 0.10, 0.048, 0.075, 6, 10);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.12, 0.85, -0.52, 0.08, 0.024, 0.025, 0.004);
      tB.addBox(s * 0.76, 0.60, 2.34, 0.24, 0.048, 0.045, 0.008);
    }

    // Full-Width OLED Taillight Bar + F1 Rain Light + Headlights
    B.taillight.addBox(0, 0.68, 2.34, 1.72, 0.052, 0.05, 0.01);
    B.taillight.addBox(-0.62, 0.62, 2.34, 0.34, 0.032, 0.04, 0.008);
    B.taillight.addBox( 0.62, 0.62, 2.34, 0.34, 0.032, 0.04, 0.008);
    B.taillight.addBox(0, 0.25, 2.39, 0.10, 0.072, 0.03, 0.005);
    B.headlight.addBox(-0.60, 0.44, -2.30, 0.36, 0.068, 0.05, 0.01);
    B.headlight.addBox( 0.60, 0.44, -2.30, 0.36, 0.068, 0.05, 0.01);

    addCarMicroDetails(B, 2.34, 0.47, 0.62, 0.95, -0.98, 0.78);
    addVehicleWheels(B, 0.90, 0.35, 0.29, [-1.38, 1.38], false, true);
    return finalizeBucket(gl, B);
  }

  function buildSedan(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_sedan) return buildFromPackedCar(gl, window.TRCarModels.npc_sedan, true);
    const B = makeBucket();
    // Smooth rounded German-style executive sport sedan body!
    B.paint.addSmoothLoft([
      { z: -2.40, pts: roundedCarProfile(0.76, 0.24, 0.48, 0.62, 0.18, 0.04) },
      { z: -1.75, pts: roundedCarProfile(0.92, 0.21, 0.64, 0.80, 0.16, 0.05) },
      { z: -0.95, pts: roundedCarProfile(0.94, 0.21, 0.72, 0.88, 0.14, 0.04) },
      { z:  1.45, pts: roundedCarProfile(0.95, 0.21, 0.76, 0.93, 0.14, 0.04) },
      { z:  2.22, pts: roundedCarProfile(0.89, 0.27, 0.76, 0.90, 0.14, 0.03) },
      { z:  2.42, pts: roundedCarProfile(0.78, 0.32, 0.70, 0.83, 0.14, 0.02) }
    ], true, true);

    // Smooth curved fastback glasshouse + crowned painted roof cap + shark-fin antenna
    B.glass.addSmoothLoft([
      { z: -1.16, pts: roundedCabinProfile(0.82, 0.84, 0.94, 0.14, 0.03) },
      { z: -0.52, pts: roundedCabinProfile(0.84, 0.87, 1.37, 0.21, 0.05) },
      { z:  0.84, pts: roundedCabinProfile(0.84, 0.89, 1.37, 0.21, 0.05) },
      { z:  1.72, pts: roundedCabinProfile(0.79, 0.89, 0.97, 0.15, 0.03) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -0.50, pts: roundedCabinProfile(0.65, 1.36, 1.40, 0.08, 0.045) },
      { z:  0.82, pts: roundedCabinProfile(0.65, 1.36, 1.40, 0.08, 0.045) }
    ], true, true);
    B.paint.addBox(0, 1.48, 0.68, 0.04, 0.09, 0.18, 0.01);

    // Trunk lip spoiler, chrome accents, door handles, mirrors + directional turn signals!
    B.carbon.addBox(0, 0.92, 2.24, 1.50, 0.036, 0.10, 0.01);
    B.chrome.addBox(0, 0.74, 2.42, 1.06, 0.028, 0.03, 0.005);
    B.chrome.addBox(0, 0.52, -2.40, 1.02, 0.26, 0.05, 0.01);
    for (const s of [-1, 1]) {
      B.chrome.addBox(s * 0.94, 0.84, 0.12, 0.022, 0.022, 2.15, 0.004);
      B.chrome.addBox(s * 0.96, 0.76, -0.18, 0.028, 0.032, 0.15, 0.006);
      B.chrome.addBox(s * 0.96, 0.76,  0.64, 0.028, 0.032, 0.15, 0.006);
      B.paint.addSphere(s * 1.04, 0.95, -0.62, 0.095, 0.055, 0.075, 6, 10);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.08, 0.95, -0.56, 0.07, 0.025, 0.025, 0.004);
      tB.addBox(s * 0.72, 0.71, 2.42, 0.22, 0.055, 0.045, 0.008);
    }

    B.carbon.addBox(0, 0.34, 2.39, 1.66, 0.19, 0.14, 0.02);
    B.whitePlate.addBox(0, 0.61, 2.43, 0.44, 0.12, 0.025, 0.004);
    for (const ex of [-0.55, 0.55]) {
      B.chrome.addCylinder([ex, 0.30, 2.34], [ex, 0.30, 2.48], 0.048, 0.048, 10);
      B.rubber.addCylinder([ex, 0.30, 2.46], [ex, 0.30, 2.49], 0.036, 0.036, 8);
    }

    B.taillight.addBox(-0.60, 0.78, 2.42, 0.46, 0.095, 0.05, 0.01);
    B.taillight.addBox( 0.60, 0.78, 2.42, 0.46, 0.095, 0.05, 0.01);
    B.whitePlate.addBox(-0.44, 0.77, 2.43, 0.11, 0.04, 0.03, 0.004);
    B.whitePlate.addBox( 0.44, 0.77, 2.43, 0.11, 0.04, 0.03, 0.004);
    B.taillight.addBox(0, 1.34, 1.12, 0.48, 0.035, 0.04, 0.005);
    B.headlight.addBox(-0.60, 0.58, -2.40, 0.38, 0.10, 0.05, 0.01);
    B.headlight.addBox( 0.60, 0.58, -2.40, 0.38, 0.10, 0.05, 0.01);

    addCarMicroDetails(B, 2.42, 0.61, 0.80, 0.92, -1.06, 0.90);
    addVehicleWheels(B, 0.86, 0.34, 0.25, [-1.42, 1.42], false, false);
    return finalizeBucket(gl, B);
  }

  function buildHatchback(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_hatchback) return buildFromPackedCar(gl, window.TRCarModels.npc_hatchback, true);
    const B = makeBucket();
    // Compact rounded European hot-hatch silhouette!
    B.paint.addSmoothLoft([
      { z: -2.02, pts: roundedCarProfile(0.75, 0.22, 0.48, 0.64, 0.18, 0.04) },
      { z: -1.42, pts: roundedCarProfile(0.89, 0.20, 0.66, 0.84, 0.15, 0.05) },
      { z:  1.45, pts: roundedCarProfile(0.90, 0.20, 0.74, 0.94, 0.14, 0.04) },
      { z:  1.96, pts: roundedCarProfile(0.84, 0.26, 0.74, 0.92, 0.14, 0.03) },
      { z:  2.06, pts: roundedCarProfile(0.76, 0.30, 0.70, 0.86, 0.14, 0.02) }
    ], true, true);

    // Tall rounded bubble hatchback greenhouse extending all the way to the steeply sloped rear hatch!
    B.glass.addSmoothLoft([
      { z: -1.04, pts: roundedCabinProfile(0.80, 0.84, 0.96, 0.14, 0.03) },
      { z: -0.42, pts: roundedCabinProfile(0.83, 0.88, 1.44, 0.20, 0.06) },
      { z:  1.32, pts: roundedCabinProfile(0.83, 0.90, 1.44, 0.20, 0.06) },
      { z:  1.94, pts: roundedCabinProfile(0.76, 0.90, 1.34, 0.18, 0.04) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -0.40, pts: roundedCabinProfile(0.64, 1.43, 1.47, 0.08, 0.05) },
      { z:  1.42, pts: roundedCabinProfile(0.64, 1.43, 1.47, 0.08, 0.05) }
    ], true, true);
    // Sporty Hot-Hatch Roof Spoiler + Rear Wiper + Shark Fin
    B.carbon.addBox(0, 1.46, 1.88, 1.38, 0.06, 0.24, 0.015);
    B.carbon.addBox(0.14, 0.98, 2.02, 0.34, 0.024, 0.02, 0.004);
    B.paint.addBox(0, 1.54, 1.10, 0.04, 0.09, 0.16, 0.01);

    // Dual Center Sport Exhausts + Carbon Valance + Mirrors + Directional Signals
    B.carbon.addBox(0, 0.32, 2.04, 1.54, 0.20, 0.12, 0.02);
    for (const ex of [-0.14, 0.14]) {
      B.chrome.addCylinder([ex, 0.28, 2.00], [ex, 0.28, 2.13], 0.048, 0.048, 10);
      B.rubber.addCylinder([ex, 0.28, 2.11], [ex, 0.28, 2.14], 0.036, 0.036, 8);
    }
    B.whitePlate.addBox(0, 0.56, 2.07, 0.42, 0.12, 0.02, 0.003);

    for (const s of [-1, 1]) {
      B.paint.addSphere(s * 0.99, 0.96, -0.52, 0.09, 0.052, 0.07, 6, 10);
      B.chrome.addBox(s * 0.92, 0.78, 0.15, 0.028, 0.032, 0.15, 0.006);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.03, 0.96, -0.46, 0.065, 0.024, 0.025, 0.004);
      tB.addBox(s * 0.68, 0.78, 2.06, 0.20, 0.055, 0.045, 0.008);
    }

    // Wrap-around C-shaped LED Hot-Hatch Taillights + 3rd Brake Light + Headlights
    B.taillight.addBox(-0.62, 0.86, 2.06, 0.36, 0.12, 0.05, 0.012);
    B.taillight.addBox( 0.62, 0.86, 2.06, 0.36, 0.12, 0.05, 0.012);
    B.taillight.addBox(0, 1.44, 1.98, 0.46, 0.035, 0.04, 0.005);
    B.headlight.addBox(-0.56, 0.58, -2.02, 0.34, 0.11, 0.05, 0.01);
    B.headlight.addBox( 0.56, 0.58, -2.02, 0.34, 0.11, 0.05, 0.01);

    addCarMicroDetails(B, 2.06, 0.56, 0.86, 0.86, -0.96, 0.90);
    addVehicleWheels(B, 0.82, 0.33, 0.24, [-1.24, 1.24], false, true);
    return finalizeBucket(gl, B);
  }

  function buildMuscle(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_muscle) return buildFromPackedCar(gl, window.TRCarModels.npc_muscle, true);
    const B = makeBucket();
    // Wide-stance sculpted American muscle coupe: long power-dome hood + flared rear haunches!
    B.paint.addSmoothLoft([
      { z: -2.46, pts: roundedCarProfile(0.84, 0.22, 0.52, 0.68, 0.14, 0.05) },
      { z: -1.55, pts: roundedCarProfile(0.96, 0.20, 0.68, 0.84, 0.14, 0.07) }, // Power-dome hood
      { z: -0.45, pts: roundedCarProfile(0.96, 0.20, 0.72, 0.86, 0.14, 0.05) },
      { z:  1.10, pts: roundedCarProfile(1.03, 0.21, 0.80, 0.96, 0.15, 0.04) }, // Flared rear fenders!
      { z:  2.26, pts: roundedCarProfile(0.96, 0.26, 0.78, 0.93, 0.14, 0.03) },
      { z:  2.42, pts: roundedCarProfile(0.88, 0.30, 0.74, 0.88, 0.14, 0.02) }
    ], true, true);

    // Swept Fastback Muscle Coupe Greenhouse + Painted Roof + Ducktail Lip Spoiler!
    B.glass.addSmoothLoft([
      { z: -0.78, pts: roundedCabinProfile(0.82, 0.85, 0.94, 0.14, 0.03) },
      { z: -0.10, pts: roundedCabinProfile(0.84, 0.88, 1.32, 0.22, 0.045) },
      { z:  0.85, pts: roundedCabinProfile(0.84, 0.90, 1.30, 0.22, 0.045) },
      { z:  1.88, pts: roundedCabinProfile(0.78, 0.90, 0.95, 0.16, 0.03) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -0.08, pts: roundedCabinProfile(0.64, 1.31, 1.35, 0.08, 0.04) },
      { z:  0.82, pts: roundedCabinProfile(0.64, 1.31, 1.35, 0.08, 0.04) }
    ], true, true);
    // Aggressive Ducktail Rear Spoiler + Gloss Black Recessed Rear Tail Panel!
    B.carbon.addBox(0, 0.96, 2.30, 1.72, 0.09, 0.16, 0.015);
    B.carbon.addBox(0, 0.74, 2.41, 1.66, 0.24, 0.05, 0.01);
    B.carbon.addBox(0, 0.32, 2.40, 1.74, 0.22, 0.14, 0.02);
    B.whitePlate.addBox(0, 0.44, 2.44, 0.42, 0.12, 0.02, 0.003);

    // Quad Chrome Muscle Exhausts
    for (const ex of [-0.64, -0.49, 0.49, 0.64]) {
      B.chrome.addCylinder([ex, 0.28, 2.34], [ex, 0.28, 2.50], 0.052, 0.052, 10);
      B.rubber.addCylinder([ex, 0.28, 2.48], [ex, 0.28, 2.51], 0.038, 0.038, 8);
    }

    // Iconic Triple-Bar Vertical LED Muscle Taillights + Directional Amber Turn Signals!
    for (const s of [-1, 1]) {
      for (let bar = 0; bar < 3; bar++) {
        B.taillight.addBox(s * (0.44 + bar * 0.14), 0.74, 2.44, 0.075, 0.18, 0.04, 0.008);
      }
      B.paint.addSphere(s * 1.05, 0.92, -0.35, 0.095, 0.052, 0.075, 6, 10);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.09, 0.92, -0.29, 0.07, 0.024, 0.025, 0.004);
      tB.addBox(s * 0.78, 0.66, 2.44, 0.14, 0.08, 0.045, 0.008);
    }
    B.headlight.addBox(-0.64, 0.56, -2.46, 0.36, 0.10, 0.05, 0.01);
    B.headlight.addBox( 0.64, 0.56, -2.46, 0.36, 0.10, 0.05, 0.01);

    addCarMicroDetails(B, 2.43, 0.44, 0.76, 0.96, -0.72, 0.90);
    addVehicleWheels(B, 0.90, 0.35, 0.28, [-1.46, 1.44], false, true);
    return finalizeBucket(gl, B);
  }

  function buildVan(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_van) return buildFromPackedCar(gl, window.TRCarModels.npc_van, true);
    const B = makeBucket();
    // Rounded Modern European Passenger/Express Van (curvy sloped nose + tall rounded body!)
    B.paint.addSmoothLoft([
      { z: -2.62, pts: roundedCarProfile(0.86, 0.28, 0.72, 1.02, 0.16, 0.05) },
      { z: -2.05, pts: roundedCarProfile(0.98, 0.26, 0.92, 1.24, 0.14, 0.06) },
      { z: -1.45, pts: roundedCarProfile(1.01, 0.26, 1.15, 1.98, 0.18, 0.08) },
      { z:  2.35, pts: roundedCarProfile(1.01, 0.28, 1.18, 2.00, 0.18, 0.08) },
      { z:  2.62, pts: roundedCarProfile(0.94, 0.32, 1.14, 1.90, 0.16, 0.05) }
    ], true, true);

    // Wide Sloped Front Windshield + Side Windows + Rear Split-Door Windows
    B.glass.addSmoothLoft([
      { z: -2.04, pts: roundedCabinProfile(0.92, 1.18, 1.32, 0.12, 0.03) },
      { z: -1.35, pts: roundedCabinProfile(0.94, 1.22, 1.88, 0.16, 0.05) },
      { z: -0.45, pts: roundedCabinProfile(0.95, 1.22, 1.88, 0.16, 0.05) }
    ], true, true);
    B.glass.addBox(-0.42, 1.48, 2.60, 0.68, 0.56, 0.06, 0.015);
    B.glass.addBox( 0.42, 1.48, 2.60, 0.68, 0.56, 0.06, 0.015);
    // Center rear door split seam + chrome door handle + aluminum roof rack!
    B.carbon.addBox(0, 1.18, 2.62, 0.035, 1.56, 0.03, 0.004);
    B.chrome.addBox(0.14, 0.96, 2.64, 0.12, 0.04, 0.04, 0.006);
    B.chrome.addCylinder([-0.70, 2.10, -1.10], [-0.70, 2.10, 2.20], 0.024, 0.024, 8);
    B.chrome.addCylinder([ 0.70, 2.10, -1.10], [ 0.70, 2.10, 2.20], 0.024, 0.024, 8);
    for (const rz of [-0.6, 0.6, 1.8]) B.carbon.addBox(0, 2.11, rz, 1.42, 0.03, 0.06, 0.006);

    // Rear bumper, license plate, side mirrors & Tall Vertical Wrap-Around Taillights + Signals!
    B.carbon.addBox(0, 0.42, 2.60, 1.92, 0.24, 0.16, 0.02);
    B.whitePlate.addBox(0, 0.80, 2.64, 0.44, 0.13, 0.025, 0.004);
    for (const s of [-1, 1]) {
      B.paint.addBox(s * 1.12, 1.32, -1.60, 0.18, 0.22, 0.12, 0.025);
      B.taillight.addBox(s * 0.88, 1.18, 2.60, 0.16, 0.56, 0.06, 0.015);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.16, 1.28, -1.56, 0.08, 0.04, 0.03, 0.004);
      tB.addBox(s * 0.88, 0.82, 2.61, 0.16, 0.14, 0.05, 0.01);
    }
    B.taillight.addBox(0, 1.94, 2.61, 0.54, 0.05, 0.04, 0.006);
    B.headlight.addBox(-0.68, 0.78, -2.62, 0.34, 0.15, 0.05, 0.01);
    B.headlight.addBox( 0.68, 0.78, -2.62, 0.34, 0.15, 0.05, 0.01);

    addCarMicroDetails(B, 2.62, 0.80, 1.05, 0.98, -1.92, 1.26);
    addVehicleWheels(B, 0.92, 0.38, 0.26, [-1.62, 1.62], false, false);
    return finalizeBucket(gl, B);
  }

  function buildSUV(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_suv) return buildFromPackedCar(gl, window.TRCarModels.npc_suv, true);
    const B = makeBucket();
    // Smooth rounded luxury performance SUV body!
    B.paint.addSmoothLoft([
      { z: -2.44, pts: roundedCarProfile(0.84, 0.30, 0.66, 0.86, 0.16, 0.05) },
      { z: -1.65, pts: roundedCarProfile(0.99, 0.28, 0.82, 1.04, 0.16, 0.05) },
      { z:  2.15, pts: roundedCarProfile(1.01, 0.29, 0.88, 1.10, 0.15, 0.05) },
      { z:  2.44, pts: roundedCarProfile(0.90, 0.36, 0.86, 1.04, 0.14, 0.03) }
    ], true, true);

    B.glass.addSmoothLoft([
      { z: -1.25, pts: roundedCabinProfile(0.88, 1.02, 1.16, 0.14, 0.03) },
      { z: -0.68, pts: roundedCabinProfile(0.91, 1.06, 1.72, 0.21, 0.06) },
      { z:  1.92, pts: roundedCabinProfile(0.91, 1.08, 1.73, 0.21, 0.06) },
      { z:  2.38, pts: roundedCabinProfile(0.84, 1.06, 1.62, 0.18, 0.04) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -0.64, pts: roundedCabinProfile(0.72, 1.71, 1.76, 0.08, 0.05) },
      { z:  1.90, pts: roundedCabinProfile(0.72, 1.71, 1.76, 0.08, 0.05) }
    ], true, true);
    B.paint.addBox(0, 1.83, 1.55, 0.045, 0.10, 0.20, 0.01);

    // Chrome roof rails, crossbars, rear wiper, running boards, mirrors + directional signals
    B.chrome.addCylinder([-0.68, 1.81, -0.55], [-0.68, 1.81, 1.95], 0.024, 0.024, 8);
    B.chrome.addCylinder([ 0.68, 1.81, -0.55], [ 0.68, 1.81, 1.95], 0.024, 0.024, 8);
    B.carbon.addBox(0, 1.82, -0.10, 1.36, 0.03, 0.07, 0.008);
    B.carbon.addBox(0, 1.82,  1.25, 1.36, 0.03, 0.07, 0.008);
    B.carbon.addBox(0.18, 1.15, 2.41, 0.42, 0.026, 0.025, 0.004);

    for (const s of [-1, 1]) {
      B.carbon.addBox(s * 1.02, 0.28, 0.0, 0.13, 0.06, 2.15, 0.01);
      B.chrome.addBox(s * 1.03, 0.92, -0.20, 0.03, 0.038, 0.18, 0.006);
      B.chrome.addBox(s * 1.03, 0.92,  0.75, 0.03, 0.038, 0.18, 0.006);
      B.paint.addSphere(s * 1.12, 1.16, -0.68, 0.105, 0.068, 0.08, 6, 10);
      const tB = s < 0 ? B.turnLeft : B.turnRight;
      tB.addBox(s * 1.17, 1.16, -0.62, 0.08, 0.028, 0.03, 0.004);
      tB.addBox(s * 0.78, 0.85, 2.44, 0.22, 0.06, 0.045, 0.008);
    }

    B.paint.addBox(0, 1.72, 2.34, 1.62, 0.07, 0.26, 0.02);
    B.carbon.addBox(0, 0.42, 2.42, 1.84, 0.26, 0.14, 0.02);
    B.chrome.addBox(0, 0.34, 2.46, 1.15, 0.12, 0.06, 0.015);
    B.chrome.addBox(-0.68, 0.36, 2.47, 0.20, 0.09, 0.08, 0.01);
    B.chrome.addBox( 0.68, 0.36, 2.47, 0.20, 0.09, 0.08, 0.01);
    B.whitePlate.addBox(0, 0.78, 2.44, 0.44, 0.14, 0.025, 0.004);

    B.taillight.addBox(-0.68, 0.97, 2.43, 0.48, 0.14, 0.05, 0.012);
    B.taillight.addBox( 0.68, 0.97, 2.43, 0.48, 0.14, 0.05, 0.012);
    B.taillight.addBox(0, 1.71, 2.44, 0.66, 0.045, 0.04, 0.005);
    B.headlight.addBox(-0.68, 0.78, -2.43, 0.40, 0.14, 0.05, 0.01);
    B.headlight.addBox( 0.68, 0.78, -2.43, 0.40, 0.14, 0.05, 0.01);

    addCarMicroDetails(B, 2.43, 0.78, 1.00, 0.98, -1.16, 1.12);
    addVehicleWheels(B, 0.93, 0.41, 0.28, [-1.48, 1.48], false, false);
    return finalizeBucket(gl, B);
  }

  // Distinct Off-Road 4x4 Jeep #2 (Real 3D Trail SUV GLB — completely different from player's AMG G63!)
  function buildJeep2(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_jeep2) return buildFromPackedCar(gl, window.TRCarModels.npc_jeep2, true);
    const B = makeBucket();
    // Rugged tall boxy off-road chassis + sloped front hood + upright windshield
    B.paint.addSmoothLoft([
      { z: -2.18, pts: roundedCarProfile(0.84, 0.36, 0.96, 1.04, 0.10, 0.03) },
      { z: -1.12, pts: roundedCarProfile(0.92, 0.34, 1.04, 1.12, 0.10, 0.03) },
      { z: -0.70, pts: roundedCarProfile(0.94, 0.34, 1.08, 1.72, 0.12, 0.04) },
      { z:  1.78, pts: roundedCarProfile(0.94, 0.34, 1.08, 1.72, 0.12, 0.04) },
      { z:  2.06, pts: roundedCarProfile(0.90, 0.36, 1.04, 1.66, 0.10, 0.03) }
    ], true, true);
    // Matte-black removable hardtop roof, heavy steel bumpers, wide off-road fender flares & roof expedition rack!
    B.carbon.addSmoothLoft([
      { z: -0.68, pts: [[-0.84, 1.68], [0.84, 1.68], [0.80, 1.77], [-0.80, 1.77]] },
      { z:  1.96, pts: [[-0.84, 1.68], [0.84, 1.68], [0.80, 1.77], [-0.80, 1.77]] }
    ], true, true);
    B.carbon.addBox(0, 0.44, -2.24, 1.86, 0.20, 0.22, 0.02);
    B.carbon.addBox(0, 0.44,  2.10, 1.86, 0.20, 0.18, 0.02);
    B.carbon.addBox(0, 0.80, -2.20, 1.12, 0.38, 0.06, 0.01); // 7-slot Jeep grille
    for (let gx = -0.42; gx <= 0.43; gx += 0.14) B.chrome.addBox(gx, 0.80, -2.23, 0.05, 0.30, 0.03, 0.005);
    for (const s of [-1, 1]) {
      B.carbon.addBox(s * 0.99, 0.82, -1.42, 0.16, 0.14, 0.88, 0.02); // Front fender flare
      B.carbon.addBox(s * 0.99, 0.82,  1.28, 0.16, 0.14, 0.88, 0.02); // Rear fender flare
      B.carbon.addCylinder([s * 0.96, 0.34, -0.82], [s * 0.96, 0.34, 0.72], 0.045, 0.045, 8, true); // Rock sliders
      B.carbon.addCylinder([s * 0.72, 1.82, -0.45], [s * 0.72, 1.82, 1.72], 0.025, 0.025, 8, true); // Roof rack rails
      B.headlight.addCylinder([s * 0.70, 0.82, -2.18], [s * 0.70, 0.82, -2.23], 0.11, 0.11, 12, true); // Classic round Jeep headlights
      B.taillight.addBox(s * 0.82, 0.86, 2.08, 0.18, 0.24, 0.06, 0.01); // Iconic square Jeep taillights
    }
    // Tailgate-mounted full-size spare tire + rim!
    B.rubber.addCylinder([0, 1.00, 2.08], [0, 1.00, 2.34], 0.40, 0.40, 16, true);
    B.chrome.addCylinder([0, 1.00, 2.33], [0, 1.00, 2.37], 0.20, 0.20, 12, true);
    // Deep smoked glass cabin windows
    B.glass.addSmoothLoft([
      { z: -0.78, pts: [[-0.84, 1.12], [0.84, 1.12], [0.78, 1.66], [-0.78, 1.66]] },
      { z:  1.92, pts: [[-0.86, 1.12], [0.86, 1.12], [0.80, 1.66], [-0.80, 1.66]] }
    ], true, true);
    B.turnLeft.addBox(-0.82, 0.68, 2.08, 0.16, 0.08, 0.05, 0.008);
    B.turnRight.addBox(0.82, 0.68, 2.08, 0.16, 0.08, 0.05, 0.008);
    B.whitePlate.addBox(-0.56, 0.56, 2.12, 0.36, 0.11, 0.02, 0.003);
    addVehicleWheels(B, 0.94, 0.43, 0.30, [-1.42, 1.28], false, false);
    return finalizeBucket(gl, B);
  }

  // Assetto Corsa-Style Dual-Layer 3D Exhaust Backfire Flame Mesh (inner blue-white plasma core + outer amber-orange jet!)
  function buildExhaustFlame(gl) {
    const core = new Builder();
    const outer = new Builder();
    core.addCylinder([0, 0, 0.0], [0, 0, 0.34], 0.042, 0.004, 10, true);
    outer.addCylinder([0, 0, 0.0], [0, 0, 0.62], 0.072, 0.006, 10, true);
    return { core: core.toMesh(gl), outer: outer.toMesh(gl) };
  }

  // ---------------- High-Speed Autobahn Police Pursuit Interceptor (Real 3D Sport Saloon + Push-Bar + Red/Blue Lightbar!) ----------------
  function buildPoliceCar(gl) {
    if (window.TRCarModels && window.TRCarModels['affalterbach-m5cs']) {
      const packed = window.TRCarModels['affalterbach-m5cs'];
      const B = makeBucket();
      const buckets = packed.b;
      let trueFrontZ = packed.w[0], trueRearZ = packed.w[1], trueWheelY = packed.w[2], trueWheelX = packed.w[3];
      for (const key of Object.keys(buckets)) {
        if (key === 'wheelRubber' || key === 'wheelRim') continue;
        const target = B[key];
        if (!target) continue;
        const src = buckets[key];
        const pBytes = decodeB64(src.p), nBytes = decodeB64(src.n), iBytes = decodeB64(src.i);
        const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
        const n = new Int8Array(nBytes.buffer, nBytes.byteOffset, nBytes.byteLength);
        const idx = src.i32 ? new Uint32Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 2)
                            : new Uint16Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 1);
        const vCount = (p.length / 3) | 0;
        for (let v = 0; v < vCount; v++) {
          const px = p[v * 3] * 0.001, py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
          target.pushVert(px, py, pz, n[v * 3] / 127, n[v * 3 + 1] / 127, n[v * 3 + 2] / 127, px * 0.5 + 0.5, pz * 0.5 + 0.5);
        }
        for (let t = 0; t < idx.length; t++) target.idx.push(idx[t]);
      }
      // Heavy Steel Front Push-Bar / Ram Bumper + Roof Lightbar + Blazing Red/Blue Strobes + Twin Whip Antennas!
      B.carbon.addBox(-0.44, 0.52, -2.38, 0.07, 0.48, 0.14, 0.015);
      B.carbon.addBox( 0.44, 0.52, -2.38, 0.07, 0.48, 0.14, 0.015);
      B.carbon.addBox(0, 0.68, -2.40, 1.02, 0.065, 0.08, 0.01);
      B.carbon.addBox(0, 0.40, -2.40, 1.02, 0.07, 0.09, 0.01);
      B.carbon.addBox(0, 1.38, 0.06, 1.12, 0.045, 0.24, 0.012);
      B.chrome.addCylinder([-0.30, 1.34, 0.78], [-0.34, 1.84, 0.84], 0.008, 0.005, 6);
      B.chrome.addCylinder([ 0.30, 1.34, 0.78], [ 0.34, 1.84, 0.84], 0.008, 0.005, 6);
      B.policeRed.addBox(-0.29, 1.44, 0.06, 0.52, 0.10, 0.20, 0.02);
      B.policeRed.addBox(-0.22, 0.68, -2.44, 0.18, 0.065, 0.04, 0.01);
      B.policeRed.addBox(-0.26, 1.18,  1.24, 0.28, 0.045, 0.04, 0.006);
      B.policeBlue.addBox(0.29, 1.44, 0.06, 0.52, 0.10, 0.20, 0.02);
      B.policeBlue.addBox(0.22, 0.68, -2.44, 0.18, 0.065, 0.04, 0.01);
      B.policeBlue.addBox(0.26, 1.18,  1.24, 0.28, 0.045, 0.04, 0.006);
      addVehicleWheels(B, Math.max(0.76, trueWheelX), Math.max(0.30, trueWheelY), 0.27, [trueFrontZ, trueRearZ], false, true);
      return finalizeBucket(gl, B);
    }
    const B = makeBucket();
    // Sleek aggressive rounded pursuit interceptor body (obsidian black clearcoat)
    B.paint.addSmoothLoft([
      { z: -2.48, pts: roundedCarProfile(0.82, 0.22, 0.50, 0.66, 0.16, 0.04) },
      { z: -1.68, pts: roundedCarProfile(0.95, 0.20, 0.66, 0.82, 0.15, 0.05) },
      { z: -0.75, pts: roundedCarProfile(0.97, 0.20, 0.72, 0.88, 0.14, 0.04) },
      { z:  1.45, pts: roundedCarProfile(0.99, 0.20, 0.78, 0.94, 0.14, 0.04) },
      { z:  2.26, pts: roundedCarProfile(0.92, 0.26, 0.76, 0.91, 0.14, 0.03) },
      { z:  2.44, pts: roundedCarProfile(0.82, 0.30, 0.72, 0.84, 0.14, 0.02) }
    ], true, true);

    // Signature White Pursuit Doors & Roof Cap!
    B.trim.addBox(-0.98, 0.56, 0.16, 0.03, 0.52, 1.72, 0.006);
    B.trim.addBox( 0.98, 0.56, 0.16, 0.03, 0.52, 1.72, 0.006);
    B.glass.addSmoothLoft([
      { z: -1.16, pts: roundedCabinProfile(0.83, 0.85, 0.95, 0.14, 0.03) },
      { z: -0.50, pts: roundedCabinProfile(0.85, 0.88, 1.38, 0.21, 0.05) },
      { z:  0.86, pts: roundedCabinProfile(0.85, 0.90, 1.38, 0.21, 0.05) },
      { z:  1.76, pts: roundedCabinProfile(0.80, 0.90, 0.97, 0.15, 0.03) }
    ], true, true);
    B.trim.addSmoothLoft([
      { z: -0.48, pts: roundedCabinProfile(0.66, 1.37, 1.42, 0.08, 0.045) },
      { z:  0.84, pts: roundedCabinProfile(0.66, 1.37, 1.42, 0.08, 0.045) }
    ], true, true);

    // Heavy Steel Front Push-Bar / Ram Bumper (clearly recognizable charging in your rearview mirror!)
    B.carbon.addBox(-0.46, 0.54, -2.56, 0.08, 0.56, 0.14, 0.015);
    B.carbon.addBox( 0.46, 0.54, -2.56, 0.08, 0.56, 0.14, 0.015);
    B.carbon.addBox(0, 0.72, -2.58, 1.06, 0.07, 0.09, 0.01);
    B.carbon.addBox(0, 0.42, -2.58, 1.06, 0.08, 0.10, 0.01);
    B.carbon.addBox(0, 0.54, -2.48, 1.24, 0.26, 0.06, 0.01);

    // Roof Aerodynamic LED Lightbar Housing + Dual Radio Whip Antennas!
    B.carbon.addBox(0, 1.46, 0.12, 1.18, 0.05, 0.26, 0.012);
    B.chrome.addCylinder([-0.32, 1.42, 0.74], [-0.36, 1.92, 0.80], 0.008, 0.005, 6);
    B.chrome.addCylinder([ 0.32, 1.42, 0.74], [ 0.36, 1.92, 0.80], 0.008, 0.005, 6);

    // Blazing Left RED & Right BLUE Strobe Modules (Roof Bar + Front Push-Bar + Rear Deck Visor!)
    B.policeRed.addBox(-0.30, 1.52, 0.12, 0.54, 0.11, 0.22, 0.02);
    B.policeRed.addBox(-0.24, 0.72, -2.62, 0.20, 0.07, 0.05, 0.01);
    B.policeRed.addBox(-0.28, 1.28,  1.26, 0.30, 0.05, 0.04, 0.006);

    B.policeBlue.addBox(0.30, 1.52, 0.12, 0.54, 0.11, 0.22, 0.02);
    B.policeBlue.addBox(0.24, 0.72, -2.62, 0.20, 0.07, 0.05, 0.01);
    B.policeBlue.addBox(0.28, 1.28,  1.26, 0.30, 0.05, 0.04, 0.006);

    // Intense Front Pursuit Xenon Headlights + Side Mirrors + Rear Lightbar + Quad Exhausts
    B.headlight.addBox(-0.66, 0.58, -2.47, 0.38, 0.12, 0.06, 0.01);
    B.headlight.addBox( 0.66, 0.58, -2.47, 0.38, 0.12, 0.06, 0.01);
    B.taillight.addBox(0, 0.78, 2.44, 1.64, 0.10, 0.05, 0.01);
    B.carbon.addBox(0, 0.94, 2.28, 1.58, 0.06, 0.14, 0.012);
    B.carbon.addBox(0, 0.34, 2.42, 1.72, 0.20, 0.14, 0.02);
    B.whitePlate.addBox(0, 0.60, 2.45, 0.44, 0.12, 0.025, 0.004);
    for (const s of [-1, 1]) {
      B.paint.addSphere(s * 1.06, 0.96, -0.60, 0.095, 0.055, 0.075, 6, 10);
      // Spotlight searchlight mounted on driver A-pillar!
      if (s < 0) {
        B.carbon.addSphere(-0.92, 1.08, -0.82, 0.075, 0.075, 0.075, 8, 10);
        B.headlight.addCylinder([-0.92, 1.08, -0.88], [-0.92, 1.08, -0.92], 0.06, 0.06, 10);
      }
    }
    for (const ex of [-0.58, -0.44, 0.44, 0.58]) {
      B.chrome.addCylinder([ex, 0.29, 2.35], [ex, 0.29, 2.50], 0.048, 0.048, 10);
    }

    addCarMicroDetails(B, 2.44, 0.60, 0.86, 0.95, -1.06, 0.90);
    addVehicleWheels(B, 0.88, 0.35, 0.27, [-1.44, 1.44], false, true);
    return finalizeBucket(gl, B);
  }

  function buildBoxTruck(gl) {
    const B = makeBucket();
    // Rounded aerodynamic cab-over front cabin + curved roof wind fairing!
    B.paint.addSmoothLoft([
      { z: -3.68, pts: roundedCarProfile(1.00, 0.45, 1.32, 2.18, 0.14, 0.08) },
      { z: -3.35, pts: roundedCarProfile(1.08, 0.45, 1.42, 2.38, 0.12, 0.08) },
      { z: -1.75, pts: roundedCarProfile(1.08, 0.45, 1.42, 2.42, 0.12, 0.08) }
    ], true, true);
    // Curved Aero Roof Fairing blending cab into tall box container
    B.paint.addSmoothLoft([
      { z: -3.25, pts: roundedCabinProfile(0.96, 2.38, 2.48, 0.12, 0.04) },
      { z: -1.75, pts: roundedCabinProfile(1.06, 2.38, 3.16, 0.14, 0.06) }
    ], true, true);
    B.glass.addBox(0, 1.84, -3.56, 1.86, 0.68, 0.18, 0.02);
    B.carbon.addBox(0, 2.28, -3.66, 1.96, 0.12, 0.26, 0.02);
    B.chrome.addBox(0, 1.15, -3.69, 1.42, 0.42, 0.06, 0.01);
    B.carbon.addBox(0, 0.56, -3.67, 2.16, 0.30, 0.18, 0.02);
    for (const s of [-1, 1]) {
      B.chrome.addCylinder([s * 1.06, 2.10, -3.20], [s * 1.32, 2.10, -3.25], 0.018, 0.018, 6);
      B.chrome.addCylinder([s * 1.06, 1.56, -3.20], [s * 1.32, 1.56, -3.25], 0.018, 0.018, 6);
      B.chrome.addBox(s * 1.32, 1.83, -3.26, 0.08, 0.48, 0.16, 0.015);
    }

    // Corrugated Aluminum Box Container + Rounded Corner Caps + Side Under-Ride Bars
    B.trim.addBox(0, 2.00, 1.00, 2.36, 2.50, 5.34, 0.09);
    B.paint.addBox(-1.19, 1.88, 1.00, 0.03, 0.58, 5.10, 0.005);
    B.paint.addBox( 1.19, 1.88, 1.00, 0.03, 0.58, 5.10, 0.005);
    for (const s of [-1, 1]) {
      B.chrome.addBox(s * 1.17, 2.00, 3.66, 0.09, 2.50, 0.08, 0.01);
      B.chrome.addBox(s * 1.14, 0.62, 0.10, 0.05, 0.09, 2.80, 0.01);
      B.chrome.addBox(s * 1.14, 0.42, 0.10, 0.05, 0.09, 2.80, 0.01);
    }

    B.chrome.addBox(0, 2.00, 3.68, 2.06, 2.24, 0.04, 0.01);
    for (let s = 0; s < 6; s++) B.carbon.addBox(0, 1.08 + s * 0.36, 3.705, 1.98, 0.024, 0.02, 0.002);
    B.carbon.addBox(0, 1.04, 3.72, 0.36, 0.08, 0.05, 0.01);
    B.rubber.addBox(-1.06, 0.90, 3.71, 0.14, 0.24, 0.12, 0.02);
    B.rubber.addBox( 1.06, 0.90, 3.71, 0.14, 0.24, 0.12, 0.02);

    B.carbon.addBox(0, 0.58, 3.68, 2.34, 0.24, 0.20, 0.02);
    B.chrome.addBox(0, 0.70, 3.74, 2.20, 0.05, 0.14, 0.005);
    B.whitePlate.addBox(0, 0.60, 3.79, 0.44, 0.14, 0.02, 0.003);
    B.carbon.addBox(-0.85, 0.36, 3.45, 0.54, 0.46, 0.04, 0.005);
    B.carbon.addBox( 0.85, 0.36, 3.45, 0.54, 0.46, 0.04, 0.005);
    B.carbon.addBox(0, 0.62, 0.8, 1.4, 0.24, 5.0, 0.02);

    for (const mx of [-1.02, -0.22, 0, 0.22, 1.02]) B.taillight.addBox(mx, 3.19, 3.69, 0.11, 0.07, 0.04, 0.005);
    B.taillight.addBox(-0.92, 0.72, 3.72, 0.40, 0.14, 0.05, 0.01);
    B.taillight.addBox( 0.92, 0.72, 3.72, 0.40, 0.14, 0.05, 0.01);
    B.turnLeft.addBox(-0.62, 0.72, 3.72, 0.16, 0.12, 0.05, 0.01);
    B.turnRight.addBox(0.62, 0.72, 3.72, 0.16, 0.12, 0.05, 0.01);
    for (const mz of [-1.2, 0.2, 1.8, 3.1]) {
      B.amber.addBox(-1.20, 0.84, mz, 0.04, 0.07, 0.15, 0.005);
      B.amber.addBox( 1.20, 0.84, mz, 0.04, 0.07, 0.15, 0.005);
    }
    B.headlight.addBox(-0.76, 0.84, -3.68, 0.34, 0.16, 0.05, 0.01);
    B.headlight.addBox( 0.76, 0.84, -3.68, 0.34, 0.16, 0.05, 0.01);

    addVehicleWheels(B, 0.98, 0.48, 0.30, [-2.55, 2.25], true, false);
    return finalizeBucket(gl, B);
  }

  function buildSemiTruck(gl) {
    const B = makeBucket();
    // Smooth rounded aerodynamic long-nose tractor + sleeper cab + curved wind deflector!
    B.paint.addSmoothLoft([
      { z: -7.48, pts: roundedCarProfile(0.96, 0.50, 1.44, 1.70, 0.16, 0.08) },
      { z: -5.55, pts: roundedCarProfile(1.12, 0.50, 1.58, 1.88, 0.16, 0.08) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -5.56, pts: roundedCarProfile(1.12, 0.62, 1.92, 3.22, 0.14, 0.10) },
      { z: -3.22, pts: roundedCarProfile(1.14, 0.62, 1.98, 3.30, 0.14, 0.10) }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: -5.42, pts: roundedCabinProfile(1.00, 3.22, 3.32, 0.12, 0.05) },
      { z: -3.25, pts: roundedCabinProfile(1.08, 3.22, 3.78, 0.14, 0.07) }
    ], true, true);
    B.glass.addBox(0, 2.34, -5.58, 1.94, 0.72, 0.14, 0.02);
    B.carbon.addBox(0, 2.80, -5.68, 2.08, 0.14, 0.28, 0.02);

    B.chrome.addBox(0, 1.15, -7.49, 1.50, 0.94, 0.08, 0.02);
    B.chrome.addBox(0, 0.58, -7.52, 2.32, 0.36, 0.20, 0.02);
    for (const s of [-1, 1]) {
      B.chrome.addCylinder([s * 1.20, 1.20, -3.35], [s * 1.20, 3.92, -3.35], 0.078, 0.078, 12);
      B.chrome.addCylinder([s * 1.10, 0.72, -5.20], [s * 1.10, 0.72, -3.55], 0.30, 0.30, 14);
      B.chrome.addCylinder([s * 0.55, 3.42, -5.10], [s * 0.55, 3.42, -5.60], 0.04, 0.07, 8);
      B.chrome.addCylinder([s * 1.12, 2.48, -5.35], [s * 1.44, 2.48, -5.42], 0.02, 0.02, 6);
      B.chrome.addCylinder([s * 1.12, 1.92, -5.35], [s * 1.44, 1.92, -5.42], 0.02, 0.02, 6);
      B.chrome.addBox(s * 1.44, 2.20, -5.44, 0.08, 0.54, 0.18, 0.015);
    }

    // 10.6m Ribbed Aluminum Semi-Trailer (beveled roof edges)
    B.trim.addBox(0, 2.44, 2.30, 2.48, 2.74, 10.64, 0.09);
    B.paint.addBox(-1.25, 2.32, 2.30, 0.03, 0.76, 10.24, 0.005);
    B.paint.addBox( 1.25, 2.32, 2.30, 0.03, 0.76, 10.24, 0.005);
    B.carbon.addBox(-1.18, 0.76, 1.10, 0.06, 0.68, 6.20, 0.01);
    B.carbon.addBox( 1.18, 0.76, 1.10, 0.06, 0.68, 6.20, 0.01);
    B.carbon.addBox(0, 0.85, 2.0, 1.60, 0.32, 10.2, 0.02);

    B.chrome.addBox(0, 2.44, 7.63, 2.22, 2.48, 0.04, 0.01);
    B.carbon.addBox(0, 2.44, 7.655, 0.045, 2.48, 0.02, 0.003);
    for (const rx of [-0.76, -0.34, 0.34, 0.76]) {
      B.chrome.addCylinder([rx, 1.24, 7.66], [rx, 3.64, 7.66], 0.022, 0.022, 8);
      B.carbon.addBox(rx, 1.56, 7.68, 0.07, 0.12, 0.04, 0.008);
    }
    for (const hy of [1.45, 2.10, 2.78, 3.45]) {
      B.chrome.addBox(-1.20, hy, 7.65, 0.14, 0.08, 0.05, 0.008);
      B.chrome.addBox( 1.20, hy, 7.65, 0.14, 0.08, 0.05, 0.008);
    }

    B.carbon.addBox(0, 0.62, 7.60, 2.40, 0.22, 0.18, 0.02);
    B.whitePlate.addBox(0, 0.92, 7.65, 0.46, 0.15, 0.02, 0.003);
    for (let c = -5; c <= 5; c++) {
      if (c % 2 === 0) B.taillight.addBox(c * 0.21, 0.62, 7.70, 0.18, 0.08, 0.02, 0.003);
      else B.whitePlate.addBox(c * 0.21, 0.62, 7.70, 0.18, 0.08, 0.02, 0.003);
    }
    B.carbon.addBox(-0.90, 0.42, 7.20, 0.56, 0.52, 0.04, 0.005);
    B.carbon.addBox( 0.90, 0.42, 7.20, 0.56, 0.52, 0.04, 0.005);

    for (const mx of [-1.08, -0.26, 0, 0.26, 1.08]) B.taillight.addBox(mx, 3.73, 7.64, 0.13, 0.08, 0.04, 0.005);
    for (const lx of [-1.04, -0.80, 0.80, 1.04]) B.taillight.addCylinder([lx, 0.94, 7.62], [lx, 0.94, 7.68], 0.085, 0.085, 10);
    B.turnLeft.addBox(-0.60, 0.94, 7.65, 0.16, 0.12, 0.05, 0.01);
    B.turnRight.addBox(0.60, 0.94, 7.65, 0.16, 0.12, 0.05, 0.01);
    for (const mz of [-2.4, -0.6, 1.2, 3.0, 4.8, 6.8]) {
      B.amber.addBox(-1.26, 1.12, mz, 0.04, 0.08, 0.18, 0.005);
      B.amber.addBox( 1.26, 1.12, mz, 0.04, 0.08, 0.18, 0.005);
    }
    for (const mx of [-0.72, -0.24, 0, 0.24, 0.72]) B.amber.addBox(mx, 3.36, -5.52, 0.09, 0.06, 0.06, 0.005);
    B.headlight.addBox(-0.84, 0.92, -7.49, 0.34, 0.18, 0.05, 0.01);
    B.headlight.addBox( 0.84, 0.92, -7.49, 0.34, 0.18, 0.05, 0.01);

    addVehicleWheels(B, 1.03, 0.52, 0.32, [-6.35, -4.10, -2.95, 5.15, 6.35], true, false);
    return finalizeBucket(gl, B);
  }

  // ---------------- Wider Vaulted Arched Expressway Tunnel (3.8m lanes — ride right between 2 semis!) ----------------
  function buildTunnelSegment(gl) {
    const segLen = 18.0;
    const halfW = 8.85;
    const curbW = 8.15;
    const wallH = 2.85;
    const archH = 6.20;

    const wallTiles = new Builder();
    const concrete = new Builder();
    const metal = new Builder();
    const lampEmissive = new Builder();
    const accentStripe = new Builder();
    const exitSign = new Builder();
    const redEmergency = new Builder();

    const zSlices = 6;
    const dz = segLen / zSlices;
    const archSteps = 10;

    for (let s = 0; s < zSlices; s++) {
      const z0 = -s * dz;
      const z1 = -(s + 1) * dz;

      concrete.addQuad([-curbW, 0.0, z0], [-curbW, 0.0, z1], [-curbW, 0.28, z1], [-curbW, 0.28, z0]);
      concrete.addQuad([-halfW, 0.28, z0], [-curbW, 0.28, z0], [-curbW, 0.28, z1], [-halfW, 0.28, z1]);
      concrete.addQuad([curbW, 0.0, z1], [curbW, 0.0, z0], [curbW, 0.28, z0], [curbW, 0.28, z1]);
      concrete.addQuad([curbW, 0.28, z0], [halfW, 0.28, z0], [halfW, 0.28, z1], [curbW, 0.28, z1]);

      wallTiles.addQuad([-halfW, 0.28, z0], [-halfW, 0.28, z1], [-halfW, wallH, z1], [-halfW, wallH, z0], 2);
      wallTiles.addQuad([ halfW, 0.28, z1], [ halfW, 0.28, z0], [ halfW, wallH, z0], [ halfW, wallH, z1], 2);

      accentStripe.addQuad([-halfW + 0.04, 1.38, z0], [-halfW + 0.04, 1.38, z1], [-halfW + 0.04, 1.50, z1], [-halfW + 0.04, 1.50, z0]);
      accentStripe.addQuad([ halfW - 0.04, 1.38, z1], [ halfW - 0.04, 1.38, z0], [ halfW - 0.04, 1.50, z0], [ halfW - 0.04, 1.50, z1]);

      metal.addCylinder([-halfW + 0.22, wallH + 0.14, z0], [-halfW + 0.22, wallH + 0.14, z1], 0.08, 0.08, 6, false);
      metal.addCylinder([ halfW - 0.22, wallH + 0.14, z0], [ halfW - 0.22, wallH + 0.14, z1], 0.08, 0.08, 6, false);

      for (let a = 0; a < archSteps; a++) {
        const t0 = (a / archSteps) * Math.PI, t1 = ((a + 1) / archSteps) * Math.PI;
        const x0 = -Math.cos(t0) * halfW, y0 = wallH + Math.sin(t0) * (archH - wallH);
        const x1 = -Math.cos(t1) * halfW, y1 = wallH + Math.sin(t1) * (archH - wallH);
        concrete.addQuad([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], 1);
      }
    }

    for (const rz of [-0.4, -9.4]) {
      const ribDepth = 0.56, ribInset = 0.28;
      concrete.addBox(-halfW + ribInset * 0.5, wallH * 0.5 + 0.14, rz, ribInset, wallH - 0.28, ribDepth, 0.03);
      concrete.addBox( halfW - ribInset * 0.5, wallH * 0.5 + 0.14, rz, ribInset, wallH - 0.28, ribDepth, 0.03);
      for (let a = 0; a < archSteps; a++) {
        const t0 = (a / archSteps) * Math.PI, t1 = ((a + 1) / archSteps) * Math.PI;
        const p0 = [-Math.cos(t0) * (halfW - ribInset), wallH + Math.sin(t0) * (archH - wallH - ribInset), rz];
        const p1 = [-Math.cos(t1) * (halfW - ribInset), wallH + Math.sin(t1) * (archH - wallH - ribInset), rz];
        concrete.addCylinder(p0, p1, 0.22, 0.22, 6, false);
      }
    }

    // Twin Overhead Recessed LED Strip Housings at +-3.8m
    for (const lx of [-3.8, 3.8]) {
      const ly = wallH + Math.sin(Math.acos(Math.abs(lx) / halfW)) * (archH - wallH) - 0.16;
      metal.addBox(lx, ly + 0.06, -9.0, 0.66, 0.12, 4.9, 0.02);
      lampEmissive.addBox(lx, ly - 0.02, -9.0, 0.38, 0.06, 4.5, 0.01);
      for (const lz of [-7.4, -9.0, -10.6]) metal.addBox(lx, ly - 0.05, lz, 0.56, 0.03, 0.08, 0.005);
    }

    // Wide Overhead Lane-Control Gantry Bar aligned with our 3.8m lanes (-5.7, -1.9, +1.9, +5.7)!
    metal.addBox(0, 5.26, -2.2, 13.8, 0.22, 0.26, 0.02);
    for (const lx of [-5.7, -1.9, 1.9, 5.7]) {
      metal.addBox(lx, 5.04, -2.2, 0.76, 0.54, 0.14, 0.02);
      exitSign.addBox(lx, 5.04, -2.11, 0.44, 0.28, 0.04, 0.005);
    }

    metal.addBox(halfW - 0.08, 2.35, -5.0, 0.10, 0.44, 0.92, 0.02);
    exitSign.addBox(halfW - 0.14, 2.35, -5.0, 0.04, 0.32, 0.78, 0.005);
    metal.addBox(-halfW + 0.12, 1.38, -13.0, 0.22, 1.12, 0.86, 0.02);
    redEmergency.addBox(-halfW + 0.24, 1.68, -13.0, 0.04, 0.28, 0.52, 0.005);

    // Game-Changing Small Tunnel Details: Curb Reflector Posts, Wall Drainage Grates, CCTV Speed Cameras & Turbine Blades!
    for (const pz of [-2.0, -8.0, -14.0]) {
      for (const s of [-1, 1]) {
        // Curb reflector delineator posts whipping past in peripheral vision
        metal.addBox(s * (curbW + 0.14), 0.52, pz, 0.08, 0.48, 0.08, 0.01);
        accentStripe.addBox(s * (curbW + 0.10), 0.64, pz, 0.03, 0.14, 0.09, 0.005);
        // Road-side storm drainage grates embedded along gutters
        metal.addBox(s * (curbW - 0.18), 0.015, pz - 2.0, 0.32, 0.02, 0.95, 0.004);
      }
    }

    // Wall-mounted Metallic Highway W-Beam Crash Guardrails + Overhead Conduit Trays (0 extra draw calls!)
    for (const s of [-1, 1]) {
      metal.addBox(s * (curbW + 0.06), 0.72, -9.0, 0.08, 0.28, segLen, 0.012);
      metal.addBox(s * (halfW - 0.18), 3.65, -9.0, 0.18, 0.10, segLen, 0.01);
    }

    // Wall-mounted CCTV Speed Enforcement Camera with tiny glowing red recording LED!
    metal.addCylinder([-halfW + 0.10, 3.35, -7.2], [-halfW + 0.52, 3.22, -7.0], 0.035, 0.035, 8);
    metal.addBox(-halfW + 0.58, 3.18, -6.92, 0.22, 0.16, 0.34, 0.02);
    redEmergency.addSphere(-halfW + 0.66, 3.20, -6.74, 0.026, 0.026, 0.026, 6, 8);

    // Overhead Gantry Support Struts + Illuminated Distance/Speed Advisory Sign
    for (const gx of [-6.4, 0.0, 6.4]) {
      metal.addCylinder([gx, 5.32, -2.2], [gx, archH - 0.12, -2.2], 0.06, 0.06, 8);
    }

    // Ceiling Jet Ventilation Turbines with Mounting Brackets & Internal Fan Blades!
    for (const vx of [-1.2, 1.2]) {
      metal.addCylinder([vx, archH - 0.64, -14.6], [vx, archH - 0.64, -12.6], 0.42, 0.42, 14, true);
      metal.addBox(vx, archH - 0.22, -13.6, 0.18, 0.44, 0.36, 0.02);
      for (let b = 0; b < 4; b++) {
        const ang = (b / 4) * Math.PI;
        metal.addCylinder([vx - Math.cos(ang) * 0.34, archH - 0.64 - Math.sin(ang) * 0.34, -12.65],
                          [vx + Math.cos(ang) * 0.34, archH - 0.64 + Math.sin(ang) * 0.34, -12.65], 0.04, 0.04, 6);
      }
    }

    return {
      segLen,
      wallTiles: wallTiles.toMesh(gl),
      concrete: concrete.toMesh(gl),
      metal: metal.toMesh(gl),
      lampEmissive: lampEmissive.toMesh(gl),
      accentStripe: accentStripe.toMesh(gl),
      exitSign: exitSign.toMesh(gl),
      redEmergency: redEmergency.toMesh(gl)
    };
  }

  function buildRoadMesh(gl) {
    const B = new Builder();
    const halfW = 8.85;
    const zNear = 84.0;   // Extends 84m behind player so live Rearview Mirror reflects full wet road & chasing cop car!
    const zFar = -196.0;  // Extended 196m forward render distance!
    const rows = 72, cols = 10;
    const dz = (zFar - zNear) / rows, dx = (halfW * 2) / cols;
    for (let r = 0; r <= rows; r++) {
      const z = zNear + r * dz;
      for (let c = 0; c <= cols; c++) {
        B.pushVert(-halfW + c * dx, 0.0, z, 0, 1, 0, c / cols, r / rows);
      }
    }
    const stride = cols + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * stride + c, b = a + stride;
        B.idx.push(a, a + 1, b + 1, a, b + 1, b);
      }
    }
    return B.toMesh(gl);
  }

  function buildVolumetricCone(gl) {
    const B = new Builder();
    const segs = 16, topR = 0.45, botR = 2.65, h = 4.9;
    for (let i = 0; i <= segs; i++) {
      const ang = (i / segs) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
      B.pushVert(ca * topR, 0, sa * topR, ca, 0.25, sa, i / segs, 1.0);
      B.pushVert(ca * botR, -h, sa * botR, ca, 0.25, sa, i / segs, 0.0);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      B.idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
    return B.toMesh(gl);
  }

  function buildPickupMesh(gl) {
    const B = new Builder();
    B.addSphere(0, 0, 0, 0.34, 0.34, 0.34, 8, 12);
    B.addCylinder([-0.46, 0, 0], [0.46, 0, 0], 0.06, 0.06, 8, true);
    B.addCylinder([0, -0.46, 0], [0, 0.46, 0], 0.06, 0.06, 8, true);
    return B.toMesh(gl);
  }

  // ---------------- Upgradable Hyper-Scooter Components (For Floating Exploded Atelier!) ----------------
  const UPGRADE_CATALOG = [
    {
      id: 'battery', name: 'Lithium Battery Pack', short: 'Battery',
      desc: 'High-discharge 21700 cell matrix & smart BMS — boosts sustained top speed & reduces voltage sag.',
      floatOff: [0.0, 0.56, 0.02], camOff: [0.95, 0.92, 1.15], focus: [0.0, 0.72, 0.02],
      levels: [
        { name: 'Stock 52V Pack', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: 'Samsung 50S 60V', cost: 650,  topBonus: 4,  accelBonus: 0.06 },
        { name: 'Molicel P45B 72V', cost: 1350, topBonus: 8,  accelBonus: 0.12 },
        { name: 'Graphene Race 72V', cost: 2400, topBonus: 13, accelBonus: 0.18 },
        { name: 'Apex Solid-State 84V', cost: 4000, topBonus: 19, accelBonus: 0.25 }
      ]
    },
    {
      id: 'motors', name: 'Dual Hub Motors', short: 'Motors',
      desc: 'High-flux neodymium dual hub stators — dramatically improves acceleration & high-speed pull.',
      floatOff: [0.0, 0.05, -0.46], camOff: [1.35, 0.55, -1.45], focus: [0.0, 0.24, -0.95],
      levels: [
        { name: 'Stock Brushless', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: '60H Copper Windings', cost: 700,  topBonus: 5,  accelBonus: 0.09 },
        { name: 'Lonnyo 70H Dual', cost: 1500, topBonus: 10, accelBonus: 0.18 },
        { name: 'Cryo-Cooled 80H', cost: 2600, topBonus: 16, accelBonus: 0.28 },
        { name: 'Apex Flux 12,000W', cost: 4400, topBonus: 24, accelBonus: 0.40 }
      ]
    },
    {
      id: 'controller', name: 'FOC Sine Controller', short: 'Controller',
      desc: 'Dual CNC finned VESC sine-wave controllers — sharper throttle response & overdrive top-end.',
      floatOff: [0.0, 0.48, 0.56], camOff: [1.05, 0.88, 1.35], focus: [0.0, 0.64, 0.56],
      levels: [
        { name: 'Stock 35A Square', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: 'Dual 50A Sine-Wave', cost: 600,  topBonus: 3,  accelBonus: 0.08 },
        { name: 'Spintend 75A VESC', cost: 1250, topBonus: 7,  accelBonus: 0.16 },
        { name: 'Tronic 100A Field-Weak', cost: 2200, topBonus: 12, accelBonus: 0.24 },
        { name: 'Apex 150A Overdrive', cost: 3800, topBonus: 18, accelBonus: 0.34 }
      ]
    },
    {
      id: 'tires', name: 'PMT Racing Tires', short: 'Tires',
      desc: 'Italian high-grip radial slicks — sharper carving agility & lower rolling resistance.',
      floatOff: [0.46, 0.04, 0.0], camOff: [1.65, 0.52, 0.85], focus: [0.46, 0.22, -0.15],
      levels: [
        { name: 'Stock Nylon Tread', cost: 0,    handBonus: 0.00, topBonus: 0 },
        { name: 'CST Road Hybrid', cost: 500,  handBonus: 0.06, topBonus: 2 },
        { name: 'PMT E-Fire Stradale', cost: 1100, handBonus: 0.13, topBonus: 4 },
        { name: 'PMT Junior Slick', cost: 2000, handBonus: 0.20, topBonus: 6 },
        { name: 'Apex Wet-Compound R', cost: 3400, handBonus: 0.28, topBonus: 9 }
      ]
    },
    {
      id: 'brakes', name: 'Hydraulic Disc Brakes', short: 'Brakes',
      desc: '4-piston CNC hydraulic calipers & floating rotors — rapid, fade-free stopping power.',
      floatOff: [-0.46, 0.14, -0.12], camOff: [-1.45, 0.56, 0.72], focus: [-0.46, 0.30, -0.30],
      levels: [
        { name: 'Stock 2-Piston', cost: 0,    brakeBonus: 0.00 },
        { name: 'Nutt 4-Piston Hydr.', cost: 450,  brakeBonus: 0.15 },
        { name: 'Magura MT5e Pro', cost: 1000, brakeBonus: 0.30 },
        { name: 'Hope Tech 4 V4', cost: 1850, brakeBonus: 0.48 },
        { name: 'Apex Carbon-Ceramic', cost: 3000, brakeBonus: 0.68 }
      ]
    },
    {
      id: 'suspension', name: 'Hydraulic Suspension', short: 'Suspension',
      desc: 'Inverted hydraulic forks, coilovers & steering damper — eliminates wobble at 150+ km/h.',
      floatOff: [0.0, 0.38, -0.34], camOff: [1.35, 1.05, -0.95], focus: [0.0, 0.76, -0.68],
      levels: [
        { name: 'Stock Coil Spring', cost: 0,    handBonus: 0.00, stabBonus: 0 },
        { name: 'EXA Form 291R', cost: 550,  handBonus: 0.05, stabBonus: 8 },
        { name: 'KKE Inverted Hydr.', cost: 1200, handBonus: 0.10, stabBonus: 16 },
        { name: 'DNM Dual-Chamber', cost: 2100, handBonus: 0.16, stabBonus: 24 },
        { name: 'Ohlins CNC Pro Spec', cost: 3500, handBonus: 0.22, stabBonus: 35 }
      ]
    }
  ];

  // ---------------- Dedicated Sports Saloon Car Tuning & Performance Upgrade Catalog ----------------
  const CAR_UPGRADE_CATALOG = [
    {
      id: 'turbo', name: 'Twin-Turbo & ECU Tune', short: 'Turbo/ECU',
      desc: 'High-flow downpipes, hybrid twin-scroll turbos & custom Autobahn ECU calibration for top speed.',
      levels: [
        { name: 'Factory ECU Map', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: 'Stage 1 Flash', cost: 650,  topBonus: 10, accelBonus: 0.08 },
        { name: 'Stage 2 Downpipe', cost: 1400, topBonus: 20, accelBonus: 0.16 },
        { name: 'Hybrid Twin-Turbo', cost: 2600, topBonus: 32, accelBonus: 0.25 },
        { name: 'Stage 3 Apex Race', cost: 4400, topBonus: 46, accelBonus: 0.36 }
      ]
    },
    {
      id: 'engine', name: 'Forged Engine & Intake', short: 'Engine',
      desc: 'Carbon cold-air intake, titanium valvetrain & forged internals for relentless high-RPM pull.',
      levels: [
        { name: 'Stock Engine Block', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: 'Carbon Cold-Air', cost: 600,  topBonus: 5,  accelBonus: 0.10 },
        { name: 'Titanium Valvetrain', cost: 1350, topBonus: 11, accelBonus: 0.20 },
        { name: 'Forged Pistons/Rods', cost: 2500, topBonus: 18, accelBonus: 0.32 },
        { name: 'Motorsport Race Block', cost: 4200, topBonus: 26, accelBonus: 0.44 }
      ]
    },
    {
      id: 'gearbox', name: 'Dual-Clutch Gearbox', short: 'Gearbox',
      desc: 'Motorsport TCU software & reinforced clutches for instant lightning-fast upshifts.',
      levels: [
        { name: 'Stock 8-Speed Auto', cost: 0,    topBonus: 0,  accelBonus: 0.00 },
        { name: 'Sport+ TCU Tune', cost: 500,  topBonus: 4,  accelBonus: 0.09 },
        { name: 'Quick-Shift Clutches', cost: 1150, topBonus: 8,  accelBonus: 0.18 },
        { name: 'Sequential Race Box', cost: 2150, topBonus: 13, accelBonus: 0.28 },
        { name: 'F1 Instant-Shift DCT', cost: 3600, topBonus: 19, accelBonus: 0.38 }
      ]
    },
    {
      id: 'tires', name: 'Semi-Slick Street Tires', short: 'Tires',
      desc: 'Wide R-compound rubber for razor-sharp wet-tunnel cornering and high-speed lane changes.',
      levels: [
        { name: 'All-Season Touring', cost: 0,    handBonus: 0.00, stabBonus: 0 },
        { name: 'Pilot Sport 4S', cost: 450,  handBonus: 0.07, stabBonus: 6 },
        { name: 'P Zero Trofeo R', cost: 1050, handBonus: 0.14, stabBonus: 12 },
        { name: 'Michelin Cup 2 R', cost: 1950, handBonus: 0.22, stabBonus: 18 },
        { name: 'Autobahn R-Compound', cost: 3200, handBonus: 0.30, stabBonus: 26 }
      ]
    },
    {
      id: 'brakes', name: 'Carbon-Ceramic Brakes', short: 'Brakes',
      desc: '6-piston monoblock calipers & 400mm carbon-ceramic rotors for brutal zero-fade stopping power.',
      levels: [
        { name: 'Cast-Iron Discs', cost: 0,    brakeBonus: 0.00 },
        { name: 'Drilled Sport Rotors', cost: 450,  brakeBonus: 0.16 },
        { name: 'Brembo 6-Piston', cost: 1000, brakeBonus: 0.34 },
        { name: 'Carbon-Ceramic 400mm', cost: 1900, brakeBonus: 0.54 },
        { name: 'GT3 Endurance Carbon', cost: 3100, brakeBonus: 0.76 }
      ]
    },
    {
      id: 'suspension', name: 'Active Coilover Aero', short: 'Suspension',
      desc: 'Adaptive track coilovers & underbody aero downforce — planted at 260+ km/h.',
      levels: [
        { name: 'Sport Springs', cost: 0,    handBonus: 0.00, stabBonus: 0 },
        { name: 'Adaptive Dampers', cost: 550,  handBonus: 0.06, stabBonus: 8 },
        { name: 'KW V3 Coilovers', cost: 1250, handBonus: 0.12, stabBonus: 16 },
        { name: 'Ohlins Track Pack', cost: 2250, handBonus: 0.18, stabBonus: 25 },
        { name: 'Active GT3 Chassis', cost: 3700, handBonus: 0.26, stabBonus: 36 }
      ]
    }
  ];

  // ---------------- Modular Exploded-View Floating Scooter Assemblies (For 3D Atelier Inspection!) ----------------
  function buildScooterParts(gl, spec) {
    const r = spec.tireR;
    const w = spec.tireW;
    const deckW = spec.deckW;
    const deckL = spec.deckL;
    const deckY = r * 1.18;
    const frontZ = -deckL * 0.5 - r * 1.05;
    const rearZ = deckL * 0.5 + r * 0.92;
    const stemTopY = spec.stemH;
    const stemTopZ = frontZ + 0.16;
    const dw = deckW * 0.5;
    const dh = 0.092;

    const parts = {};

    // 1. Deck Chassis Shell (with open battery bay recess visible when battery floats out!)
    {
      const B = makeBucket();
      B.paint.addLoft([
        { z: -deckL * 0.54, pts: [[-dw * 0.68, deckY - dh * 0.4], [dw * 0.68, deckY - dh * 0.4], [dw * 0.85, deckY + dh * 0.1], [dw * 0.72, deckY + dh * 0.48], [-dw * 0.72, deckY + dh * 0.48], [-dw * 0.85, deckY + dh * 0.1]] },
        { z: -deckL * 0.36, pts: [[-dw * 0.88, deckY - dh * 0.5], [dw * 0.88, deckY - dh * 0.5], [dw * 1.04, deckY + dh * 0.05], [dw * 0.96, deckY + dh * 0.52], [-dw * 0.96, deckY + dh * 0.52], [-dw * 1.04, deckY + dh * 0.05]] },
        { z: deckL * 0.38,  pts: [[-dw * 0.88, deckY - dh * 0.5], [dw * 0.88, deckY - dh * 0.5], [dw * 1.04, deckY + dh * 0.05], [dw * 0.96, deckY + dh * 0.52], [-dw * 0.96, deckY + dh * 0.52], [-dw * 1.04, deckY + dh * 0.05]] },
        { z: deckL * 0.54,  pts: [[-dw * 0.66, deckY - dh * 0.38], [dw * 0.66, deckY - dh * 0.38], [dw * 0.82, deckY + dh * 0.12], [dw * 0.68, deckY + dh * 0.5], [-dw * 0.68, deckY + dh * 0.5], [-dw * 0.82, deckY + dh * 0.12]] }
      ], true, true);
      B.carbon.addBox(0, deckY + dh * 0.54, 0, deckW * 0.82, 0.012, deckL * 0.86, 0.004);
      B.led.addBox(-dw * 1.04, deckY + 0.005, 0, 0.016, 0.022, deckL * 0.84, 0.003);
      B.led.addBox( dw * 1.04, deckY + 0.005, 0, 0.016, 0.022, deckL * 0.84, 0.003);
      B.paint.addBox(0, deckY + 0.105, deckL * 0.46, deckW * 0.72, 0.11, 0.13, 0.018);
      B.taillight.addBox(0, deckY + 0.115, deckL * 0.535, deckW * 0.58, 0.032, 0.024, 0.005);
      B.carbon.addBox(0, r * 2.08, rearZ - 0.02, w * 1.18, 0.024, r * 1.35, 0.008);
      B.carbon.addBox(0, r * 2.08, frontZ + 0.03, w * 1.18, 0.024, r * 1.30, 0.008);
      parts.deck = finalizeBucket(gl, B);
    }

    // 2. High-Detail Internal 21700 Lithium-Ion Battery Pack + Copper Busbars + Smart BMS PCB!
    {
      const B = makeBucket();
      const by = deckY + 0.01;
      // Anodized protective frame rails
      B.carbon.addBox(0, by - 0.036, -0.02, deckW * 0.72, 0.014, deckL * 0.62, 0.004);
      // 24 individual cylindrical 21700 lithium-ion cells in a 4×6 matrix!
      for (let gx = 0; gx < 4; gx++) {
        for (let gz = 0; gz < 6; gz++) {
          const cx = (gx - 1.5) * 0.044;
          const cz = (gz - 2.5) * 0.088 - 0.02;
          B.trim.addCylinder([cx, by - 0.028, cz], [cx, by + 0.038, cz], 0.018, 0.018, 12, true);
          B.chrome.addCylinder([cx, by + 0.038, cz], [cx, by + 0.043, cz], 0.010, 0.010, 10, true);
        }
      }
      // Copper busbar collection strips + Smart BMS PCB with glowing charge LEDs
      B.chrome.addBox(-0.044, by + 0.044, -0.02, 0.018, 0.006, deckL * 0.50, 0.002);
      B.chrome.addBox( 0.044, by + 0.044, -0.02, 0.018, 0.006, deckL * 0.50, 0.002);
      B.paint.addBox(0, by + 0.052, -0.02, deckW * 0.58, 0.012, 0.16, 0.003);
      B.led.addBox(0, by + 0.060, -0.02, deckW * 0.44, 0.008, 0.022, 0.002);
      B.amber.addCylinder([0.05, by + 0.045, 0.25], [0.05, by + 0.045, 0.31], 0.010, 0.010, 8);
      B.taillight.addCylinder([-0.05, by + 0.045, 0.25], [-0.05, by + 0.045, 0.31], 0.010, 0.010, 8);
      parts.battery = finalizeBucket(gl, B);
    }

    // 3. Dual Brushless Hub Motors (copper stator rings + machined hub covers!)
    {
      const B = makeBucket();
      for (const cz of [frontZ, rearZ]) {
        B.carbon.addCylinder([-w * 0.52, r, cz], [w * 0.52, r, cz], r * 0.58, r * 0.58, 20, true);
        B.trim.addCylinder([-w * 0.54, r, cz], [-w * 0.46, r, cz], r * 0.65, r * 0.65, 20, true);
        B.trim.addCylinder([ w * 0.46, r, cz], [ w * 0.54, r, cz], r * 0.65, r * 0.65, 20, true);
        // Copper stator coils peeking at motor rim + stainless axle shaft
        B.amber.addCylinder([-w * 0.40, r, cz], [w * 0.40, r, cz], r * 0.46, r * 0.46, 16, true);
        B.chrome.addCylinder([-w * 0.78, r, cz], [w * 0.78, r, cz], 0.014, 0.014, 10, true);
      }
      parts.motors = finalizeBucket(gl, B);
    }

    // 4. PMT Racing Tires (deep-tread rubber carcasses)
    {
      const B = makeBucket();
      for (const cz of [frontZ, rearZ]) {
        B.rubber.addCylinder([-w * 0.5, r, cz], [w * 0.5, r, cz], r, r, 24, true);
        for (let t = 0; t < 12; t++) {
          const a = (t / 12) * Math.PI * 2;
          B.rubber.addSphere(0, r + Math.sin(a) * (r - 0.004), cz + Math.cos(a) * (r - 0.004), w * 0.48, 0.012, 0.012, 6, 8);
        }
      }
      parts.tires = finalizeBucket(gl, B);
    }

    // 5. Dual Finned CNC Aluminum FOC Sine-Wave Controller + Phase Cables
    {
      const B = makeBucket();
      const cy = deckY + 0.02, cz = deckL * 0.24;
      B.chrome.addBox(0, cy, cz, deckW * 0.62, 0.056, 0.17, 0.008);
      for (let f = -3; f <= 3; f++) {
        B.carbon.addBox(f * 0.024, cy + 0.032, cz, 0.008, 0.014, 0.16, 0.002);
      }
      B.led.addBox(0, cy + 0.035, cz - 0.06, 0.05, 0.008, 0.014, 0.002);
      // 3-phase high-current silicone motor cables
      B.amber.addCylinder([-0.04, cy, cz + 0.08], [-0.04, cy - 0.02, cz + 0.18], 0.008, 0.008, 8);
      B.trim.addCylinder([ 0.00, cy, cz + 0.08], [ 0.00, cy - 0.02, cz + 0.18], 0.008, 0.008, 8);
      B.taillight.addCylinder([ 0.04, cy, cz + 0.08], [ 0.04, cy - 0.02, cz + 0.18], 0.008, 0.008, 8);
      parts.controller = finalizeBucket(gl, B);
    }

    // 6. Hydraulic Suspension (Front Inverted Forks + Rear Coilover Shocks + Steering Damper)
    {
      const B = makeBucket();
      const swX = w * 0.68;
      for (const side of [-1, 1]) {
        const fx = side * (w * 0.74);
        B.chrome.addCylinder([fx, r, frontZ], [fx, stemTopY * 0.56, frontZ + 0.09], 0.022, 0.024, 14);
        B.trim.addCylinder([fx, stemTopY * 0.52, frontZ + 0.085], [fx, stemTopY - 0.04, stemTopZ], 0.030, 0.030, 14);
        B.trim.addCylinder([side * swX, deckY - 0.01, deckL * 0.40], [side * swX, r, rearZ], 0.024, 0.020, 10);
        B.chrome.addCylinder([side * (swX * 0.85), deckY + 0.09, deckL * 0.42], [side * swX, r + 0.04, rearZ - 0.05], 0.016, 0.016, 10);
        B.trim.addCylinder([side * (swX * 0.85), deckY + 0.07, deckL * 0.44], [side * swX, r + 0.08, rearZ - 0.07], 0.027, 0.027, 12);
      }
      B.carbon.addBox(0, stemTopY * 0.54, frontZ + 0.09, w * 1.80, 0.046, 0.09, 0.012);
      parts.suspension = finalizeBucket(gl, B);
    }

    // 7. 4-Piston CNC Hydraulic Disc Brakes (Calipers + Floating Rotors)
    {
      const B = makeBucket();
      for (const cz of [frontZ, rearZ]) {
        B.chrome.addCylinder([-w * 0.64, r, cz], [-w * 0.57, r, cz], r * 0.58, r * 0.58, 18, true);
        B.trim.addBox(-w * 0.64, r + r * 0.34, cz + r * 0.25, 0.052, 0.082, 0.096, 0.014);
        B.taillight.addBox(-w * 0.68, r + r * 0.34, cz + r * 0.25, 0.012, 0.042, 0.055, 0.004);
      }
      parts.brakes = finalizeBucket(gl, B);
    }

    // 8. Cockpit (Stem, Handlebars, Grips, Brake Levers, Headlight & Live TFT Screen)
    {
      const B = makeBucket();
      const barHalf = 0.36;
      B.carbon.addCylinder([0, deckY + 0.28, frontZ + 0.12], [0, stemTopY - 0.03, stemTopZ], 0.040, 0.032, 16);
      B.carbon.addCylinder([-barHalf * 0.72, stemTopY - 0.01, stemTopZ + 0.02], [barHalf * 0.72, stemTopY - 0.01, stemTopZ + 0.02], 0.019, 0.019, 18);
      for (const side of [-1, 1]) {
        B.rubber.addCylinder([side * (barHalf * 0.54), stemTopY - 0.013, stemTopZ + 0.024], [side * (barHalf * 1.03), stemTopY - 0.016, stemTopZ + 0.034], 0.024, 0.025, 20);
        B.trim.addCylinder([side * (barHalf * 0.52), stemTopY - 0.013, stemTopZ + 0.024], [side * (barHalf * 0.57), stemTopY - 0.013, stemTopZ + 0.025], 0.027, 0.027, 18);
        B.chrome.addCylinder([side * (barHalf * 0.50), stemTopY - 0.020, stemTopZ - 0.006], [side * (barHalf * 0.85), stemTopY - 0.024, stemTopZ - 0.056], 0.009, 0.007, 12);
      }
      const dW = 0.23, dH = 0.135;
      const dY = stemTopY + 0.052, dZ = stemTopZ - 0.020;
      const tilt = 0.56, ct = Math.cos(tilt), st = Math.sin(tilt);
      const sp = (lx, ly, lz) => [lx, dY + ly * ct - lz * st, dZ + ly * st + lz * ct];
      const hw = dW * 0.5, hh = dH * 0.5;
      B.carbon.addBox(0, dY - 0.012, dZ - 0.018, dW + 0.03, dH + 0.02, 0.034, 0.009);
      B.screen.addQuad(sp(-hw, -hh, 0.014), sp(hw, -hh, 0.014), sp(hw, hh, 0.014), sp(-hw, hh, 0.014), 1);
      B.headlight.addBox(0, stemTopY - 0.14, stemTopZ - 0.088, 0.16, 0.036, 0.022, 0.006);
      parts.cockpit = finalizeBucket(gl, B);
    }

    return parts;
  }

  // ---------------- Ultra-Realistic Anatomically-Sculpted Rider with Customizable Motocross Dirt Helmet & Lean Animation ----------------
  function buildRiderModel(gl, spec) {
    // Fixed CCW outward-facing continuous anatomical loft (zero inverted culling, zero lumpy snowman look!)
    function addAnatTube(builder, rings, segs = 14, capEnds = true) {
      const nR = rings.length;
      const grid = [], norms = [];
      for (let i = 0; i < nR; i++) {
        const rg = rings[i];
        const rowP = [], rowN = [];
        for (let k = 0; k < segs; k++) {
          const a = (k / segs) * Math.PI * 2;
          // CCW around +Y: +X -> -Z -> -X -> +Z so outward normals & front-faces point OUTWARD!
          const ca = Math.cos(a), sa = -Math.sin(a);
          const rx = rg.rx, rz = rg.rz;
          rowP.push([rg.x + ca * rx, rg.y + (rg.tiltY || 0) * sa, rg.z + sa * rz]);
          rowN.push([0, 0, 0]);
        }
        grid.push(rowP); norms.push(rowN);
      }
      for (let i = 0; i < nR - 1; i++) {
        for (let k = 0; k < segs; k++) {
          const kn = (k + 1) % segs;
          const p0 = grid[i][k], p1 = grid[i][kn], p2 = grid[i + 1][kn], p3 = grid[i + 1][k];
          const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
          const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const len = Math.hypot(nx, ny, nz) || 1;
          nx /= len; ny /= len; nz /= len;
          for (const [ri, ki] of [[i, k], [i, kn], [i + 1, kn], [i + 1, k]]) {
            norms[ri][ki][0] += nx; norms[ri][ki][1] += ny; norms[ri][ki][2] += nz;
          }
        }
      }
      const vIdx = [];
      for (let i = 0; i < nR; i++) {
        const rowI = [];
        for (let k = 0; k < segs; k++) {
          const p = grid[i][k], n = norms[i][k];
          const len = Math.hypot(n[0], n[1], n[2]) || 1;
          rowI.push(builder.pushVert(p[0], p[1], p[2], n[0] / len, n[1] / len, n[2] / len, k / segs, i / (nR - 1)));
        }
        vIdx.push(rowI);
      }
      for (let i = 0; i < nR - 1; i++) {
        for (let k = 0; k < segs; k++) {
          const kn = (k + 1) % segs;
          builder.idx.push(vIdx[i][k], vIdx[i][kn], vIdx[i + 1][kn], vIdx[i][k], vIdx[i + 1][kn], vIdx[i + 1][k]);
        }
      }
      if (capEnds) {
        const bot = rings[0];
        const cBot = builder.pushVert(bot.x, bot.y, bot.z, 0, -1, 0, 0.5, 0.5);
        for (let k = 0; k < segs; k++) {
          const kn = (k + 1) % segs;
          const i0 = builder.pushVert(grid[0][kn][0], grid[0][kn][1], grid[0][kn][2], 0, -1, 0, 0, 0);
          const i1 = builder.pushVert(grid[0][k][0], grid[0][k][1], grid[0][k][2], 0, -1, 0, 1, 0);
          builder.addTri(cBot, i0, i1);
        }
        const top = rings[nR - 1];
        const cTop = builder.pushVert(top.x, top.y, top.z, 0, 1, 0, 0.5, 0.5);
        for (let k = 0; k < segs; k++) {
          const kn = (k + 1) % segs;
          const i0 = builder.pushVert(grid[nR - 1][k][0], grid[nR - 1][k][1], grid[nR - 1][k][2], 0, 1, 0, 0, 0);
          const i1 = builder.pushVert(grid[nR - 1][kn][0], grid[nR - 1][kn][1], grid[nR - 1][kn][2], 0, 1, 0, 1, 0);
          builder.addTri(cTop, i0, i1);
        }
      }
    }

    function makeRiderBuckets() {
      return {
        suit: new Builder(), armor: new Builder(), helmet: new Builder(),
        visor: new Builder(), accent: new Builder(), chrome: new Builder(), boots: new Builder()
      };
    }
    function fin(b) {
      const o = {};
      for (const k of Object.keys(b)) { const m = b[k].toMesh(gl); if (m) o[k] = m; }
      return o;
    }

    const r = spec.tireR;
    const deckY = r * 1.18 + 0.056;
    const deckL = spec.deckL;
    const frontZ = -deckL * 0.5 - r * 1.05;
    const stemTopY = spec.stemH;
    const stemTopZ = frontZ + 0.16;
    const barHalf = 0.36;

    // Exact realistic 1.76m athletic male rider proportions standing in staggered scooter stance!
    const hipY = deckY + 0.84;
    const hipZ = 0.14;
    const neckY = hipY + 0.56;
    const neckZ = hipZ - 0.15;

    // ======== 1. LOWER BODY (Planted Athletic Legs, Tailored Moto Pants, Knee Guards & Racing Boots) ========
    const L = makeRiderBuckets();
    // Pelvis bridge connecting both hips cleanly
    addAnatTube(L.suit, [
      { x: 0, y: hipY - 0.08, z: hipZ + 0.01, rx: 0.148, rz: 0.098 },
      { x: 0, y: hipY + 0.02, z: hipZ,        rx: 0.156, rz: 0.104 }
    ], 14);
    const legSpecs = [
      { s: -1, hip: [-0.092, hipY - 0.02, hipZ], midT: [-0.108, deckY + 0.64, 0.04], knee: [-0.112, deckY + 0.44, -0.04], calf: [-0.084, deckY + 0.25, -0.04], ankle: [-0.058, deckY + 0.075, -0.07], footZ: -0.10, footY: deckY },
      { s:  1, hip: [ 0.092, hipY - 0.02, hipZ], midT: [ 0.108, deckY + 0.65, 0.19], knee: [ 0.112, deckY + 0.46,  0.23], calf: [ 0.084, deckY + 0.27,  0.30], ankle: [ 0.058, deckY + 0.110,  0.34], footZ:  0.32, footY: deckY + 0.032 }
    ];
    for (const lg of legSpecs) {
      const s = lg.s;
      addAnatTube(L.suit, [
        { x: lg.ankle[0], y: lg.ankle[1],      z: lg.ankle[2], rx: 0.042, rz: 0.046 },
        { x: lg.calf[0],  y: lg.calf[1],       z: lg.calf[2],  rx: 0.056, rz: 0.062 },
        { x: lg.knee[0],  y: lg.knee[1],       z: lg.knee[2],  rx: 0.058, rz: 0.064 },
        { x: lg.midT[0],  y: lg.midT[1],       z: lg.midT[2],  rx: 0.074, rz: 0.082 },
        { x: lg.hip[0],   y: lg.hip[1] + 0.02, z: lg.hip[2],   rx: 0.080, rz: 0.086 }
      ], 12);
      // Molded carbon knee armor shell + shin plate + racing knee slider
      L.armor.addSphere(lg.knee[0], lg.knee[1], lg.knee[2] - 0.044, 0.046, 0.066, 0.028, 6, 10);
      L.armor.addCylinder([lg.knee[0], lg.knee[1] - 0.03, lg.knee[2] - 0.036], [lg.ankle[0], lg.ankle[1] + 0.10, lg.ankle[2] - 0.032], 0.036, 0.028, 8);
      L.accent.addSphere(lg.knee[0] + s * 0.040, lg.knee[1] - 0.01, lg.knee[2] - 0.034, 0.020, 0.038, 0.020, 5, 8);
      // Tailored MX / Street Racing Boots with sole & buckle straps
      addAnatTube(L.boots, [
        { x: lg.ankle[0], y: lg.footY + 0.038,   z: lg.footZ + 0.02, rx: 0.048, rz: 0.076 },
        { x: lg.ankle[0], y: lg.ankle[1],        z: lg.ankle[2],    rx: 0.048, rz: 0.054 },
        { x: lg.ankle[0], y: lg.ankle[1] + 0.12, z: lg.ankle[2],    rx: 0.052, rz: 0.056 }
      ], 10);
      L.boots.addSphere(lg.ankle[0], lg.footY + 0.034, lg.footZ - 0.064, 0.046, 0.032, 0.072, 6, 10);
      L.armor.addSphere(lg.ankle[0], lg.footY + 0.012, lg.footZ - 0.024, 0.049, 0.013, 0.122, 6, 10);
      L.accent.addSphere(lg.ankle[0] + s * 0.038, lg.footY + 0.028, lg.footZ - 0.086, 0.015, 0.015, 0.028, 5, 8);
      L.chrome.addCylinder([lg.ankle[0] - 0.038, lg.ankle[1] + 0.04, lg.ankle[2] - 0.042], [lg.ankle[0] + 0.038, lg.ankle[1] + 0.04, lg.ankle[2] - 0.042], 0.008, 0.008, 6);
    }

    // ======== 2. UPPER BODY (Articulated Around Hip Pivot for Smooth Dynamic Lean & Tuck Animation!) ========
    const U = makeRiderBuckets();
    const ly = (wy) => wy - hipY;
    const lz = (wz) => wz - hipZ;
    // Continuous athletic V-taper armored riding jacket (bottom -> waist -> ribcage -> broad chest -> shoulders -> neck!)
    addAnatTube(U.suit, [
      { x: 0, y: 0.00, z:  0.00, rx: 0.156, rz: 0.102 },
      { x: 0, y: 0.13, z: -0.02, rx: 0.138, rz: 0.092 },
      { x: 0, y: 0.26, z: -0.06, rx: 0.168, rz: 0.108 },
      { x: 0, y: 0.40, z: -0.10, rx: 0.204, rz: 0.118 },
      { x: 0, y: 0.49, z: -0.13, rx: 0.184, rz: 0.098 },
      { x: 0, y: 0.54, z: -0.14, rx: 0.070, rz: 0.066 },
      { x: 0, y: 0.60, z: -0.15, rx: 0.052, rz: 0.052 }
    ], 16);
    // Tailored MotoGP aerodynamic back speed-hump + chest armor + waist belt + zipper
    addAnatTube(U.armor, [
      { x: 0, y: 0.20, z:  0.04, rx: 0.054, rz: 0.028 },
      { x: 0, y: 0.37, z:  0.01, rx: 0.080, rz: 0.056 },
      { x: 0, y: 0.49, z: -0.04, rx: 0.062, rz: 0.042 },
      { x: 0, y: 0.54, z: -0.10, rx: 0.036, rz: 0.022 }
    ], 10);
    U.armor.addSphere(0, 0.35, -0.202, 0.072, 0.086, 0.022, 6, 10);
    U.accent.addCylinder([0, 0.04, -0.098], [0, 0.51, -0.212], 0.008, 0.008, 6);
    U.armor.addCylinder([-0.14, 0.04, -0.088], [0.14, 0.04, -0.088], 0.018, 0.018, 8);
    U.chrome.addSphere(0, 0.04, -0.106, 0.026, 0.018, 0.012, 5, 8);

    // Continuous sculpted organic arms reaching seamlessly from shoulders -> deltoids -> biceps -> elbows -> forearms -> wrists -> gloved hands!
    const addLimbTube = (builder, pts, radii, segs = 12) => {
      const nR = pts.length;
      const grid = [];
      for (let r = 0; r < nR; r++) {
        const p = pts[r];
        const prev = pts[Math.max(0, r - 1)], next = pts[Math.min(nR - 1, r + 1)];
        let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        // Orthonormal frame around limb axis
        let ux = 0, uy = 1, uz = 0;
        if (Math.abs(ty) > 0.9) { ux = 1; uy = 0; uz = 0; }
        let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux;
        const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
        let nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx;
        const ring = [];
        const rad = radii[r];
        for (let k = 0; k < segs; k++) {
          const a = (k / segs) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const dx = (bx * ca + nx * sa) * rad;
          const dy = (by * ca + ny * sa) * rad;
          const dz = (bz * ca + nz * sa) * rad;
          ring.push([p[0] + dx, p[1] + dy, p[2] + dz, bx * ca + nx * sa, by * ca + ny * sa, bz * ca + nz * sa]);
        }
        grid.push(ring);
      }
      for (let r = 0; r < nR - 1; r++) {
        for (let k = 0; k < segs; k++) {
          const kn = (k + 1) % segs;
          const a = grid[r][k], b = grid[r][kn], c = grid[r + 1][kn], d = grid[r + 1][k];
          const i0 = builder.pushVert(a[0], a[1], a[2], a[3], a[4], a[5], k / segs, r / (nR - 1));
          const i1 = builder.pushVert(b[0], b[1], b[2], b[3], b[4], b[5], (k + 1) / segs, r / (nR - 1));
          const i2 = builder.pushVert(c[0], c[1], c[2], c[3], c[4], c[5], (k + 1) / segs, (r + 1) / (nR - 1));
          const i3 = builder.pushVert(d[0], d[1], d[2], d[3], d[4], d[5], k / segs, (r + 1) / (nR - 1));
          builder.addTri(i0, i1, i2);
          builder.addTri(i0, i2, i3);
        }
      }
    };

    for (const s of [-1, 1]) {
      const sh = [s * 0.195, 0.445, -0.105];
      const gr = [s * (barHalf * 0.80), ly(stemTopY - 0.013), lz(stemTopZ + 0.028)];
      const el = [s * 0.262, (sh[1] + gr[1]) * 0.5 - 0.055, (sh[2] + gr[2]) * 0.5 + 0.048];
      const bi = [(sh[0] + el[0]) * 0.5 + s * 0.01, (sh[1] + el[1]) * 0.5, (sh[2] + el[2]) * 0.5];
      const fo = [(el[0] + gr[0]) * 0.5 + s * 0.008, (el[1] + gr[1]) * 0.5, (el[2] + gr[2]) * 0.5];
      const wr = [gr[0] + s * 0.008, gr[1] + 0.006, gr[2] + 0.048];

      // Continuous athletic sleeve from clavicle -> deltoid -> bicep -> elbow -> forearm -> wrist!
      addLimbTube(U.suit,
        [[s * 0.155, 0.455, -0.105], sh, bi, el, fo, wr],
        [0.068, 0.064, 0.054, 0.046, 0.042, 0.033], 12
      );
      // Molded MotoGP carbon shoulder cup, elbow slider & gauntlet cuff
      U.armor.addSphere(sh[0] + s * 0.034, sh[1] + 0.016, sh[2] - 0.008, 0.048, 0.044, 0.056, 7, 10);
      U.accent.addSphere(sh[0] + s * 0.056, sh[1] + 0.006, sh[2] - 0.014, 0.015, 0.030, 0.038, 5, 8);
      U.armor.addSphere(el[0] + s * 0.018, el[1] - 0.014, el[2] + 0.022, 0.034, 0.038, 0.036, 6, 8);
      U.armor.addCylinder([wr[0], wr[1], wr[2] + 0.016], [wr[0], wr[1], wr[2] - 0.016], 0.038, 0.036, 10);
      U.suit.addSphere(gr[0], gr[1] + 0.012, gr[2] + 0.012, 0.040, 0.022, 0.036, 6, 10);
      U.armor.addSphere(gr[0], gr[1] + 0.026, gr[2] - 0.004, 0.034, 0.011, 0.014, 5, 8);
    }

    // ======== 3. DETAILED CUSTOMIZABLE MOTOCROSS DIRT HELMET + PEAK VISOR + IRIDIUM GOGGLES ========
    const H = makeRiderBuckets();
    // Main sculpted MX cranium dome + rear stabilizer ridge
    H.helmet.addSphere(0, 0.132, 0.004, 0.114, 0.124, 0.140, 12, 16);
    H.helmet.addSphere(0, 0.190, 0.088, 0.068, 0.034, 0.082, 8, 12);
    // Iconic angular extended Motocross Dirt-Helmet Chin Snout / Mouth Bar!
    H.helmet.addSmoothLoft([
      { z: -0.215, pts: [[-0.036, 0.052], [0.036, 0.052], [0.048, 0.086], [0.030, 0.106], [-0.030, 0.106], [-0.048, 0.086]] },
      { z: -0.140, pts: [[-0.072, 0.044], [0.072, 0.044], [0.086, 0.082], [0.064, 0.112], [-0.064, 0.112], [-0.086, 0.082]] },
      { z: -0.040, pts: [[-0.102, 0.048], [0.102, 0.048], [0.112, 0.095], [0.090, 0.130], [-0.090, 0.130], [-0.112, 0.095]] }
    ], true, true);
    // Sculpted Long Motocross Sun Peak / Visor Bill extending out over the brow!
    H.helmet.addSmoothLoft([
      { z: -0.265, pts: [[-0.062, 0.216], [0.062, 0.216], [0.054, 0.226], [-0.054, 0.226]] },
      { z: -0.170, pts: [[-0.098, 0.218], [0.098, 0.218], [0.088, 0.232], [-0.088, 0.232]] },
      { z: -0.065, pts: [[-0.112, 0.205], [0.112, 0.205], [0.102, 0.222], [-0.102, 0.222]] }
    ], true, true);
    // Center peak vent rib & side visor mounting bolts
    H.armor.addBox(0, 0.225, -0.155, 0.032, 0.012, 0.110, 0.003);
    H.chrome.addCylinder([-0.116, 0.202, -0.068], [0.116, 0.202, -0.068], 0.011, 0.011, 8, true);
    // Front MX mouth-guard vent grille & nose roost guard
    H.armor.addBox(0, 0.078, -0.214, 0.066, 0.038, 0.016, 0.005);
    H.chrome.addBox(0, 0.078, -0.220, 0.052, 0.007, 0.006, 0.002);
    H.chrome.addBox(0, 0.066, -0.218, 0.044, 0.007, 0.006, 0.002);
    // Wraparound Tinted Iridium Motocross Goggles + Molded Goggle Frame + Elastic Rear Strap!
    H.visor.addSmoothLoft([
      { z: -0.156, pts: [[-0.078, 0.118], [0.078, 0.118], [0.082, 0.172], [-0.082, 0.172]] },
      { z: -0.125, pts: [[-0.104, 0.118], [0.104, 0.118], [0.106, 0.174], [-0.106, 0.174]] },
      { z: -0.088, pts: [[-0.114, 0.124], [0.114, 0.124], [0.114, 0.168], [-0.114, 0.168]] }
    ], true, true);
    // Thick black molded goggle outer rim + elastic strap wrapping around the entire helmet!
    H.armor.addBox(0, 0.176, -0.132, 0.186, 0.014, 0.056, 0.005);
    H.armor.addBox(0, 0.114, -0.132, 0.180, 0.014, 0.056, 0.005);
    H.armor.addCylinder([0, 0.145, 0.010], [0, 0.175, 0.010], 0.118, 0.118, 16, false);
    // Racing crown graphic stripe + top intake scoops + neck gasket
    H.accent.addBox(0, 0.252, 0.012, 0.028, 0.012, 0.165, 0.004);
    H.suit.addCylinder([0, 0.036, 0.008], [0, 0.058, 0.008], 0.098, 0.102, 14, true);

    // If our real Blender/Mixamo 48K-tri Rigged Motorcyclist (window.TRRiderModel) is loaded, replace procedural body with it!
    if (window.TRRiderModel && window.TRRiderModel.b) {
      const rm = window.TRRiderModel;
      const RL = makeRiderBuckets();
      const RU = makeRiderBuckets();
      const mapDst = {
        lower_suit: RL.suit, lower_armor: RL.armor, lower_boots: RL.boots,
        upper_suit: RU.suit, upper_armor: RU.armor
      };
      for (const k of Object.keys(mapDst)) {
        const src = rm.b[k];
        if (!src) continue;
        const dst = mapDst[k];
        const pBytes = decodeB64(src.p), nBytes = decodeB64(src.n), iBytes = decodeB64(src.i);
        const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
        const n = new Int8Array(nBytes.buffer, nBytes.byteOffset, nBytes.byteLength);
        const idx = src.i32 ? new Uint32Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 2)
                            : new Uint16Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 1);
        const vCount = (p.length / 3) | 0;
        for (let v = 0; v < vCount; v++) {
          const px = p[v * 3] * 0.001, py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
          dst.pushVert(px, py, pz, n[v * 3] / 127, n[v * 3 + 1] / 127, n[v * 3 + 2] / 127, px * 0.5 + 0.5, pz * 0.5 + 0.5);
        }
        for (let t = 0; t < idx.length; t++) dst.idx.push(idx[t]);
      }
      return {
        lower: fin(RL),
        upper: fin(RU),
        head: fin(H),
        hipPivotY: rm.hipPivotY,
        hipPivotZ: rm.hipPivotZ,
        neckPivotY: rm.neckPivotY,
        neckPivotZ: rm.neckPivotZ
      };
    }

    return {
      lower: fin(L),
      upper: fin(U),
      head: fin(H),
      hipPivotY: hipY,
      hipPivotZ: hipZ,
      neckPivotY: neckY,
      neckPivotZ: neckZ
    };
  }

  // ---------------- Real 3D Sports Saloons, AMG G63, SU7 Max & Real 3D NPC Traffic Cars (Fast Base64 Binary Decoder!) ----------------
  function decodeB64(b64) {
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return u8;
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const lut = new Int8Array(128).fill(-1);
    for (let i = 0; i < 64; i++) lut[chars.charCodeAt(i)] = i;
    const u8 = new Uint8Array((b64.length * 3) >> 2);
    let p = 0, buf = 0, bits = 0;
    for (let i = 0; i < b64.length; i++) {
      const v = lut[b64.charCodeAt(i)];
      if (v < 0) continue;
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; u8[p++] = (buf >> bits) & 255; }
    }
    return u8.subarray(0, p);
  }

  function buildFromPackedCar(gl, packed, isNpc = false, carId = '') {
    const B = makeBucket();
    const w = packed.w; // [frontZ, rearZ, wheelY, wheelX]
    const buckets = packed.b;
    // Automatically compute exact wheel axle centers from wheelRubber vertices so wheels NEVER wobble or flip!
    let trueFrontZ = w[0], trueRearZ = w[1], trueWheelY = w[2], trueWheelX = w[3];
    let hasTrueWheels = Boolean(buckets.wheelRubber);
    if (buckets.wheelRubber) {
      const pBytes = decodeB64(buckets.wheelRubber.p);
      const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
      const vCount = (p.length / 3) | 0;
      let fzMin = 99, fzMax = -99, rzMin = 99, rzMax = -99, yMin = 99, yMax = -99;
      for (let v = 0; v < vCount; v++) {
        const py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
        if (py < yMin) yMin = py; if (py > yMax) yMax = py;
        if (pz < 0) { if (pz < fzMin) fzMin = pz; if (pz > fzMax) fzMax = pz; }
        else        { if (pz < rzMin) rzMin = pz; if (pz > rzMax) rzMax = pz; }
      }
      if (fzMin < fzMax && rzMin < rzMax && yMin < yMax) {
        trueFrontZ = (fzMin + fzMax) * 0.5;
        trueRearZ = (rzMin + rzMax) * 0.5;
        trueWheelY = (yMin + yMax) * 0.5;
      }
    }
    if (hasTrueWheels) {
      B._wheelMeta = {
        axles: new Float32Array([trueFrontZ, trueRearZ, 999, trueWheelY]),
        extra: new Float32Array([999, 999, trueWheelX, 0.0])
      };
    } else {
      B._wheelMeta = null;
    }

    // For realistic high-res NPC traffic cars, always use ultra-fast 800-tri spinning alloys from packed.w axles for max FPS!
    const fastNpcWheels = Boolean(isNpc && packed.hi);
    if (fastNpcWheels) {
      B._wheelMeta = {
        axles: new Float32Array([trueFrontZ, trueRearZ, 999, trueWheelY]),
        extra: new Float32Array([999, 999, trueWheelX, 0.0])
      };
    }
    const skipHeavyNpcRubber = Boolean(isNpc && packed.hi && buckets.rubber && (buckets.rubber.i.length > 60000));

    let minZ = 1e9, maxZ = -1e9, maxX = 0.85, maxY = 1.35;
    // First pass over non-glass buckets to determine exact car bounds (minZ, maxZ, maxY)
    const bucketKeys = Object.keys(buckets);
    for (const key of bucketKeys) {
      if (key === 'glass') continue;
      const src = buckets[key];
      const pBytes = decodeB64(src.p);
      const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
      const vCount = (p.length / 3) | 0;
      for (let v = 0; v < vCount; v++) {
        const px = p[v * 3] * 0.001, py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
        if (py > maxY) maxY = py;
        if (Math.abs(px) > maxX) maxX = Math.abs(px);
      }
    }
    const tailYLim = Math.min(1.06, maxY * 0.74);
    const headYLim = Math.min(0.96, maxY * 0.66);

    for (const key of bucketKeys) {
      if (fastNpcWheels && (key === 'wheelRubber' || key === 'wheelRim')) continue;
      if (skipHeavyNpcRubber && key === 'rubber') continue;
      const target = B[key];
      if (!target) continue;
      const src = buckets[key];
      const pBytes = decodeB64(src.p);
      const nBytes = decodeB64(src.n);
      const iBytes = decodeB64(src.i);
      const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
      const n = new Int8Array(nBytes.buffer, nBytes.byteOffset, nBytes.byteLength);
      const idx = src.i32
        ? new Uint32Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 2)
        : new Uint16Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 1);
      const vCount = (p.length / 3) | 0;
      for (let v = 0; v < vCount; v++) {
        const px = p[v * 3] * 0.001, py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
        target.pushVert(
          px, py, pz,
          n[v * 3] / 127, n[v * 3 + 1] / 127, n[v * 3 + 2] / 127,
          px * 0.5 + 0.5, pz * 0.5 + 0.5
        );
      }
      if (key === 'glass') {
        // Strip opaque outer headlight/taillight glass covers so the glowing HDR red taillights & white headlights shine cleanly through!
        for (let t = 0; t < idx.length; t += 3) {
          const i0 = idx[t] * 3, i1 = idx[t + 1] * 3, i2 = idx[t + 2] * 3;
          const cy = (p[i0 + 1] + p[i1 + 1] + p[i2 + 1]) * 0.001 / 3;
          const cz = (p[i0 + 2] + p[i1 + 2] + p[i2 + 2]) * 0.001 / 3;
          if (cz >= maxZ - 0.58 && cy <= tailYLim) continue;
          if (cz <= minZ + 0.68 && cy <= headYLim) continue;
          target.idx.push(idx[t], idx[t + 1], idx[t + 2]);
        }
      } else if (key === 'paint') {
        // Strip any stray flat floor-pedestal / shadow-plane triangles sitting on the ground (e.g. red block under Ferrari 550!)
        for (let t = 0; t < idx.length; t += 3) {
          const y0 = p[idx[t] * 3 + 1] * 0.001;
          const y1 = p[idx[t + 1] * 3 + 1] * 0.001;
          const y2 = p[idx[t + 2] * 3 + 1] * 0.001;
          if (y0 < 0.085 && y1 < 0.085 && y2 < 0.085) continue;
          target.idx.push(idx[t], idx[t + 1], idx[t + 2]);
        }
      } else {
        for (let t = 0; t < idx.length; t++) target.idx.push(idx[t]);
      }
    }

    if (fastNpcWheels) {
      addVehicleWheels(B, Math.max(0.76, trueWheelX), Math.max(0.30, trueWheelY), 0.27, [trueFrontZ, trueRearZ], false, true);
    }

    if (!isNpc) {
      // Build a sculpted, zero-cube 3D interior cabin + solid undercarriage & wheel-well liners strictly inside player cars!
      const zCtr = (minZ + maxZ) * 0.5;
      const len = Math.max(3.2, maxZ - minZ);
      const wy = trueWheelY;
      const isTallSuv = maxY > 1.55; // Mercedes-AMG G63 tall SUV body!
      const cabW = maxX * (isTallSuv ? 0.80 : 0.78);
      const cabFloorY = Math.max(wy * (isTallSuv ? 1.12 : 0.98), isTallSuv ? 0.42 : 0.32);
      const dashY = Math.min(maxY * 0.56, cabFloorY + (isTallSuv ? 0.52 : 0.32));
      const seatBackH = Math.min(maxY * 0.74 - (cabFloorY + 0.15), isTallSuv ? 0.62 : 0.36);
      const headY = Math.min(maxY * 0.82, cabFloorY + 0.15 + seatBackH + 0.08);

      // 0. Solid Matte-Black Underbody Belly Pan, Axles & 4 Inner Wheel-Well Liners (tucked STRICTLY inside bumpers so NOTHING ever pokes out!)
      if (isTallSuv) {
        // Mercedes-AMG G63: keep belly pan & bulkheads strictly between the front & rear axles so zero blocks stick out front or rear!
        const zF = Math.max(minZ + 0.72, trueFrontZ + 0.10);
        const zR = Math.min(maxZ - 0.68, trueRearZ - 0.10);
        B.rubber.addSmoothLoft([
          { z: zF, pts: [[-0.58, 0.38], [0.58, 0.38], [0.60, 0.52], [-0.60, 0.52]] },
          { z: zR, pts: [[-0.58, 0.38], [0.58, 0.38], [0.60, 0.52], [-0.60, 0.52]] }
        ], true, true);
        // Solid Front & Rear Axles + Differential Housings + Recessed Wheel-Well Drums
        for (const wz of [trueFrontZ, trueRearZ]) {
          B.carbon.addCylinder([-trueWheelX + 0.08, wy, wz], [trueWheelX - 0.08, wy, wz], 0.045, 0.045, 10, true);
          B.carbon.addSphere(0.08, wy, wz, 0.10, 0.10, 0.10, 7, 10);
          for (const s of [-1, 1]) {
            B.rubber.addCylinder([s * (trueWheelX - 0.24), wy + 0.08, wz], [s * (trueWheelX - 0.08), wy + 0.08, wz], 0.36, 0.36, 14, true);
          }
        }
        // Strictly recessed interior cabin bulkhead (well inside front hood & rear tailgate)
        B.rubber.addSmoothLoft([
          { z: zF + 0.16, pts: [[-0.60, 0.48], [0.60, 0.48], [0.58, 0.96], [-0.58, 0.96]] },
          { z: zR - 0.16, pts: [[-0.60, 0.48], [0.60, 0.48], [0.58, 0.96], [-0.58, 0.96]] }
        ], true, true);
      } else if (carId === 'modena-giulia') {
        // 2025 Xiaomi YU7 Max: solid matte-black underbody pan, wheel-well liners & sealed inner cabin core (zero gaps, zero poke-through!)
        B.rubber.addSmoothLoft([
          { z: -1.68, pts: [[-0.64, 0.29], [0.64, 0.29], [0.66, 0.44], [-0.66, 0.44]] },
          { z:  1.68, pts: [[-0.64, 0.29], [0.64, 0.29], [0.66, 0.44], [-0.66, 0.44]] }
        ], true, true);
        B.rubber.addSmoothLoft([
          { z: -1.38, pts: [[-0.64, 0.40], [0.64, 0.40], [0.62, 0.86], [-0.62, 0.86]] },
          { z:  1.42, pts: [[-0.64, 0.40], [0.64, 0.40], [0.62, 0.88], [-0.62, 0.88]] }
        ], true, true);
        for (const wz of [trueFrontZ, trueRearZ]) {
          B.carbon.addCylinder([-trueWheelX + 0.10, wy, wz], [trueWheelX - 0.10, wy, wz], 0.042, 0.042, 10, true);
          for (const s of [-1, 1]) {
            B.rubber.addCylinder([s * (trueWheelX - 0.24), wy + 0.06, wz], [s * (trueWheelX - 0.09), wy + 0.06, wz], 0.35, 0.35, 14, true);
          }
        }
      }

      // Vibrant Contrasting Painted Brake Calipers (Brembo Red / Ohlins Gold / Cyan) visible inside all 4 wheels!
      if (hasTrueWheels) {
        for (const wz of [trueFrontZ, trueRearZ]) {
          for (const s of [-1, 1]) {
            B.trim.addSphere(s * (trueWheelX - 0.03), wy + 0.03, wz + (wz < 0 ? 0.13 : -0.13), 0.032, 0.072, 0.048, 6, 10);
          }
        }
      }

      // Skip synthetic cabin seats on open-top Ferrari 550 Barchetta (it already has its own full modeled 3D interior!)
      if (carId !== 'ingolstadt-rs5') {
        // 1. Curved Sculpted Dashboard Cowl + Center Tunnel (smooth lofts, zero cubes!)
        B.carbon.addSmoothLoft([
          { z: zCtr - len * 0.22, pts: [[-cabW * 0.48, cabFloorY + 0.04], [cabW * 0.48, cabFloorY + 0.04], [cabW * 0.45, dashY + 0.06], [0, dashY + 0.08], [-cabW * 0.45, dashY + 0.06]] },
          { z: zCtr - len * 0.11, pts: [[-cabW * 0.48, cabFloorY + 0.06], [cabW * 0.48, cabFloorY + 0.06], [cabW * 0.46, dashY + 0.08], [-cabW * 0.18, dashY + 0.12], [-cabW * 0.46, dashY + 0.08]] }
        ], true, true);
        B.carbon.addCylinder([0, cabFloorY + 0.14, zCtr - len * 0.12], [0, cabFloorY + 0.12, zCtr + len * 0.16], 0.11, 0.10, 10, true);
        // Curved Steering Wheel Rim + Hub + Column
        B.rubber.addCylinder([-cabW * 0.28, dashY + 0.06, zCtr - len * 0.08], [-cabW * 0.28, dashY + 0.08, zCtr - len * 0.11], 0.12, 0.12, 16, true);
        B.carbon.addSphere(-cabW * 0.28, dashY + 0.07, zCtr - len * 0.09, 0.042, 0.042, 0.025, 6, 10);

        // 2. Twin Sculpted Racing Bucket Seats (rounded cushions, contoured backrests, side bolsters & ergonomic headrests!)
        for (const s of [-1, 1]) {
          const sx = s * (cabW * 0.27);
          B.rubber.addSphere(sx, cabFloorY + 0.14, zCtr + 0.02, 0.16, 0.070, 0.20, 7, 12);
          B.rubber.addCylinder([sx, cabFloorY + 0.16, zCtr + 0.15], [sx, cabFloorY + 0.15 + seatBackH, zCtr + 0.19], 0.15, 0.12, 12, true);
          B.carbon.addCylinder([sx - 0.12, cabFloorY + 0.18, zCtr + 0.13], [sx - 0.10, cabFloorY + 0.14 + seatBackH * 0.85, zCtr + 0.16], 0.044, 0.038, 8, true);
          B.carbon.addCylinder([sx + 0.12, cabFloorY + 0.18, zCtr + 0.13], [sx + 0.10, cabFloorY + 0.14 + seatBackH * 0.85, zCtr + 0.16], 0.044, 0.038, 8, true);
          B.carbon.addSphere(sx, headY, zCtr + 0.20, 0.082, 0.086, 0.058, 7, 10);
        }
        // 3. Sculpted Curved Rear Bench + Bolstered Headrests
        B.rubber.addCylinder([-cabW * 0.38, cabFloorY + 0.16 + seatBackH * 0.45, zCtr + len * 0.16], [cabW * 0.38, cabFloorY + 0.16 + seatBackH * 0.45, zCtr + len * 0.16], seatBackH * 0.40, seatBackH * 0.40, 12, true);
        B.carbon.addSphere(-cabW * 0.26, cabFloorY + 0.16 + seatBackH * 0.82, zCtr + len * 0.16, 0.076, 0.072, 0.052, 6, 10);
        B.carbon.addSphere( cabW * 0.26, cabFloorY + 0.16 + seatBackH * 0.82, zCtr + len * 0.16, 0.076, 0.072, 0.052, 6, 10);
      }
    }

    if (isNpc) {
      if (!buckets.taillight) {
        // Fallback sleek sculpted LED taillights & headlights for GLB models whose lights were merged into body material (e.g. Aventador)
        for (const s of [-1, 1]) {
          B.taillight.addSphere(s * (maxX * 0.66), maxY * 0.58, maxZ - 0.04, 0.22, 0.045, 0.035, 6, 10);
          B.headlight.addSphere(s * (maxX * 0.66), maxY * 0.48, minZ + 0.08, 0.18, 0.040, 0.040, 6, 10);
        }
      }
      if (buckets.taillight) {
        // Place sleek flush turn-signal pills directly at the exact outer taillight corners (ZERO floating boxes behind curved bumpers!)
        const tpBytes = decodeB64(buckets.taillight.p);
        const tp = new Int16Array(tpBytes.buffer, tpBytes.byteOffset, tpBytes.byteLength >> 1);
        let txMax = 0.65, tySum = 0, tzMax = maxZ - 0.12, tCnt = 0;
        for (let v = 0; v < (tp.length / 3 | 0); v++) {
          const ax = Math.abs(tp[v * 3] * 0.001), ay = tp[v * 3 + 1] * 0.001, az = tp[v * 3 + 2] * 0.001;
          if (az > maxZ - 0.55 && ay < maxY * 0.78) {
            if (ax > txMax) txMax = ax;
            if (az > tzMax) tzMax = az;
            tySum += ay; tCnt++;
          }
        }
        const sigX = Math.min(maxX * 0.86, txMax * 0.92);
        const sigY = tCnt > 0 ? (tySum / tCnt) : 0.76;
        const sigZ = Math.min(maxZ - 0.02, tzMax + 0.006);
        B.turnLeft.addSphere(-sigX, sigY, sigZ, 0.075, 0.032, 0.022, 6, 10);
        B.turnRight.addSphere(sigX, sigY, sigZ, 0.075, 0.032, 0.022, 6, 10);
      }
    }
    return finalizeBucket(gl, B);
  }

  function buildPlayerCar(gl, spec) {
    if (window.TRCarModels && window.TRCarModels[spec.id]) {
      return buildFromPackedCar(gl, window.TRCarModels[spec.id], false, spec.id);
    }
    const B = makeBucket();
    const hw = spec.halfW;
    const rh = spec.roofH;
    const dl = spec.deckLen;

    // 1. Multi-Section Sculpted Fastback Saloon Body (muscular fenders, tapered nose, defined shoulder line & ducktail!)
    B.paint.addSmoothLoft([
      { z: -dl - 0.04, pts: roundedCarProfile(hw * 0.72, 0.24, 0.56, 0.60, 0.14, 0.03) },
      { z: -dl + 0.16, pts: roundedCarProfile(hw * 0.90, 0.20, 0.68, 0.73, 0.16, 0.04) },
      { z: -dl + 0.55, pts: roundedCarProfile(hw * 1.00, 0.19, 0.80, 0.86, 0.18, 0.05) },
      { z: -1.16,      pts: roundedCarProfile(hw * 1.01, 0.19, 0.92, 0.96, 0.15, 0.04) },
      { z: -0.42,      pts: roundedCarProfile(hw * 1.00, 0.19, 0.96, rh,   0.26, 0.05) },
      { z:  0.80,      pts: roundedCarProfile(hw * 1.00, 0.19, 0.98, rh,   0.26, 0.05) },
      { z:  1.62,      pts: roundedCarProfile(hw * 1.02, 0.20, 0.98, 1.05, 0.17, 0.04) },
      { z:  dl - 0.22, pts: roundedCarProfile(hw * 0.96, 0.24, 0.94, 0.98, 0.13, 0.03) },
      { z:  dl + 0.02, pts: roundedCarProfile(hw * 0.84, 0.28, 0.84, 0.88, 0.12, 0.02) }
    ], true, true);

    // Sculpted Tapered Hood Power-Dome Ridges (using smooth tapered cylinders, zero cubes!)
    for (const s of [-1, 1]) {
      B.paint.addCylinder([s * 0.22, 0.82, -dl + 0.28], [s * 0.30, 0.92, -1.08], 0.036, 0.048, 10, true);
      // Curved Semicircular Wheel-Arch Fender Flares + Inner Rubber Splash Liners!
      for (const wz of [-1.44, 1.44]) {
        const archSegs = 7;
        for (let k = 0; k < archSegs; k++) {
          const a0 = Math.PI * (0.06 + (k / archSegs) * 0.88);
          const a1 = Math.PI * (0.06 + ((k + 1) / archSegs) * 0.88);
          const rArch = 0.415;
          const p0 = [s * (hw + 0.015), 0.35 + Math.sin(a0) * rArch, wz - Math.cos(a0) * rArch];
          const p1 = [s * (hw + 0.015), 0.35 + Math.sin(a1) * rArch, wz - Math.cos(a1) * rArch];
          B.paint.addCylinder(p0, p1, 0.036, 0.036, 8, false);
          // Matte rubber inner fender liner tucked right inside the wheel arch!
          B.rubber.addCylinder([s * (hw - 0.01), p0[1] - 0.015, p0[2]], [s * (hw - 0.01), p1[1] - 0.015, p1[2]], 0.028, 0.028, 6, false);
        }
      }
      // Sculpted Fender Aero Extractor Vent (ellipsoid scoop + chrome blade)
      B.carbon.addSphere(s * (hw + 0.005), 0.64, -0.96, 0.022, 0.072, 0.042, 6, 10);
      B.chrome.addCylinder([s * (hw + 0.018), 0.59, -0.96], [s * (hw + 0.018), 0.69, -0.96], 0.009, 0.009, 6, true);
    }

    // 2. Flush-Fit Curved Reflective Glass Greenhouse + Panoramic Sunroof + Rubber Weatherstrips + Sculpted Shark-Fin!
    B.glass.addSmoothLoft([
      { z: -1.10, pts: [[-hw * 0.76, 0.94], [hw * 0.76, 0.94], [hw * 0.65, rh - 0.02], [-hw * 0.65, rh - 0.02]] },
      { z: -0.40, pts: [[-hw * 0.84, 0.96], [hw * 0.84, 0.96], [hw * 0.70, rh - 0.01], [-hw * 0.70, rh - 0.01]] },
      { z:  0.78, pts: [[-hw * 0.83, 0.98], [hw * 0.83, 0.98], [hw * 0.69, rh - 0.01], [-hw * 0.69, rh - 0.01]] },
      { z:  1.62, pts: [[-hw * 0.77, 0.96], [hw * 0.77, 0.96], [hw * 0.64, 1.03], [-hw * 0.64, 1.03]] }
    ], true, true);
    // Curved Glass Panoramic Sunroof + Rubber Perimeter Seal + Tapered Aerodynamic Shark-Fin Antenna!
    B.glass.addSmoothLoft([
      { z: -0.34, pts: [[-hw * 0.54, rh - 0.002], [hw * 0.54, rh - 0.002], [hw * 0.52, rh + 0.012], [-hw * 0.52, rh + 0.012]] },
      { z:  0.60, pts: [[-hw * 0.54, rh - 0.002], [hw * 0.54, rh - 0.002], [hw * 0.52, rh + 0.012], [-hw * 0.52, rh + 0.012]] }
    ], true, true);
    B.paint.addSmoothLoft([
      { z: 0.60, pts: [[-0.016, rh], [0.016, rh], [0.006, rh + 0.014], [-0.006, rh + 0.014]] },
      { z: 0.74, pts: [[-0.022, rh], [0.022, rh], [0.008, rh + 0.072], [-0.008, rh + 0.072]] },
      { z: 0.82, pts: [[-0.014, rh], [0.014, rh], [0.005, rh + 0.056], [-0.005, rh + 0.056]] }
    ], true, true);
    // Rubber Windshield & Window Weatherstrip Seals + Pillars + Chrome Beltline + Rubber Wipers!
    for (const s of [-1, 1]) {
      B.rubber.addCylinder([s * (hw * 0.80), 0.96, -1.06], [s * (hw * 0.68), rh - 0.01, -0.40], 0.018, 0.016, 8); // A-pillar rubber seal
      B.rubber.addCylinder([s * (hw * 0.80), 0.97,  0.16], [s * (hw * 0.71), rh - 0.01,  0.16], 0.028, 0.026, 8); // B-pillar rubber mullion
      B.rubber.addCylinder([s * (hw * 0.78), 0.98,  0.96], [s * (hw * 0.69), rh - 0.02,  0.88], 0.026, 0.024, 8); // C-pillar seal
      B.rubber.addCylinder([s * (hw * 0.56), rh + 0.004, -0.36], [s * (hw * 0.56), rh + 0.004, 0.64], 0.012, 0.012, 6); // Roof rubber drip rail
      B.chrome.addCylinder([s * (hw * 0.84), 0.96, -0.58], [s * (hw * 0.83), 0.98, 1.05], 0.011, 0.011, 6); // Chrome beltline
    }
    B.rubber.addCylinder([-0.46, 0.955, -1.06], [0.04, 0.965, -1.02], 0.011, 0.010, 6); // Rubber wiper blade L
    B.rubber.addCylinder([ 0.06, 0.955, -1.06], [0.54, 0.965, -1.02], 0.011, 0.010, 6); // Rubber wiper blade R

    // 3. Sculpted Curved Front Splitter (Carbon + Lower Rubber Scrape Lip), Rounded Corner Ducts & Brand Grille!
    B.carbon.addSmoothLoft([
      { z: -dl - 0.08, pts: [[-hw * 0.74, 0.195], [hw * 0.74, 0.195], [hw * 0.70, 0.228], [-hw * 0.70, 0.228]] },
      { z: -dl + 0.14, pts: [[-hw * 0.94, 0.190], [hw * 0.94, 0.190], [hw * 0.90, 0.228], [-hw * 0.90, 0.228]] }
    ], true, true);
    B.rubber.addCylinder([-hw * 0.74, 0.184, -dl - 0.06], [hw * 0.74, 0.184, -dl - 0.06], 0.014, 0.014, 8, true); // Lower rubber chin lip
    B.carbon.addCylinder([-hw * 0.46, 0.31, -dl + 0.01], [hw * 0.46, 0.31, -dl + 0.01], 0.065, 0.065, 10, true); // Lower intercooler intake
    for (const s of [-1, 1]) {
      // Sculpted rounded corner intake ducts & curved aero dive-plane canards
      B.carbon.addSphere(s * (hw * 0.66), 0.36, -dl + 0.06, 0.18, 0.10, 0.08, 7, 10);
      B.trim.addCylinder([s * (hw * 0.50), 0.36, -dl - 0.01], [s * (hw * 0.80), 0.37, -dl + 0.05], 0.014, 0.012, 8, true);
      B.carbon.addCylinder([s * (hw * 0.94), 0.24, -dl + 0.12], [s * (hw * 0.98), 0.30, -dl + 0.32], 0.018, 0.010, 6, true);
    }
    // Signature Sculpted Brand Grilles (rounded ellipsoids & vertical chrome bars, zero blocky boxes!)
    if (spec.id === 'bavaria-m340i' || spec.id === 'affalterbach-m5cs') {
      for (const s of [-1, 1]) {
        B.carbon.addSphere(s * 0.21, 0.55, -dl - 0.01, 0.17, 0.115, 0.04, 7, 12);
        B.trim.addCylinder([s * 0.08, 0.64, -dl - 0.03], [s * 0.35, 0.62, -dl - 0.02], 0.014, 0.014, 8, true);
        B.trim.addCylinder([s * 0.08, 0.46, -dl - 0.03], [s * 0.34, 0.47, -dl - 0.02], 0.014, 0.014, 8, true);
      }
    } else if (spec.id === 'modena-giulia') {
      B.carbon.addSmoothLoft([
        { z: -dl - 0.035, pts: [[0, 0.37], [0.16, 0.64], [-0.16, 0.64]] },
        { z: -dl + 0.02,  pts: [[0, 0.39], [0.18, 0.66], [-0.18, 0.66]] }
      ], true, true);
      B.trim.addCylinder([-0.17, 0.65, -dl - 0.035], [0, 0.37, -dl - 0.04], 0.014, 0.014, 8);
      B.trim.addCylinder([ 0.17, 0.65, -dl - 0.035], [0, 0.37, -dl - 0.04], 0.014, 0.014, 8);
    } else {
      B.carbon.addSphere(0, 0.54, -dl - 0.005, 0.44, 0.12, 0.045, 7, 14);
      for (let gx = -0.32; gx <= 0.33; gx += 0.108) {
        B.chrome.addCylinder([gx, 0.45, -dl - 0.035], [gx, 0.63, -dl - 0.035], 0.009, 0.009, 6, true);
      }
    }
    B.chrome.addCylinder([0, 0.72, -dl + 0.10], [0, 0.74, -dl + 0.10], 0.042, 0.042, 12, true); // Round hood badge

    // 4. Sculpted Teardrop Side Mirrors (with Reflective Glass Faces!), Flush Pull Handles, Glass Headlights & OLED Taillights!
    for (const s of [-1, 1]) {
      // Carbon & rubber side skirt sill
      B.carbon.addCylinder([s * (hw * 0.99), 0.21, -dl * 0.62], [s * (hw * 0.99), 0.21, dl * 0.62], 0.038, 0.038, 8, true);
      B.rubber.addCylinder([s * (hw * 0.99), 0.185, -dl * 0.60], [s * (hw * 0.99), 0.185, dl * 0.60], 0.018, 0.018, 6, true);
      // Aerodynamic Teardrop Side Mirror + Curved Stalk + Reflective Glass Mirror Face + Amber LED Strip!
      B.paint.addCylinder([s * (hw - 0.01), 0.97, -0.52], [s * (hw + 0.11), 1.03, -0.50], 0.018, 0.022, 8);
      B.paint.addSphere(s * (hw + 0.14), 1.045, -0.50, 0.095, 0.052, 0.068, 7, 12);
      B.glass.addSphere(s * (hw + 0.14), 1.045, -0.445, 0.076, 0.038, 0.014, 6, 10); // Real reflective mirror glass!
      B.amber.addCylinder([s * (hw + 0.08), 1.045, -0.562], [s * (hw + 0.21), 1.048, -0.548], 0.008, 0.007, 6, true);
      // Sculpted rounded door pull handles
      B.chrome.addCylinder([s * (hw + 0.016), 0.89, -0.12], [s * (hw + 0.016), 0.89, 0.04], 0.014, 0.014, 8, true);
      B.chrome.addCylinder([s * (hw + 0.016), 0.89,  0.66], [s * (hw + 0.016), 0.89, 0.82], 0.014, 0.014, 8, true);
      // Multi-Element Headlights: Twin Round Projector Lenses + Curved DRL Blade + Clear Outer Glass Lens Cover!
      B.headlight.addSphere(s * (hw * 0.56), 0.665, -dl + 0.06, 0.042, 0.038, 0.035, 6, 10);
      B.headlight.addSphere(s * (hw * 0.72), 0.672, -dl + 0.09, 0.042, 0.038, 0.035, 6, 10);
      B.headlight.addCylinder([s * (hw * 0.48), 0.715, -dl + 0.04], [s * (hw * 0.84), 0.725, -dl + 0.15], 0.012, 0.010, 8, true);
      B.glass.addSphere(s * (hw * 0.66), 0.68, -dl + 0.065, 0.22, 0.068, 0.065, 7, 12); // Clear reflective glass headlight cover!
      B.amber.addSphere(s * (hw * 0.90), 0.66, -dl + 0.19, 0.022, 0.032, 0.055, 5, 8);
      // Sculpted Curved 3D OLED Taillights + Smoked Glass Lens Cover!
      B.taillight.addCylinder([s * (hw * 0.42), 0.825, dl + 0.005], [s * (hw * 0.88), 0.835, dl - 0.05], 0.024, 0.022, 8, true);
      B.taillight.addCylinder([s * (hw * 0.48), 0.785, dl + 0.005], [s * (hw * 0.84), 0.792, dl - 0.04], 0.014, 0.012, 8, true);
      B.glass.addSphere(s * (hw * 0.66), 0.81, dl - 0.01, 0.25, 0.062, 0.048, 7, 12); // Smoked glass taillight lens!
      B.led.addCylinder([s * (hw * 0.95), 0.195, -dl * 0.56], [s * (hw * 0.95), 0.195, dl * 0.56], 0.009, 0.009, 6, true);
    }
    B.taillight.addCylinder([-hw * 0.43, 0.825, dl + 0.008], [hw * 0.43, 0.825, dl + 0.008], 0.013, 0.013, 8, true); // Full-width LED bar
    B.taillight.addCylinder([-0.24, 1.06, 1.60], [0.24, 1.06, 1.60], 0.011, 0.011, 6, true); // High-mount 3rd brake light

    // 5. Sculpted Curved Rear Diffuser, Tapered Strakes, Airfoil Spoiler & Quad/Dual Exhausts!
    B.carbon.addSmoothLoft([
      { z: dl - 0.18, pts: [[-hw * 0.84, 0.20], [hw * 0.84, 0.20], [hw * 0.80, 0.36], [-hw * 0.80, 0.36]] },
      { z: dl + 0.04, pts: [[-hw * 0.76, 0.22], [hw * 0.76, 0.22], [hw * 0.72, 0.35], [-hw * 0.72, 0.35]] }
    ], true, true);
    for (const fx of [-0.30, -0.10, 0.10, 0.30]) {
      B.carbon.addCylinder([fx, 0.21, dl - 0.02], [fx, 0.31, dl + 0.06], 0.012, 0.008, 6, true);
    }
    B.whitePlate.addBox(0, 0.56, dl + 0.02, 0.46, 0.11, 0.02, 0.004);
    B.chrome.addCylinder([0, 0.74, dl + 0.02], [0, 0.74, dl + 0.04], 0.038, 0.038, 12, true);

    // Sculpted Curved Airfoil GT Wing / Carbon Ducktail Lip (using smooth lofted airfoil, zero boxy slabs!)
    if (spec.spoiler === 'wing') {
      B.carbon.addSmoothLoft([
        { z: dl - 0.34, pts: [[-hw * 0.88, 1.13], [hw * 0.88, 1.13], [hw * 0.86, 1.155], [-hw * 0.86, 1.155]] },
        { z: dl - 0.12, pts: [[-hw * 0.88, 1.15], [hw * 0.88, 1.15], [hw * 0.86, 1.168], [-hw * 0.86, 1.168]] }
      ], true, true);
      for (const s of [-1, 1]) {
        B.carbon.addSphere(s * (hw * 0.88), 1.14, dl - 0.23, 0.014, 0.065, 0.135, 6, 10); // Rounded wing endplates
        B.carbon.addCylinder([s * 0.48, 0.94, dl - 0.20], [s * 0.52, 1.14, dl - 0.24], 0.024, 0.018, 8); // Swan-neck struts
      }
    } else if (spec.spoiler === 'carbon') {
      B.carbon.addCylinder([-hw * 0.78, 0.99, dl - 0.14], [hw * 0.78, 0.99, dl - 0.14], 0.028, 0.028, 10, true);
    } else {
      B.trim.addCylinder([-hw * 0.74, 0.97, dl - 0.12], [hw * 0.74, 0.97, dl - 0.12], 0.020, 0.020, 10, true);
    }

    const exList = spec.exhaust === 'quad' ? [-0.64, -0.49, 0.49, 0.64] : [-0.58, 0.58];
    for (const ex of exList) {
      B.chrome.addCylinder([ex, 0.26, dl - 0.12], [ex, 0.26, dl + 0.08], 0.048, 0.050, 10, true);
      B.carbon.addCylinder([ex, 0.26, dl + 0.05], [ex, 0.26, dl + 0.085], 0.036, 0.036, 8, true);
    }

    // Rounded Sculpted Performance Brake Calipers visible inside all 4 wheels!
    for (const wz of [-1.44, 1.44]) {
      for (const s of [-1, 1]) {
        B.trim.addSphere(s * (hw - 0.09), 0.38, wz + (wz < 0 ? 0.14 : -0.14), 0.028, 0.068, 0.044, 6, 10);
      }
    }

    addCarMicroDetails(B, dl, 0.56, 0.72, hw, -1.06, 0.94);
    addVehicleWheels(B, hw - 0.01, 0.35, 0.27, [-1.44, 1.44], false, true);
    return finalizeBucket(gl, B);
  }

  // ---------------- 1st-Person Luxury Sports Saloon Cockpit (Curved Lofts, Turbine Vents, Glass Mirrors & Rubber Trim!) ----------------
  function buildCarCockpit(gl, spec) {
    const B = makeBucket();
    B.mirrorScreen = new Builder();
    const hw = spec.halfW;
    const dl = spec.deckLen;
    const drvX = -0.34; // Left-hand-drive Autobahn cockpit

    // 1. Sculpted Double-Coat Metallic Hood + Tapered Power-Dome Ridges + Rubber Wipers + Teardrop Glass Mirrors!
    B.paint.addSmoothLoft([
      { z: -dl + 0.08, pts: [[-hw * 0.82, 0.66], [hw * 0.82, 0.66], [hw * 0.74, 0.74], [-hw * 0.74, 0.74]] },
      { z: -1.45,      pts: [[-hw * 0.92, 0.78], [hw * 0.92, 0.78], [hw * 0.80, 0.90], [-hw * 0.80, 0.90]] },
      { z: -0.84,      pts: [[-hw * 0.96, 0.86], [hw * 0.96, 0.86], [hw * 0.84, 0.95], [-hw * 0.84, 0.95]] }
    ], true, true);

    // 1B. FULL SEALED 1ST-PERSON CABIN TUB: Solid Floor Pan, Front Firewall, Lower Knee-Bolster & Full Sculpted Doors!
    // (Completely eliminates any gap showing the road underneath the car or beside the doors!)
    B.rubber.addSmoothLoft([
      { z: -1.22, pts: [[-hw * 1.02, 0.22], [hw * 1.02, 0.22], [hw * 1.02, 0.36], [-hw * 1.02, 0.36]] },
      { z:  0.72, pts: [[-hw * 1.02, 0.22], [hw * 1.02, 0.22], [hw * 1.02, 0.36], [-hw * 1.02, 0.36]] }
    ], true, true);
    // Angled Front Firewall Bulkhead (seals floor y=0.30 all the way up into the hood/dashboard y=0.92)
    B.carbon.addSmoothLoft([
      { z: -1.14, pts: [[-hw * 0.98, 0.28], [hw * 0.98, 0.28], [hw * 0.96, 0.91], [-hw * 0.96, 0.91]] },
      { z: -0.88, pts: [[-hw * 0.98, 0.28], [hw * 0.98, 0.28], [hw * 0.96, 0.91], [-hw * 0.96, 0.91]] }
    ], true, true);
    // Lower Dashboard Knee-Bolster Undershield (seals under the dash from y=0.60 to 0.76 behind z=-0.63)
    B.carbon.addSmoothLoft([
      { z: -0.90, pts: [[-hw * 0.94, 0.58], [hw * 0.94, 0.58], [hw * 0.92, 0.76], [-hw * 0.92, 0.76]] },
      { z: -0.63, pts: [[-hw * 0.90, 0.62], [hw * 0.90, 0.62], [hw * 0.88, 0.76], [-hw * 0.88, 0.76]] }
    ], true, true);
    // Brushed Aluminum Sport Pedals (Dead Pedal, Brake, Accelerator) in the driver footwell
    for (const [px, pw, ph] of [[drvX - 0.16, 0.055, 0.14], [drvX - 0.03, 0.068, 0.095], [drvX + 0.08, 0.048, 0.13]]) {
      B.chrome.addCylinder([px, 0.40, -0.86], [px, 0.40 + ph, -0.90], pw * 0.48, pw * 0.46, 8, true);
    }

    for (const s of [-1, 1]) {
      B.paint.addCylinder([s * 0.24, 0.86, -1.85], [s * 0.30, 0.94, -0.98], 0.032, 0.042, 10, true);
      // Full-Height Solid Sculpted Door Panel & Rocker Sill (seals floor y=0.26 up to window beltline y=0.90, front fender z=-1.10 to behind seat z=+0.68!)
      const xIn = s * (hw * 0.84);
      const xOut = s * (hw * 1.03);
      const xLo = s < 0 ? xOut : xIn;
      const xHi = s < 0 ? xIn : xOut;
      B.carbon.addSmoothLoft([
        { z: -1.10, pts: [[xLo, 0.26], [xHi, 0.26], [xHi, 0.90], [xLo, 0.90]] },
        { z: -0.58, pts: [[xLo, 0.26], [xHi, 0.26], [xHi, 0.90], [xLo, 0.90]] },
        { z:  0.68, pts: [[xLo, 0.26], [xHi, 0.26], [xHi, 0.90], [xLo, 0.90]] }
      ], true, true);
      // Painted Exterior Door Skin Beltline & Mirror Corner Gusset (closes any crack beside A-pillar & exterior mirror!)
      B.paint.addSmoothLoft([
        { z: -1.04, pts: [[xLo, 0.84], [xHi, 0.84], [xHi, 0.94], [xLo, 0.94]] },
        { z: -0.56, pts: [[xLo, 0.84], [xHi, 0.84], [xHi, 0.93], [xLo, 0.93]] }
      ], true, true);
      // Sculpted Multi-Contour Door Armrest, Window-Switch Panel, Chrome Door Pull & Burmester Speaker Grille!
      B.rubber.addCylinder([s * (hw * 0.80), 0.67, -0.62], [s * (hw * 0.80), 0.66, 0.28], 0.052, 0.052, 12, true);
      B.carbon.addCylinder([s * (hw * 0.78), 0.70, -0.58], [s * (hw * 0.78), 0.69, -0.22], 0.022, 0.022, 10, true); // Diagonal grab handle
      B.chrome.addCylinder([s * (hw * 0.82), 0.79, -0.46], [s * (hw * 0.82), 0.79, -0.30], 0.013, 0.013, 10, true); // Brushed alloy door release pull
      if (s < 0) {
        // Driver-side backlit window & mirror control switches!
        for (let sw = 0; sw < 4; sw++) {
          B.chrome.addBox(s * (hw * 0.79), 0.715, -0.50 + sw * 0.032, 0.022, 0.010, 0.018, 0.002);
          B.led.addBox(   s * (hw * 0.78), 0.720, -0.50 + sw * 0.032, 0.010, 0.003, 0.008, 0.001);
        }
      }
      // Burmester / B&O Circular Metallic Speaker Grille + Chrome Ring + A-Pillar Tweeter Pod!
      B.chrome.addCylinder([s * (hw * 0.838), 0.52, -0.60], [s * (hw * 0.816), 0.52, -0.60], 0.074, 0.074, 18, true);
      B.carbon.addCylinder([s * (hw * 0.818), 0.52, -0.60], [s * (hw * 0.810), 0.52, -0.60], 0.060, 0.060, 16, true);
      B.chrome.addSphere(s * (hw * 0.82), 0.96, -0.82, 0.022, 0.022, 0.022, 8, 10); // A-pillar tweeter pod!
      // B-Pillar behind the seats so wide FOV never peeks out rear side gaps
      B.carbon.addCylinder([s * (hw * 0.86), 0.86, 0.44], [s * (hw * 0.70), spec.roofH - 0.03, 0.42], 0.055, 0.048, 10, true);

      // Sleek Sculpted Aerodynamic Wing Mirrors (Flush Sail Mount + Tapered Stalk + Curved Painted Housing + Recessed Carbon Bezel + Live 3D Mirror Glass!)
      const mBaseX = s * (hw * 0.88);
      const mOutX  = s * (hw + 0.13);
      const mY     = 0.975;
      const mZ     = -0.60;
      // Flush black sail-panel mount + sculpted aero arm
      const sbLo = Math.min(mBaseX - s * 0.01, mBaseX + s * 0.04);
      const sbHi = Math.max(mBaseX - s * 0.01, mBaseX + s * 0.04);
      B.carbon.addSmoothLoft([
        { z: -0.68, pts: [[sbLo, 0.90], [sbHi, 0.90], [sbHi, 0.98], [sbLo, 0.98]] },
        { z: -0.56, pts: [[sbLo, 0.91], [sbHi, 0.91], [sbHi, 0.96], [sbLo, 0.96]] }
      ], true, true);
      B.carbon.addCylinder([mBaseX + s * 0.01, 0.945, mZ], [mOutX - s * 0.04, mY - 0.005, mZ + 0.01], 0.018, 0.014, 10, true);
      // Aerodynamic Swept Painted Wing-Mirror Cap (smooth lofted housing, zero egg spheres!)
      const xInM = s < 0 ? (mOutX - 0.088) : (mOutX - 0.068);
      const xOuM = s < 0 ? (mOutX + 0.068) : (mOutX + 0.088);
      B.paint.addSmoothLoft([
        { z: mZ - 0.072, pts: [[xInM + 0.022, mY - 0.022], [xOuM - 0.022, mY - 0.022], [xOuM - 0.028, mY + 0.026], [xInM + 0.028, mY + 0.026]] },
        { z: mZ - 0.018, pts: [[xInM, mY - 0.042], [xOuM, mY - 0.042], [xOuM - 0.008, mY + 0.044], [xInM + 0.008, mY + 0.044]] },
        { z: mZ + 0.018, pts: [[xInM + 0.004, mY - 0.040], [xOuM - 0.004, mY - 0.040], [xOuM - 0.010, mY + 0.042], [xInM + 0.010, mY + 0.042]] }
      ], true, true);
      // Recessed Matte-Black Inner Mirror Bezel Trim
      B.carbon.addSmoothLoft([
        { z: mZ + 0.014, pts: [[xInM + 0.006, mY - 0.038], [xOuM - 0.006, mY - 0.038], [xOuM - 0.012, mY + 0.040], [xInM + 0.012, mY + 0.040]] },
        { z: mZ + 0.024, pts: [[xInM + 0.010, mY - 0.035], [xOuM - 0.010, mY - 0.035], [xOuM - 0.014, mY + 0.037], [xInM + 0.014, mY + 0.037]] }
      ], true, true);
      // Flush Live 3D Rear-Camera Mirror Glass tucked neatly inside the bezel (angled slightly inward toward driver!)
      {
        const gx0 = xInM + 0.014, gx1 = xOuM - 0.014;
        const gy0 = mY - 0.031, gy1 = mY + 0.033;
        const gzIn = mZ + 0.027, gzOut = mZ + 0.021;
        const gz0 = s < 0 ? gzOut : gzIn;
        const gz1 = s < 0 ? gzIn : gzOut;
        const i0 = B.mirrorScreen.pushVert(gx0, gy0, gz0, -s * 0.14, 0, 0.99, 1.0, 1.0);
        const i1 = B.mirrorScreen.pushVert(gx1, gy0, gz1, -s * 0.14, 0, 0.99, 0.0, 1.0);
        const i2 = B.mirrorScreen.pushVert(gx1, gy1, gz1, -s * 0.14, 0, 0.99, 0.0, 0.0);
        const i3 = B.mirrorScreen.pushVert(gx0, gy1, gz0, -s * 0.14, 0, 0.99, 1.0, 0.0);
        B.mirrorScreen.addTri(i0, i1, i2); B.mirrorScreen.addTri(i0, i2, i3);
      }
      // Sculpted Curved Door Bolsters, Rubber Window Seals & Ambient LED Strip
      B.carbon.addCylinder([s * (hw * 0.87), 0.84, -0.82], [s * (hw * 0.87), 0.83, 0.44], 0.068, 0.068, 10, true);
      B.rubber.addCylinder([s * (hw * 0.86), 0.90, -0.80], [s * (hw * 0.86), 0.89, 0.44], 0.018, 0.018, 8, true); // Door rubber weatherstrip
      B.led.addCylinder(   [s * (hw * 0.83), 0.855, -0.74], [s * (hw * 0.83), 0.845, 0.30], 0.007, 0.007, 6, true);
    }
    B.rubber.addCylinder([-0.52, 0.955, -0.98], [-0.02, 0.965, -0.95], 0.010, 0.010, 6); // Rubber wiper L
    B.rubber.addCylinder([ 0.04, 0.955, -0.98], [ 0.54, 0.965, -0.95], 0.010, 0.010, 6); // Rubber wiper R

    // 2. Sculpted A-Pillars, Curved Headliner Header, Full-Width Solid Roof Panel, Sun Visors & LIVE 3D Interior Rearview Mirror!
    const roofY = Math.max(1.52, spec.roofH + 0.14); // Generous panoramic windshield opening + full headroom for seat height slider!
    const mirTopY = roofY - 0.10;
    for (const s of [-1, 1]) {
      B.carbon.addCylinder([s * (hw * 0.84), 0.92, -0.88], [s * (hw * 0.72), roofY - 0.03, -0.34], 0.040, 0.036, 10);
      B.rubber.addCylinder([s * (hw * 0.81), 0.92, -0.87], [s * (hw * 0.69), roofY - 0.03, -0.33], 0.014, 0.014, 6);
      // Folded Alcantara Sun Visor tucked cleanly against the headliner!
      const vxLo = s < 0 ? -0.56 : 0.14, vxHi = s < 0 ? -0.14 : 0.56;
      B.rubber.addSmoothLoft([
        { z: -0.34, pts: [[vxLo, roofY - 0.055], [vxHi, roofY - 0.055], [vxHi, roofY - 0.032], [vxLo, roofY - 0.032]] },
        { z: -0.18, pts: [[vxLo, roofY - 0.042], [vxHi, roofY - 0.042], [vxHi, roofY - 0.022], [vxLo, roofY - 0.022]] }
      ], true, true);
    }
    B.carbon.addCylinder([-hw * 0.76, roofY - 0.03, -0.34], [hw * 0.76, roofY - 0.03, -0.34], 0.052, 0.052, 10, true);
    // Wide Solid Curved Roof Headliner sealing from windshield header z=-0.36 all the way behind driver z=+0.70!
    B.carbon.addSmoothLoft([
      { z: -0.36, pts: [[-hw * 0.82, roofY - 0.03], [hw * 0.82, roofY - 0.03], [hw * 0.78, roofY + 0.05], [-hw * 0.78, roofY + 0.05]] },
      { z:  0.70, pts: [[-hw * 0.84, roofY - 0.02], [hw * 0.84, roofY - 0.02], [hw * 0.80, roofY + 0.06], [-hw * 0.80, roofY + 0.06]] }
    ], true, true);
    B.carbon.addSphere(0, roofY - 0.065, -0.40, 0.095, 0.026, 0.045, 6, 10);
    B.carbon.addCylinder([0, roofY - 0.06, -0.42], [-0.02, mirTopY + 0.02, -0.48], 0.010, 0.010, 6);
    // Sleek Frameless Interior Rearview Mirror Housing + Live 3D Mirror Screen (positioned clearly in top-center windshield!)
    B.carbon.addSmoothLoft([
      { z: -0.505, pts: [[-0.145, mirTopY - 0.038], [0.105, mirTopY - 0.038], [0.105, mirTopY + 0.038], [-0.145, mirTopY + 0.038]] },
      { z: -0.482, pts: [[-0.140, mirTopY - 0.036], [0.100, mirTopY - 0.036], [0.100, mirTopY + 0.036], [-0.140, mirTopY + 0.036]] }
    ], true, true);
    {
      const mx0 = -0.134, mx1 = 0.094, my0 = mirTopY - 0.031, my1 = mirTopY + 0.031, mz = -0.478;
      const i0 = B.mirrorScreen.pushVert(mx0, my0, mz, 0, 0, 1, 1.0, 1.0);
      const i1 = B.mirrorScreen.pushVert(mx1, my0, mz, 0, 0, 1, 0.0, 1.0);
      const i2 = B.mirrorScreen.pushVert(mx1, my1, mz, 0, 0, 1, 0.0, 0.0);
      const i3 = B.mirrorScreen.pushVert(mx0, my1, mz, 0, 0, 1, 1.0, 0.0);
      B.mirrorScreen.addTri(i0, i1, i2); B.mirrorScreen.addTri(i0, i2, i3);
    }

    // 3. REAL 3D PER-CAR SCULPTED PBR DASHBOARD MODEL (5 Unique Real GLB Dashboards — Porsche GT3, AMG G63, Ferrari 550, Xiaomi YU7, Xiaomi SU7!)
    const packedDash = window.TRCockpitModels && window.TRCockpitModels[spec.id];
    if (packedDash && packedDash.b) {
      for (const dk of Object.keys(packedDash.b)) {
        const target = B[dk];
        if (!target) continue;
        const src = packedDash.b[dk];
        const pBytes = decodeB64(src.p);
        const nBytes = decodeB64(src.n);
        const iBytes = decodeB64(src.i);
        const p = new Int16Array(pBytes.buffer, pBytes.byteOffset, pBytes.byteLength >> 1);
        const n = new Int8Array(nBytes.buffer, nBytes.byteOffset, nBytes.byteLength);
        const idx = src.i32
          ? new Uint32Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 2)
          : new Uint16Array(iBytes.buffer, iBytes.byteOffset, iBytes.byteLength >> 1);
        const baseV = target.pos.length / 3;
        const vCount = (p.length / 3) | 0;
        for (let v = 0; v < vCount; v++) {
          const px = p[v * 3] * 0.001, py = p[v * 3 + 1] * 0.001, pz = p[v * 3 + 2] * 0.001;
          target.pushVert(px, py, pz, n[v * 3] / 127, n[v * 3 + 1] / 127, n[v * 3 + 2] / 127, px * 0.5 + 0.5, py * 0.5 + 0.5);
        }
        for (let t = 0; t < idx.length; t++) target.idx.push(baseV + idx[t]);
      }
      // Subtle matte-black lower dash backing skirt so zero light leaks beneath the imported 3D dashboard
      B.rubber.addSmoothLoft([
        { z: -0.96, pts: [[-hw * 0.86, 0.70], [hw * 0.86, 0.70], [hw * 0.84, 0.88], [-hw * 0.84, 0.88]] },
        { z: -0.66, pts: [[-hw * 0.84, 0.72], [hw * 0.84, 0.72], [hw * 0.82, 0.85], [-hw * 0.82, 0.85]] }
      ], true, true);
    } else {
      // Fallback sculpted luxury dashboard cowl
      B.carbon.addSmoothLoft([
        { z: -0.96, pts: [[-hw * 0.86, 0.72], [hw * 0.86, 0.72], [hw * 0.84, 0.92], [0.22, 0.94], [-0.14, 0.94], [-hw * 0.84, 0.92]] },
        { z: -0.76, pts: [[-hw * 0.88, 0.70], [hw * 0.88, 0.70], [hw * 0.86, 0.92], [0.16, 0.93], [drvX + 0.22, 1.03], [drvX - 0.22, 1.03], [-hw * 0.86, 0.91]] },
        { z: -0.63, pts: [[-hw * 0.84, 0.74], [hw * 0.84, 0.74], [hw * 0.82, 0.88], [0.16, 0.88], [drvX + 0.20, 0.88], [drvX - 0.20, 0.88], [-hw * 0.82, 0.88]] }
      ], true, true);
    }
    // Sleek Curved Driver Gauge Cluster Binnacle Hood + Brushed Chrome Speedometer Bezel!
    for (let k = 0; k < 10; k++) {
      const a0 = Math.PI * (k / 10), a1 = Math.PI * ((k + 1) / 10);
      const rx = 0.20, ry = 0.055;
      B.carbon.addCylinder(
        [drvX - Math.cos(a0) * rx, 1.005 + Math.sin(a0) * ry, -0.655],
        [drvX - Math.cos(a1) * rx, 1.005 + Math.sin(a1) * ry, -0.655],
        0.024, 0.024, 10, false
      );
      B.chrome.addCylinder(
        [drvX - Math.cos(a0) * (rx - 0.012), 1.002 + Math.sin(a0) * (ry - 0.008), -0.625],
        [drvX - Math.cos(a1) * (rx - 0.012), 1.002 + Math.sin(a1) * (ry - 0.008), -0.625],
        0.006, 0.006, 8, false
      );
    }
    // Rounded Infotainment / Radio Floating Housing + Brushed Chrome Screen Bezel!
    B.carbon.addSmoothLoft([
      { z: -0.685, pts: [[-0.015, 0.885], [0.335, 0.885], [0.335, 1.045], [-0.015, 1.045]] },
      { z: -0.635, pts: [[-0.008, 0.892], [0.328, 0.892], [0.328, 1.038], [-0.008, 1.038]] }
    ], true, true);
    B.chrome.addCylinder([-0.008, 1.038, -0.624], [0.328, 1.038, -0.612], 0.005, 0.005, 8, true);
    B.chrome.addCylinder([-0.008, 0.892, -0.624], [0.328, 0.892, -0.612], 0.005, 0.005, 8, true);
    B.trim.addCylinder([-hw * 0.78, 0.875, -0.618], [hw * 0.78, 0.875, -0.618], 0.012, 0.012, 8, true);
    B.led.addCylinder( [-hw * 0.77, 0.860, -0.612], [hw * 0.77, 0.860, -0.612], 0.006, 0.006, 6, true);

    // 4 Mercedes/AMG Jet-Turbine AC Air Vents (Outer Knurled Chrome Ring + 6 Individual Angled Turbine Blades + Ambient LED Ring!)
    const ventPositions = [[-0.72, 0.895, 0.038], [0.06, 0.845, 0.032], [0.24, 0.845, 0.032], [0.68, 0.895, 0.038]];
    for (const [vx, vy, vr] of ventPositions) {
      B.chrome.addCylinder([vx, vy, -0.580], [vx, vy, -0.550], vr, vr * 0.96, 18, true);
      B.carbon.addCylinder([vx, vy, -0.554], [vx, vy, -0.546], vr * 0.82, vr * 0.82, 16, true);
      B.led.addCylinder(   [vx, vy, -0.550], [vx, vy, -0.545], vr * 0.85, vr * 0.85, 14, false);
      B.chrome.addSphere(vx, vy, -0.544, vr * 0.28, vr * 0.28, 0.012, 6, 10);
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2;
        B.chrome.addCylinder([vx, vy, -0.548], [vx + Math.cos(ang) * vr * 0.76, vy + Math.sin(ang) * vr * 0.76, -0.546], 0.0035, 0.0035, 6, true);
      }
    }

    // 4. Sculpted Curved Center Console Tunnel (sealed all the way down into the floor pan & back into padded armrest!), Knurled Dials, Red Start/Stop Button & Shifter!
    B.carbon.addSmoothLoft([
      { z: -0.92, pts: [[-0.08, 0.28], [0.32, 0.28], [0.30, 0.81], [-0.02, 0.81]] },
      { z: -0.34, pts: [[-0.08, 0.28], [0.32, 0.28], [0.28, 0.815], [-0.02, 0.815]] },
      { z:  0.02, pts: [[-0.08, 0.28], [0.32, 0.28], [0.26, 0.79], [-0.02, 0.79]] },
      { z:  0.58, pts: [[-0.08, 0.28], [0.32, 0.28], [0.26, 0.77], [-0.02, 0.77]] }
    ], true, true);
    // Physical Knurled Chrome Climate & Radio Volume Rotary Dials
    for (const kx of [0.03, 0.15, 0.27]) {
      B.chrome.addCylinder([kx, 0.785, -0.575], [kx, 0.785, -0.545], 0.018, 0.017, 12, true);
      B.rubber.addCylinder([kx, 0.785, -0.552], [kx, 0.785, -0.543], 0.016, 0.016, 10, true); // Rubberized grip ring
    }
    // Illuminated Red ENGINE START/STOP Button + Rounded Hazard Button
    B.chrome.addCylinder([-0.08, 0.855, -0.575], [-0.08, 0.855, -0.552], 0.019, 0.019, 12, true);
    B.taillight.addCylinder([-0.08, 0.855, -0.553], [-0.08, 0.855, -0.545], 0.014, 0.014, 12, true);
    B.taillight.addSphere(0.15, 0.845, -0.550, 0.016, 0.011, 0.008, 6, 8);

    // Sculpted Rubber Shifter Boot + Articulated Sports Gear Shifter (positioned clearly in lower-right cockpit view beneath the radio!)
    B.rubber.addCylinder([0.05, 0.845, -0.52], [0.05, 0.895, -0.53], 0.042, 0.020, 12, true); // Pleated rubber boot
    B.chrome.addCylinder([0.19, 0.815, -0.36], [0.19, 0.836, -0.36], 0.032, 0.030, 14, true); // iDrive / MMI dial
    B.rubber.addCylinder([0.19, 0.832, -0.36], [0.19, 0.840, -0.36], 0.024, 0.024, 14, true); // Rubberized touchpad top
    B.rubber.addCylinder([0.07, 0.810, -0.22], [0.07, 0.822, -0.22], 0.036, 0.036, 12, true); // Rubber cupholder liner 1
    B.rubber.addCylinder([0.18, 0.810, -0.22], [0.18, 0.822, -0.22], 0.036, 0.036, 12, true); // Rubber cupholder liner 2
    // Articulated Sports Gear Shifter Stalk & Ergonomic Knob (local origin at base pivot [0.05, 0.85, -0.52]!)
    const SH = makeBucket();
    SH.chrome.addCylinder([0, 0.02, 0], [0, 0.105, -0.020], 0.015, 0.017, 10);
    SH.carbon.addSphere(0, 0.122, -0.024, 0.028, 0.034, 0.030, 8, 12);
    SH.led.addSphere(   0, 0.152, -0.024, 0.014, 0.006, 0.014, 5, 8);
    // Steering column stalk + turn-signal & wiper wands (aligned to upright wheelPos y=0.888!)
    B.rubber.addCylinder([drvX, 0.888, -0.58], [drvX, 0.888, -0.46], 0.042, 0.036, 12);
    B.rubber.addCylinder([drvX - 0.03, 0.892, -0.50], [drvX - 0.15, 0.915, -0.49], 0.009, 0.011, 8, true); // Turn stalk
    B.rubber.addCylinder([drvX + 0.03, 0.892, -0.50], [drvX + 0.15, 0.915, -0.49], 0.009, 0.011, 8, true); // Wiper stalk

    // 5. DUAL-ZONE LIVE RETINA DISPLAYS (Right-side-up v: 0=bottom, 1=top; framed cleanly through the open upper window of the upright steering wheel!)
    const dW = 0.34, dH = 0.145;
    const dY = 0.968, dZ = -0.595;
    const hwD = dW * 0.5, hhD = dH * 0.5;
    {
      const p0 = [drvX - hwD, dY - hhD, dZ], p1 = [drvX + hwD, dY - hhD, dZ];
      const p2 = [drvX + hwD, dY + hhD, dZ], p3 = [drvX - hwD, dY + hhD, dZ];
      const i0 = B.screen.pushVert(p0[0], p0[1], p0[2], 0, 0, 1, 0.00, 0.0);
      const i1 = B.screen.pushVert(p1[0], p1[1], p1[2], 0, 0, 1, 0.50, 0.0);
      const i2 = B.screen.pushVert(p2[0], p2[1], p2[2], 0, 0, 1, 0.50, 1.0);
      const i3 = B.screen.pushVert(p3[0], p3[1], p3[2], 0, 0, 1, 0.00, 1.0);
      B.screen.addTri(i0, i1, i2); B.screen.addTri(i0, i2, i3);
    }
    {
      const rx0 = 0.005, rx1 = 0.315, ry0 = 0.900, ry1 = 1.032;
      const rz0 = -0.620, rz1 = -0.608;
      const i0 = B.screen.pushVert(rx0, ry0, rz0, -0.04, 0, 1, 0.50, 0.0);
      const i1 = B.screen.pushVert(rx1, ry0, rz1, -0.04, 0, 1, 1.00, 0.0);
      const i2 = B.screen.pushVert(rx1, ry1, rz1, -0.04, 0, 1, 1.00, 1.0);
      const i3 = B.screen.pushVert(rx0, ry1, rz0, -0.04, 0, 1, 0.50, 1.0);
      B.screen.addTri(i0, i1, i2); B.screen.addTri(i0, i2, i3);
    }

    // 6. ULTRA-SMOOTH 48-SEGMENT ERGONOMIC MOTORSPORT STEERING WHEEL (True Continuous Sculpted Torus — ZERO Cubes/Gaps!)
    const W = makeBucket();
    const wR = 0.168;
    const wSegs = 48, tubeSegs = 12;
    const ringPts = [];
    for (let i = 0; i < wSegs; i++) {
      const a = (i / wSegs) * Math.PI * 2;
      const cx = Math.cos(a) * wR;
      const cy = Math.max(-wR * 0.84, Math.sin(a) * wR);
      // Ergonomic sculpted 10-and-2 thumb bolsters (smoothly thicker at 9:30–10:30 & 1:30–2:30!)
      const bL = Math.exp(-Math.pow(a - Math.PI * 0.82, 2) * 14.0);
      const bR = Math.exp(-Math.pow(a - Math.PI * 0.18, 2) * 14.0);
      const rTube = 0.0168 + (bL + bR) * 0.0048;
      ringPts.push({ x: cx, y: cy, a, r: rTube });
    }
    // Build continuous smooth torus rings split into Gloss Carbon (top/bottom) + Perforated Leather/Alcantara (side grips) + Red 12-o'clock Stripe!
    for (let i = 0; i < wSegs; i++) {
      const p0 = ringPts[i], p1 = ringPts[(i + 1) % wSegs];
      const pPrev = ringPts[(i + wSegs - 1) % wSegs], pNext = ringPts[(i + 2) % wSegs];
      const tx0 = p1.x - pPrev.x, ty0 = p1.y - pPrev.y, tl0 = Math.hypot(tx0, ty0) || 1;
      const tx1 = pNext.x - p0.x, ty1 = pNext.y - p0.y, tl1 = Math.hypot(tx1, ty1) || 1;
      const rx0 = ty0 / tl0, ry0 = -tx0 / tl0; // Outward radial normal in XY plane
      const rx1 = ty1 / tl1, ry1 = -tx1 / tl1;
      const midA = p0.a;
      const isTopStripe = Math.abs(midA - Math.PI * 0.5) < 0.085;
      const isCarbonArch = (midA > Math.PI * 0.30 && midA < Math.PI * 0.70) || (midA > Math.PI * 1.28 && midA < Math.PI * 1.72);
      const dst = isTopStripe ? W.taillight : (isCarbonArch ? W.carbon : W.rubber);
      const base = dst.pos.length / 3;
      for (let k = 0; k <= tubeSegs; k++) {
        const th = (k / tubeSegs) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const nx0 = rx0 * ct, ny0 = ry0 * ct, nz0 = st;
        const nx1 = rx1 * ct, ny1 = ry1 * ct, nz1 = st;
        dst.pushVert(p0.x + nx0 * p0.r, p0.y + ny0 * p0.r, nz0 * p0.r * 1.08, nx0, ny0, nz0, i / wSegs, k / tubeSegs);
        dst.pushVert(p1.x + nx1 * p1.r, p1.y + ny1 * p1.r, nz1 * p1.r * 1.08, nx1, ny1, nz1, (i + 1) / wSegs, k / tubeSegs);
      }
      for (let k = 0; k < tubeSegs; k++) {
        const a0 = base + k * 2, a1 = a0 + 1, a2 = a0 + 2, a3 = a0 + 3;
        dst.addTri(a0, a1, a3); dst.addTri(a0, a3, a2);
      }
    }
    // Sculpted Ergonomic Airbag Center Boss + Chrome Emblem Ring + 3 Contoured Aluminum/Carbon Spokes!
    W.carbon.addSphere(0, -0.010, 0.004, 0.054, 0.044, 0.028, 12, 18);
    W.chrome.addCylinder([0, -0.010, 0.024], [0, -0.010, 0.032], 0.025, 0.024, 18, true);
    W.trim.addCylinder(  [0, -0.010, 0.028], [0, -0.010, 0.034], 0.019, 0.018, 16, true);
    // Tapered Sculpted Left, Right & Split-Bottom Motorsport Spokes
    W.chrome.addCylinder([-0.044, -0.022, 0.002], [-wR * 0.94, -0.024, 0.0], 0.018, 0.012, 12, true);
    W.chrome.addCylinder([ 0.044, -0.022, 0.002], [ wR * 0.94, -0.024, 0.0], 0.018, 0.012, 12, true);
    W.carbon.addCylinder([-0.020, -0.044, 0.002], [-0.016, -wR * 0.82, 0.0], 0.012, 0.010, 10, true);
    W.carbon.addCylinder([ 0.020, -0.044, 0.002], [ 0.016, -wR * 0.82, 0.0], 0.012, 0.010, 10, true);
    W.chrome.addCylinder([ 0.0,   -wR * 0.78, 0.006], [ 0.0, -wR * 0.83, 0.006], 0.018, 0.018, 10, true);
    // Multifunction Rotary Scroll Wheels, Red M1/M2 Drive-Mode Buttons & Billet Aluminum Shift Paddles!
    for (const s of [-1, 1]) {
      W.carbon.addSphere(s * 0.104, -0.016, 0.014, 0.024, 0.016, 0.011, 8, 12);
      W.chrome.addCylinder([s * 0.095, -0.016, 0.022], [s * 0.112, -0.016, 0.022], 0.006, 0.006, 10, true);
      W.taillight.addSphere(s * 0.072, 0.020, 0.013, 0.010, 0.009, 0.008, 6, 10);
      W.chrome.addCylinder([s * 0.112, -0.022, -0.032], [s * 0.120, 0.062, -0.034], 0.016, 0.018, 10, true);
    }

    // 7. ANATOMICALLY SCULPTED 5-FINGER GLOVED RACING HANDS & FOREARMS (Mathematically wrapped around r=0.0175 rim — ZERO clipping!)
    function addSculptedGlovedHand(dstHands, dstArmor, ox, oy, oz, side) {
      // side = -1 (Left hand at 9 o'clock), +1 (Right hand at 3 o'clock)
      // 1) Palm & Back of Hand seated cleanly OUTSIDE the rim (rim tube center is at ox, radius 0.0175)
      dstHands.addSphere(ox + side * 0.024, oy + 0.002, oz + 0.016, 0.016, 0.042, 0.034, 10, 14);
      // Carbon-fiber racing knuckle armor plate across outer back of hand
      dstArmor.addSphere(ox + side * 0.036, oy + 0.006, oz + 0.002, 0.008, 0.034, 0.016, 8, 12);
      // 2) 4 Individual Articulated Curled Fingers (Index, Middle, Ring, Pinky) wrapping cleanly AROUND the front & inside of the rim!
      const fYs = [0.026, 0.009, -0.008, -0.024];
      const fRs = [0.0082, 0.0086, 0.0080, 0.0072];
      for (let f = 0; f < 4; f++) {
        const fy = oy + fYs[f], fr = fRs[f];
        // Proximal phalanx: from knuckle outer-back forward past front of rim (-Z)
        const p0 = [ox + side * 0.026, fy, oz - 0.004];
        const p1 = [ox + side * 0.016, fy, oz - 0.025];
        // Middle phalanx: curves inward across the front face of the wheel rim
        const p2 = [ox - side * 0.010, fy, oz - 0.025];
        // Distal fingertip: curls back around the inner edge of the rim
        const p3 = [ox - side * 0.022, fy, oz - 0.008];
        dstHands.addCylinder(p0, p1, fr * 1.05, fr, 8, true);
        dstHands.addCylinder(p1, p2, fr, fr * 0.94, 8, true);
        dstHands.addCylinder(p2, p3, fr * 0.94, fr * 0.82, 8, true);
        // Tiny carbon knuckle-joint pad on each finger!
        dstArmor.addSphere(p1[0] + side * 0.002, fy, p1[2] - 0.002, fr * 0.65, fr * 0.65, fr * 0.55, 5, 8);
      }
      // 3) Opposable Thumb resting naturally on top of the thumb bolster (10 & 2 o'clock)
      const t0 = [ox + side * 0.018, oy + 0.022, oz + 0.024];
      const t1 = [ox + side * 0.006, oy + 0.038, oz + 0.018];
      const t2 = [ox - side * 0.012, oy + 0.036, oz + 0.008];
      dstHands.addCylinder(t0, t1, 0.0115, 0.0105, 8, true);
      dstHands.addCylinder(t1, t2, 0.0105, 0.0088, 8, true);
      // 4) Sculpted Wrist Cuff (Armor Strap) + Smooth Tapered Racing-Suit Forearm extending naturally toward shoulders!
      const w0 = [ox + side * 0.026, oy - 0.010, oz + 0.044];
      const w1 = [ox + side * 0.034, oy - 0.026, oz + 0.088];
      const w2 = [ox + side * 0.078, oy - 0.135, oz + 0.300];
      dstArmor.addCylinder(w0, w1, 0.029, 0.032, 12, true); // Glove cuff with carbon wrist strap
      dstHands.addCylinder(w1, w2, 0.032, 0.044, 12, true); // Tapered racing jacket forearm
    }

    const RH = makeBucket();
    addSculptedGlovedHand(W.hands,  W.handArmor,  -wR, 0.0, 0.0, -1);
    addSculptedGlovedHand(RH.hands, RH.handArmor, 0.0, 0.0, 0.0,  1);

    return {
      body: finalizeBucket(gl, B),
      wheel: finalizeBucket(gl, W),
      shifter: finalizeBucket(gl, SH),
      rightHand: finalizeBucket(gl, RH),
      wheelPos: [drvX, 0.888, -0.445],
      wheelR: wR,
      shifterPivot: [0.05, 0.850, -0.520],
      shifterGrip: [0.05, 0.972, -0.544],
      driverX: drvX
    };
  }

  // Real 3D Luxury GT Coupe, Euro Station Wagon & Classic Pickup Truck NPC Models
  function buildCoupe(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_coupe) return buildFromPackedCar(gl, window.TRCarModels.npc_coupe, true);
    return buildSedan(gl);
  }
  function buildWagon(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_wagon) return buildFromPackedCar(gl, window.TRCarModels.npc_wagon, true);
    return buildSedan(gl);
  }
  function buildPickup(gl) {
    if (window.TRCarModels && window.TRCarModels.npc_pickup) return buildFromPackedCar(gl, window.TRCarModels.npc_pickup, true);
    return buildSUV(gl);
  }

  return {
    SCOOTER_CATALOG, CAR_CATALOG, PAINT_CATALOG, LED_CATALOG, TRIM_CATALOG, HELMET_CATALOG, GOGGLE_CATALOG, UPGRADE_CATALOG, CAR_UPGRADE_CATALOG,
    buildScooterModel, buildScooterParts, buildRiderModel, buildPlayerCar, buildCarCockpit,
    buildSupercar, buildCoupe, buildSedan, buildWagon, buildHatchback, buildMuscle, buildVan, buildSUV, buildJeep2, buildPickup, buildExhaustFlame, buildPoliceCar, buildBoxTruck, buildSemiTruck,
    buildTunnelSegment, buildRoadMesh, buildVolumetricCone, buildPickupMesh
  };
})();
