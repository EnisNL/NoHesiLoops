// Tunnel Rush Pro — WebGL2 PBR + Clearcoat + Live 3D TFT Cockpit + Planar Reflections + Volumetric Fog + HDR Bloom + Motion Blur
window.TRGame = (() => {
  const M4 = {
    create: () => new Float32Array(16),
    identity(out) { out.fill(0); out[0] = out[5] = out[10] = out[15] = 1; return out; },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) / (near - far);
      out[11] = -1;
      out[14] = (2 * far * near) / (near - far);
      return out;
    },
    lookAt(out, eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    mul(out, a, b) {
      for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        out[c * 4 + 0] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
        out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
        out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    },
    fromTRS(out, tx, ty, tz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
      const cy = Math.cos(ry), syR = Math.sin(ry);
      const cx = Math.cos(rx), sxR = Math.sin(rx);
      const cz = Math.cos(rz), szR = Math.sin(rz);
      out[0] = (cy * cz + syR * sxR * szR) * sx; out[1] = (cx * szR) * sx; out[2] = (-syR * cz + cy * sxR * szR) * sx; out[3] = 0;
      out[4] = (-cy * szR + syR * sxR * cz) * sy; out[5] = (cx * cz) * sy; out[6] = (syR * szR + cy * sxR * cz) * sy; out[7] = 0;
      out[8] = (syR * cx) * sz; out[9] = (-sxR) * sz; out[10] = (cy * cx) * sz; out[11] = 0;
      out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
      return out;
    },
    normalMat3(out3, m4) {
      out3[0] = m4[0]; out3[1] = m4[1]; out3[2] = m4[2];
      out3[3] = m4[4]; out3[4] = m4[5]; out3[5] = m4[6];
      out3[6] = m4[8]; out3[7] = m4[9]; out3[8] = m4[10];
      return out3;
    }
  };

  const ZONES = [
    { name: 'HARBOR EXPRESS TUBE',   lamp: [0.95, 0.98, 1.05], fog: [0.032, 0.056, 0.082], wall: [0.18, 0.24, 0.29], concrete: [0.11, 0.13, 0.16], stripe: [0.08, 0.85, 1.00], fogDensity: 0.0108 },
    { name: 'SODIUM CITY UNDERPASS', lamp: [1.06, 0.74, 0.36], fog: [0.064, 0.042, 0.024], wall: [0.27, 0.22, 0.17], concrete: [0.14, 0.12, 0.10], stripe: [1.00, 0.52, 0.08], fogDensity: 0.0112 },
    { name: 'NEO-TOKYO BYPASS',      lamp: [0.84, 0.68, 1.16], fog: [0.050, 0.030, 0.078], wall: [0.20, 0.17, 0.28], concrete: [0.11, 0.10, 0.15], stripe: [0.85, 0.25, 1.00], fogDensity: 0.0110 },
    { name: 'DEEP BORE AUTOBAHN',    lamp: [1.08, 0.54, 0.38], fog: [0.064, 0.028, 0.025], wall: [0.26, 0.17, 0.16], concrete: [0.13, 0.10, 0.10], stripe: [1.00, 0.22, 0.26], fogDensity: 0.0114 }
  ];

  // 10 Rich Real-World Double-Coat Metallic & Pearlescent Automotive Paint Finishes!
  const TRAFFIC_PAINTS = [
    { base: [0.68, 0.04, 0.07], tint: [1.00, 0.44, 0.50], metal: 0.86, rough: 0.17, cc: 1.0, flake: 0.88 }, // Rosso Corsa Pearl
    { base: [0.04, 0.22, 0.78], tint: [0.38, 0.88, 1.00], metal: 0.88, rough: 0.17, cc: 1.0, flake: 0.90 }, // Laguna Blue Metallic
    { base: [0.84, 0.86, 0.90], tint: [0.88, 0.95, 1.00], metal: 0.62, rough: 0.18, cc: 1.0, flake: 0.78 }, // Glacier Pearl White
    { base: [0.06, 0.07, 0.09], tint: [0.48, 0.66, 0.95], metal: 0.84, rough: 0.18, cc: 1.0, flake: 0.82 }, // Obsidian Clearcoat
    { base: [0.86, 0.46, 0.04], tint: [1.00, 0.84, 0.40], metal: 0.84, rough: 0.18, cc: 1.0, flake: 0.88 }, // Sunset Copper Metallic
    { base: [0.03, 0.38, 0.24], tint: [0.40, 0.96, 0.68], metal: 0.85, rough: 0.18, cc: 1.0, flake: 0.85 }, // British Racing Emerald
    { base: [0.36, 0.40, 0.46], tint: [0.78, 0.86, 0.98], metal: 0.90, rough: 0.20, cc: 1.0, flake: 0.75 }, // Nardo Titanium
    { base: [0.74, 0.62, 0.38], tint: [1.00, 0.92, 0.72], metal: 0.86, rough: 0.19, cc: 1.0, flake: 0.84 }, // Liquid Champagne
    { base: [0.07, 0.11, 0.32], tint: [0.35, 0.68, 1.00], metal: 0.88, rough: 0.17, cc: 1.0, flake: 0.90 }, // Midnight Sapphire
    { base: [0.32, 0.07, 0.56], tint: [0.35, 0.92, 1.00], metal: 0.90, rough: 0.16, cc: 1.0, flake: 0.94 }  // Violet Chameleon
  ];
  const TRUCK_TRAILERS = [
    { box: [0.82, 0.85, 0.88], cab: [0.72, 0.07, 0.09] },
    { box: [0.78, 0.84, 0.92], cab: [0.05, 0.24, 0.70] },
    { box: [0.88, 0.84, 0.74], cab: [0.82, 0.42, 0.05] },
    { box: [0.76, 0.82, 0.80], cab: [0.05, 0.38, 0.26] },
    { box: [0.84, 0.86, 0.90], cab: [0.14, 0.16, 0.20] }
  ];

  // Spacious 3.8m expressway lanes (-5.7, -1.9, +1.9, +5.7) — 1.36m clean gap even between TWO side-by-side 18-wheelers!
  const LANE_X = [-5.7, -1.9, 1.9, 5.7];
  const WALL_HALF_W = 7.95;
  const VEHICLE_SPECS = {
    supercar:  { halfW: 0.92, lenF: 2.28, lenR: 2.30, cornerR: 0.24, minKmh: 96, maxKmh: 114, isTruck: false },
    muscle:    { halfW: 0.94, lenF: 2.42, lenR: 2.40, cornerR: 0.22, minKmh: 90, maxKmh: 106, isTruck: false },
    sedan:     { halfW: 0.89, lenF: 2.36, lenR: 2.38, cornerR: 0.22, minKmh: 80, maxKmh: 94,  isTruck: false },
    hatchback: { halfW: 0.84, lenF: 1.98, lenR: 2.02, cornerR: 0.22, minKmh: 76, maxKmh: 90,  isTruck: false },
    suv:       { halfW: 0.94, lenF: 2.40, lenR: 2.40, cornerR: 0.20, minKmh: 72, maxKmh: 85,  isTruck: false },
    jeep2:     { halfW: 0.96, lenF: 2.22, lenR: 2.28, cornerR: 0.18, minKmh: 70, maxKmh: 84,  isTruck: false },
    van:       { halfW: 0.96, lenF: 2.58, lenR: 2.60, cornerR: 0.18, minKmh: 68, maxKmh: 79,  isTruck: false },
    box:       { halfW: 1.14, lenF: 3.62, lenR: 3.66, cornerR: 0.12, minKmh: 64, maxKmh: 74,  isTruck: true },
    semi:      { halfW: 1.21, lenF: 7.42, lenR: 7.60, cornerR: 0.12, minKmh: 58, maxKmh: 68,  isTruck: true }
  };

  const MODE = { LOADING: 0, MENU: 1, GARAGE: 2, PLAY: 3, PAUSE: 4, OVER: 5 };

  function create(canvas, uiCallbacks) {
    const gl = canvas.getContext('webgl2', {
      antialias: false, alpha: false, stencil: false,
      powerPreference: 'high-performance', depth: true, preserveDrawingBuffer: false
    });
    if (!gl) throw new Error('WebGL2 is required for Tunnel Rush Pro PBR Graphics.');

    const hasFloatExt = Boolean(gl.getExtension('EXT_color_buffer_float'));
    const hasHalfLinear = Boolean(gl.getExtension('OES_texture_half_float_linear'));
    const hasFloatLinear = Boolean(gl.getExtension('OES_texture_float_linear'));
    const anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    const maxSamples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0);

    // ---------------- Settings & Presets (High-Refresh 90-240 FPS Ready!) ----------------
    const settings = {
      preset: 'high',
      renderScale: 1.0,
      fpsCap: 0,
      planarQuality: 'high',
      wetness: 0.76,
      bloomQuality: 'high',
      motionBlur: 0.85,          // Continuous customizable 0.0 .. 1.5
      fxaa: true,
      baseFov: 72,
      dynamicFov: 'high',
      volumetricFog: true,
      showTelemetry: true,
      soundOn: true,
      volume: 0.72
    };

    const PRESETS = {
      ultra:  { renderScale: 1.0,  planarQuality: 'high', bloomQuality: 'high', motionBlur: 1.05, volumetricFog: true,  wetness: 0.82, fxaa: true },
      high:   { renderScale: 1.0,  planarQuality: 'high', bloomQuality: 'high', motionBlur: 0.85, volumetricFog: true,  wetness: 0.76, fxaa: true },
      medium: { renderScale: 0.85, planarQuality: 'low',  bloomQuality: 'low',  motionBlur: 0.55, volumetricFog: false, wetness: 0.70, fxaa: true },
      low:    { renderScale: 0.75, planarQuality: 'off',  bloomQuality: 'off',  motionBlur: 0.0,  volumetricFog: false, wetness: 0.58, fxaa: true },
      maxfps: { renderScale: 0.75, planarQuality: 'off',  bloomQuality: 'off',  motionBlur: 0.0,  volumetricFog: false, wetness: 0.62, fxaa: false }
    };

    const custom = {
      vehicleType: 'scooter', // 'scooter' | 'car'
      scooterId: 'kukirin-g2',
      carId: 'bavaria-m340i',
      paintId: 'obsidian',
      trimId: 'orange',
      ledId: 'orange',
      helmetId: 'carbon',
      goggleId: 'gold',
      clearcoat: 1.0,
      metallicBoost: 0.0,
      flake: 0.74
    };

    let bestScore = 0;
    let credits = 2500;
    const upgrades = {};
    try {
      const saved = JSON.parse(localStorage.getItem('tr_pro_save_v2') || '{}');
      if (saved.bestScore) bestScore = saved.bestScore;
      if (typeof saved.credits === 'number') credits = saved.credits;
      if (saved.upgrades && typeof saved.upgrades === 'object') Object.assign(upgrades, saved.upgrades);
      if (saved.custom) Object.assign(custom, saved.custom);
      if (saved.settings) {
        Object.assign(settings, saved.settings);
        if (typeof settings.motionBlur !== 'number' || Number.isNaN(settings.motionBlur)) settings.motionBlur = 0.85;
        if (typeof settings.fxaa !== 'boolean') settings.fxaa = true;
      }
    } catch (_) {}

    function persist() {
      try { localStorage.setItem('tr_pro_save_v2', JSON.stringify({ bestScore, credits, upgrades, custom, settings })); } catch (_) {}
    }

    function isCarMode() { return custom.vehicleType === 'car'; }
    function getRoadScaleX() { return isCarMode() ? 1.24 : 1.0; }
    function laneX(l) { return LANE_X[l] * getRoadScaleX(); }
    function getWallHalfW() { return WALL_HALF_W * getRoadScaleX(); }
    function getActiveVehicleId() { return isCarMode() ? custom.carId : custom.scooterId; }
    function getActiveUpgradeCatalog() {
      return isCarMode() ? window.TRMeshes.CAR_UPGRADE_CATALOG : window.TRMeshes.UPGRADE_CATALOG;
    }
    function getScooterUpgrades(id = getActiveVehicleId()) {
      if (!upgrades[id]) {
        upgrades[id] = isCarMode()
          ? { turbo: 0, engine: 0, gearbox: 0, tires: 0, brakes: 0, suspension: 0 }
          : { battery: 0, motors: 0, controller: 0, tires: 0, brakes: 0, suspension: 0 };
      }
      return upgrades[id];
    }

    // ---------------- Dual-Zone 512x160 Live 3D Cockpit Screen Canvas (Speed/Gear Cluster + Center Radio/Nav!) ----------------
    const tftCanvas = document.createElement('canvas');
    tftCanvas.width = 512;
    tftCanvas.height = 160;
    const tftCtx = tftCanvas.getContext('2d');
    let tftTex = null;
    let lastTftDraw = -1;
    let lastTftKmh = -1;
    let lastTftEqTick = -1;
    let lastTftWasCar = false;
    let lastTftKey = '';

    function initTftTexture() {
      tftTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tftTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tftCanvas.width, tftCanvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, tftCanvas);
      // Use gl.LINEAR (no mipmap regeneration stall on macOS Metal during live throttle updates!)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    function updateTftDisplay(kmh, accelerating, braking, comboVal, scSpec, ledSpec) {
      if (!tftTex) return;
      const isCar = isCarMode();
      const kmhInt = Math.round(kmh);
      const eqTick = isCar ? Math.floor(time * 8) : 0;
      const key = `${isCar ? 1 : 0}|${kmhInt}|${accelerating ? 1 : 0}|${braking ? 1 : 0}|${comboVal}|${scSpec.id}|${eqTick}`;
      if (key === lastTftKey) return;
      lastTftKey = key;
      const needRadio = isCar && (eqTick !== lastTftEqTick || !lastTftWasCar);
      lastTftWasCar = isCar;
      if (needRadio) lastTftEqTick = eqTick;
      const c = tftCtx;
      const W = 256, H = 160;
      const topCapKmh = scSpec.topKmh;

      c.save();
      if (!isCar) {
        // Scooter mode maps full 0..1 UV onto the 256x160 layout
        c.scale(2.0, 1.0);
      }

      // ======== LEFT PANEL (0..256): BESPOKE PER-CAR OEM INSTRUMENT CLUSTER ========
      const CAR_THEMES = {
        'bavaria-m340i':     { bg: '#09090b', acc: '#facc15', acc2: '#ffffff', tag: '911 GT3 · 9,000 RPM', stat: 'OIL 96°C · 2.1 BAR', radio: 'GT3 TRACK FM', track: 'PCM SPORT CHRONO', eq: ['#facc15','#fde047','#f43f5e'], aux: (a, r) => a ? '9K REDLINE' : 'PDK SPORT' },
        'stuttgart-c63':     { bg: '#0b0608', acc: '#f43f5e', acc2: '#e2e8f0', tag: 'AMG MBUX · V8 BITURBO', stat: '3× DIFF LOCK · OK', radio: 'AMG BURMESTER FM', track: 'V8 BITURBO · 22 PSI', eq: ['#fb7185','#f43f5e','#a855f7'], aux: (a, r) => `${(a ? 16.5 + r * 6.5 : 0.4).toFixed(1)} PSI` },
        'ingolstadt-rs5':    { bg: '#0d0605', acc: '#fbbf24', acc2: '#ef4444', tag: 'SCUDERIA 550 · V12', stat: 'EXH 740°C · 6-MT', radio: 'MARANELLO V12 FM', track: 'PININFARINA GT', eq: ['#ef4444','#fbbf24','#fde047'], aux: (a, r) => a ? 'V12 SCREAM' : 'GATE 6-MT' },
        'modena-giulia':     { bg: '#050b0e', acc: '#22d3ee', acc2: '#34d399', tag: 'HYPEROS · 800V AWD', stat: 'BAT 94% · 508 kW', radio: 'HYPEROS EV FM', track: 'DUAL MOTOR · ECO+', eq: ['#22d3ee','#34d399','#38bdf8'], aux: (a, r) => `${Math.round(a ? 180 + r * 328 : 14)} kW` },
        'affalterbach-m5cs': { bg: '#060912', acc: '#38bdf8', acc2: '#f59e0b', tag: 'SU7 MAX · TRACK EV', stat: 'WING UP · 495 kW', radio: 'SU7 DOLBY ATMOS FM', track: 'BOOST LAUNCH READY', eq: ['#38bdf8','#818cf8','#f59e0b'], aux: (a, r) => `${Math.round(a ? 160 + r * 335 : 12)} kW` }
      };
      const th = (isCar && CAR_THEMES[scSpec.id]) || CAR_THEMES['bavaria-m340i'];

      c.fillStyle = isCar ? th.bg : '#07080b';
      c.fillRect(0, 0, W, H);

      c.strokeStyle = braking ? '#f43f5e' : (accelerating ? (isCar ? th.acc : '#e8a857') : 'rgba(244,241,234,0.22)');
      c.lineWidth = 2.5;
      c.strokeRect(4, 4, W - 8, H - 8);

      // Top bar: Brand + Drive State + Live OEM Telemetry
      c.fillStyle = 'rgba(255,255,255,0.045)';
      c.fillRect(7, 7, W - 14, 24);

      c.font = '800 10.5px system-ui, sans-serif';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = isCar ? th.acc : '#e8a857';
      c.fillText(isCar ? th.tag : scSpec.brand.toUpperCase(), 13, 19);

      const modeTxt = braking ? 'BRAKE' : (kmh < 2 ? 'READY' : (accelerating ? (isCar ? 'SPORT+' : 'POWER') : 'COAST'));
      const modeCol = braking ? '#fb7185' : (kmh < 2 ? (isCar ? th.acc : '#e8a857') : (accelerating ? '#f4f1ea' : '#94a3b8'));
      c.fillStyle = modeCol;
      c.font = '800 10px ui-monospace, monospace';
      c.textAlign = 'right';
      const gearStep = Math.max(30, topCapKmh / 7.4);
      const gear = Math.max(1, Math.min(8, Math.floor(kmh / gearStep) + 1));
      if (isCar) {
        c.fillText(modeTxt, W - 13, 19);
      } else {
        const baseV = parseFloat(scSpec.voltage) || 60;
        const liveV = (baseV * 1.08 - (accelerating ? 1.6 : 0)).toFixed(1);
        c.fillStyle = '#cbd5e1';
        c.fillText(`${liveV}V`, W - 13, 19);
      }

      // Precision Segmented Tachometer RPM / kW Bar (per-car OEM colors!)
      const segs = 24;
      const ratio = isCar
        ? Math.min(1, 0.24 + (((kmh % gearStep) / gearStep) * 0.72) + (accelerating ? 0.08 : 0))
        : Math.min(1, kmh / Math.max(100, topCapKmh));
      for (let i = 0; i < segs; i++) {
        const active = (i / segs) < ratio;
        const sx = 13 + i * 9.6;
        const col = i > 19 ? '#f43f5e' : (i > 14 ? (isCar ? th.acc : '#e8a857') : (isCar ? th.acc2 : '#f4f1ea'));
        c.fillStyle = active ? col : 'rgba(255,255,255,0.08)';
        c.fillRect(sx, 38, 6.8, 10);
      }

      if (isCar) {
        // Large Live Gear Badge on the Left + Oversized Speedometer Center + Per-Car Aux Gauge (PSI / kW / V12!)
        c.fillStyle = 'rgba(255,255,255,0.06)';
        c.fillRect(13, 60, 48, 56);
        c.strokeStyle = th.acc;
        c.lineWidth = 1.5;
        c.strokeRect(13, 60, 48, 56);
        c.fillStyle = '#94a3b8';
        c.font = '700 9px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText(scSpec.id === 'ingolstadt-rs5' ? 'GATE' : 'GEAR', 37, 71);
        c.fillStyle = th.acc;
        c.font = '900 28px ui-monospace, monospace';
        c.fillText(scSpec.id === 'ingolstadt-rs5' ? `${Math.min(6, gear)}` : `D${gear}`, 37, 97);

        c.textAlign = 'center';
        c.fillStyle = braking ? '#fda4af' : '#f4f1ea';
        c.font = '900 60px ui-monospace, SFMono-Regular, Menlo, monospace';
        c.fillText(String(Math.round(kmh)).padStart(2, '0'), 138, 92);

        c.font = '700 11.5px system-ui, sans-serif';
        c.fillStyle = '#94a3b8';
        c.textAlign = 'left';
        c.fillText('KM/H', 194, 102);

        c.fillStyle = accelerating ? th.acc : '#64748b';
        c.font = '800 9.5px ui-monospace, monospace';
        c.fillText(th.aux(accelerating, ratio), 186, 74);
      } else {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = braking ? '#fda4af' : '#f4f1ea';
        c.font = '900 68px ui-monospace, SFMono-Regular, Menlo, monospace';
        c.fillText(String(Math.round(kmh)).padStart(2, '0'), W * 0.46, 94);

        c.font = '700 14px system-ui, sans-serif';
        c.fillStyle = '#94a3b8';
        c.textAlign = 'left';
        c.fillText('KM/H', W * 0.73, 105);

        if (comboVal > 1) {
          c.fillStyle = '#e8a857';
          c.font = '800 14px ui-monospace, monospace';
          c.fillText(`×${comboVal}`, W * 0.74, 78);
        }
      }

      // Bottom hairline telemetry strip
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(13, 130, W - 26, 1);

      c.fillStyle = kmh < 2 ? (isCar ? th.acc : '#e8a857') : '#94a3b8';
      c.font = '700 10px ui-monospace, monospace';
      c.textAlign = 'left';
      c.fillText(kmh < 2 ? 'HOLD W / ↑ TO DRIVE' : (isCar ? th.stat : scSpec.power.toUpperCase()), 13, 144);

      c.textAlign = 'right';
      c.fillStyle = '#cbd5e1';
      c.fillText(`ODO ${Math.floor(distance)}M`, W - 13, 144);

      // ======== RIGHT PANEL (256..512): BESPOKE PER-CAR INFOTAINMENT & RADIO DISPLAY (8 Hz!) ========
      if (needRadio) {
        const ox = 256;
        c.fillStyle = th.bg;
        c.fillRect(ox, 0, W, H);
        c.strokeStyle = th.acc;
        c.lineWidth = 2;
        c.strokeRect(ox + 4, 4, W - 8, H - 8);

        c.fillStyle = 'rgba(255,255,255,0.05)';
        c.fillRect(ox + 7, 7, W - 14, 22);
        c.font = '700 10px ui-monospace, monospace';
        c.fillStyle = th.acc;
        c.textAlign = 'left';
        c.fillText('NOHESILOOPS · AUDIO', ox + 13, 18);
        c.fillStyle = '#94a3b8';
        c.textAlign = 'right';
        c.fillText('23:42 · 5G', ox + W - 13, 18);

        c.fillStyle = '#f4f1ea';
        c.font = '900 22px ui-monospace, monospace';
        c.textAlign = 'left';
        c.fillText('98.7', ox + 14, 52);
        c.fillStyle = th.acc;
        c.font = '800 11px system-ui, sans-serif';
        c.fillText(th.radio, ox + 76, 46);
        c.fillStyle = '#94a3b8';
        c.font = '600 10px system-ui, sans-serif';
        c.fillText(th.track, ox + 76, 60);

        const bars = 14;
        for (let i = 0; i < bars; i++) {
          const hNorm = 0.25 + 0.72 * Math.abs(Math.sin(time * 5.2 + i * 0.72) * Math.cos(time * 2.4 + i * 0.31));
          const bh = Math.round(hNorm * 32);
          const bx = ox + 14 + i * 16.4;
          c.fillStyle = i > 10 ? th.eq[2] : (i > 6 ? th.eq[1] : th.eq[0]);
          c.fillRect(bx, 108 - bh, 11, bh);
        }

        // Bottom Dual-Zone Climate Control & Tunnel Nav Strip
        c.fillStyle = 'rgba(255,255,255,0.06)';
        c.fillRect(ox + 7, 122, W - 14, 30);
        c.font = '800 11px ui-monospace, monospace';
        c.fillStyle = '#38bdf8';
        c.textAlign = 'left';
        c.fillText('20.5°C', ox + 14, 137);
        c.fillStyle = '#cbd5e1';
        c.textAlign = 'center';
        c.fillText('AUTO A/C · NAV ON', ox + W * 0.5, 137);
        c.fillStyle = '#fb923c';
        c.textAlign = 'right';
        c.fillText('21.0°C', ox + W - 14, 137);
      }

      c.restore();
      gl.bindTexture(gl.TEXTURE_2D, tftTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, tftCanvas);
    }

    // ---------------- Shader Compilation ----------------
    function compileShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('Shader compile failed: ' + gl.getShaderInfoLog(sh));
      return sh;
    }

    function createProgram(vs, fs) {
      const p = gl.createProgram();
      gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program link failed: ' + gl.getProgramInfoLog(p));
      const uniforms = {};
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(p, i);
        const cleanName = info.name.replace(/\[0\]$/, '');
        uniforms[cleanName] = gl.getUniformLocation(p, info.name);
      }
      return { prog: p, u: uniforms };
    }

    const S = window.TRShaders;
    let progPBR, progPBRClip, progScreen, progRoad, progVol, progBright, progBlur, progComp, progMirror;
    let postVao;
    let scooterMeshes = {}, scooterPartMeshes = {}, riderMeshes = {}, vehicleMeshes = {};
    let playerCarMeshes = {}, carCockpitMeshes = {};
    let tunnelMesh, roadMesh, volConeMesh, exhaustFlameMesh;
    let menuZoomBoost = 0;
    let lastDirectMode = false;

    const fbos = { msaa: null, scene: null, refl: null, mirror: null, bloomA: null, bloomB: null };
    let fbW = 1, fbH = 1;

    function makeColorFBO(w, h, withDepth, wantHDR) {
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      // Require linear float/half-float filtering for HDR so we NEVER fall back to pixelated gl.NEAREST!
      const useHDR = wantHDR && hasFloatExt && (hasHalfLinear || hasFloatLinear);
      let internal = useHDR ? gl.RGBA16F : gl.RGBA8;
      let type = useHDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
      const filter = gl.LINEAR;

      gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      let depthRb = null;
      if (withDepth) {
        depthRb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
      }

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      let isHdr = useHDR && status === gl.FRAMEBUFFER_COMPLETE;
      if (status !== gl.FRAMEBUFFER_COMPLETE && useHDR) {
        internal = gl.RGBA8;
        type = gl.UNSIGNED_BYTE;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fb, tex, depthRb, w, h, hdr: isHdr, internal };
    }

    function makeMsaaFBO(w, h, internalFmt, sampleCount) {
      const samples = Math.min(maxSamples, sampleCount || 0);
      if (samples < 2) return null;
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);

      const colorRb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, colorRb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, internalFmt, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorRb);

      const depthRb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);

      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (!ok) {
        gl.deleteRenderbuffer(colorRb);
        gl.deleteRenderbuffer(depthRb);
        gl.deleteFramebuffer(fb);
        return null;
      }
      return { fb, colorRb, depthRb, w, h, internal: internalFmt, samples };
    }

    function destroyFBO(f) {
      if (!f) return;
      if (f.tex) gl.deleteTexture(f.tex);
      if (f.colorRb) gl.deleteRenderbuffer(f.colorRb);
      if (f.depthRb) gl.deleteRenderbuffer(f.depthRb);
      gl.deleteFramebuffer(f.fb);
    }

    function rebuildFBOs() {
      const rect = canvas.getBoundingClientRect();
      // Crisp anti-aliased DPR budget (eliminates jagged pixels while maintaining 90-144+ FPS!)
      const dprCap = settings.preset === 'ultra' ? 1.4 : (settings.preset === 'maxfps' ? 1.0 : 1.15);
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.max(320, Math.floor(rect.width * dpr * settings.renderScale));
      const h = Math.max(200, Math.floor(rect.height * dpr * settings.renderScale));
      canvas.width = w; canvas.height = h; fbW = w; fbH = h;

      destroyFBO(fbos.msaa); destroyFBO(fbos.scene); destroyFBO(fbos.refl); destroyFBO(fbos.mirror); destroyFBO(fbos.bloomA); destroyFBO(fbos.bloomB);
      const wantHDR = settings.preset === 'ultra';
      const targetSamples = settings.preset === 'ultra' ? 2 : 0;
      fbos.scene = makeColorFBO(w, h, true, wantHDR);
      fbos.msaa = makeMsaaFBO(w, h, fbos.scene.internal, targetSamples);
      if (!fbos.msaa && fbos.scene.hdr) {
        destroyFBO(fbos.scene);
        fbos.scene = makeColorFBO(w, h, true, false);
        fbos.msaa = makeMsaaFBO(w, h, gl.RGBA8, targetSamples);
      }
      const rScale = settings.planarQuality === 'high' ? 0.28 : 0.20;
      fbos.refl = makeColorFBO(Math.max(160, Math.floor(w * rScale)), Math.max(96, Math.floor(h * rScale)), true, false);
      const mirW = settings.preset === 'maxfps' ? 208 : 256;
      const mirH = settings.preset === 'maxfps' ? 78 : 96;
      fbos.mirror = makeColorFBO(mirW, mirH, true, false);
      const bScale = settings.bloomQuality === 'high' ? 0.18 : 0.13;
      const bw = Math.max(96, Math.floor(w * bScale)), bh = Math.max(58, Math.floor(h * bScale));
      fbos.bloomA = makeColorFBO(bw, bh, false, false);
      fbos.bloomB = makeColorFBO(bw, bh, false, false);
      lastReflTime = -1;
      lastMirrorTime = -1;
      dirtyStaticFrame = true;
    }

    async function initResources(onProgress) {
      const steps = [
        ['Compiling Early-Z PBR Clearcoat & Live TFT Cockpit Shaders...', () => {
          progPBR = createProgram(S.PBR_VERT, S.PBR_FRAG);
          progPBRClip = createProgram(S.PBR_VERT, S.PBR_FRAG_CLIP);
          progScreen = createProgram(S.PBR_VERT, S.SCREEN_FRAG);
          progRoad = createProgram(S.ROAD_VERT, S.ROAD_FRAG);
          initTftTexture();
        }],
        ['Compiling Volumetric Fog, Rearview Mirror, HDR Bloom & Motion Blur Pipeline...', () => {
          progVol = createProgram(S.VOL_VERT, S.VOL_FRAG);
          progBright = createProgram(S.POST_VERT, S.BRIGHT_FRAG);
          progBlur = createProgram(S.POST_VERT, S.BLUR_FRAG);
          progComp = createProgram(S.POST_VERT, S.COMPOSITE_FRAG);
          progMirror = createProgram(S.POST_VERT, S.MIRROR_FRAG);
          postVao = gl.createVertexArray();
        }],
        ['Sculpting Hyper-Scooters & Ultra-Realistic MotoGP Rider...', () => {
          // Build scooters fast; floating parts & riders build lazily on-demand for 5x lower VRAM!
          for (const sc of window.TRMeshes.SCOOTER_CATALOG) {
            scooterMeshes[sc.id] = window.TRMeshes.buildScooterModel(gl, sc);
          }
          const activeSc = getActiveScooterSpec();
          riderMeshes[activeSc.id] = window.TRMeshes.buildRiderModel(gl, activeSc);
        }],
        ['Sculpting Rounded Traffic Fleet & Highway Police Interceptor...', () => {
          vehicleMeshes.supercar  = window.TRMeshes.buildSupercar(gl);
          vehicleMeshes.muscle    = window.TRMeshes.buildMuscle(gl);
          vehicleMeshes.sedan     = window.TRMeshes.buildSedan(gl);
          vehicleMeshes.hatchback = window.TRMeshes.buildHatchback(gl);
          vehicleMeshes.suv       = window.TRMeshes.buildSUV(gl);
          vehicleMeshes.jeep2     = window.TRMeshes.buildJeep2(gl);
          vehicleMeshes.van       = window.TRMeshes.buildVan(gl);
          vehicleMeshes.box       = window.TRMeshes.buildBoxTruck(gl);
          vehicleMeshes.semi      = window.TRMeshes.buildSemiTruck(gl);
          vehicleMeshes.police    = window.TRMeshes.buildPoliceCar(gl);
          exhaustFlameMesh        = window.TRMeshes.buildExhaustFlame(gl);
        }],
        ['Building Detailed Highway Tunnel & Planar Reflection Buffers...', () => {
          tunnelMesh = window.TRMeshes.buildTunnelSegment(gl);
          roadMesh = window.TRMeshes.buildRoadMesh(gl);
          volConeMesh = window.TRMeshes.buildVolumetricCone(gl);
          rebuildFBOs();
        }]
      ];

      for (let i = 0; i < steps.length; i++) {
        onProgress(steps[i][0], Math.round(((i + 0.35) / steps.length) * 100));
        await new Promise(r => setTimeout(r, 85));
        steps[i][1]();
        onProgress(steps[i][0], Math.round(((i + 1) / steps.length) * 100));
        await new Promise(r => setTimeout(r, 60));
      }
      window.TRAudio.setEnabled(settings.soundOn);
      window.TRAudio.setVolume(settings.volume);
    }

    // ---------------- Game State ----------------
    let mode = MODE.LOADING;
    let camMode = 0; // 0 = 1st-Person Cockpit, 1 = Low Hood/Bumper Cam, 2 = 3rd-Person Chase Cam (Press C to cycle!)
    let chaseCamX = 0; // Smooth lateral gimbal lag for outside 3rd-person camera so the car visibly swirls left & right!
    let mpCollision = false; // Multiplayer player-to-player collision toggle (default OFF = ghost racing!)
    let time = 0;
    let dirtyStaticFrame = true;
    let lastReflTime = -1;
    let lastMirrorTime = -1;
    const copCandidates = new Float64Array(8);
    copCandidates[0] = LANE_X[0]; copCandidates[1] = LANE_X[1]; copCandidates[2] = LANE_X[2]; copCandidates[3] = LANE_X[3];
    copCandidates[4] = -3.8; copCandidates[5] = 0.0; copCandidates[6] = 3.8; copCandidates[7] = 0.0;
    let orbitYaw = 0.55, orbitPitch = 0.24;
    let orbitDragging = false, lastPtrX = 0, lastPtrY = 0;
    let garageExploded = false, explodeBlend = 0.0, focusedPartId = null;
    const camFocusCur = new Float32Array([0.0, 0.62, -0.05]);
    let camDistCur = 3.25;

    let player, vehicles, police;
    let score, distance, nearMisses, maxCombo, combo, comboTimer;
    let nextPoliceDist = 1000;
    let trafficTier = 0;
    let tunnelScroll, curveCurrent, curveTarget, curveTimer;
    let zoneIndex, spawnTimer;
    let shakeTime, shakeMag, flashAmt, flashColor;

    function getActiveScooterSpec() {
      if (isCarMode()) {
        return window.TRMeshes.CAR_CATALOG.find(c => c.id === custom.carId) || window.TRMeshes.CAR_CATALOG[0];
      }
      return window.TRMeshes.SCOOTER_CATALOG.find(s => s.id === custom.scooterId) || window.TRMeshes.SCOOTER_CATALOG[0];
    }
    function getEffectiveScooterSpec() {
      const base = getActiveScooterSpec();
      const up = getScooterUpgrades(base.id);
      let topBonus = 0, accelBonus = 0, handBonus = 0, brakeBonus = 0, stabBonus = 0;
      for (const cat of getActiveUpgradeCatalog()) {
        const lv = Math.max(0, Math.min(cat.levels.length - 1, up[cat.id] || 0));
        const specLv = cat.levels[lv];
        if (specLv.topBonus) topBonus += specLv.topBonus;
        if (specLv.accelBonus) accelBonus += specLv.accelBonus;
        if (specLv.handBonus) handBonus += specLv.handBonus;
        if (specLv.brakeBonus) brakeBonus += specLv.brakeBonus;
        if (specLv.stabBonus) stabBonus += specLv.stabBonus;
      }
      const effTop = base.topKmh + topBonus;
      return {
        ...base,
        topKmh: effTop,
        accelFactor: base.accelFactor + accelBonus,
        handling: base.handling + handBonus,
        brakeFactor: 1.0 + brakeBonus,
        stats: {
          speed: Math.min(100, Math.round(base.stats.speed + topBonus * 0.72)),
          accel: Math.min(100, Math.round(base.stats.accel + accelBonus * 45)),
          handling: Math.min(100, Math.round(base.stats.handling + handBonus * 45)),
          stability: Math.min(100, Math.round(base.stats.stability + stabBonus * 0.65))
        }
      };
    }
    function getActivePaint()  { return window.TRMeshes.PAINT_CATALOG.find(p => p.id === custom.paintId)   || window.TRMeshes.PAINT_CATALOG[0]; }
    function getActiveTrim()   { return window.TRMeshes.TRIM_CATALOG.find(t => t.id === custom.trimId)     || window.TRMeshes.TRIM_CATALOG[0]; }
    function getActiveLed()    { return window.TRMeshes.LED_CATALOG.find(l => l.id === custom.ledId)       || window.TRMeshes.LED_CATALOG[0]; }
    function getActiveHelmet() { return window.TRMeshes.HELMET_CATALOG.find(h => h.id === custom.helmetId) || window.TRMeshes.HELMET_CATALOG[0]; }
    function getActiveGoggle() { return window.TRMeshes.GOGGLE_CATALOG.find(g => g.id === custom.goggleId) || window.TRMeshes.GOGGLE_CATALOG[0]; }

    function resetRun() {
      const sc = getEffectiveScooterSpec();
      const isCar = isCarMode();
      player = {
        x: isCar ? laneX(1) : 0, vx: 0,
        kmh: isCar ? 70 : 50,
        speed: (isCar ? 70 : 50) / 3.6,
        topCapKmh: sc.topKmh,
        fullThrottleTime: 0,
        lean: 0, yaw: 0, pitch: 0, bob: 0,
        wheelRot: 0, steerWheelRot: 0, steerHold: 0,
        gear: isCar ? Math.max(1, Math.min(8, Math.floor(70 / 33) + 1)) : 1,
        shiftAnim: 0, shiftDir: 1, flameTimer: 0, wasAccel: false,
        currentFov: settings.baseFov,
        brakeBlend: 0,
        accelBlend: 0,
        rumble: 0,
        accelerating: false, braking: false,
        hp: 1, maxHp: 1, invuln: 0
      };
      vehicles = [];
      nextPoliceDist = 1000;
      trafficTier = 0;
      police = {
        active: false,
        x: 0, z: 54, vx: 0,
        kmh: isCar ? 156 : 112, speed: (isCar ? 156 : 112) / 3.6,
        halfW: 0.94, lenF: 2.52, lenR: 2.44, cornerR: 0.20,
        targetX: 0, chaseTimer: 0, escapeTimer: 0,
        wheelRot: 0, steerAngle: 0, roll: 0
      };
      score = 0; distance = 0; nearMisses = 0; maxCombo = 1;
      combo = 1; comboTimer = 0;
      tunnelScroll = 0;
      curveCurrent = 0; curveTarget = 0.22; curveTimer = 5;
      zoneIndex = 0;
      spawnTimer = isCar ? 0.55 : 0.35;
      shakeTime = 0; shakeMag = 0;
      flashAmt = 0; flashColor = [1.0, 0.2, 0.25];

      // Seed opening highway traffic all the way down the extended 180m expressway!
      if (isCar) {
        spawnVehicle(0, -36, 'sedan');
        spawnVehicle(3, -46, 'semi');
        spawnVehicle(2, -56, 'suv');
        spawnVehicle(1, -68, 'muscle');
        spawnVehicle(0, -82, 'hatchback');
        spawnVehicle(3, -96, 'van');
        spawnVehicle(2, -112, 'supercar');
        spawnVehicle(1, -128, 'sedan');
        spawnVehicle(3, -146, 'semi');
        spawnVehicle(0, -162, 'muscle');
      } else {
        // Intense heavy rush-hour gridlock right from the start in Scooter Mode!
        spawnVehicle(0, -24, 'sedan');
        spawnVehicle(2, -28, 'semi');
        spawnVehicle(3, -32, 'semi');
        spawnVehicle(1, -38, 'hatchback');
        spawnVehicle(0, -48, 'muscle');
        spawnVehicle(2, -52, 'van');
        spawnVehicle(3, -58, 'box');
        spawnVehicle(1, -64, 'suv');
        spawnVehicle(0, -72, 'supercar');
        spawnVehicle(2, -80, 'sedan');
        spawnVehicle(3, -86, 'semi');
        spawnVehicle(1, -94, 'hatchback');
        spawnVehicle(0, -112, 'muscle');
        spawnVehicle(2, -126, 'van');
        spawnVehicle(3, -142, 'semi');
        spawnVehicle(1, -158, 'sedan');
      }
    }

    function spawnVehicle(lane, zPos, forcedType) {
      const isRightLane = (lane === 2 || lane === 3);
      let type = forcedType;
      if (type && (type === 'semi' || type === 'box') && !isRightLane) {
        type = 'van';
      }
      if (!type) {
        const r = Math.random();
        if (isRightLane) {
          const truckChance = lane === 3 ? 0.60 : 0.34;
          if (r < truckChance * 0.56) type = 'semi';
          else if (r < truckChance) type = 'box';
          else if (r < truckChance + 0.16) type = 'van';
          else if (r < truckChance + 0.30) type = 'suv';
          else if (r < truckChance + 0.44) type = 'jeep2';
          else if (r < truckChance + 0.62) type = 'sedan';
          else if (r < truckChance + 0.80) type = 'hatchback';
          else type = 'muscle';
        } else {
          // Left lanes (0 & 1): 3 distinct sedans (sedan, muscle, hatchback) + 2 distinct jeeps (suv, jeep2) + 1 van (never trucks!)
          if (r < 0.24) type = 'sedan';
          else if (r < 0.48) type = 'muscle';
          else if (r < 0.68) type = 'hatchback';
          else if (r < 0.80) type = 'suv';
          else if (r < 0.92) type = 'jeep2';
          else type = 'van';
        }
      }
      const spec = VEHICLE_SPECS[type];
      const rawKmh = Math.max(56, Math.min(116, spec.minKmh + Math.random() * (spec.maxKmh - spec.minKmh)));
      // In Scooter Mode, highway traffic crawls in heavy rush hour (~34-64 km/h) so your 125+ km/h scooter flies past them!
      const vKmh = isCarMode() ? rawKmh : (rawKmh * 0.56);
      vehicles.push({
        type, lane, targetLane: lane,
        x: laneX(lane) + (Math.random() - 0.5) * 0.14,
        z: zPos,
        halfW: spec.halfW, lenF: spec.lenF, lenR: spec.lenR, cornerR: spec.cornerR,
        isTruck: spec.isTruck,
        speed: vKmh / 3.6, baseSpeed: vKmh / 3.6,
        speedPhase: Math.random() * 6.28, speedFreq: 0.28 + Math.random() * 0.35,
        overtakeBoost: 0,
        tapBrakeTimer: 0, tapBrakeCooldown: 3.5 + Math.random() * 8.0,
        vx: 0, wheelRot: Math.random() * 6.28, steerAngle: 0, roll: 0, pitch: 0,
        braking: false, signal: 0, signalTimer: 0,
        paint: TRAFFIC_PAINTS[Math.floor(Math.random() * TRAFFIC_PAINTS.length)],
        truckPaint: TRUCK_TRAILERS[Math.floor(Math.random() * TRUCK_TRAILERS.length)],
        nearMissed: false, passed: false
      });
    }

    function isLaneClear(lane, zNear, zFar, pad = 4.4) {
      for (const v of vehicles) {
        if (v.lane !== lane && v.targetLane !== lane) continue;
        if (zFar < v.z + v.lenR + pad && zNear > v.z - v.lenF - pad) return false;
      }
      return true;
    }

    function trySpawnTraffic() {
      // Traffic escalates every 500m while leaving realistic open pockets so NPCs can actively overtake & change lanes!
      const tier = trafficTier;
      const isCar = isCarMode();
      const maxAhead = isCar ? Math.min(20, 12 + tier * 2) : Math.min(30, 19 + tier * 3);
      let aheadCount = 0;
      for (const v of vehicles) { if (v.z < 12) aheadCount++; }
      if (aheadCount >= maxAhead) return;

      const zSpawn = -176;
      const blockedPad = isCar ? Math.max(12.5, 19.5 - tier * 1.1) : Math.max(7.2, 11.5 - tier * 0.7);
      const clearPad = isCar ? Math.max(4.4, 7.0 - tier * 0.35) : Math.max(2.6, 4.2 - tier * 0.25);
      const blocked = new Set();
      for (const v of vehicles) {
        if (v.z - v.lenF < zSpawn + blockedPad) { blocked.add(v.lane); blocked.add(v.targetLane); }
      }
      const open = [0, 1, 2, 3].filter(l => !blocked.has(l));
      if (open.length === 0) return;
      if (isCar && open.length === 1 && tier < 3) return;

      // Balanced wave sizes so traffic feels busy yet dynamic with room for lane changes!
      const r = Math.random();
      let desired = 1;
      if (isCar) {
        if (tier === 0) desired = r < 0.45 ? 2 : 1;
        else if (tier === 1) desired = r < 0.72 ? 2 : 1;
        else if (tier === 2) desired = r < 0.30 ? 3 : 2;
        else desired = r < 0.48 ? 3 : 2;
      } else {
        if (tier === 0) desired = r < 0.65 ? 2 : 3;
        else if (tier === 1) desired = r < 0.45 ? 3 : 2;
        else desired = r < 0.62 ? 3 : 2;
      }

      const maxPerWave = isCar ? Math.max(1, open.length - 1) : open.length;
      const actualCount = Math.max(1, Math.min(maxPerWave, desired));
      const staggerBase = isCar ? Math.max(3.6, 5.8 - tier * 0.28) : Math.max(1.8, 3.0 - tier * 0.20);
      for (let i = 0; i < actualCount; i++) {
        const pick = Math.floor(Math.random() * open.length);
        const lane = open.splice(pick, 1)[0];
        const extraStagger = (i === 3) ? 4.2 : 0;
        const staggerZ = zSpawn - i * (staggerBase + Math.random() * 2.6) - extraStagger;
        if (isLaneClear(lane, staggerZ + clearPad + 1.2, staggerZ - clearPad - 2.0, clearPad)) {
          spawnVehicle(lane, staggerZ, null);
        }
      }
    }

    // ---------------- Input ----------------
    const keys = Object.create(null);
    let steerPointerActive = false, steerPointerX = null;
    let touchGas = false, touchBrake = false;

    function clearKeys() { for (const k in keys) keys[k] = false; }

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        if (mode === MODE.PLAY) e.preventDefault();
      }
      if (e.repeat) return;
      keys[e.code] = true;
      if (e.code === 'KeyM') {
        settings.soundOn = !settings.soundOn;
        window.TRAudio.setEnabled(settings.soundOn);
        uiCallbacks.onSettingsSync(settings);
        persist();
      } else if (e.code === 'KeyC' && mode === MODE.PLAY) {
        camMode = (camMode + 1) % 3;
        const labels = [
          ['COCKPIT CAM', '1ST-PERSON INTERIOR'],
          ['HOOD CAM', 'LOW SPEED VIEW'],
          ['CHASE CAM', '3RD-PERSON EXTERIOR']
        ];
        uiCallbacks.onPopup(labels[camMode][0], labels[camMode][1], '#e8a857');
      } else if ((e.code === 'Escape' || e.code === 'KeyP') && (mode === MODE.PLAY || mode === MODE.PAUSE)) {
        togglePause();
      } else if ((e.code === 'Space' || e.code === 'Enter') && mode === MODE.OVER) {
        startRace();
      }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    window.addEventListener('blur', clearKeys);

    canvas.addEventListener('pointerdown', (e) => {
      window.TRAudio.init();
      if (mode === MODE.MENU || mode === MODE.GARAGE) {
        orbitDragging = true; lastPtrX = e.clientX; lastPtrY = e.clientY;
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (mode === MODE.PLAY) {
        steerPointerActive = true;
        const rect = canvas.getBoundingClientRect();
        const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        steerPointerX = Math.max(-WALL_HALF_W + 0.45, Math.min(WALL_HALF_W - 0.45, norm * 7.8));
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (orbitDragging && (mode === MODE.MENU || mode === MODE.GARAGE)) {
        orbitYaw -= (e.clientX - lastPtrX) * 0.008;
        orbitPitch = Math.max(0.08, Math.min(0.68, orbitPitch + (e.clientY - lastPtrY) * 0.005));
        lastPtrX = e.clientX; lastPtrY = e.clientY;
      } else if (steerPointerActive && mode === MODE.PLAY) {
        const rect = canvas.getBoundingClientRect();
        const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        steerPointerX = Math.max(-WALL_HALF_W + 0.45, Math.min(WALL_HALF_W - 0.45, norm * 7.8));
      }
    });
    const endPtr = () => { orbitDragging = false; steerPointerActive = false; steerPointerX = null; };
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', endPtr);

    resetRun();

    function update(dt) {
      time += dt;
      const sc = getEffectiveScooterSpec();
      const led = getActiveLed();

      if (mode === MODE.MENU || mode === MODE.GARAGE) {
        if (!orbitDragging) orbitYaw += dt * (garageExploded ? 0.16 : 0.22);
        const targetExp = (mode === MODE.GARAGE && garageExploded) ? 1.0 : 0.0;
        explodeBlend += (targetExp - explodeBlend) * Math.min(1, dt * 6.5);
        curveCurrent += (0.12 - curveCurrent) * Math.min(1, dt * 2);
        window.TRAudio.updateEngine(0, false, settings.wetness, false, 0, 0, dt);
        if (time - lastTftDraw > 0.12) {
          lastTftDraw = time;
          updateTftDisplay(0, false, false, 1, sc, led);
        }
        return;
      }
      if (mode !== MODE.PLAY) {
        window.TRAudio.updateEngine(0, false, settings.wetness, false, 0, 0, dt);
        return;
      }

      // Distance progression (0 -> 1 over 3,500m) smoothly raises the top-speed stage from ~100 km/h up to ~190 km/h!
      const prog = Math.min(1, distance / 3500);
      const zIdx = Math.floor(distance / 800) % ZONES.length;
      if (zIdx !== zoneIndex) {
        zoneIndex = zIdx;
        uiCallbacks.onZoneChange(ZONES[zoneIndex].name);
      }

      curveTimer -= dt;
      if (curveTimer <= 0) {
        curveTimer = 4.8 + Math.random() * 4.5;
        curveTarget = (Math.random() - 0.5) * (1.5 + prog * 0.7);
      }
      curveCurrent += (curveTarget - curveCurrent) * Math.min(1, dt * 0.42);

      // Steering & Pure Manual Throttle / Brake (No Boost!)
      const left = keys['ArrowLeft'] || keys['KeyA'];
      const right = keys['ArrowRight'] || keys['KeyD'];
      const wantGas = keys['ArrowUp'] || keys['KeyW'] || touchGas;
      const wantBrake = keys['ArrowDown'] || keys['KeyS'] || touchBrake;

      let steer = 0;
      if (left) steer -= 1;
      if (right) steer += 1;
      if (steerPointerActive && steerPointerX !== null && steer === 0) {
        steer = Math.max(-1, Math.min(1, (steerPointerX - player.x) * 1.15));
      }

      const isCar = isCarMode();
      const moveFactor = Math.min(1, player.kmh / 18);
      const spdGrip = 0.72 + Math.min(0.40, player.kmh / 260);

      let maxLat;
      if (isCar) {
        // Balanced, weighty car steering with smooth progressive ease-in so lane changes feel controlled rather than twitchy
        if (steer !== 0) {
          if (Math.sign(steer) !== Math.sign(player.steerHold) && Math.abs(player.steerHold) > 0.05) {
            player.steerHold += (steer - player.steerHold) * Math.min(1, dt * 8.5);
          } else {
            player.steerHold = Math.max(-1, Math.min(1, player.steerHold + steer * dt * 3.5));
          }
        } else {
          const dec = dt * 5.8;
          if (Math.abs(player.steerHold) <= dec) player.steerHold = 0;
          else player.steerHold -= Math.sign(player.steerHold) * dec;
        }
        const holdMag = Math.abs(player.steerHold);
        const expSteer = Math.sign(player.steerHold) * (Math.pow(holdMag, 1.50) * 0.68 + holdMag * 0.32);
        maxLat = 5.8 * spdGrip * sc.handling * (0.20 + 0.80 * moveFactor);
        player.vx += (expSteer * maxLat - player.vx) * Math.min(1, dt * (steer !== 0 ? 5.8 : 7.0));
      } else {
        player.steerHold = 0;
        maxLat = 6.2 * spdGrip * sc.handling * (0.20 + 0.80 * moveFactor);
        player.vx += (steer * maxLat - player.vx) * Math.min(1, dt * (steer !== 0 ? 5.6 : 6.4));
      }
      player.x += player.vx * dt;
      chaseCamX += (player.x - chaseCamX) * Math.min(1, dt * 7.5);
      if (Math.abs(player.x - chaseCamX) > 0.65) chaseCamX = player.x - Math.sign(player.x - chaseCamX) * 0.65;

      const limit = getWallHalfW() - (isCar ? 0.90 : 0.30);
      if (player.x < -limit) { player.x = -limit; player.vx = Math.max(0, player.vx); }
      if (player.x > limit)  { player.x = limit;  player.vx = Math.min(0, player.vx); }

      // Road-side rumble strip / emergency shoulder vibration (scaled to wide Car Mode highway!)
      const sideStart = (isCar ? 6.05 : 6.55) * getRoadScaleX();
      const sideDepth = Math.max(0, Math.min(1, (Math.abs(player.x) - sideStart) / 0.95));
      const targetRumble = sideDepth * Math.min(1, player.kmh / 38);
      player.rumble += (targetRumble - player.rumble) * Math.min(1, dt * 16);

      // Exponential turn-in animations in Car Mode (yaw, suspension lean & steering wheel all start gently and ramp exponentially!)
      const turnRatio = Math.max(-1, Math.min(1, player.vx / Math.max(1, maxLat)));
      const trMag = Math.abs(turnRatio);
      const trSign = Math.sign(turnRatio);
      if (isCar) {
        const expYaw = trSign * Math.pow(trMag, 1.40) * 0.175;
        // True centrifugal car suspension body roll (turning left leans body RIGHT, turning right leans body LEFT!):
        // Tall heavy Mercedes-AMG G63 rolls noticeably more; stiff low-CG supercars (911 GT3, Concept GT) stay razor-flat!
        const rollMax = custom.carId === 'stuttgart-c63' ? 0.105
                      : (custom.carId === 'modena-giulia' ? 0.068
                      : (custom.carId === 'affalterbach-m5cs' ? 0.044 : 0.028));
        const expLean = trSign * Math.pow(trMag, 1.60) * rollMax;
        const hMag = Math.abs(player.steerHold);
        const expWheel = -Math.sign(player.steerHold) * Math.pow(hMag, 1.40) * 0.80;
        player.yaw += (-expYaw - player.yaw) * Math.min(1, dt * 9.5);
        player.lean += (expLean - player.lean) * Math.min(1, dt * 7.8);
        player.steerWheelRot += (expWheel - player.steerWheelRot) * Math.min(1, dt * 11.0);
      } else {
        const targetYaw = -turnRatio * 0.082;
        player.yaw += (targetYaw - player.yaw) * Math.min(1, dt * 8.5);
        const targetLean = -turnRatio * 0.118;
        player.lean += (targetLean - player.lean) * Math.min(1, dt * 8.5);
      }

      // ---------------- Realistic Torque + Aerodynamic Drag + Sustained Full-Throttle Top-End Creep ----------------
      // Stock KuKirin G2 Master cruises to ~120 km/h -> creeps to 127 km/h sustained; Bavaria M340i cruises 170 -> 176 km/h!
      const baseTopKmh = isCar ? sc.topKmh : (sc.topKmh - 5);
      const overdriveTopKmh = isCar ? (sc.topKmh + 6) : (sc.topKmh + 2);
      player.topCapKmh = overdriveTopKmh;
      player.braking = Boolean(wantBrake);
      player.accelerating = Boolean(wantGas && !wantBrake);

      // Subtle tunnel air-draft variation (±1.1 km/h) + realistic tire scrub when carving hard
      const draftKmh = Math.sin(time * 0.55) * 0.8 + Math.cos(time * 1.15) * 0.4;
      const turnScrub = Math.abs(turnRatio) * (player.kmh > 75 ? (isCar ? 2.4 : 3.2) : 1.0);

      if (player.braking) {
        player.fullThrottleTime = Math.max(0, player.fullThrottleTime - dt * 5.0);
        player.kmh = Math.max(0, player.kmh - ((isCar ? 76 : 62) * sc.brakeFactor) * dt);
      } else if (wantGas) {
        // Track sustained full-throttle time once near top-end to gradually unlock the final overdrive creep!
        if (player.kmh >= baseTopKmh - 8 && sideDepth < 0.15 && Math.abs(turnRatio) < 0.55) {
          player.fullThrottleTime = Math.min(10.0, player.fullThrottleTime + dt);
        } else {
          player.fullThrottleTime = Math.max(0, player.fullThrottleTime - dt * (1.2 + sideDepth * 3.0 + Math.abs(turnRatio) * 1.8));
        }
        const overdriveFrac = Math.max(0, Math.min(1, (player.fullThrottleTime - 1.4) / 6.8));
        const liveCeiling = baseTopKmh + overdriveFrac * (overdriveTopKmh - baseTopKmh) + draftKmh - sideDepth * 5.5;

        if (player.kmh < liveCeiling) {
          const speedRatio = player.kmh / Math.max(115, baseTopKmh);
          let torqueFalloff;
          if (player.kmh < baseTopKmh - 12) {
            torqueFalloff = Math.max(0.42, 1.0 - speedRatio * 0.52);
          } else if (player.kmh < baseTopKmh) {
            torqueFalloff = 0.22 + 0.18 * Math.max(0, (baseTopKmh - player.kmh) / 12);
          } else {
            torqueFalloff = 0.045;
          }
          const baseAccel = isCar ? 44.0 : 35.0;
          const gasAccelKmhS = baseAccel * sc.accelFactor * torqueFalloff;
          player.kmh = Math.min(liveCeiling, player.kmh + Math.max(0, gasAccelKmhS - turnScrub) * dt);
        } else {
          player.kmh = Math.max(liveCeiling, player.kmh - (3.5 + turnScrub + sideDepth * 5.0) * dt);
        }
      } else {
        player.fullThrottleTime = Math.max(0, player.fullThrottleTime - dt * 2.5);
        const dragKmhS = 3.6 + sideDepth * 4.2 + turnScrub * 0.8 + (player.kmh * player.kmh) * (isCar ? 0.00032 : 0.00048);
        player.kmh = Math.max(0, player.kmh - dragKmhS * dt);
      }

      player.speed = player.kmh / 3.6;
      const wheelR = isCar ? 0.35 : Math.max(0.10, sc.tireR || 0.15);
      player.wheelRot = (player.wheelRot + (player.speed / wheelR) * dt) % 628.3185;
      // Live Automatic/Paddle Gear-Shift Hand Animation + Assetto Corsa Exhaust Backfire Flames!
      if (isCar) {
        const gearStep = Math.max(30, sc.topKmh / 7.4);
        const curGear = Math.max(1, Math.min(8, Math.floor(player.kmh / gearStep) + 1));
        const isEv = (custom.carId === 'modena-giulia' || custom.carId === 'affalterbach-m5cs');
        const hasTurbo = (custom.carId === 'stuttgart-c63' || custom.carId === 'ingolstadt-rs5');
        if (curGear !== player.gear && player.kmh > 14) {
          const upshift = curGear > player.gear;
          player.shiftDir = upshift ? 1 : -1;
          player.gear = curGear;
          player.shiftAnim = 1.0;
          if (upshift && !isEv) {
            player.flameTimer = 0.24;
            if (window.TRAudio.playGearShift) window.TRAudio.playGearShift(hasTurbo, isEv);
          }
        }
        // Off-throttle high-RPM backfire crackle & exhaust flames (Assetto Corsa style!)
        if (!isEv && player.wasAccel && !player.accelerating && player.kmh > 95 && player.flameTimer <= 0.02) {
          player.flameTimer = 0.28;
          if (window.TRAudio.playBackfire) window.TRAudio.playBackfire(1.0);
        } else if (!isEv && player.accelerating && player.kmh > 170 && player.flameTimer <= 0 && Math.random() < dt * 0.42) {
          player.flameTimer = 0.16;
          if (window.TRAudio.playBackfire) window.TRAudio.playBackfire(0.7);
        }
        player.wasAccel = player.accelerating;
        if (player.flameTimer > 0) player.flameTimer = Math.max(0, player.flameTimer - dt);
        if (player.shiftAnim > 0) {
          player.shiftAnim = Math.max(0, player.shiftAnim - dt * 1.85);
        }
      }
      player.accelBlend += ((player.accelerating && player.kmh < overdriveTopKmh - 2 ? 1 : 0) - player.accelBlend) * Math.min(1, dt * 5.0);
      player.brakeBlend += ((player.braking && player.kmh > 10 ? 1 : 0) - player.brakeBlend) * Math.min(1, dt * 6.5);
      // Authentic per-car suspension squat (jump-up on gas) & nose-dive (dip forward on brake) — extra pronounced on the tall Mercedes-AMG G63!
      const isG63 = isCar && custom.carId === 'stuttgart-c63';
      const targetPitch = player.braking
        ? (isG63 ? -0.070 : (isCar ? -0.024 : -0.045))
        : (player.accelerating ? (isG63 ? 0.056 : (isCar ? 0.016 : 0.028)) : 0);
      player.pitch += (targetPitch - player.pitch) * Math.min(1, dt * (isG63 ? 6.2 : 7.0));
      const targetSuspY = isG63 ? (player.braking ? -0.028 : (player.accelerating ? 0.030 : 0)) : 0;
      player.suspY = (player.suspY || 0) + (targetSuspY - (player.suspY || 0)) * Math.min(1, dt * 6.5);
      player.bob += dt * (player.kmh > 2 ? (4 + player.speed * 0.22) : 0);

      // Smooth Dynamic Speed FOV Warp (expands cleanly with speed, surges subtly under hard throttle, compresses on braking)
      const fovMult = settings.dynamicFov === 'off' ? 0.0 : (settings.dynamicFov === 'high' ? 1.0 : 0.55);
      const speedNormFov = Math.max(0, Math.min(1, (player.kmh - 20) / 170));
      const targetFovDeg = Math.max(48, Math.min(122,
        settings.baseFov + (speedNormFov * 20.0 + player.accelBlend * 4.5 - player.brakeBlend * 5.0) * fovMult
      ));
      player.currentFov += (targetFovDeg - player.currentFov) * Math.min(1, dt * 6.5);
      if (player.invuln > 0) player.invuln -= dt;

      // Distance & Score
      const step = player.speed * dt;
      distance += step;
      tunnelScroll += step;
      score += step * 2.5 * combo;

      if (combo > 1) {
        comboTimer -= dt;
        if (comboTimer <= 0) combo = 1;
      }

      // Escalate traffic density every 500 meters (500m, 1000m, 1500m, 2000m...)!
      const newTier = Math.floor(distance / 500);
      if (newTier > trafficTier) {
        trafficTier = newTier;
        // Announce traffic escalation on odd 500m marks (even 1000m marks announce Police Pursuit!)
        if (trafficTier % 2 === 1) {
          const labels = ['BUSY TRAFFIC', 'HEAVY TRAFFIC', 'RUSH HOUR', 'GRIDLOCK', 'EXTREME RUSH', 'CHAOS EXPRESSWAY'];
          const lbl = labels[Math.min(labels.length - 1, trafficTier - 1)];
          uiCallbacks.onPopup(lbl, `${trafficTier * 500}M · TRAFFIC DENSITY LV.${trafficTier + 1}`, '#e8a857');
        }
      }

      // Progressive rush-hour spawn cadence: Scooter Mode spawns 2x denser bumper-to-bumper waves!
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        trySpawnTraffic();
        const speedFactor = Math.max(0.75, Math.min(2.1, player.kmh / 100));
        const tierDelay = isCar
          ? Math.max(0.11, 0.50 - Math.min(7, trafficTier) * 0.055) * 1.08
          : Math.max(0.06, 0.23 - Math.min(6, trafficTier) * 0.025);
        const jitter = isCar
          ? Math.max(0.04, 0.14 - Math.min(6, trafficTier) * 0.015) * 1.05
          : Math.max(0.02, 0.07 - Math.min(6, trafficTier) * 0.008);
        spawnTimer = (tierDelay / speedFactor) + Math.random() * jitter;
      }

      // Update Traffic AI, Tight Fair Rounded-Box Collisions & Near-Misses
      const SCOOTER_HALF_W = isCar ? 0.66 : 0.24;
      const SCOOTER_HALF_L = isCar ? 1.70 : 0.59;
      // Exact Z-plane of the first-person cockpit camera eye (cars behind this are invisible in 1st-person)
      const fpViewCutoffZ = isCar ? -0.05 : ((-sc.deckL * 0.5 - sc.tireR * 1.05) + 0.415);
      for (let i = vehicles.length - 1; i >= 0; i--) {
        const v = vehicles[i];
        v.braking = false;
        // Natural continuous highway speed drift (±4.5 km/h) + realistic occasional brief tap-brakes!
        const speedWave = Math.sin(time * v.speedFreq + v.speedPhase) * 1.25;
        if (v.overtakeBoost > 0) v.overtakeBoost = Math.max(0, v.overtakeBoost - dt * 0.65);
        v.tapBrakeCooldown -= dt;
        if (v.tapBrakeTimer > 0) {
          v.tapBrakeTimer -= dt;
        } else if (v.tapBrakeCooldown <= 0 && v.signal === 0 && v.overtakeBoost <= 0.1 && v.z < -14 && v.z > -88) {
          v.tapBrakeCooldown = 5.5 + Math.random() * 9.0;
          if (Math.random() < 0.34) v.tapBrakeTimer = 0.55 + Math.random() * 0.70;
        }
        const wantCruise = v.baseSpeed + speedWave + v.overtakeBoost;
        let tSpd = wantCruise;
        if (v.tapBrakeTimer > 0) {
          tSpd = Math.max(14, wantCruise - (1.8 + (v.isTruck ? 0.8 : 1.5)));
          v.braking = true;
        }

        // Scan for the closest slower vehicle directly ahead in our current/target lane
        let blocker = null;
        let minGap = 999;
        for (let j = 0; j < vehicles.length; j++) {
          if (i === j) continue;
          const o = vehicles[j];
          const samePath = (o.lane === v.lane || o.targetLane === v.lane || Math.abs(o.x - v.x) < v.halfW + o.halfW + 0.35);
          if (!samePath) continue;
          const gap = (v.z - v.lenF) - (o.z + o.lenR);
          if (gap > -1.5 && gap < minGap) {
            minGap = gap;
            blocker = o;
          }
        }

        // REAL-LIFE HIGHWAY OVERTAKING AI: faster sports/passenger cars actively signal & pass slower cars/trucks!
        const minAllowedLane = v.isTruck ? 2 : 0; // Trucks strictly stay in right lanes 2 & 3!
        if (blocker && blocker.speed < wantCruise - 0.5 && minGap < 34.0) {
          // Try to overtake before getting stuck right behind the slower vehicle!
          if (v.signal === 0 && v.z < -12 && v.z > -162) {
            // Prefer passing on the LEFT first (classic highway rule), fallback to right if left is blocked
            const tryDirs = v.lane > minAllowedLane ? [-1, 1] : [1];
            for (const dir of tryDirs) {
              const cand = v.lane + dir;
              if (cand < minAllowedLane || cand > 3) continue;
              // Never cut abruptly across the player's nose when right beside the player
              if (Math.abs(v.z) < 13 && Math.abs(laneX(cand) - player.x) < 2.0) continue;
              if (isLaneClear(cand, v.z + v.lenR + 4.0, v.z - v.lenF - 7.5, 2.6)) {
                v.signal = dir;
                v.targetLane = cand;
                v.signalTimer = (v.type === 'supercar' || v.type === 'muscle') ? 1.05 : 1.25;
                v.overtakeBoost = (v.type === 'supercar') ? 3.5 : ((v.type === 'muscle') ? 2.6 : 1.8);
                break;
              }
            }
          }
          // Smooth safe following & braking if closing in while waiting to pass or boxed in
          if (minGap < 12.5) {
            const safeRatio = Math.max(0, (minGap - 4.2) / 8.3);
            const followSpd = Math.max(10, blocker.speed - (minGap < 5.2 ? 2.2 : 0.4));
            const limited = followSpd + (wantCruise - followSpd) * safeRatio * safeRatio;
            if (limited < tSpd) {
              tSpd = limited;
              if (v.speed - tSpd > 0.6 || minGap < 7.5) v.braking = true;
            }
          }
        } else if (v.signal === 0 && v.z < -18 && v.z > -158) {
          // Active realistic lane-changing across the highway (fast cars weave left/right, trucks occasionally swap 2<->3)
          const baseRate = v.isTruck ? 0.06 : 0.24;
          const laneChangeRate = Math.min(0.48, baseRate + trafficTier * 0.035);
          if (Math.random() < laneChangeRate * dt) {
            const isFast = (v.type === 'supercar' || v.type === 'muscle');
            const prefDir = isFast ? (v.lane > 0 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
            const tryDirs = [prefDir, -prefDir];
            for (const dir of tryDirs) {
              const cand = v.lane + dir;
              if (cand < minAllowedLane || cand > 3) continue;
              if (Math.abs(v.z) < 14 && Math.abs(laneX(cand) - player.x) < 2.1) continue;
              if (isLaneClear(cand, v.z + v.lenR + 4.5, v.z - v.lenF - 7.5, 2.8)) {
                v.signal = dir;
                v.targetLane = cand;
                v.signalTimer = 1.15;
                break;
              }
            }
          }
        }

        const accelRate = v.braking ? 6.2 : ((v.type === 'supercar' || v.type === 'muscle') ? 3.8 : 2.6);
        v.speed += (tSpd - v.speed) * Math.min(1, dt * accelRate);

        let latVel = 0;
        if (v.signal !== 0) {
          v.signalTimer -= dt;
          if (v.signalTimer <= 0) {
            // Mid-merge safety check: abort back to own lane if target lane became occupied right beside us!
            const tx = laneX(v.targetLane);
            const halfway = Math.abs(v.x - laneX(v.lane)) > 1.85 * getRoadScaleX();
            let sideBlocked = false;
            if (!halfway) {
              for (let j = 0; j < vehicles.length; j++) {
                if (i === j) continue;
                const o = vehicles[j];
                if (Math.abs(o.x - tx) < o.halfW + v.halfW + 0.35 &&
                    (v.z - v.lenF) < (o.z + o.lenR + 2.5) && (v.z + v.lenR) > (o.z - o.lenF - 2.5)) {
                  sideBlocked = true; break;
                }
              }
            }
            if (sideBlocked) {
              v.targetLane = v.lane;
              v.signal = 0;
            } else {
              const dx = tx - v.x;
              // Slow, smooth, realistic highway lane changes (~2.5-3.3s glide across the 3.8m lane!)
              const mergeSpd = (v.type === 'supercar' || v.type === 'muscle') ? 1.50 : 1.15;
              const moveX = Math.sign(dx) * Math.min(Math.abs(dx), mergeSpd * dt);
              v.x += moveX;
              latVel = moveX / Math.max(0.001, dt);
              if (Math.abs(tx - v.x) < 0.04) { v.x = tx; v.lane = v.targetLane; v.signal = 0; latVel = 0; }
            }
          }
        }
        v.vx += (latVel - v.vx) * Math.min(1, dt * 10);
        // Realistic rolling tire RPM, front-wheel steering angle, suspension roll & brake nose-dive!
        const vm = vehicleMeshes[v.type];
        const wRad = (vm && vm.wheelMeta) ? vm.wheelMeta.axles[3] : 0.36;
        v.wheelRot = (v.wheelRot + (v.speed / wRad) * dt) % 628.3185;
        v.steerAngle += (Math.max(-0.32, Math.min(0.32, v.vx * 0.115)) - v.steerAngle) * Math.min(1, dt * 11);
        v.roll += (Math.max(-0.045, Math.min(0.045, -v.vx * 0.012)) - v.roll) * Math.min(1, dt * 9);
        v.pitch += ((v.braking ? -0.016 : 0) - v.pitch) * Math.min(1, dt * 8);

        v.z += (player.speed - v.speed) * dt;

        // Ultra-precise rounded-corner hitbox matching exact 3D mesh silhouettes!
        // Remove hitbox for any passed NPC car that is behind first-person view (only visible in mirror),
        // and automatically restore its hitbox if the player slows down and the car comes back into first-person view!
        // (Police Interceptor is handled separately below and always keeps its hitbox from behind.)
        const inFirstPersonView = (v.z - v.lenF) <= fpViewCutoffZ;
        const vCenterZ = v.z + (v.lenR - v.lenF) * 0.5;
        const vHalfL = (v.lenF + v.lenR) * 0.5;
        // For articulated semi-trucks, tractor cab is slightly narrower (-7.42..-3.0) than rear trailer
        let effHalfW = v.halfW;
        if (v.type === 'semi' && v.z > 3.1) effHalfW = 1.07;
        if (isCar) effHalfW *= 0.88; // Tighter, fairer car-mode passing clearance!
        const cr = v.cornerR || 0.18;
        const latDist = Math.abs(player.x - v.x);
        const zDist = Math.abs(vCenterZ);
        const hitDistW = effHalfW + SCOOTER_HALF_W;
        const hitDistL = vHalfL + SCOOTER_HALF_L;
        const ex = Math.max(0, latDist - (hitDistW - cr));
        const ez = Math.max(0, zDist - (hitDistL - cr));
        const collided = inFirstPersonView && ((ex * ex + ez * ez) < (cr * cr));

        if (collided && player.invuln <= 0) {
          player.hp -= 1;
          combo = 1; comboTimer = 0;
          const push = player.x >= v.x ? 1 : -1;
          player.vx = push * 10;
          player.x = Math.max(-limit, Math.min(limit, v.x + push * (hitDistW + 0.35)));
          player.kmh = Math.max(30, player.kmh * 0.58);
          player.speed = player.kmh / 3.6;
          player.wheelRot = (player.wheelRot + (player.speed / wheelR) * dt) % 628.3185;
          player.invuln = 1.35;
          shakeTime = 0.38; shakeMag = 0.36;
          flashAmt = 0.55; flashColor = [1.0, 0.14, 0.20];
          window.TRAudio.playCrash(true);

          if (player.hp <= 0) {
            mode = MODE.OVER;
            dirtyStaticFrame = true;
            const earnedCr = Math.max(40, Math.round(score * 0.08 + distance * 0.25));
            credits += earnedCr;
            if (Math.floor(score) > bestScore) bestScore = Math.floor(score);
            persist();
            if (window.TRMulti && window.TRMulti.isActive()) window.TRMulti.sendCrash();
            uiCallbacks.onGameOver({ score: Math.floor(score), bestScore, distance: Math.floor(distance), nearMisses, maxCombo, earnedCr, credits });
            return;
          }
        }

        if (!v.nearMissed && v.z + v.lenR > -0.5 && v.z - v.lenF < 0.5) {
          const gap = latDist - hitDistW;
          if (gap > 0 && gap < 1.22 && player.invuln <= 0 && Math.abs(player.speed - v.speed) > 2.0) {
            v.nearMissed = true;
            nearMisses += 1;
            combo = Math.min(12, combo + 1);
            maxCombo = Math.max(maxCombo, combo);
            comboTimer = 4.4;
            const insane = gap < 0.50;
            const bonus = Math.round((insane ? 260 : 140) * combo);
            score += bonus;
            // Slipstream Adrenaline Surge: razor-close passes kick your momentum forward + subtle camera thrill!
            if (player.accelerating) {
              const surge = insane ? (isCar ? 4.8 : 3.2) : (isCar ? 2.4 : 1.6);
              player.kmh = Math.min(overdriveTopKmh + 4, player.kmh + surge);
            }
            if (insane) { shakeTime = Math.max(shakeTime, 0.14); shakeMag = Math.max(shakeMag, 0.014); }
            window.TRAudio.playWhoosh(insane ? 1.45 : 1.0, v.isTruck);
            window.TRAudio.playNearMiss(combo);
            if ((v.isTruck && gap < 0.78) || (insane && Math.random() < 0.45)) window.TRAudio.playHorn(v.isTruck);
            const title = combo >= 10 ? 'GODLIKE CHAIN' : (combo >= 5 ? 'APEX STREAK' : (insane ? 'RAZOR SPLIT' : (v.isTruck ? 'TRUCK SLIPSTREAM' : 'CLOSE PASS')));
            const col = combo >= 5 ? '#38bdf8' : (insane ? '#e8a857' : '#f4f1ea');
            uiCallbacks.onPopup(title, `+${bonus}  ×${combo}`, col);
          }
        }

        if (!v.passed && v.z - v.lenF > 1.2) {
          v.passed = true;
          if (!v.nearMissed && player.kmh > 85 && Math.abs(player.x - v.x) < 3.6) window.TRAudio.playWhoosh(0.65, v.isTruck);
        }
        // Keep overtaken vehicles alive behind the player up to +82m and far ahead to -220m!
        if (v.z - v.lenF > 82 || v.z + v.lenR < -220) vehicles.splice(i, 1);
      }

      // ---------------- Police Interceptor Pursuit (Every 1,000 Meters!) ----------------
      if (!police.active && distance >= nextPoliceDist) {
        let bestLane = 1, bestScore = -1e9;
        for (let l = 0; l < 4; l++) {
          const lx = laneX(l);
          let clear = true;
          for (const v of vehicles) {
            if (Math.abs(v.x - lx) < v.halfW + 1.15 && Math.abs(v.z - 42) < v.lenF + v.lenR + 8) { clear = false; break; }
          }
          const laneScore = (clear ? 100 : 0) - Math.abs(lx - player.x);
          if (laneScore > bestScore) { bestScore = laneScore; bestLane = l; }
        }
        police.active = true;
        police.x = laneX(bestLane);
        police.targetX = police.x;
        police.vx = 0;
        police.z = 42; // Spawn directly in rearview mirror sightline!
        police.kmh = Math.max(108, Math.min(sc.topKmh - 4, player.kmh + 12));
        police.speed = police.kmh / 3.6;
        police.chaseTimer = 26.0;
        police.escapeTimer = 0;
        nextPoliceDist += 1000;
        uiCallbacks.onPopup('POLICE PURSUIT', 'INTERCEPTOR BEHIND YOU · CHECK MIRROR', '#f43f5e');
      }

      if (police.active) {
        police.chaseTimer -= dt;
        // Faster than regular traffic (64-96 km/h), scales with scooter tier so he genuinely pushes you!
        const copCruiseKmh = Math.max(108, Math.min(sc.topKmh - 5, Math.round(sc.topKmh * 0.89)));
        // Slight rubber-band surge when far back so he stays intensely visible in the mirror
        let targetCopKmh = copCruiseKmh + (police.z > 34 ? 9 : (police.z > 20 ? 4 : 0));

        // Smart Traffic-Weaving AI: scan all 4 lanes + split gaps + player's X using zero-GC scratch array!
        const rSX = getRoadScaleX();
        copCandidates[0] = LANE_X[0] * rSX; copCandidates[1] = LANE_X[1] * rSX;
        copCandidates[2] = LANE_X[2] * rSX; copCandidates[3] = LANE_X[3] * rSX;
        copCandidates[4] = -3.8 * rSX; copCandidates[5] = 0.0; copCandidates[6] = 3.8 * rSX;
        copCandidates[7] = Math.max(-6.4 * rSX, Math.min(6.4 * rSX, player.x));
        const copWallLim = getWallHalfW() - 1.10;
        let bestX = police.x, bestCandScore = -1e9;
        for (let ci = 0; ci < 8; ci++) {
          const cx = copCandidates[ci];
          let penalty = 0;
          for (const v of vehicles) {
            if (Math.abs(v.x - cx) < v.halfW + police.halfW + 0.34) {
              const zAhead = (police.z - police.lenF) - (v.z + v.lenR); // >0 means car is in front of cop
              const zBehind = (v.z - v.lenF) - (police.z + police.lenR);
              if (zAhead < 28 && zBehind < 2.5) {
                if (zAhead < 1.5 && zBehind < 1.5) penalty += 1000; // overlapping right beside/in front
                else penalty += Math.max(25, (28 - Math.max(0, zAhead)) * 18);
              }
            }
          }
          const cScore = -penalty - Math.abs(cx - player.x) * 4.5 - Math.abs(cx - police.x) * 1.1;
          if (cScore > bestCandScore) { bestCandScore = cScore; bestX = cx; }
        }
        police.targetX = Math.max(-copWallLim, Math.min(copWallLim, bestX));

        // Check if an NPC car is directly blocking the cop's nose while weaving — brake briefly so he doesn't clip through cars!
        for (const v of vehicles) {
          if (Math.abs(v.x - police.x) < v.halfW + police.halfW + 0.16) {
            const gapFront = (police.z - police.lenF) - (v.z + v.lenR);
            if (gapFront > -1.0 && gapFront < 8.5) {
              targetCopKmh = Math.min(targetCopKmh, v.speed * 3.6 + 2.5);
            }
            // Soft lateral push-out if brushing side-by-side with a vehicle
            if (gapFront < 0.2 && (v.z - v.lenF) < (police.z + police.lenR + 0.2)) {
              const pushDir = police.x >= v.x ? 1 : -1;
              police.x = Math.max(-copWallLim, Math.min(copWallLim, v.x + pushDir * (v.halfW + police.halfW + 0.18)));
            }
          }
        }

        const wantVx = Math.max(-8.2, Math.min(8.2, (police.targetX - police.x) * 4.4));
        police.vx += (wantVx - police.vx) * Math.min(1, dt * 9.0);
        police.x = Math.max(-copWallLim, Math.min(copWallLim, police.x + police.vx * dt));

        police.kmh += (targetCopKmh - police.kmh) * Math.min(1, dt * 2.8);
        police.speed = police.kmh / 3.6;
        police.wheelRot = (police.wheelRot + (police.speed / 0.35) * dt) % 628.3185;
        police.steerAngle += (Math.max(-0.36, Math.min(0.36, police.vx * 0.062)) - police.steerAngle) * Math.min(1, dt * 12);
        police.roll += (Math.max(-0.055, Math.min(0.055, -police.vx * 0.0085)) - police.roll) * Math.min(1, dt * 10);
        police.z += (player.speed - police.speed) * dt;

        // Keep cop ALWAYS visible in the rearview mirror while pursuit is active!
        if (police.z > 54) police.z = 54;
        if (police.z >= 49 && player.kmh > copCruiseKmh - 2) police.escapeTimer += dt;
        else police.escapeTimer = Math.max(0, police.escapeTimer - dt * 0.5);

        // Exact rounded-box contact check: ONE touch from the Police Interceptor = BUSTED!
        const pCenterZ = police.z + (police.lenR - police.lenF) * 0.5;
        const pHalfL = (police.lenF + police.lenR) * 0.5;
        const pLat = Math.abs(player.x - police.x);
        const pZDist = Math.abs(pCenterZ);
        const pHitW = police.halfW + SCOOTER_HALF_W;
        const pHitL = pHalfL + SCOOTER_HALF_L;
        const pex = Math.max(0, pLat - (pHitW - police.cornerR));
        const pez = Math.max(0, pZDist - (pHitL - police.cornerR));
        if ((pex * pex + pez * pez) < (police.cornerR * police.cornerR)) {
          player.hp = 0;
          mode = MODE.OVER;
          dirtyStaticFrame = true;
          shakeTime = 0.42; shakeMag = 0.40;
          flashAmt = 0.65; flashColor = [0.10, 0.42, 1.0];
          window.TRAudio.playCrash(true);
          const earnedCr = Math.max(40, Math.round(score * 0.08 + distance * 0.25));
          credits += earnedCr;
          if (Math.floor(score) > bestScore) bestScore = Math.floor(score);
          persist();
          if (window.TRMulti && window.TRMulti.isActive()) window.TRMulti.sendCrash();
          uiCallbacks.onGameOver({ score: Math.floor(score), bestScore, distance: Math.floor(distance), nearMisses, maxCombo, busted: true, earnedCr, credits });
          return;
        }

        // Evade pursuit if you outrun him cleanly or survive the full chase window!
        if (police.escapeTimer >= 7.0 || police.chaseTimer <= 0) {
          police.active = false;
          score += 1500;
          uiCallbacks.onPopup('PURSUIT EVADED', '+1,500 ESCAPE BONUS', '#4ade80');
        }
      }

      if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
      if (flashAmt > 0) flashAmt = Math.max(0, flashAmt - dt * 1.9);

      // Instant 1-km/h Speedometer Updates (110 -> 111 -> 112 with zero skipped numbers!) + 8 Hz radio EQ!
      const curKmhInt = Math.round(player.kmh);
      if (curKmhInt !== lastTftKmh || (time - lastTftDraw) >= 0.08) {
        lastTftKmh = curKmhInt;
        lastTftDraw = time;
        updateTftDisplay(player.kmh, player.accelerating, player.braking, combo, sc, led);
      }

      // Multiplayer 30 Hz P2P State Sync & Smooth 120+ FPS Dead-Reckoning Interpolation
      const mpActive = Boolean(window.TRMulti && window.TRMulti.isActive());
      if (mpActive) {
        window.TRMulti.stepRemotes(dt);
        window.TRMulti.sendState({
          x: player.x, dist: distance, kmh: player.kmh, vx: player.vx,
          yaw: player.yaw, lean: player.lean, pitch: player.pitch,
          steer: isCar ? -player.steerWheelRot * 0.42 : 0,
          braking: player.braking, alive: player.hp > 0, score
        });
        // Optional Player-to-Player Collision (OFF by default — toggleable anytime in the corner!)
        if (mpCollision && player.invuln <= 0) {
          for (const r of window.TRMulti.getRemoteStates().values()) {
            if (!r.inRace || !r.alive) continue;
            const relZ = distance - r.dist;
            const rHW = r.vehicleType === 'car' ? 0.72 : 0.28;
            const rHL = r.vehicleType === 'car' ? 1.85 : 0.65;
            if (Math.abs(relZ) < (SCOOTER_HALF_L + rHL) && Math.abs(player.x - r.x) < (SCOOTER_HALF_W + rHW)) {
              // Clean side-bump push away without instant cheap wipeout!
              const pushDir = player.x >= r.x ? 1 : -1;
              player.x += pushDir * 0.42;
              player.vx = pushDir * 4.5;
              player.kmh = Math.max(25, player.kmh * 0.88);
              shakeTime = 0.22; shakeMag = 0.035;
              window.TRAudio.playCrash(false);
              uiCallbacks.onPopup('RIVAL CONTACT', 'RUBBING IS RACING', '#fb7185');
              player.invuln = 0.45;
              break;
            }
          }
        }
      }

      const policeProx = police.active ? Math.max(0.14, Math.min(1.0, 1.0 - police.z / 58.0)) : 0.0;
      window.TRAudio.updateEngine(player.kmh, player.accelerating, settings.wetness, true, player.rumble, policeProx, dt, isCar, custom.carId, player.braking);
      const hudDist = Math.floor(distance);
      const hudPolDist = Math.max(0, Math.round(police.z));
      const hudPolPhase = Math.floor(time * 9.5) % 2;
      if (mpActive || curKmhInt !== lastHudKmh || hudDist !== lastHudDist || combo !== lastHudCombo || police.active !== lastHudPol || (police.active && (hudPolDist !== lastHudPolDist || hudPolPhase !== lastHudPolPhase))) {
        lastHudKmh = curKmhInt; lastHudDist = hudDist; lastHudCombo = combo;
        lastHudPol = police.active; lastHudPolDist = hudPolDist; lastHudPolPhase = hudPolPhase;
        hudPayload.score = Math.floor(score);
        hudPayload.distance = hudDist;
        hudPayload.kmh = curKmhInt;
        hudPayload.hp = player.hp;
        hudPayload.maxHp = player.maxHp;
        hudPayload.combo = combo;
        hudPayload.zone = ZONES[zoneIndex].name;
        hudPayload.policeActive = police.active;
        hudPayload.policeDist = hudPolDist;
        hudPayload.policePhase = hudPolPhase;
        hudPayload.hideCornerMirror = isCar && camMode === 0;
        if (mpActive) {
          const list = [{ name: 'YOU', dist: distance, kmh: curKmhInt, alive: player.hp > 0, isMe: true, gapM: 0 }];
          for (const r of window.TRMulti.getRemoteStates().values()) {
            if (!r.inRace) continue;
            list.push({ name: r.name || 'RACER', dist: r.dist, kmh: Math.round(r.kmh), alive: r.alive, isMe: false, gapM: Math.round(r.dist - distance) });
          }
          list.sort((a, b) => b.dist - a.dist);
          hudPayload.mpStandings = list;
        } else {
          hudPayload.mpStandings = null;
        }
        uiCallbacks.onHudUpdate(hudPayload);
      }
    }

    let lastHudKmh = -1, lastHudDist = -1, lastHudCombo = -1, lastHudPol = false, lastHudPolDist = -1, lastHudPolPhase = -1;
    const hudPayload = { score: 0, distance: 0, kmh: 0, hp: 1, maxHp: 1, combo: 1, zone: '', policeActive: false, policeDist: 0, policePhase: 0, hideCornerMirror: false };

    // ---------------- WebGL2 Render Helpers (Zero-Allocation Uniform Cache!) ----------------
    const mProj = M4.create(), mView = M4.create(), mViewProj = M4.create(), mModel = M4.create();
    const mNorm = new Float32Array(9);
    let drawCalls = 0;
    let frameCount = 0;

    // Pre-allocated color constants (eliminates hundreds of per-frame GC array allocations!)
    const C_ZERO = new Float32Array([0, 0, 0]);
    const C_ONE = new Float32Array([1, 1, 1]);
    const C_GRAY = new Float32Array([0.5, 0.5, 0.5]);
    const C_CARBON = new Float32Array([0.07, 0.08, 0.10]);
    const C_CHROME = new Float32Array([0.88, 0.91, 0.95]);
    const C_RUBBER = new Float32Array([0.052, 0.055, 0.062]);
    const C_GLASS = new Float32Array([0.03, 0.05, 0.08]);
    const C_PLATE = new Float32Array([0.95, 0.96, 0.98]);
    const C_PLATE_EM = new Float32Array([0.85, 0.90, 1.0]);
    const C_TAIL = new Float32Array([1.0, 0.05, 0.07]);
    const C_TAIL_EM = new Float32Array([1.0, 0.08, 0.10]);
    const C_HEAD = new Float32Array([1.0, 0.98, 0.92]);
    const C_HEAD_EM = new Float32Array([1.0, 0.96, 0.88]);
    const C_AMBER = new Float32Array([1.0, 0.62, 0.06]);
    const C_AMBER_EM = new Float32Array([1.0, 0.65, 0.08]);
    const C_TURN_ON = new Float32Array([1.0, 0.66, 0.04]);
    const C_TURN_EM = new Float32Array([1.0, 0.64, 0.02]);
    const C_METAL_TUN = new Float32Array([0.16, 0.18, 0.22]);
    const C_EXIT = new Float32Array([0.12, 0.95, 0.38]);
    const C_EXIT_EM = new Float32Array([0.12, 0.98, 0.42]);
    const C_RED_EM = new Float32Array([0.95, 0.12, 0.14]);
    const C_RED_EM_LIT = new Float32Array([1.0, 0.15, 0.16]);
    const C_TRUCK_TINT = new Float32Array([1.0, 0.92, 0.85]);
    const C_COP_BASE = new Float32Array([0.038, 0.042, 0.055]);
    const C_COP_TINT = new Float32Array([0.42, 0.68, 1.0]);
    const C_COP_WHITE = new Float32Array([0.92, 0.94, 0.97]);
    const C_COP_WHITE_TINT = new Float32Array([0.90, 0.95, 1.0]);
    const C_COP_HEAD_EM = new Float32Array([0.94, 0.98, 1.0]);
    const C_COP_RED = new Float32Array([1.0, 0.06, 0.12]);
    const C_COP_RED_EM = new Float32Array([1.0, 0.08, 0.14]);
    const C_COP_BLUE = new Float32Array([0.08, 0.38, 1.0]);
    const C_COP_BLUE_EM = new Float32Array([0.10, 0.46, 1.0]);

    const C_SC_CARBON = new Float32Array([0.09, 0.10, 0.12]);
    const C_SC_CHROME = new Float32Array([0.88, 0.91, 0.96]);
    const C_SC_RUBBER = new Float32Array([0.055, 0.058, 0.065]);
    const C_SC_HL = new Float32Array([0.95, 0.98, 1.0]);
    const C_SC_HL_EM = new Float32Array([0.88, 0.96, 1.0]);
    const C_SC_TL = new Float32Array([0.9, 0.05, 0.08]);
    const C_SC_TL_EM = new Float32Array([1.0, 0.08, 0.12]);
    const C_SC_AMBER = new Float32Array([1.0, 0.65, 0.08]);
    const C_GLOVE = new Float32Array([0.068, 0.072, 0.084]);
    const C_ARMOR = new Float32Array([0.10, 0.11, 0.13]);
    const C_INTERIOR_LINING = new Float32Array([0.016, 0.018, 0.022]);
    // High-contrast multi-material automotive finishes so Grey/Titanium cars never look mono-grey!
    const C_CAR_CARBON = new Float32Array([0.016, 0.018, 0.022]); // Deep Gloss Piano-Black / Forged Carbon (grilles, fender flares, diffusers)
    const C_CAR_RUBBER = new Float32Array([0.020, 0.022, 0.025]); // True Matte Jet-Black Tire Rubber & Weatherstrips
    const C_CAR_CHROME = new Float32Array([0.96, 0.97, 1.00]);    // Mirror-Polished Bright Chrome & Diamond-Cut Alloys
    const C_CAR_GLASS  = new Float32Array([0.012, 0.018, 0.028]); // Deep Smoked Sapphire-Black Limo Glass

    const matState = { metal: -1, rough: -1, cc: -1, ccRough: -1, emInt: -1, flake: -1, pattern: -1 };
    function resetMatCache() {
      matState.metal = matState.rough = matState.cc = matState.ccRough = matState.emInt = matState.flake = matState.pattern = -1;
    }

    function drawMesh(mesh) {
      if (!mesh) return;
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, mesh.type, 0);
      drawCalls++;
    }

    // Zero-allocation positional material setter (eliminates 30,000+ JS object allocations/sec at high FPS!)
    function setMat(u, base, metal, rough, cc, ccRough, tint, em, emInt, flake, pattern) {
      gl.uniform3fv(u.uBaseColor, base);
      if (metal !== matState.metal)     { gl.uniform1f(u.uMetallic, metal); matState.metal = metal; }
      if (rough !== matState.rough)     { gl.uniform1f(u.uRoughness, rough); matState.rough = rough; }
      if (cc !== matState.cc)           { gl.uniform1f(u.uClearcoat, cc); matState.cc = cc; }
      if (ccRough !== matState.ccRough) { gl.uniform1f(u.uClearcoatRough, ccRough); matState.ccRough = ccRough; }
      if (cc > 0.01 || flake > 0.01)    { gl.uniform3fv(u.uClearcoatTint, tint); }
      if (emInt > 0.001)                { gl.uniform3fv(u.uEmissive, em); }
      if (emInt !== matState.emInt)     { gl.uniform1f(u.uEmissiveIntensity, emInt); matState.emInt = emInt; }
      if (flake !== matState.flake)     { gl.uniform1f(u.uFlakeStrength, flake); matState.flake = flake; }
      if (pattern !== matState.pattern) { gl.uniform1f(u.uTilePattern, pattern); matState.pattern = pattern; }
    }

    const IDENT_NORM = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    const mModelTrans = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    let normIsIdentity = false;

    function setModelMatrix(u, tx, ty, tz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
      M4.fromTRS(mModel, tx, ty, tz, rx, ry, rz, sx, sy, sz);
      M4.normalMat3(mNorm, mModel);
      gl.uniformMatrix4fv(u.uModel, false, mModel);
      if (u.uNormalMat) gl.uniformMatrix3fv(u.uNormalMat, false, mNorm);
      normIsIdentity = false;
    }

    // Zero-trig fast path for axis-aligned tunnel bays, traffic cars & volumetric cones!
    function setModelTranslate(u, tx, ty, tz) {
      mModelTrans[12] = tx; mModelTrans[13] = ty; mModelTrans[14] = tz;
      gl.uniformMatrix4fv(u.uModel, false, mModelTrans);
      if (u.uNormalMat && !normIsIdentity) {
        gl.uniformMatrix3fv(u.uNormalMat, false, IDENT_NORM);
        normIsIdentity = true;
      }
    }

    const C_WHEEL_OFF = new Float32Array([999, 999, 0, 0]);
    const C_RIDER_SUIT = new Float32Array([0.075, 0.080, 0.092]);
    const C_RIDER_ARMOR = new Float32Array([0.11, 0.12, 0.14]);
    const C_RIDER_BOOTS = new Float32Array([0.055, 0.058, 0.066]);

    function drawSpinningWheels(u, m, wheelRot, steerAngle, isScooter, speedMs = 0) {
      if (!m.wheelRubber && !m.wheelRim) return;
      const blur = Math.max(0, Math.min(1, (speedMs - 5.0) / 21.0));
      if (u.uWheelBlur) gl.uniform1f(u.uWheelBlur, blur);
      if (m.wheelMeta && u.uWheelSpin) {
        gl.uniform1f(u.uWheelSpin, wheelRot);
        gl.uniform4fv(u.uWheelAxles, m.wheelMeta.axles);
        m.wheelMeta.extra[3] = steerAngle;
        gl.uniform4fv(u.uWheelExtra, m.wheelMeta.extra);
      }
      if (m.wheelRubber) {
        setMat(u, isScooter ? C_SC_RUBBER : C_CAR_RUBBER, 0.0, 0.92, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0);
        drawMesh(m.wheelRubber);
      }
      if (m.wheelRim) {
        setMat(u, isScooter ? C_SC_CHROME : C_CAR_CHROME, 0.96, 0.11, 0.35, 0.06, C_ONE, C_ZERO, 0.0, 0.0, 7.0);
        drawMesh(m.wheelRim);
      }
      if (u.uWheelSpin) {
        gl.uniform1f(u.uWheelSpin, 0.0);
        gl.uniform4fv(u.uWheelExtra, C_WHEEL_OFF);
      }
      if (u.uWheelBlur) gl.uniform1f(u.uWheelBlur, 0.0);
    }

    function drawRiderPartGroup(u, grp, trim, helmet, goggle) {
      if (!grp) return;
      if (grp.suit)   { setMat(u, C_RIDER_SUIT, 0.08, 0.72, 0.12, 0.36, C_ONE, C_ZERO, 0.0, 0.0, 9.0); drawMesh(grp.suit); }
      if (grp.armor)  { setMat(u, C_RIDER_ARMOR, 0.48, 0.30, 0.65, 0.12, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(grp.armor); }
      if (grp.helmet) { setMat(u, helmet.base, helmet.metal, helmet.rough, 1.0, 0.05, helmet.tint, C_ZERO, 0.0, 0.65, 8.0); drawMesh(grp.helmet); }
      if (grp.visor)  { setMat(u, C_GLASS, 0.06, 0.04, 1.0, 0.03, goggle.rgb, C_ZERO, 0.0, 0.0, 10.0); drawMesh(grp.visor); }
      if (grp.accent) { setMat(u, trim.rgb, 0.90, 0.24, 0.60, 0.10, C_ONE, C_ZERO, 0.0, 0.0, 6.0); drawMesh(grp.accent); }
      if (grp.chrome) { setMat(u, C_SC_CHROME, 0.96, 0.12, 0.40, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(grp.chrome); }
      if (grp.boots)  { setMat(u, C_RIDER_BOOTS, 0.04, 0.82, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(grp.boots); }
    }

    function drawRiderAt(u, x, y, z, overrideLean = null, overrideYaw = 0) {
      let rm = riderMeshes[custom.scooterId];
      if (!rm) {
        const sc = window.TRMeshes.SCOOTER_CATALOG.find(s => s.id === custom.scooterId) || window.TRMeshes.SCOOTER_CATALOG[0];
        rm = riderMeshes[custom.scooterId] = window.TRMeshes.buildRiderModel(gl, sc);
      }
      if (!rm) return;
      const trim = getActiveTrim();
      const helmet = getActiveHelmet();
      const goggle = getActiveGoggle();

      // Live dynamic cornering lean + subtle breathing + MotoGP horizon-leveling helmet look animation!
      const leanAngle = overrideLean !== null ? (overrideLean * 1.45) : (Math.sin(time * 0.95) * 0.14);
      const breathePitch = overrideLean !== null ? (-Math.abs(leanAngle) * 0.18 - (player.accelerating ? 0.08 : 0)) : (Math.sin(time * 2.1) * 0.022 - Math.abs(leanAngle) * 0.18);
      const headTurnYaw = overrideLean !== null ? (overrideYaw * 0.65 - leanAngle * 0.45) : (-leanAngle * 1.15 + Math.sin(time * 0.55) * 0.16);

      // 1. Planted lower body (boots & legs grounded on deck)
      if (Math.abs(overrideYaw) > 0.001) setModelMatrix(u, x, y, z, 0, overrideYaw, overrideLean || 0);
      else setModelTranslate(u, x, y, z);
      drawRiderPartGroup(u, rm.lower, trim, helmet, goggle);

      // 2. Articulated upper body pivoting smoothly around hip (dynamic cornering lean + tuck!)
      setModelMatrix(u, x, y + rm.hipPivotY, z + rm.hipPivotZ, breathePitch, overrideYaw - leanAngle * 0.25, leanAngle);
      drawRiderPartGroup(u, rm.upper, trim, helmet, goggle);

      // 3. Articulated dirt helmet pivoting at neck (tracks corner & counter-levels eyes with horizon!)
      const dyNeck = rm.neckPivotY - rm.hipPivotY;
      const dzNeck = rm.neckPivotZ - rm.hipPivotZ;
      const neckX = x - Math.sin(leanAngle) * dyNeck;
      const neckY = y + rm.hipPivotY + Math.cos(leanAngle) * dyNeck;
      const neckZ = z + rm.hipPivotZ + dzNeck;
      setModelMatrix(u, neckX, neckY, neckZ, breathePitch * 0.4, headTurnYaw, leanAngle * 0.35);
      drawRiderPartGroup(u, rm.head, trim, helmet, goggle);
    }

    function drawPlayerCarAt(u, x, y, z, rx, ry, rz, wheelRot = 0.0, steerAngle = 0.0, speedMs = 0.0, isBraking = false, overrideCfg = null) {
      const carId = (overrideCfg && overrideCfg.carId) || custom.carId;
      let cm = playerCarMeshes[carId];
      if (!cm) {
        const spec = window.TRMeshes.CAR_CATALOG.find(c => c.id === carId) || window.TRMeshes.CAR_CATALOG[0];
        cm = playerCarMeshes[carId] = window.TRMeshes.buildPlayerCar(gl, spec);
      }
      if (!cm) return;
      const paint = (overrideCfg && overrideCfg.paint) || getActivePaint();
      const trim = (overrideCfg && overrideCfg.trim) || getActiveTrim();
      const led = (overrideCfg && overrideCfg.led) || getActiveLed();
      setModelMatrix(u, x, y, z, rx, ry, rz);

      // Seal the ENTIRE inside of the car body (roof, doors, pillars, wheel arches, trunk) in matte dark charcoal
      // via back-face rendering — 100% solid interior with ZERO polygons ever touching the outside of the car!
      gl.cullFace(gl.FRONT);
      setMat(u, C_INTERIOR_LINING, 0.0, 0.96, 0.0, 0.5, C_ONE, C_ZERO, 0.0, 0.0, 0.0);
      drawMesh(cm.paint);
      if (cm.carbon) drawMesh(cm.carbon);
      gl.cullFace(gl.BACK);

      setMat(u, paint.base, Math.min(0.98, paint.metal + custom.metallicBoost), paint.rough, custom.clearcoat, 0.042, paint.tint, C_ZERO, 0.0, paint.flake * custom.flake, 8.0);
      drawMesh(cm.paint);
      if (cm.trim)      { setMat(u, trim.rgb, 0.78, 0.18, 0.88, 0.05, C_ONE, C_ZERO, 0.0, 0.0, 6.0); drawMesh(cm.trim); }
      if (cm.carbon)    { setMat(u, C_CAR_CARBON, 0.14, 0.20, 0.92, 0.05, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(cm.carbon); }
      if (cm.rubber)    { setMat(u, C_CAR_RUBBER, 0.0, 0.92, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(cm.rubber); }
      if (cm.chrome)    { setMat(u, C_CAR_CHROME, 0.99, 0.06, 0.60, 0.04, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(cm.chrome); }
      drawSpinningWheels(u, cm, wheelRot, steerAngle, false, speedMs);
      if (cm.led)       { setMat(u, led.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, led.rgb, 1.05, 0.0, 0.0); drawMesh(cm.led); }
      if (cm.headlight) { setMat(u, C_SC_HL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_HL_EM, 11.0, 0.0, 0.0); drawMesh(cm.headlight); }
      if (cm.taillight) { setMat(u, C_TAIL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_TAIL_EM, isBraking ? 16.0 : 10.5, 0.0, 0.0); drawMesh(cm.taillight); }
      if (cm.amber)     { setMat(u, C_AMBER, 0.1, 0.5, 0.0, 0.08, C_ONE, C_AMBER_EM, 1.8, 0.0, 0.0); drawMesh(cm.amber); }
      if (cm.whitePlate){ setMat(u, C_PLATE, 0.05, 0.35, 0.0, 0.08, C_ONE, C_PLATE_EM, 0.55, 0.0, 0.0); drawMesh(cm.whitePlate); }
      // Deep 100% opaque smoked sapphire-black limo-tinted reflective glass (zero see-through!)
      if (cm.glass) {
        setMat(u, C_CAR_GLASS, 0.05, 0.03, 1.0, 0.02, C_ONE, C_ZERO, 0.0, 0.0, 10.0);
        drawMesh(cm.glass);
      }
      // Assetto Corsa-Style HDR Blue-Core / Orange-Jet Exhaust Backfire Flames!
      if (!overrideCfg && exhaustFlameMesh && player.flameTimer > 0.005) {
        const flick = 0.72 + 0.55 * Math.abs(Math.sin(time * 95.0));
        const fScale = Math.min(1.25, (player.flameTimer / 0.22) * flick);
        const pipes = carId === 'bavaria-m340i' ? [-0.14, 0.14] : [-0.56, 0.56];
        const fZ = carId === 'bavaria-m340i' ? 2.02 : (carId === 'stuttgart-c63' ? 2.04 : 2.26);
        const fY = carId === 'stuttgart-c63' ? 0.36 : 0.29;
        for (const px of pipes) {
          setModelMatrix(u, x + px, y + fY, z + fZ, rx, ry, rz, fScale, fScale, fScale * 1.15);
          setMat(u, C_FLAME_OUT, 0.0, 0.4, 0.0, 0.08, C_ONE, C_FLAME_OUT, 18.0, 0.0, 0.0);
          drawMesh(exhaustFlameMesh.outer);
          setMat(u, C_FLAME_CORE, 0.0, 0.4, 0.0, 0.08, C_ONE, C_FLAME_CORE, 24.0, 0.0, 0.0);
          drawMesh(exhaustFlameMesh.core);
        }
      }
    }

    const C_FLAME_OUT  = new Float32Array([1.0, 0.36, 0.04]);
    const C_FLAME_CORE = new Float32Array([0.55, 0.82, 1.0]);

    const mCockpitMat = M4.create();
    const mChildLocal = M4.create();
    function setChildModelMatrix(u, parentMat, lx, ly, lz, rx, ry, rz) {
      M4.fromTRS(mChildLocal, lx, ly, lz, rx, ry, rz);
      M4.mul(mModel, parentMat, mChildLocal);
      M4.normalMat3(mNorm, mModel);
      gl.uniformMatrix4fv(u.uModel, false, mModel);
      if (u.uNormalMat) gl.uniformMatrix3fv(u.uNormalMat, false, mNorm);
      normIsIdentity = false;
    }

    function drawCarCockpitAt(activePBR, viewProj, camPos, clipPlaneY, curveVal, x, y, z, rx, ry, rz, directOut) {
      let ck = carCockpitMeshes[custom.carId];
      if (!ck) {
        const spec = window.TRMeshes.CAR_CATALOG.find(c => c.id === custom.carId) || window.TRMeshes.CAR_CATALOG[0];
        ck = carCockpitMeshes[custom.carId] = window.TRMeshes.buildCarCockpit(gl, spec);
      }
      if (!ck) return;
      const u = activePBR.u;
      const paint = getActivePaint();
      const trim = getActiveTrim();
      const led = getActiveLed();
      const b = ck.body;

      // 1. Cockpit shell, sculpted metallic hood, A-pillars, dash & live instrument cluster
      setModelMatrix(u, x, y, z, rx, ry, rz);
      mCockpitMat.set(mModel);
      if (b.paint)     { setMat(u, paint.base, Math.min(0.98, paint.metal + custom.metallicBoost), paint.rough, custom.clearcoat, 0.042, paint.tint, C_ZERO, 0.0, paint.flake * custom.flake, 8.0); drawMesh(b.paint); }
      if (b.carbon)    { setMat(u, C_SC_CARBON, 0.42, 0.36, 0.52, 0.16, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(b.carbon); }
      if (b.rubber)    { setMat(u, C_SC_RUBBER, 0.03, 0.88, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(b.rubber); }
      if (b.trim)      { setMat(u, trim.rgb, 0.92, 0.22, 0.65, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 6.0); drawMesh(b.trim); }
      if (b.chrome)    { setMat(u, C_SC_CHROME, 0.96, 0.12, 0.40, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(b.chrome); }
      if (b.glass)     { setMat(u, C_GLASS, 0.05, 0.04, 1.0, 0.03, C_ONE, C_ZERO, 0.0, 0.0, 10.0); drawMesh(b.glass); }
      if (b.taillight) { setMat(u, C_TAIL, 0.1, 0.4, 0.2, 0.08, C_ONE, C_TAIL_EM, 2.4, 0.0, 0.0); drawMesh(b.taillight); }
      if (b.led)       { setMat(u, led.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, led.rgb, 0.85, 0.0, 0.0); drawMesh(b.led); }

      if ((b.screen && tftTex) || (b.mirrorScreen && fbos.mirror && fbos.mirror.tex)) {
        gl.useProgram(progScreen.prog);
        const su = progScreen.u;
        gl.uniformMatrix4fv(su.uModel, false, mCockpitMat);
        gl.uniformMatrix4fv(su.uViewProj, false, viewProj);
        gl.uniformMatrix3fv(su.uNormalMat, false, mNorm);
        gl.uniform1f(su.uCurve, curveVal);
        gl.uniform3fv(su.uCamPos, camPos);
        gl.uniform3fv(su.uLampColor, ZONES[zoneIndex].lamp);
        gl.uniform1f(su.uClipPlaneY, clipPlaneY);
        gl.uniform1f(su.uDirectOut, directOut ? 1.0 : 0.0);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(su.uScreenTex, 0);
        if (b.screen && tftTex) {
          gl.bindTexture(gl.TEXTURE_2D, tftTex);
          drawMesh(b.screen);
        }
        if (b.mirrorScreen && fbos.mirror && fbos.mirror.tex) {
          gl.bindTexture(gl.TEXTURE_2D, fbos.mirror.tex);
          drawMesh(b.mirrorScreen);
        }
        gl.useProgram(activePBR.prog);
      }

      // 2. Rotating Flat-Bottom Sports Steering Wheel + Left Gloved Hand (upright wTilt=0.05 so speedometer is 100% unobstructed!)
      const w = ck.wheel;
      const wp = ck.wheelPos;
      const wTilt = 0.05;
      const wRotZ = player.steerWheelRot;
      setChildModelMatrix(u, mCockpitMat, wp[0], wp[1], wp[2], wTilt, 0, wRotZ);
      if (w.rubber)    { setMat(u, C_SC_RUBBER, 0.04, 0.84, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(w.rubber); }
      if (w.carbon)    { setMat(u, C_SC_CARBON, 0.48, 0.30, 0.62, 0.12, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(w.carbon); }
      if (w.trim)      { setMat(u, trim.rgb, 0.92, 0.22, 0.70, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 6.0); drawMesh(w.trim); }
      if (w.chrome)    { setMat(u, C_SC_CHROME, 0.96, 0.12, 0.40, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(w.chrome); }
      if (w.taillight) { setMat(u, C_TAIL, 0.1, 0.4, 0.2, 0.08, C_ONE, C_TAIL_EM, 1.4, 0.0, 0.0); drawMesh(w.taillight); }
      if (w.hands)     { setMat(u, C_GLOVE, 0.08, 0.72, 0.14, 0.35, C_ONE, C_ZERO, 0.0, 0.0, 9.0); drawMesh(w.hands); }
      if (w.handArmor) { setMat(u, C_ARMOR, 0.52, 0.28, 0.72, 0.10, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(w.handArmor); }

      // 3. Articulated Sports Gear Shifter (clearly visible on right side of cockpit, rocks backward on upshift / forward on downshift!)
      const pAnim = player.shiftAnim || 0;
      const tNorm = 1.0 - pAnim;
      let reach = 0.0;
      let throwAmt = 0.0;
      if (pAnim > 0.001) {
        if (tNorm < 0.30) {
          const k = tNorm / 0.30;
          reach = k * k * (3.0 - 2.0 * k);
        } else if (tNorm < 0.66) {
          reach = 1.0;
          const s = (tNorm - 0.30) / 0.36;
          throwAmt = Math.sin(s * Math.PI);
        } else {
          const k = (1.0 - tNorm) / 0.34;
          reach = k * k * (3.0 - 2.0 * k);
        }
      }
      const shiftPitch = throwAmt * (player.shiftDir || 1) * 0.22;
      if (ck.shifter) {
        const sp = ck.shifterPivot;
        setChildModelMatrix(u, mCockpitMat, sp[0], sp[1], sp[2], shiftPitch, 0, 0);
        if (ck.shifter.chrome) { setMat(u, C_SC_CHROME, 0.96, 0.12, 0.40, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(ck.shifter.chrome); }
        if (ck.shifter.carbon) { setMat(u, C_SC_CARBON, 0.48, 0.30, 0.62, 0.12, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(ck.shifter.carbon); }
        if (ck.shifter.led)    { setMat(u, led.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, led.rgb, 1.55 + throwAmt * 1.4, 0.0, 0.0); drawMesh(ck.shifter.led); }
      }

      // 4. Articulated Right Gloved Hand (parented in cockpit local space so it tracks the wheel rim & visible right-side shifter seamlessly!)
      if (ck.rightHand) {
        const wR = ck.wheelR || 0.168;
        const cz = Math.cos(wRotZ), sz = Math.sin(wRotZ);
        const cx = Math.cos(wTilt), sxT = Math.sin(wTilt);
        // Exact 3-o'clock wheel grip in cockpit-local coordinates
        const gxWheel = wp[0] + cz * wR;
        const gyWheel = wp[1] + cx * (sz * wR);
        const gzWheel = wp[2] - sxT * (sz * wR);

        const sg = ck.shifterGrip;
        const gxShift = sg[0] + 0.008;
        const gyShift = sg[1] + 0.012;
        const gzShift = sg[2] + shiftPitch * 0.11;

        const arcLift = Math.sin(reach * Math.PI) * 0.028;
        const hx = gxWheel + (gxShift - gxWheel) * reach;
        const hy = gyWheel + (gyShift - gyWheel) * reach + arcLift;
        const hz = gzWheel + (gzShift - gzWheel) * reach + arcLift * 0.7;
        const hRx = wTilt * (1.0 - reach) + (0.14 + shiftPitch * 0.65) * reach;
        const hRy = -reach * 0.28;
        const hRz = wRotZ * (1.0 - reach) + 1.15 * reach;

        setChildModelMatrix(u, mCockpitMat, hx, hy, hz, hRx, hRy, hRz);
        if (ck.rightHand.hands)     { setMat(u, C_GLOVE, 0.08, 0.72, 0.14, 0.35, C_ONE, C_ZERO, 0.0, 0.0, 9.0); drawMesh(ck.rightHand.hands); }
        if (ck.rightHand.handArmor) { setMat(u, C_ARMOR, 0.52, 0.28, 0.72, 0.10, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(ck.rightHand.handArmor); }
      }
    }

    const PART_FLOAT_MAP = {
      deck:       [0.0,  0.06,  0.00],
      battery:    [0.0,  0.56,  0.02],
      motors:     [0.0,  0.05, -0.46],
      tires:      [0.46, 0.04,  0.00],
      controller: [0.0,  0.48,  0.56],
      suspension: [0.0,  0.38, -0.34],
      brakes:     [-0.46,0.14, -0.12],
      cockpit:    [0.0,  0.44, -0.08]
    };

    function drawFloatingScooterParts(activePBR, viewProj, camPos, clipPlaneY, directOut) {
      let parts = scooterPartMeshes[custom.scooterId];
      if (!parts) {
        const sc = getActiveScooterSpec();
        parts = scooterPartMeshes[custom.scooterId] = window.TRMeshes.buildScooterParts(gl, sc);
      }
      if (!parts) return;
      const u = activePBR.u;
      const paint = getActivePaint();
      const trim = getActiveTrim();
      const led = getActiveLed();
      const keys = Object.keys(PART_FLOAT_MAP);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const m = parts[key];
        if (!m) continue;
        const off = PART_FLOAT_MAP[key];
        const isFocus = (focusedPartId === key);
        const bob = Math.sin(time * 2.2 + i * 0.95) * (isFocus ? 0.032 : 0.022) * explodeBlend;
        const tx = off[0] * explodeBlend;
        const ty = off[1] * explodeBlend + bob;
        const tz = off[2] * explodeBlend;
        const glowBoost = isFocus ? 0.35 : 0.0;
        setModelTranslate(u, tx, ty, tz);

        if (m.paint)     { setMat(u, paint.base, Math.min(0.98, paint.metal + custom.metallicBoost), paint.rough, custom.clearcoat, 0.06, paint.tint, led.rgb, glowBoost, paint.flake * custom.flake, 8.0); drawMesh(m.paint); }
        if (m.trim)      { setMat(u, trim.rgb, 0.94, 0.22, 0.70, 0.08, C_ONE, led.rgb, glowBoost * 0.8, 0.0, 6.0); drawMesh(m.trim); }
        if (m.carbon)    { setMat(u, C_SC_CARBON, 0.48, 0.32, 0.58, 0.14, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(m.carbon); }
        if (m.chrome)    { setMat(u, C_SC_CHROME, 0.98, 0.10, 0.45, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(m.chrome); }
        if (m.rubber)    { setMat(u, C_SC_RUBBER, 0.02, 0.86, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(m.rubber); }
        if (m.led)       { setMat(u, led.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, led.rgb, isFocus ? 1.85 : 1.05, 0.0, 0.0); drawMesh(m.led); }
        if (m.headlight) { setMat(u, C_SC_HL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_HL_EM, 2.0, 0.0, 0.0); drawMesh(m.headlight); }
        if (m.taillight) { setMat(u, C_SC_TL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_TL_EM, 1.4, 0.0, 0.0); drawMesh(m.taillight); }
        if (m.amber)     { setMat(u, C_SC_AMBER, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_AMBER, 1.1, 0.0, 0.0); drawMesh(m.amber); }
        if (m.screen && tftTex) {
          gl.useProgram(progScreen.prog);
          const su = progScreen.u;
          gl.uniformMatrix4fv(su.uModel, false, mModelTrans);
          gl.uniformMatrix4fv(su.uViewProj, false, viewProj);
          gl.uniformMatrix3fv(su.uNormalMat, false, IDENT_NORM);
          gl.uniform1f(su.uCurve, 0.0);
          gl.uniform3fv(su.uCamPos, camPos);
          gl.uniform3fv(su.uLampColor, ZONES[zoneIndex].lamp);
          gl.uniform1f(su.uClipPlaneY, clipPlaneY);
          gl.uniform1f(su.uDirectOut, directOut ? 1.0 : 0.0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tftTex);
          gl.uniform1i(su.uScreenTex, 0);
          drawMesh(m.screen);
          gl.useProgram(activePBR.prog);
        }
      }
    }

    function drawScooterAt(activePBR, viewProj, camPos, clipPlaneY, curveVal, x, y, z, rx, ry, rz, showHands, directOut) {
      const m = scooterMeshes[custom.scooterId] || scooterMeshes['kukirin-g2'];
      if (!m) return;
      const u = activePBR.u;
      const paint = getActivePaint();
      const trim = getActiveTrim();
      const led = getActiveLed();
      setModelMatrix(u, x, y, z, rx, ry, rz);

      setMat(u, paint.base, Math.min(0.98, paint.metal + custom.metallicBoost), paint.rough, custom.clearcoat, 0.06, paint.tint, C_ZERO, 0.0, paint.flake * custom.flake, 8.0);
      drawMesh(m.paint);

      setMat(u, trim.rgb, 0.94, 0.22, 0.70, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 6.0);
      drawMesh(m.trim);

      setMat(u, C_SC_CARBON, 0.48, 0.32, 0.58, 0.14, C_ONE, C_ZERO, 0.0, 0.0, 2.0);
      drawMesh(m.carbon);

      setMat(u, C_SC_CHROME, 0.98, 0.10, 0.45, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0);
      drawMesh(m.chrome);

      setMat(u, C_SC_RUBBER, 0.02, 0.86, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0);
      drawMesh(m.rubber);

      // Spinning hyper-scooter tires, hub bolts & slotted brake rotors (with rotational blur!)
      drawSpinningWheels(u, m, mode === MODE.PLAY ? player.wheelRot : 0.0, 0.0, true, mode === MODE.PLAY ? player.speed : 0.0);

      // Subtle, realistic Deck LEDs & Bar-End Indicators
      const ledBoost = (mode === MODE.PLAY && player.accelerating && player.kmh > 100) ? 1.12 : 0.82;
      setMat(u, led.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, led.rgb, ledBoost, 0.0, 0.0);
      drawMesh(m.led);

      setMat(u, C_SC_HL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_HL_EM, 2.2, 0.0, 0.0);
      drawMesh(m.headlight);

      const tailInt = (mode === MODE.PLAY && player.braking) ? 2.8 : 1.35;
      setMat(u, C_SC_TL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_TL_EM, tailInt, 0.0, 0.0);
      drawMesh(m.taillight);

      setMat(u, C_SC_AMBER, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_AMBER, 0.90, 0.0, 0.0);
      drawMesh(m.amber);

      if (showHands && m.hands) {
        setMat(u, C_GLOVE, 0.08, 0.72, 0.14, 0.35, C_ONE, C_ZERO, 0.0, 0.0, 9.0);
        drawMesh(m.hands);
        setMat(u, C_ARMOR, 0.52, 0.28, 0.72, 0.10, C_ONE, C_ZERO, 0.0, 0.0, 2.0);
        drawMesh(m.handArmor);
      }

      if (m.screen && tftTex) {
        gl.useProgram(progScreen.prog);
        const su = progScreen.u;
        gl.uniformMatrix4fv(su.uModel, false, mModel);
        gl.uniformMatrix4fv(su.uViewProj, false, viewProj);
        gl.uniformMatrix3fv(su.uNormalMat, false, mNorm);
        gl.uniform1f(su.uCurve, curveVal);
        gl.uniform3fv(su.uCamPos, camPos);
        gl.uniform3fv(su.uLampColor, ZONES[zoneIndex].lamp);
        gl.uniform1f(su.uClipPlaneY, clipPlaneY);
        gl.uniform1f(su.uDirectOut, directOut ? 1.0 : 0.0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tftTex);
        gl.uniform1i(su.uScreenTex, 0);
        drawMesh(m.screen);
        gl.useProgram(activePBR.prog);
      }
    }

    const shadowData = new Float32Array(6 * 4);
    const visVehicles = [];
    // Reusable zero-GC scratch vectors for per-frame uniforms & cameras!
    const vUnderglow = new Float32Array(3);
    const vHeadlight = new Float32Array(3);
    const vHlColor = new Float32Array([0.95, 0.97, 1.0]);
    const vCopPos = new Float32Array(3);
    const vCopColRed = new Float32Array([2.6, 0.10, 0.16]);
    const vCopColBlue = new Float32Array([0.12, 0.42, 2.8]);
    const vReflEye = new Float32Array(3);
    const vReflTarget = new Float32Array(3);
    const vReflUp = new Float32Array(3);
    const vMirEye = new Float32Array(3);
    const vMirTarget = new Float32Array(3);
    const vMirUp = new Float32Array([0, 1, 0]);
    const vAlertRed = new Float32Array([1.0, 0.14, 0.22]);
    const vAlertBlue = new Float32Array([0.16, 0.48, 1.0]);
    const INV_MSAA_ATTACH = [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT];
    const INV_DEPTH_ONLY = [gl.DEPTH_ATTACHMENT];

    function drawWorldScene(viewProj, camPos, clipPlaneY, includeRoad, includeVolumetric, isReflection, isMirror = false, directOut = false) {
      const zone = ZONES[zoneIndex];
      const led = getActiveLed();
      const inShowroom = (mode === MODE.MENU || mode === MODE.GARAGE);
      const sx = inShowroom ? 0 : player.x;
      vUnderglow[0] = sx; vUnderglow[1] = 0.16; vUnderglow[2] = 0.0;
      vHeadlight[0] = sx; vHeadlight[1] = 0.95; vHeadlight[2] = -0.75;
      const headlightPow = inShowroom ? 0.65 : (isMirror ? 0.0 : 1.25);
      const curveVal = inShowroom ? 0.0 : curveCurrent;

      const copOn = !inShowroom && police && police.active;
      const copPhase = Math.floor(time * 9.5) % 2;
      if (copOn) { vCopPos[0] = police.x; vCopPos[1] = 1.55; vCopPos[2] = police.z; }
      else { vCopPos[0] = 0; vCopPos[1] = -100; vCopPos[2] = 0; }
      const copLightCol = copOn ? (copPhase === 0 ? vCopColRed : vCopColBlue) : C_ZERO;

      let nearTruckShadow = 0.0;
      if (!inShowroom && !isMirror) {
        for (const v of vehicles) {
          if (!v.isTruck) continue;
          if (v.z + v.lenR > -1.5 && v.z - v.lenF < 1.5) {
            const d = Math.abs(player.x - v.x) - v.halfW;
            if (d < 2.2) nearTruckShadow = Math.max(nearTruckShadow, 1.0 - Math.max(0, d) / 2.2);
          }
        }
      }

      // Use discard-FREE progPBR on main/mirror passes to unlock full Apple Silicon & GPU Hardware Early-Z!
      const activePBR = isReflection ? progPBRClip : progPBR;
      gl.useProgram(activePBR.prog);
      resetMatCache();
      normIsIdentity = false;
      const u = activePBR.u;
      const directF = directOut ? 1.0 : 0.0;
      gl.uniformMatrix4fv(u.uViewProj, false, viewProj);
      gl.uniform3fv(u.uCamPos, camPos);
      gl.uniform1f(u.uCurve, curveVal);
      if (u.uClipPlaneY) gl.uniform1f(u.uClipPlaneY, clipPlaneY);
      gl.uniform3fv(u.uLampColor, zone.lamp);
      gl.uniform3fv(u.uFogColor, zone.fog);
      gl.uniform1f(u.uFogDensity, inShowroom ? 0.015 : (isMirror ? zone.fogDensity * 0.85 : zone.fogDensity));
      gl.uniform1f(u.uTunnelScroll, tunnelScroll);
      gl.uniform3fv(u.uHeadlightPos, vHeadlight);
      gl.uniform3fv(u.uHeadlightColor, vHlColor);
      gl.uniform1f(u.uHeadlightPower, headlightPow);
      gl.uniform3fv(u.uUnderglowPos, vUnderglow);
      gl.uniform3fv(u.uUnderglowColor, led.rgb);
      gl.uniform3fv(u.uPolicePos, vCopPos);
      gl.uniform3fv(u.uPoliceColor, copLightCol);
      gl.uniform1f(u.uTruckShadow, 0.0);
      gl.uniform1f(u.uDetailPass, (isReflection || isMirror) ? 0.0 : 1.0);
      gl.uniform1f(u.uDirectOut, directF);
      if (u.uWheelSpin) {
        gl.uniform1f(u.uWheelSpin, 0.0);
        gl.uniform4fv(u.uWheelExtra, C_WHEEL_OFF);
      }
      if (u.uWheelBlur) gl.uniform1f(u.uWheelBlur, 0.0);
      if (u.uBlurMask)  gl.uniform1f(u.uBlurMask, 1.0);

      // FRONT-TO-BACK EARLY-Z ORDER #1: Player Vehicle (uBlurMask=0.0 keeps our car/cockpit/scooter 100% crystal clear while surroundings motion-blur!)
      if (!isMirror) {
        if (u.uBlurMask) gl.uniform1f(u.uBlurMask, 0.0);
        const isCar = isCarMode();
        gl.uniform1f(u.uTruckShadow, nearTruckShadow);
        if (inShowroom) {
          if (isCar) {
            drawPlayerCarAt(u, 0, 0, 0, 0, 0, 0);
          } else if (explodeBlend > 0.01) {
            drawFloatingScooterParts(activePBR, viewProj, camPos, clipPlaneY, directOut);
          } else {
            drawScooterAt(activePBR, viewProj, camPos, clipPlaneY, 0.0, 0, 0, 0, 0, 0, 0, false, directOut);
            drawRiderAt(u, 0, 0, 0);
          }
        } else {
          const blink = player.invuln > 0 && Math.floor(player.invuln * 14) % 2 === 0;
          if (!blink) {
            const vib = player.rumble;
            const vibY = vib > 0.01 ? (Math.sin(time * 88.0) * 0.0085 + Math.sin(time * 143.0) * 0.0045) * vib : 0;
            const vibX = vib > 0.01 ? Math.cos(time * 74.0) * 0.007 * vib : 0;
            const vibRoll = vib > 0.01 ? Math.sin(time * 96.0) * 0.018 * vib : 0;
            const bobY = Math.sin(player.bob) * (isCar ? 0.0035 : 0.007) + vibY + (isCar ? (player.suspY || 0) : 0);
            if (isCar) {
              if (camMode === 2) {
                drawPlayerCarAt(u, player.x + vibX, bobY, 0, player.pitch, player.yaw * 0.42, player.lean + vibRoll * 0.4, player.wheelRot, -player.steerWheelRot * 0.48, player.speed, player.braking);
              } else {
                drawCarCockpitAt(activePBR, viewProj, camPos, clipPlaneY, curveVal, player.x + vibX, bobY, 0, player.pitch, player.yaw, player.lean + vibRoll * 0.4, directOut);
              }
            } else {
              if (camMode === 2) {
                drawScooterAt(activePBR, viewProj, camPos, clipPlaneY, curveVal, player.x + vibX, bobY, 0, player.pitch, player.yaw, player.lean + vibRoll, false, directOut);
                drawRiderAt(u, player.x + vibX, bobY, 0, player.lean, player.yaw);
              } else {
                drawScooterAt(activePBR, viewProj, camPos, clipPlaneY, curveVal, player.x + vibX, bobY, 0, player.pitch, player.yaw, player.lean + vibRoll, true, directOut);
              }
            }
          }
        }
        gl.uniform1f(u.uTruckShadow, 0.0);
        if (u.uBlurMask) gl.uniform1f(u.uBlurMask, 1.0);
      }

      // FRONT-TO-BACK EARLY-Z ORDER #2: Police Interceptor & Sorted Traffic Cars (with Distance Bucket LOD!)
      visVehicles.length = 0;
      if (!inShowroom) {
        if (copOn && vehicleMeshes.police) {
          const visibleInPass = isMirror ? (police.z - police.lenF <= 74 && police.z + police.lenR >= -6) : (police.z - police.lenF <= 12 && police.z + police.lenR >= -108);
          if (visibleInPass) {
            const pm = vehicleMeshes.police;
            setModelMatrix(u, police.x, 0, police.z, 0, -police.vx * 0.018, police.roll);
            setMat(u, C_COP_BASE, 0.88, 0.14, 1.0, 0.04, C_COP_TINT, C_ZERO, 0.0, 0.72, 8.0);
            drawMesh(pm.paint);
            setMat(u, C_COP_WHITE, 0.24, 0.16, 1.0, 0.045, C_COP_WHITE_TINT, C_ZERO, 0.0, 0.0, 8.0);
            drawMesh(pm.trim);
            setMat(u, C_CARBON, 0.42, 0.38, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 2.0);
            drawMesh(pm.carbon);
            setMat(u, C_CHROME, 0.96, 0.12, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0);
            drawMesh(pm.chrome);
            drawSpinningWheels(u, pm, police.wheelRot, police.steerAngle, false, police.speed);
            setMat(u, C_GLASS, 0.05, 0.04, 1.0, 0.03, C_ONE, C_ZERO, 0.0, 0.0, 10.0);
            drawMesh(pm.glass);
            setMat(u, C_TAIL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_TAIL_EM, 7.5, 0.0, 0.0);
            drawMesh(pm.taillight);
            setMat(u, C_HEAD, 0.1, 0.5, 0.0, 0.08, C_ONE, C_COP_HEAD_EM, 7.5, 0.0, 0.0);
            drawMesh(pm.headlight);
            if (pm.policeRed) {
              setMat(u, C_COP_RED, 0.1, 0.5, 0.0, 0.08, C_ONE, C_COP_RED_EM, copPhase === 0 ? 15.0 : 0.45, 0.0, 0.0);
              drawMesh(pm.policeRed);
            }
            if (pm.policeBlue) {
              setMat(u, C_COP_BLUE, 0.1, 0.5, 0.0, 0.08, C_ONE, C_COP_BLUE_EM, copPhase === 1 ? 15.0 : 0.45, 0.0, 0.0);
              drawMesh(pm.policeBlue);
            }
          }
        }

        const maxDist = isMirror ? 64 : (isReflection ? 62 : (settings.preset === 'maxfps' ? 156 : 186));
        for (const v of vehicles) {
          if (isMirror) { if (v.z - v.lenF <= maxDist && v.z + v.lenR >= -2) visVehicles.push(v); }
          else if (isReflection) { if (v.z - v.lenF <= 6 && v.z + v.lenR >= -maxDist) visVehicles.push(v); }
          else { if (v.z - v.lenF <= 10 && v.z + v.lenR >= -maxDist) visVehicles.push(v); }
        }
        // Sort front-to-back so near cars Early-Z cull far cars & tunnel walls behind them!
        visVehicles.sort((a, b) => Math.abs(a.z) - Math.abs(b.z));

        const blinkOn = Math.floor(time * 6.4) % 2 === 0;
        const fastPass = isReflection || isMirror;
        for (let i = 0; i < visVehicles.length; i++) {
          const v = visVehicles[i];
          const m = vehicleMeshes[v.type];
          if (!m) continue;
          const absZ = Math.abs(v.z);
          // Apply subtle suspension body roll, yaw & brake nose-dive when maneuvering; zero-trig fast translate when cruising!
          if (!fastPass && absZ < 68 && (Math.abs(v.roll) > 0.0015 || Math.abs(v.pitch) > 0.0015 || Math.abs(v.vx) > 0.05)) {
            setModelMatrix(u, v.x, 0, v.z, v.pitch, -v.vx * 0.022, v.roll);
          } else {
            setModelTranslate(u, v.x, 0, v.z);
          }

          if (v.isTruck) {
            setMat(u, v.truckPaint.cab, 0.78, 0.19, 1.0, 0.05, C_TRUCK_TINT, C_ZERO, 0.0, 0.68, 8.0);
            drawMesh(m.paint);
            setMat(u, v.truckPaint.box, 0.54, 0.32, 0.38, 0.20, C_ONE, C_ZERO, 0.0, 0.0, 4.0);
            drawMesh(m.trim);
          } else {
            // Single-pass painted body (NPC windows are 100% opaque limo-tinted — zero wasted back-face double draws for max FPS!)
            setMat(u, v.paint.base, v.paint.metal, v.paint.rough, v.paint.cc, 0.042, v.paint.tint, C_ZERO, 0.0, v.paint.flake || 0.85, 8.0);
            drawMesh(m.paint);
          }

          // Ultra-Bright Red LED Taillights (always drawn so distant cars 180m ahead pierce the tunnel!)
          const tlPower = v.braking ? 14.0 : 8.8;
          setMat(u, C_TAIL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_TAIL_EM, tlPower, 0.0, 0.0);
          drawMesh(m.taillight);

          // Smart Distance LOD: cars beyond 56m only need silhouette + taillights (+ headlights in mirror) -> huge FPS win at 180m view distance!
          if (absZ > 56 && !isMirror) continue;

          // Real 3D GPU-Spinning & Front-Steering Tires + Diamond-Cut 5-Spoke Alloy Rims (with Rotational Blur!)
          if ((!fastPass && absZ < 44) || (fastPass && absZ < 24)) {
            drawSpinningWheels(u, m, v.wheelRot, v.steerAngle, false, v.speed);
          }

          if ((!fastPass && absZ < 36) || (fastPass && absZ < 22)) {
            setMat(u, C_CAR_CARBON, 0.14, 0.22, 0.85, 0.06, C_ONE, C_ZERO, 0.0, 0.0, 2.0);
            drawMesh(m.carbon);
            if (m.rubber) {
              setMat(u, C_CAR_RUBBER, 0.0, 0.92, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0);
              drawMesh(m.rubber);
            }
          }

          // Deep 100% opaque smoked sapphire-black limo-tinted reflective window glass!
          if (m.glass && absZ < 52) {
            setMat(u, C_CAR_GLASS, 0.05, 0.03, 1.0, 0.02, C_ONE, C_ZERO, 0.0, 0.0, 10.0);
            drawMesh(m.glass);
          }

          if ((!fastPass && absZ < 28) || (fastPass && absZ < 16)) {
            setMat(u, C_CAR_CHROME, 0.98, 0.07, 0.55, 0.04, C_ONE, C_ZERO, 0.0, 0.0, 7.0);
            drawMesh(m.chrome);
          }

          if (!fastPass && absZ < 30) {
            setMat(u, C_PLATE, 0.05, 0.35, 0.0, 0.08, C_ONE, C_PLATE_EM, 0.55, 0.0, 0.0);
            drawMesh(m.whitePlate);
          }

          if (isMirror || absZ < 48) {
            setMat(u, C_HEAD, 0.1, 0.5, 0.0, 0.08, C_ONE, C_HEAD_EM, 8.5, 0.0, 0.0);
            drawMesh(m.headlight);
          }

          if (!fastPass && m.amber && absZ < 44) {
            setMat(u, C_AMBER, 0.1, 0.5, 0.0, 0.08, C_ONE, C_AMBER_EM, 2.3, 0.0, 0.0);
            drawMesh(m.amber);
          }

          if (!fastPass && blinkOn && v.signal !== 0 && absZ < 56) {
            if (v.signal < 0 && m.turnLeft) {
              setMat(u, C_TURN_ON, 0.1, 0.5, 0.0, 0.08, C_ONE, C_TURN_EM, 11.5, 0.0, 0.0);
              drawMesh(m.turnLeft);
            } else if (v.signal > 0 && m.turnRight) {
              setMat(u, C_TURN_ON, 0.1, 0.5, 0.0, 0.08, C_ONE, C_TURN_EM, 11.5, 0.0, 0.0);
              drawMesh(m.turnRight);
            }
          }
        }

        // LIVE MULTIPLAYER REMOTE RACERS (Rendered in main view, 3D mirrors & planar reflections!)
        if (window.TRMulti && window.TRMulti.isActive()) {
          for (const r of window.TRMulti.getRemoteStates().values()) {
            if (!r.inRace) continue;
            const relZ = distance - r.dist;
            const vis = isMirror ? (relZ >= -6 && relZ <= 78) : (relZ >= -190 && relZ <= 14);
            if (!vis) continue;
            const rPaint = window.TRMeshes.PAINT_CATALOG.find(p => p.id === r.paintId) || window.TRMeshes.PAINT_CATALOG[2];
            const rTrim = window.TRMeshes.TRIM_CATALOG.find(t => t.id === r.trimId) || window.TRMeshes.TRIM_CATALOG[0];
            const rLed = window.TRMeshes.LED_CATALOG.find(l => l.id === r.ledId) || window.TRMeshes.LED_CATALOG[0];
            if (r.vehicleType === 'car') {
              drawPlayerCarAt(u, r.x, 0, relZ, r.pitch, r.yaw, r.lean, r.wheelRot, r.steer, r.kmh / 3.6, r.braking || !r.alive, {
                carId: r.vehicleId, paint: rPaint, trim: rTrim, led: rLed
              });
            } else {
              const sm = scooterMeshes[r.vehicleId] || scooterMeshes['kukirin-g2'];
              if (sm) {
                setModelMatrix(u, r.x, 0, relZ, r.pitch, r.yaw, r.lean);
                if (sm.paint)     { setMat(u, rPaint.base, rPaint.metal, rPaint.rough, 1.0, 0.05, rPaint.tint, C_ZERO, 0.0, rPaint.flake, 8.0); drawMesh(sm.paint); }
                if (sm.trim)      { setMat(u, rTrim.rgb, 0.94, 0.22, 0.70, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 6.0); drawMesh(sm.trim); }
                if (sm.carbon)    { setMat(u, C_SC_CARBON, 0.48, 0.32, 0.58, 0.14, C_ONE, C_ZERO, 0.0, 0.0, 2.0); drawMesh(sm.carbon); }
                if (sm.chrome)    { setMat(u, C_SC_CHROME, 0.98, 0.10, 0.45, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 7.0); drawMesh(sm.chrome); }
                if (sm.rubber)    { setMat(u, C_SC_RUBBER, 0.02, 0.86, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 5.0); drawMesh(sm.rubber); }
                if (sm.led)       { setMat(u, rLed.rgb, 0.0, 0.25, 0.0, 0.08, C_ONE, rLed.rgb, 1.8, 0.0, 0.0); drawMesh(sm.led); }
                if (sm.headlight) { setMat(u, C_SC_HL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_HL_EM, 4.0, 0.0, 0.0); drawMesh(sm.headlight); }
                if (sm.taillight) { setMat(u, C_SC_TL, 0.1, 0.5, 0.0, 0.08, C_ONE, C_SC_TL_EM, (r.braking || !r.alive) ? 9.5 : 3.2, 0.0, 0.0); drawMesh(sm.taillight); }
                drawRiderAt(u, r.x, 0, relZ, r.lean, r.yaw);
              }
            }
          }
        }
      }

      // FRONT-TO-BACK EARLY-Z ORDER #3: Wet Asphalt Road (writes depth buffer before lower tunnel walls!)
      if (includeRoad) {
        const isCar = isCarMode();
        let shCount = 0;
        shadowData[0] = sx; shadowData[1] = 0.0; shadowData[2] = isCar ? 0.98 : 0.34; shadowData[3] = isCar ? 2.45 : 0.72;
        shCount = 1;
        if (!inShowroom) {
          if (copOn && shCount < 6) {
            const idx = shCount * 4;
            shadowData[idx + 0] = police.x;
            shadowData[idx + 1] = police.z + (police.lenR - police.lenF) * 0.5;
            shadowData[idx + 2] = police.halfW * 1.05;
            shadowData[idx + 3] = (police.lenF + police.lenR) * 0.5;
            shCount++;
          }
          // visVehicles is already sorted by |z|!
          const maxV = Math.min(6 - shCount, visVehicles.length);
          for (let i = 0; i < maxV; i++) {
            const v = visVehicles[i];
            if (Math.abs(v.z) > 68) break;
            const idx = shCount * 4;
            shadowData[idx + 0] = v.x;
            shadowData[idx + 1] = v.z + (v.lenR - v.lenF) * 0.5;
            shadowData[idx + 2] = v.halfW * 1.04;
            shadowData[idx + 3] = (v.lenF + v.lenR) * 0.5;
            shCount++;
          }
        }

        gl.useProgram(progRoad.prog);
        const ru = progRoad.u;
        M4.identity(mModel);
        mModel[0] = getRoadScaleX();
        gl.uniformMatrix4fv(ru.uModel, false, mModel);
        gl.uniformMatrix4fv(ru.uViewProj, false, viewProj);
        gl.uniform1f(ru.uCurve, curveVal);
        gl.uniform3fv(ru.uCamPos, camPos);
        gl.uniform1f(ru.uUsePlanar, (settings.planarQuality === 'off' || isMirror) ? 0.0 : 1.0);
        gl.uniform1f(ru.uWetness, settings.wetness);
        gl.uniform1f(ru.uTunnelScroll, tunnelScroll);
        gl.uniform3fv(ru.uLampColor, zone.lamp);
        gl.uniform3fv(ru.uFogColor, zone.fog);
        gl.uniform1f(ru.uFogDensity, inShowroom ? 0.015 : (isMirror ? zone.fogDensity * 0.85 : zone.fogDensity));
        gl.uniform3fv(ru.uHeadlightPos, vHeadlight);
        gl.uniform3fv(ru.uHeadlightColor, vHlColor);
        gl.uniform1f(ru.uHeadlightPower, headlightPow);
        gl.uniform3fv(ru.uUnderglowPos, vUnderglow);
        gl.uniform3fv(ru.uUnderglowColor, led.rgb);
        gl.uniform3fv(ru.uPolicePos, vCopPos);
        gl.uniform3fv(ru.uPoliceColor, copLightCol);
        gl.uniform1f(ru.uDirectOut, directF);
        gl.uniform1i(ru.uShadowCount, shCount);
        gl.uniform4fv(ru.uShadowBoxes, shadowData);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fbos.refl.tex);
        gl.uniform1i(ru.uReflTex, 0);
        drawMesh(roadMesh);

        // Restore PBR program for tunnel walls
        gl.useProgram(activePBR.prog);
      }

      // FRONT-TO-BACK EARLY-Z ORDER #4: Vaulted Highway Tunnel Bays (180m Extended View Distance with Smart Far-Bay LOD!)
      const segLen = tunnelMesh.segLen;
      const scrollMod = tunnelScroll % segLen;
      const bayCount = isMirror ? 1 : (isReflection ? 5 : (settings.preset === 'ultra' ? 11 : (settings.preset === 'maxfps' ? 8 : (settings.preset === 'high' || settings.preset === 'custom' ? 10 : 9))));
      const startBay = isMirror ? -4 : (isReflection ? 0 : -1);
      normIsIdentity = false;

      const roadSX = getRoadScaleX();
      for (let b = startBay; b < bayCount; b++) {
        const zOff = -b * segLen + scrollMod;
        if (roadSX !== 1.0) setModelMatrix(u, 0, 0, zOff, 0, 0, 0, roadSX, 1, 1);
        else setModelTranslate(u, 0, 0, zOff);

        setMat(u, zone.wall, 0.12, 0.26, 0.58, 0.16, C_ONE, C_ZERO, 0.0, 0.0, 1.0);
        drawMesh(tunnelMesh.wallTiles);

        setMat(u, zone.concrete, 0.04, 0.84, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 3.0);
        drawMesh(tunnelMesh.concrete);

        if ((!isReflection && b < 3) || (isReflection && b < 2)) {
          setMat(u, C_METAL_TUN, 0.82, 0.34, 0.0, 0.08, C_ONE, C_ZERO, 0.0, 0.0, 6.0);
          drawMesh(tunnelMesh.metal);
        }

        setMat(u, zone.lamp, 0.1, 0.5, 0.0, 0.08, C_ONE, zone.lamp, 3.1, 0.0, 0.0);
        drawMesh(tunnelMesh.lampEmissive);

        if (b < 6) {
          setMat(u, zone.stripe, 0.1, 0.5, 0.0, 0.08, C_ONE, zone.stripe, 1.15, 0.0, 0.0);
          drawMesh(tunnelMesh.accentStripe);
        }

        if (!isReflection && !isMirror && b < 3) {
          const segIdx = Math.abs(Math.floor(tunnelScroll / segLen) + b);
          if (segIdx % 2 === 0) {
            setMat(u, C_EXIT, 0.1, 0.5, 0.0, 0.08, C_ONE, C_EXIT_EM, 2.1, 0.0, 0.0);
            drawMesh(tunnelMesh.exitSign);
          }
          if (segIdx % 3 === 0) {
            setMat(u, C_RED_EM, 0.1, 0.5, 0.0, 0.08, C_ONE, C_RED_EM_LIT, 1.8, 0.0, 0.0);
            drawMesh(tunnelMesh.redEmergency);
          }
        }
      }

      // 6. Volumetric Fog Light Shafts
      if (includeVolumetric && settings.volumetricFog) {
        gl.useProgram(progVol.prog);
        const vu = progVol.u;
        gl.uniformMatrix4fv(vu.uViewProj, false, viewProj);
        gl.uniform3fv(vu.uCamPos, camPos);
        gl.uniform1f(vu.uCurve, curveVal);
        gl.uniform3fv(vu.uBeamColor, zone.lamp);
        gl.uniform1f(vu.uIntensity, inShowroom ? 0.22 : 0.19);
        gl.uniform1f(vu.uTime, time);

        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);

        const volBays = Math.min(bayCount, 3);
        normIsIdentity = false;
        for (let b = 0; b < volBays; b++) {
          const lz = -b * segLen + scrollMod - 9.0;
          if (lz > 2.0) continue;
          setModelTranslate(vu, -3.8 * roadSX, 5.65, lz);
          drawMesh(volConeMesh);
          setModelTranslate(vu,  3.8 * roadSX, 5.65, lz);
          drawMesh(volConeMesh);
        }

        gl.enable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }

    // ---------------- Low First-Person Cockpit Camera (Zero-Allocation for 144-240 FPS!) ----------------
    const camOut = {
      eye: new Float32Array(3),
      target: new Float32Array(3),
      up: new Float32Array(3),
      fov: 1.25, roll: 0, aspect: 1.6
    };

    function computeCamera() {
      const aspect = fbW / fbH;
      camOut.aspect = aspect;
      const inShowroom = (mode === MODE.MENU || mode === MODE.GARAGE);
      const isCar = isCarMode();
      if (inShowroom) {
        let tx = mode === MODE.GARAGE ? (isCar ? 0.55 : 0.28) : 0.0;
        let ty = isCar ? 0.78 : (mode === MODE.GARAGE ? 0.72 : 0.88);
        let tz = isCar ? 0.0 : -0.05;
        let wantDist = isCar ? (mode === MODE.GARAGE ? 4.85 : (5.35 - menuZoomBoost * 1.15)) : (mode === MODE.GARAGE ? (garageExploded ? 2.85 : 2.65) : (3.45 - menuZoomBoost * 0.72));
        if (!isCar && mode === MODE.GARAGE && garageExploded && focusedPartId) {
          const cat = window.TRMeshes.UPGRADE_CATALOG.find(p => p.id === focusedPartId);
          if (cat) {
            tx = cat.focus[0]; ty = cat.focus[1]; tz = cat.focus[2];
            wantDist = 1.48;
          }
        }
        camFocusCur[0] += (tx - camFocusCur[0]) * 0.12;
        camFocusCur[1] += (ty - camFocusCur[1]) * 0.12;
        camFocusCur[2] += (tz - camFocusCur[2]) * 0.12;
        camDistCur += (wantDist - camDistCur) * 0.12;

        camOut.eye[0] = camFocusCur[0] + Math.sin(orbitYaw) * Math.cos(orbitPitch) * camDistCur;
        camOut.eye[1] = camFocusCur[1] + Math.sin(orbitPitch) * camDistCur + 0.12;
        camOut.eye[2] = camFocusCur[2] + Math.cos(orbitYaw) * Math.cos(orbitPitch) * camDistCur;
        camOut.target[0] = camFocusCur[0];
        camOut.target[1] = camFocusCur[1];
        camOut.target[2] = camFocusCur[2];
        camOut.up[0] = 0; camOut.up[1] = 1; camOut.up[2] = 0;
        camOut.fov = 46 * Math.PI / 180;
        camOut.roll = 0;
        return camOut;
      }

      let sx = 0, sy = 0;
      if (shakeTime > 0) {
        const s = shakeMag * (shakeTime / 0.38);
        sx = (Math.random() - 0.5) * s;
        sy = (Math.random() - 0.5) * s;
      }
      if (player.rumble > 0.01) {
        sx += Math.cos(time * 79.0) * 0.006 * player.rumble;
        sy += Math.sin(time * 92.0) * 0.007 * player.rumble;
      }

      const fovDeg = player.currentFov || settings.baseFov;
      // Keep outside 3rd-person chase camera (camMode === 2) 100% gimbal-locked & rock-steady (zero roll, zero yaw-whip, zero bob/shake)!
      const roll = camMode === 2 ? 0.0 : (player.lean * (isCar ? 0.25 : 0.34));
      camOut.up[0] = Math.sin(roll); camOut.up[1] = Math.cos(roll); camOut.up[2] = 0;

      if (isCar) {
        const drvX = -0.34;
        const bobY = Math.sin(player.bob) * 0.004;
        if (camMode === 2) {
          // Rock-steady gimbal-locked 3rd-Person Chase Camera with silky lateral trail so the car visibly swirls left & right!
          camOut.eye[0] = chaseCamX;
          camOut.eye[1] = 1.94;
          camOut.eye[2] = 5.05;
          camOut.target[0] = chaseCamX + (player.x - chaseCamX) * 0.35 + curveCurrent * 0.12;
          camOut.target[1] = 0.96;
          camOut.target[2] = -14.0;
        } else if (camMode === 1) {
          // Low Hood / Windshield Speed Cam
          camOut.eye[0] = player.x + sx;
          camOut.eye[1] = 1.16 + bobY + sy;
          camOut.eye[2] = -0.96;
          camOut.target[0] = player.x - Math.sin(player.yaw) * 15.0 + curveCurrent * 0.22;
          camOut.target[1] = 0.96 + player.pitch * 1.3;
          camOut.target[2] = -16.0;
        } else {
          // 1st-Person Luxury Cockpit Cam (seated low inside bucket seat so you NEVER see above the roof on low sports cars!)
          camOut.eye[0] = player.x + drvX + sx;
          camOut.eye[1] = 1.075 + bobY - player.accelBlend * 0.008 + sy;
          camOut.eye[2] = -0.02 + player.accelBlend * 0.018 - player.brakeBlend * 0.018;
          camOut.target[0] = player.x + drvX + 0.07 - Math.sin(player.yaw) * 15.0 + curveCurrent * 0.22;
          camOut.target[1] = 0.975 + player.pitch * 1.4;
          camOut.target[2] = -16.0;
        }
        camOut.fov = fovDeg * Math.PI / 180;
        camOut.roll = roll;
        return camOut;
      }

      const sc = getActiveScooterSpec();
      const frontZ = -sc.deckL * 0.5 - sc.tireR * 1.05;
      const stemTopZ = frontZ + 0.16;
      const bobY = Math.sin(player.bob) * 0.008;

      if (camMode === 2) {
        // Rock-steady gimbal-locked 3rd-Person Chase Camera behind the scooter & motorcyclist!
        camOut.eye[0] = chaseCamX;
        camOut.eye[1] = 1.98;
        camOut.eye[2] = 3.25;
        camOut.target[0] = chaseCamX + (player.x - chaseCamX) * 0.35 + curveCurrent * 0.12;
        camOut.target[1] = 1.12;
        camOut.target[2] = -14.0;
      } else if (camMode === 1) {
        // Low Front-Stem / Bumper Speed Cam
        camOut.eye[0] = player.x + sx;
        camOut.eye[1] = sc.stemH * 0.72 + bobY + sy;
        camOut.eye[2] = frontZ - 0.15;
        camOut.target[0] = player.x - Math.sin(player.yaw) * 12.0 + curveCurrent * 0.22;
        camOut.target[1] = sc.stemH * 0.66 + player.pitch * 1.3;
        camOut.target[2] = -16.0;
      } else {
        const fovCompZ = -(settings.baseFov - 72) * 0.0028;
        const leanOffsetX = -Math.sin(player.lean) * (sc.stemH + 0.08);
        const yawCamBackX = Math.sin(player.yaw) * 0.36;
        camOut.eye[0] = player.x + leanOffsetX + yawCamBackX + sx;
        camOut.eye[1] = sc.stemH + 0.245 + bobY - player.accelBlend * 0.012 + sy;
        camOut.eye[2] = stemTopZ + 0.405 + fovCompZ + player.accelBlend * 0.022 - player.brakeBlend * 0.025;
        camOut.target[0] = player.x + leanOffsetX * 0.7 - Math.sin(player.yaw) * 12.0 + curveCurrent * 0.22;
        camOut.target[1] = sc.stemH - 0.08 + player.pitch * 1.35;
        camOut.target[2] = -16.0;
      }
      camOut.fov = fovDeg * Math.PI / 180;
      camOut.roll = roll;
      return camOut;
    }

    // ---------------- High-Refresh Multi-Pass Render (Decoupled Reflection/Mirror Hz for 90-240 FPS!) ----------------
    function renderFrame() {
      drawCalls = 0;
      frameCount++;
      const zone = ZONES[zoneIndex];
      const cam = computeCamera();

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      // Decouple auxiliary passes by real time (32 Hz planar reflections, 28 Hz rearview mirror, staggered so NEVER both on the same frame!)
      // -> Scales cleanly to 120 / 144 / 240 FPS because 70-85% of frames render ONLY the single main scene pass!
      const wantRefl = settings.planarQuality !== 'off' && settings.wetness > 0.02;
      const wantMirror = (mode === MODE.PLAY || mode === MODE.PAUSE) && Boolean(fbos.mirror);
      const reflInterval = settings.preset === 'ultra' ? 0.028 : 0.040;
      const mirInterval = settings.preset === 'maxfps' ? 0.056 : 0.044;
      let runRefl = wantRefl && (mode !== MODE.PLAY || lastReflTime < 0 || (time - lastReflTime) >= reflInterval);
      let runMirror = wantMirror && (mode !== MODE.PLAY || lastMirrorTime < 0 || (time - lastMirrorTime) >= mirInterval);
      if (mode === MODE.PLAY && runRefl && runMirror) {
        if ((time - lastReflTime) >= (time - lastMirrorTime)) runMirror = false;
        else runRefl = false;
      }
      if (runRefl) lastReflTime = time;
      if (runMirror) lastMirrorTime = time;

      // PASS 1: Planar Reflection FBO Pass
      if (runRefl) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.refl.fb);
        gl.viewport(0, 0, fbos.refl.w, fbos.refl.h);
        gl.clearColor(zone.fog[0], zone.fog[1], zone.fog[2], 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        vReflEye[0] = cam.eye[0]; vReflEye[1] = -cam.eye[1]; vReflEye[2] = cam.eye[2];
        vReflTarget[0] = cam.target[0]; vReflTarget[1] = -cam.target[1]; vReflTarget[2] = cam.target[2];
        vReflUp[0] = -Math.sin(cam.roll); vReflUp[1] = Math.cos(cam.roll); vReflUp[2] = 0;
        M4.perspective(mProj, cam.fov, cam.aspect, 0.12, 126);
        M4.lookAt(mView, vReflEye, vReflTarget, vReflUp);
        M4.mul(mViewProj, mProj, mView);

        drawWorldScene(mViewProj, vReflEye, 0.01, false, false, true);
        // Hint TBDR (Apple Silicon) not to write discarded offscreen depth tile back to RAM!
        if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.FRAMEBUFFER, INV_DEPTH_ONLY);
      }

      // Zero-FBO Direct-to-Screen Single-Pass Fast Path when MSAA/Bloom/MotionBlur/FXAA are off!
      // Eliminates offscreen scene FBO, MSAA blit, bright-pass, blur, AND full-screen composite completely!
      const directToScreen = !fbos.msaa && settings.bloomQuality === 'off' && (Number(settings.motionBlur) || 0) <= 0.01 && !settings.fxaa && (mode !== MODE.PLAY || flashAmt <= 0.001);
      lastDirectMode = directToScreen;

      // PASS 2: Main Scene Pass (direct to swapchain in Max FPS mode, or into MSAA/Scene FBO!)
      const targetFB = directToScreen ? null : (fbos.msaa ? fbos.msaa.fb : fbos.scene.fb);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targetFB);
      gl.viewport(0, 0, fbW, fbH);
      if (directToScreen) gl.clearColor(Math.sqrt(zone.fog[0]), Math.sqrt(zone.fog[1]), Math.sqrt(zone.fog[2]), 1.0);
      else gl.clearColor(zone.fog[0], zone.fog[1], zone.fog[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      M4.perspective(mProj, cam.fov, cam.aspect, 0.06, 205);
      M4.lookAt(mView, cam.eye, cam.target, cam.up);
      M4.mul(mViewProj, mProj, mView);

      drawWorldScene(mViewProj, cam.eye, -999.0, true, true, false, false, directToScreen);

      if (!directToScreen) {
        if (fbos.msaa) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbos.msaa.fb);
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbos.scene.fb);
          gl.blitFramebuffer(0, 0, fbW, fbH, 0, 0, fbW, fbH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, INV_MSAA_ATTACH);
        } else if (gl.invalidateFramebuffer) {
          gl.invalidateFramebuffer(gl.FRAMEBUFFER, INV_DEPTH_ONLY);
        }
      }

      // PASS 2.5: Live 3D Rearview Mirror FBO Pass (shows traffic & pursuing police behind you!)
      if (runMirror) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.mirror.fb);
        gl.viewport(0, 0, fbos.mirror.w, fbos.mirror.h);
        gl.clearColor(zone.fog[0], zone.fog[1], zone.fog[2], 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const sc = getActiveScooterSpec();
        const mirY = isCarMode() ? 1.24 : (sc.stemH + 0.28);
        vMirEye[0] = player.x; vMirEye[1] = mirY; vMirEye[2] = isCarMode() ? 1.55 : 0.45;
        vMirTarget[0] = player.x + curveCurrent * 0.22; vMirTarget[1] = mirY - 0.22; vMirTarget[2] = 26.0;
        M4.perspective(mProj, 62 * Math.PI / 180, fbos.mirror.w / fbos.mirror.h, 0.25, 78);
        M4.lookAt(mView, vMirEye, vMirTarget, vMirUp);
        M4.mul(mViewProj, mProj, mView);
        drawWorldScene(mViewProj, vMirEye, -999.0, true, false, false, true, false);
        if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.FRAMEBUFFER, INV_DEPTH_ONLY);
      }

      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(postVao);

      if (!directToScreen) {
        // PASS 3: Bright-Pass + Fast Separable Gaussian Neon Bloom
        let bloomTex = fbos.bloomA.tex;
        if (settings.bloomQuality !== 'off') {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.bloomA.fb);
          gl.viewport(0, 0, fbos.bloomA.w, fbos.bloomA.h);
          gl.useProgram(progBright.prog);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, fbos.scene.tex);
          gl.uniform1i(progBright.u.uScene, 0);
          gl.uniform1f(progBright.u.uThreshold, fbos.scene.hdr ? 0.90 : 0.70);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          drawCalls++;

          const passes = settings.preset === 'ultra' ? 2 : 1;
          gl.useProgram(progBlur.prog);
          gl.uniform1i(progBlur.u.uTex, 0);
          for (let p = 0; p < passes; p++) {
            const spread = (passes === 1 ? 1.55 : 1.15 + p * 1.0);
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.bloomB.fb);
            gl.bindTexture(gl.TEXTURE_2D, fbos.bloomA.tex);
            gl.uniform2f(progBlur.u.uDir, spread / fbos.bloomA.w, 0.0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.bloomA.fb);
            gl.bindTexture(gl.TEXTURE_2D, fbos.bloomB.tex);
            gl.uniform2f(progBlur.u.uDir, 0.0, spread / fbos.bloomA.h);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            drawCalls += 2;
          }
          bloomTex = fbos.bloomA.tex;
        }

        // PASS 4: Final Screen Composite with Radial + Turn Motion Blur, Neon Bloom & ACES Tone Mapping
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, fbW, fbH);
        gl.useProgram(progComp.prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fbos.scene.tex);
        gl.uniform1i(progComp.u.uScene, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, bloomTex);
        gl.uniform1i(progComp.u.uBloom, 1);

        const bloomStr = settings.bloomQuality === 'off' ? 0.0 : (settings.bloomQuality === 'high' ? 0.70 : 0.46);
        const mbScale = Math.max(0, Math.min(1.5, Number(settings.motionBlur) || 0));
        const fovStretchBonus = mode === MODE.PLAY ? Math.max(0, (player.currentFov - settings.baseFov) / 36) : 0.0;
        const speedBlur = mode === MODE.PLAY ? Math.max(0, Math.min(1.45, (player.kmh - 38) / 128 + fovStretchBonus * 0.35)) : 0.0;
        const turnSmear = mode === MODE.PLAY ? Math.max(-1, Math.min(1, player.vx / 11.0)) : 0.0;

        gl.uniform2f(progComp.u.uTexelSize, 1.0 / fbW, 1.0 / fbH);
        gl.uniform1f(progComp.u.uBloomStrength, bloomStr);
        gl.uniform1f(progComp.u.uExposure, 1.15);
        gl.uniform1f(progComp.u.uBoostAmt, mode === MODE.PLAY ? Math.max(0, (player.kmh - 115) / 80) : 0.0);
        gl.uniform1f(progComp.u.uMotionBlur, speedBlur * mbScale);
        gl.uniform1f(progComp.u.uTurnSmear, turnSmear);
        gl.uniform1f(progComp.u.uFlashAmt, mode === MODE.PLAY ? flashAmt : 0.0);
        gl.uniform3fv(progComp.u.uFlashColor, flashColor);
        gl.uniform1f(progComp.u.uEnableFXAA, settings.fxaa ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
        drawCalls++;
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }

      // PASS 5: Composite Live 3D Rearview Mirror into Corner HUD Bezel (hidden in 1st-person Car Cockpit since the car has real 3D mirrors!)
      const hideHudMirror = isCarMode() && camMode === 0;
      if (!hideHudMirror && (mode === MODE.PLAY || mode === MODE.PAUSE) && fbos.mirror && progMirror && uiCallbacks.getMirrorRect) {
        const mr = uiCallbacks.getMirrorRect();
        if (mr && mr.w > 0.02 && mr.h > 0.02) {
          const mx = Math.max(0, Math.round(mr.x * fbW));
          const my = Math.max(0, Math.round((1.0 - mr.y - mr.h) * fbH));
          const mw = Math.max(16, Math.round(mr.w * fbW));
          const mh = Math.max(16, Math.round(mr.h * fbH));
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(mx, my, mw, mh);
          gl.viewport(mx, my, mw, mh);
          gl.useProgram(progMirror.prog);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, fbos.mirror.tex);
          gl.uniform1i(progMirror.u.uMirrorTex, 0);
          gl.uniform1f(progMirror.u.uExposure, 1.24);
          const copPhase = Math.floor(time * 9.5) % 2;
          const alertTint = copPhase === 0 ? vAlertRed : vAlertBlue;
          const alertAmt = (police && police.active) ? Math.max(0.28, Math.min(1.0, 1.0 - police.z / 58.0)) : 0.0;
          gl.uniform3fv(progMirror.u.uAlertTint, alertTint);
          gl.uniform1f(progMirror.u.uAlertAmt, alertAmt);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          drawCalls++;
          gl.disable(gl.SCISSOR_TEST);
        }
      }
      gl.bindVertexArray(null);
    }

    // ---------------- Precision FPS-Capped Frame Loop ----------------
    let lastRenderNow = performance.now();
    let lastSimNow = performance.now();
    let fpsFrames = 0, fpsAccum = 0, smoothMs = 16.6;

    function loop(now) {
      requestAnimationFrame(loop);
      if (mode === MODE.LOADING) return;
      // Avoid burning GPU at 90+ FPS while frozen on Pause or Game Over (re-renders instantly when settings change!)
      if (mode === MODE.PAUSE || mode === MODE.OVER) {
        if (!dirtyStaticFrame) return;
        dirtyStaticFrame = false;
        window.TRAudio.updateEngine(0, false, settings.wetness, false, 0, 0, 0.016);
        renderFrame();
        return;
      }
      if (settings.fpsCap > 0) {
        const minInterval = 1000 / settings.fpsCap;
        if ((now - lastRenderNow) < minInterval * 0.92) return;
      }

      const frameMs = now - lastRenderNow;
      lastRenderNow = now;
      const dt = Math.min(0.05, Math.max(0.0005, (now - lastSimNow) / 1000));
      lastSimNow = now;

      update(dt);
      renderFrame();

      fpsFrames++; fpsAccum += frameMs;
      smoothMs = smoothMs * 0.88 + frameMs * 0.12;
      if (fpsAccum >= 350) {
        const fps = Math.round((fpsFrames * 1000) / fpsAccum);
        uiCallbacks.onTelemetry({
          fps, ms: smoothMs.toFixed(1), draws: drawCalls,
          res: `${fbW}×${fbH}`, hdr: lastDirectMode ? 'DIRECT' : ((fbos.msaa ? `${fbos.msaa.samples}×MSAA ` : '') + (fbos.scene && fbos.scene.hdr ? 'HDR16F' : 'FAST'))
        });
        fpsFrames = 0; fpsAccum = 0;
      }
    }
    requestAnimationFrame(loop);

    function startRace(mpOpts = null) {
      window.TRAudio.init();
      clearKeys();
      if (mpOpts && mpOpts.vehicleType && custom.vehicleType !== mpOpts.vehicleType) {
        custom.vehicleType = mpOpts.vehicleType;
        uiCallbacks.onCustomSync(custom, getEffectiveScooterSpec(), { credits, upgrades: getScooterUpgrades(), focusedPartId, exploded: garageExploded });
      }
      resetRun();
      // Side-by-side clean starting grid when launching a multiplayer lobby race!
      if (mpOpts && window.TRMulti && window.TRMulti.isActive()) {
        const list = window.TRMulti.getRoster();
        const myIdx = Math.max(0, list.findIndex(p => p.id === window.TRMulti.getMyId()));
        const startLanes = [1, 2, 0, 3];
        player.x = laneX(startLanes[myIdx % 4]);
      }
      mode = MODE.PLAY;
      chaseCamX = player.x;
      lastTftDraw = -1;
      lastTftKmh = -1;
      lastTftKey = '';
      lastReflTime = -1;
      lastMirrorTime = -1;
      frameCount = 0;
      uiCallbacks.onModeChange('play');
      uiCallbacks.onZoneChange(ZONES[0].name);
    }
    function openMenu() { garageExploded = false; focusedPartId = null; mode = MODE.MENU; uiCallbacks.onModeChange('menu'); }
    function openGarage() { mode = MODE.GARAGE; uiCallbacks.onModeChange('garage'); }
    function setGarageExploded(v) {
      garageExploded = Boolean(v);
      if (!garageExploded) focusedPartId = null;
      dirtyStaticFrame = true;
    }
    function focusGaragePart(partId) {
      focusedPartId = partId || null;
      if (focusedPartId) garageExploded = true;
      dirtyStaticFrame = true;
    }
    function upgradePart(partId) {
      const cat = getActiveUpgradeCatalog().find(p => p.id === partId);
      if (!cat) return false;
      const up = getScooterUpgrades();
      const curLv = up[partId] || 0;
      if (curLv >= cat.levels.length - 1) return false;
      const nextCost = cat.levels[curLv + 1].cost;
      if (credits < nextCost) return false;
      credits -= nextCost;
      up[partId] = curLv + 1;
      lastTftDraw = -1; lastTftKey = '';
      persist();
      uiCallbacks.onCustomSync(custom, getEffectiveScooterSpec(), { credits, upgrades: up, focusedPartId, exploded: garageExploded });
      return true;
    }
    function togglePause() {
      if (mode === MODE.PLAY) { mode = MODE.PAUSE; dirtyStaticFrame = true; uiCallbacks.onModeChange('pause'); }
      else if (mode === MODE.PAUSE) { mode = MODE.PLAY; lastSimNow = performance.now(); uiCallbacks.onModeChange('play'); }
    }
    function applyPreset(name) {
      if (!PRESETS[name]) return;
      settings.preset = name;
      Object.assign(settings, PRESETS[name]);
      rebuildFBOs(); dirtyStaticFrame = true; persist(); uiCallbacks.onSettingsSync(settings);
    }
    function updateSetting(key, val) {
      settings[key] = val;
      if (key === 'renderScale' || key === 'planarQuality' || key === 'bloomQuality') {
        settings.preset = 'custom'; rebuildFBOs();
      }
      if (key === 'baseFov' && player) player.currentFov = val;
      if (key === 'soundOn') window.TRAudio.setEnabled(val);
      if (key === 'volume') window.TRAudio.setVolume(val);
      dirtyStaticFrame = true;
      persist(); uiCallbacks.onSettingsSync(settings);
    }
    function updateCustom(key, val) {
      custom[key] = val;
      if (key === 'vehicleType') {
        garageExploded = false;
        focusedPartId = null;
        const sc = getActiveScooterSpec();
        custom.paintId = sc.defaultPaint;
        const tm = window.TRMeshes.TRIM_CATALOG.find(t => t.hex.toLowerCase() === sc.defaultTrim.toLowerCase());
        if (tm) custom.trimId = tm.id;
        const lm = window.TRMeshes.LED_CATALOG.find(l => l.hex.toLowerCase() === sc.defaultLed.toLowerCase());
        if (lm) custom.ledId = lm.id;
      } else if (key === 'scooterId' || key === 'carId') {
        const sc = getActiveScooterSpec();
        custom.paintId = sc.defaultPaint;
        const tm = window.TRMeshes.TRIM_CATALOG.find(t => t.hex.toLowerCase() === sc.defaultTrim.toLowerCase());
        if (tm) custom.trimId = tm.id;
        const lm = window.TRMeshes.LED_CATALOG.find(l => l.hex.toLowerCase() === sc.defaultLed.toLowerCase());
        if (lm) custom.ledId = lm.id;
      }
      lastTftDraw = -1;
      lastTftKey = '';
      dirtyStaticFrame = true;
      persist(); uiCallbacks.onCustomSync(custom, getEffectiveScooterSpec(), { credits, upgrades: getScooterUpgrades(), focusedPartId, exploded: garageExploded });
    }

    window.addEventListener('resize', () => { if (fbos.scene) rebuildFBOs(); });

    return {
      initResources, startRace, openMenu, openGarage, togglePause,
      applyPreset, updateSetting, updateCustom,
      setGarageExploded, focusGaragePart, upgradePart, isCarMode,
      setMpCollision: (v) => { mpCollision = Boolean(v); },
      getMpCollision: () => mpCollision,
      setMenuZoom: (v) => { menuZoomBoost = v ? 1 : 0; dirtyStaticFrame = true; },
      setTouchGas: (v) => { touchGas = v; },
      setTouchBrake: (v) => { touchBrake = v; },
      getSettings: () => settings,
      getCustom: () => custom,
      getBestScore: () => bestScore,
      getCredits: () => credits,
      getUpgrades: () => getScooterUpgrades(),
      getUpgradeCatalog: getActiveUpgradeCatalog,
      getActiveScooterSpec: getEffectiveScooterSpec,
      finishLoading: () => { mode = MODE.MENU; uiCallbacks.onModeChange('menu'); }
    };
  }

  return { create };
})();
