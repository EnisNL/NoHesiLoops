// Procedural Web Audio Synthesizer for Hyper-Scooter Dual Hub Motors, Wet Road Hiss & Doppler Traffic
window.TRAudio = (() => {
  let ctx = null;
  let master = null;
  let enabled = true;
  let volume = 0.7;

  let mOsc1 = null, mOsc2 = null, mFilter = null, mGain = null;
  let roadSrc = null, roadFilter = null, roadGain = null;
  let rumbleOsc = null, rumbleGain = null;
  let sirenOsc = null, sirenGain = null, sirenPhase = 0;
  let sharedNoiseBuf = null, crashNoiseBuf = null;

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? volume : 0;
    master.connect(ctx.destination);

    // Dual-motor brushless inverter whine
    mOsc1 = ctx.createOscillator();
    mOsc1.type = 'sawtooth';
    mOsc1.frequency.value = 110;

    mOsc2 = ctx.createOscillator();
    mOsc2.type = 'triangle';
    mOsc2.frequency.value = 221;

    mFilter = ctx.createBiquadFilter();
    mFilter.type = 'bandpass';
    mFilter.frequency.value = 420;
    mFilter.Q.value = 1.4;

    mGain = ctx.createGain();
    mGain.gain.value = 0;

    mOsc1.connect(mFilter);
    mOsc2.connect(mFilter);
    mFilter.connect(mGain);
    mGain.connect(master);
    mOsc1.start();
    mOsc2.start();

    // Pre-generate shared noise buffers ONCE at init (zero per-pass AudioBuffer allocations during gameplay!)
    const bufLen = ctx.sampleRate * 2;
    sharedNoiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = sharedNoiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const cLen = Math.floor(ctx.sampleRate * 0.65);
    crashNoiseBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
    const cd = crashNoiseBuf.getChannelData(0);
    for (let i = 0; i < cLen; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));

    roadSrc = ctx.createBufferSource();
    roadSrc.buffer = sharedNoiseBuf;
    roadSrc.loop = true;

    roadFilter = ctx.createBiquadFilter();
    roadFilter.type = 'bandpass';
    roadFilter.frequency.value = 1400;
    roadFilter.Q.value = 0.7;

    roadGain = ctx.createGain();
    roadGain.gain.value = 0;

    roadSrc.connect(roadFilter);
    roadFilter.connect(roadGain);
    roadGain.connect(master);
    roadSrc.start();

    // Shoulder rumble-strip tire vibration hum
    rumbleOsc = ctx.createOscillator();
    rumbleOsc.type = 'triangle';
    rumbleOsc.frequency.value = 42;
    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;
    rumbleOsc.connect(rumbleGain);
    rumbleGain.connect(master);
    rumbleOsc.start();

    // Police Interceptor pursuit siren (dual-sweep wail/yelp)
    sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'sawtooth';
    sirenOsc.frequency.value = 680;
    const sFlt = ctx.createBiquadFilter();
    sFlt.type = 'bandpass';
    sFlt.frequency.value = 1200;
    sFlt.Q.value = 1.8;
    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0;
    sirenOsc.connect(sFlt);
    sFlt.connect(sirenGain);
    sirenGain.connect(master);
    sirenOsc.start();
  }

  function setEnabled(v) {
    enabled = Boolean(v);
    if (master && ctx) master.gain.setTargetAtTime(enabled ? volume : 0, ctx.currentTime, 0.05);
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (master && ctx && enabled) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
  }

  function updateEngine(kmh, boosting, wetness, active, rumbleIntensity = 0, policeProx = 0, dt = 0.016, isCar = false) {
    if (!ctx || !mGain) return;
    const now = ctx.currentTime;
    if (!active || !enabled) {
      mGain.gain.setTargetAtTime(0, now, 0.08);
      roadGain.gain.setTargetAtTime(0, now, 0.08);
      if (rumbleGain) rumbleGain.gain.setTargetAtTime(0, now, 0.05);
      if (sirenGain) sirenGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    const norm = Math.max(0, Math.min(2.6, kmh / 100));
    if (isCar) {
      // Deep twin-turbo sports saloon exhaust growl with realistic 8-speed gear-shift RPM curve!
      const gearStep = 34;
      const gearFrac = (kmh % gearStep) / gearStep;
      const rpmNorm = Math.min(1.0, 0.28 + gearFrac * 0.62 + (kmh / 320) * 0.25);
      const f1 = 54 + rpmNorm * 118 + (boosting ? 18 : 0);
      mOsc1.frequency.setTargetAtTime(f1, now, 0.045);
      mOsc2.frequency.setTargetAtTime(f1 * 1.50, now, 0.045); // Rich 5th harmonic exhaust burble
      mFilter.frequency.setTargetAtTime(boosting ? 680 : 240 + rpmNorm * 340, now, 0.05);
      mGain.gain.setTargetAtTime(boosting ? 0.085 : 0.036 + rpmNorm * 0.030, now, 0.06);
    } else {
      // Sleek dual-motor brushless e-scooter inverter whine
      const f1 = 92 + Math.min(1.8, norm) * 270 + (boosting ? 80 : 0);
      mOsc1.frequency.setTargetAtTime(f1, now, 0.05);
      mOsc2.frequency.setTargetAtTime(f1 * 2.015, now, 0.05);
      mFilter.frequency.setTargetAtTime(boosting ? 1150 : 340 + Math.min(1.8, norm) * 520, now, 0.06);
      mGain.gain.setTargetAtTime(boosting ? 0.065 : 0.028 + Math.min(1.8, norm) * 0.022, now, 0.07);
    }

    // Wet asphalt tire spray hiss increases with speed & road wetness
    roadFilter.frequency.setTargetAtTime(900 + norm * 1600 + wetness * 700, now, 0.08);
    roadGain.gain.setTargetAtTime(norm * (0.014 + wetness * 0.032), now, 0.08);

    // Road-side rumble strip tactile hum (scales with speed & shoulder depth!)
    if (rumbleGain && rumbleOsc) {
      const rAmp = Math.max(0, Math.min(1, rumbleIntensity)) * Math.min(1, kmh / 45);
      rumbleOsc.frequency.setTargetAtTime(28 + norm * 34, now, 0.04);
      rumbleGain.gain.setTargetAtTime(rAmp * 0.11, now, 0.04);
    }

    // Dynamic Police Siren (wails louder & faster yelp as cop gets dangerously close!)
    if (sirenGain && sirenOsc) {
      if (policeProx > 0.01) {
        const rate = policeProx > 0.62 ? 2.4 : 1.05;
        sirenPhase += dt * rate * Math.PI * 2;
        const sweep = 0.5 + 0.5 * Math.sin(sirenPhase);
        const freq = 640 + sweep * 520;
        sirenOsc.frequency.setTargetAtTime(freq, now, 0.03);
        sirenGain.gain.setTargetAtTime(0.012 + policeProx * 0.045, now, 0.08);
      } else {
        sirenGain.gain.setTargetAtTime(0, now, 0.12);
      }
    }
  }

  function playWhoosh(intensity = 1, isTruck = false) {
    if (!ctx || !enabled || !sharedNoiseBuf) return;
    const now = ctx.currentTime;
    const dur = isTruck ? 0.34 : 0.22;
    const src = ctx.createBufferSource();
    src.buffer = sharedNoiseBuf;
    const offset = Math.random() * 1.4;

    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime((isTruck ? 520 : 980) * intensity, now);
    flt.frequency.exponentialRampToValueAtTime(isTruck ? 110 : 210, now + dur);
    flt.Q.value = isTruck ? 1.1 : 1.7;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22 * Math.min(1.4, intensity), now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(master);
    src.start(now, offset, dur + 0.02);
  }

  function playNearMiss(combo) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const base = 480 * Math.pow(1.06, Math.min(combo, 12));
    [base, base * 1.25].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.04 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.19);
      osc.connect(g);
      g.connect(master);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.2);
    });
  }

  function playHorn(isTruck) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const freqs = isTruck ? [138, 174, 207] : [392, 494];
    const dur = isTruck ? 0.48 : 0.22;
    freqs.forEach(f => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.93, now + dur);
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = isTruck ? 620 : 1450;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(isTruck ? 0.055 : 0.04, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  function playPickup(isRepair) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const notes = isRepair ? [523, 659, 880] : [622, 932];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.16);
      osc.connect(g);
      g.connect(master);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.18);
    });
  }

  function playCrash(fatal) {
    if (!ctx || !enabled || !crashNoiseBuf) return;
    const now = ctx.currentTime;
    const dur = fatal ? 0.6 : 0.3;
    const src = ctx.createBufferSource();
    src.buffer = crashNoiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(980, now);
    flt.frequency.exponentialRampToValueAtTime(110, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(fatal ? 0.38 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(master);
    src.start(now, 0, dur + 0.02);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(135, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.25);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(fatal ? 0.38 : 0.24, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(sg);
    sg.connect(master);
    sub.start(now);
    sub.stop(now + 0.27);
  }

  return { init, setEnabled, setVolume, updateEngine, playWhoosh, playNearMiss, playHorn, playPickup, playCrash };
})();
