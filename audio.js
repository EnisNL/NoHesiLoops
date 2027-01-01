// NoHesiLoops — Procedural Web Audio Engine: Realistic V8/Flat-6/EV Motors, Turbo Spool & BOV Flutter, Ceramic Brake Peep & Authentic Police Siren
window.TRAudio = (() => {
  let ctx = null;
  let master = null;
  let enabled = true;
  let volume = 0.72;

  let mOsc1 = null, mOsc2 = null, mOsc3 = null, mFilter = null, mGain = null;
  let turboOsc = null, turboFilter = null, turboGain = null;
  let brakeOsc = null, brakeFilter = null, brakeGain = null;
  let roadSrc = null, roadFilter = null, roadGain = null;
  let rumbleOsc = null, rumbleGain = null;
  let sirenOsc1 = null, sirenOsc2 = null, sirenFilter = null, sirenGain = null, sirenPhase = 0;
  let sharedNoiseBuf = null, crashNoiseBuf = null;

  let turboBoost = 0;
  let prevAccel = false;
  let lastBovTime = 0;

  function makeDriveCurve(amount = 18) {
    const n = 256, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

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

    // 1. Hollow, Darker Multi-Harmonic Exhaust Synth (deep sub-bass + resonant hollow muffler chamber + warm drive!)
    mOsc1 = ctx.createOscillator();
    mOsc1.type = 'sawtooth';
    mOsc1.frequency.value = 54;

    mOsc2 = ctx.createOscillator();
    mOsc2.type = 'triangle';
    mOsc2.frequency.value = 108;

    mOsc3 = ctx.createOscillator();
    mOsc3.type = 'sine';
    mOsc3.frequency.value = 27;

    const mDrive = ctx.createWaveShaper();
    mDrive.curve = makeDriveCurve(18);
    mDrive.oversample = '2x';

    // Hollow dark muffler resonance (lowpass + subtle dark tunnel chest formant)
    const mHollow = ctx.createBiquadFilter();
    mHollow.type = 'peaking';
    mHollow.frequency.value = 215;
    mHollow.Q.value = 2.8;
    mHollow.gain.value = 7.5;

    mFilter = ctx.createBiquadFilter();
    mFilter.type = 'lowpass';
    mFilter.frequency.value = 360;
    mFilter.Q.value = 2.6;

    mGain = ctx.createGain();
    mGain.gain.value = 0;

    mOsc1.connect(mDrive);
    mOsc2.connect(mDrive);
    mOsc3.connect(mHollow);
    mDrive.connect(mHollow);
    mHollow.connect(mFilter);
    mFilter.connect(mGain);
    mGain.connect(master);
    mOsc1.start();
    mOsc2.start();
    mOsc3.start();

    // 2. Real Turbocharger Spool Turbine Whine (only on turbocharged cars like AMG G63 & Concept GT!)
    turboOsc = ctx.createOscillator();
    turboOsc.type = 'sine';
    turboOsc.frequency.value = 2400;

    turboFilter = ctx.createBiquadFilter();
    turboFilter.type = 'bandpass';
    turboFilter.frequency.value = 3400;
    turboFilter.Q.value = 3.2;

    turboGain = ctx.createGain();
    turboGain.gain.value = 0;

    turboOsc.connect(turboFilter);
    turboFilter.connect(turboGain);
    turboGain.connect(master);
    turboOsc.start();

    // 3. Quiet Realistic Carbon-Ceramic Brake Pad Peep / Squeal
    brakeOsc = ctx.createOscillator();
    brakeOsc.type = 'sine';
    brakeOsc.frequency.value = 3150;

    brakeFilter = ctx.createBiquadFilter();
    brakeFilter.type = 'bandpass';
    brakeFilter.frequency.value = 3150;
    brakeFilter.Q.value = 12.0;

    brakeGain = ctx.createGain();
    brakeGain.gain.value = 0;

    brakeOsc.connect(brakeFilter);
    brakeFilter.connect(brakeGain);
    brakeGain.connect(master);
    brakeOsc.start();

    // Pre-generate shared noise buffers ONCE at init
    const bufLen = ctx.sampleRate * 2;
    sharedNoiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = sharedNoiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const cLen = Math.floor(ctx.sampleRate * 0.65);
    crashNoiseBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
    const cd = crashNoiseBuf.getChannelData(0);
    for (let i = 0; i < cLen; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));

    // 4. Wet Asphalt Tire Spray Hiss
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

    // 5. Shoulder Rumble-Strip Vibration Hum
    rumbleOsc = ctx.createOscillator();
    rumbleOsc.type = 'triangle';
    rumbleOsc.frequency.value = 42;
    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;
    rumbleOsc.connect(rumbleGain);
    rumbleGain.connect(master);
    rumbleOsc.start();

    // 6. Authentic Dual-Oscillator Megaphone Police Interceptor Siren (Wail + Urgent Yelp!)
    sirenOsc1 = ctx.createOscillator();
    sirenOsc1.type = 'sawtooth';
    sirenOsc1.frequency.value = 720;

    sirenOsc2 = ctx.createOscillator();
    sirenOsc2.type = 'triangle';
    sirenOsc2.frequency.value = 724; // Subtle horn detune for real bullhorn resonance

    sirenFilter = ctx.createBiquadFilter();
    sirenFilter.type = 'bandpass';
    sirenFilter.frequency.value = 1350;
    sirenFilter.Q.value = 2.4;

    sirenGain = ctx.createGain();
    sirenGain.gain.value = 0;

    sirenOsc1.connect(sirenFilter);
    sirenOsc2.connect(sirenFilter);
    sirenFilter.connect(sirenGain);
    sirenGain.connect(master);
    sirenOsc1.start();
    sirenOsc2.start();
  }

  function setEnabled(v) {
    enabled = Boolean(v);
    if (master && ctx) master.gain.setTargetAtTime(enabled ? volume : 0, ctx.currentTime, 0.05);
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (master && ctx && enabled) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
  }

  // Realistic Turbo Blow-Off Valve (BOV) "stututu" Flutter!
  function playTurboBov(strength = 1.0) {
    if (!ctx || !enabled || !sharedNoiseBuf) return;
    const now = ctx.currentTime;
    if (now - lastBovTime < 0.22) return;
    lastBovTime = now;
    const pulses = [0.0, 0.065, 0.135];
    pulses.forEach((delay, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = sharedNoiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      const baseF = 2900 - idx * 420;
      flt.frequency.setValueAtTime(baseF, now + delay);
      flt.frequency.exponentialRampToValueAtTime(baseF * 0.58, now + delay + 0.055);
      flt.Q.value = 4.2;
      const g = ctx.createGain();
      const amp = (0.052 - idx * 0.013) * Math.min(1.2, strength);
      g.gain.setValueAtTime(0.0005, now + delay);
      g.gain.linearRampToValueAtTime(amp, now + delay + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, now + delay + 0.062);
      src.connect(flt);
      flt.connect(g);
      g.connect(master);
      src.start(now + delay, Math.random() * 1.2, 0.075);
    });
  }

  // Assetto Corsa-Style Hollow Exhaust Backfire Bang + Crackle Pops!
  function playBackfire(intensity = 1.0) {
    if (!ctx || !enabled || !sharedNoiseBuf) return;
    const now = ctx.currentTime;
    const pops = intensity > 0.85 ? [0, 0.055, 0.12] : [0, 0.065];
    pops.forEach((delay, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = sharedNoiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(idx === 0 ? 290 : 420, now + delay);
      flt.frequency.exponentialRampToValueAtTime(75, now + delay + 0.095);
      flt.Q.value = 1.6;
      const g = ctx.createGain();
      const amp = (idx === 0 ? 0.18 : 0.095) * Math.min(1.2, intensity);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(amp, now + delay + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.11);
      src.connect(flt);
      flt.connect(g);
      g.connect(master);
      src.start(now + delay, Math.random() * 1.2, 0.13);
    });
  }

  // Crisp Exhaust Upshift Pop + Optional Turbo BOV Flutter
  function playGearShift(hasTurbo = false, isEv = false) {
    if (!ctx || !enabled || isEv) return;
    playBackfire(0.92);
    if (hasTurbo && turboBoost > 0.28) {
      playTurboBov(turboBoost);
      turboBoost *= 0.45;
    }
  }

  function updateEngine(kmh, accelerating, wetness, active, rumbleIntensity = 0, policeProx = 0, dt = 0.016, isCar = false, carId = '', braking = false) {
    if (!ctx || !mGain) return;
    const now = ctx.currentTime;
    if (!active || !enabled) {
      mGain.gain.setTargetAtTime(0, now, 0.08);
      roadGain.gain.setTargetAtTime(0, now, 0.08);
      if (turboGain) turboGain.gain.setTargetAtTime(0, now, 0.06);
      if (brakeGain) brakeGain.gain.setTargetAtTime(0, now, 0.05);
      if (rumbleGain) rumbleGain.gain.setTargetAtTime(0, now, 0.05);
      if (sirenGain) sirenGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const norm = Math.max(0, Math.min(3.2, kmh / 100));
    const isTurboCar = isCar && (carId === 'stuttgart-c63' || carId === 'ingolstadt-rs5');
    const isEvCar = isCar && (carId === 'modena-giulia' || carId === 'affalterbach-m5cs');
    const isGt3 = isCar && carId === 'bavaria-m340i';

    if (isCar) {
      if (isEvCar) {
        // 800V Dual-Motor EV Hyper-Saloon / SUV: smooth futuristic electric torque whine!
        const f1 = 115 + norm * 215 + (accelerating ? 42 : 0);
        mOsc1.frequency.setTargetAtTime(f1, now, 0.04);
        mOsc2.frequency.setTargetAtTime(f1 * 1.995, now, 0.04);
        mOsc3.frequency.setTargetAtTime(52 + norm * 32, now, 0.05);
        mFilter.frequency.setTargetAtTime(accelerating ? 1250 : 480 + norm * 240, now, 0.05);
        mGain.gain.setTargetAtTime(accelerating ? 0.056 : 0.022 + norm * 0.012, now, 0.05);
      } else {
        // Darker, hollow multi-gear combustion exhaust (throaty tunnel resonance!)
        const gearStep = isGt3 ? 42 : (carId === 'stuttgart-c63' ? 32 : 44);
        const gearFrac = (kmh % gearStep) / gearStep;
        const rpmNorm = Math.min(1.0, 0.22 + gearFrac * 0.66 + (kmh / 360) * 0.22);
        const baseF = isGt3 ? (56 + rpmNorm * 116) : (carId === 'stuttgart-c63' ? (36 + rpmNorm * 70) : (46 + rpmNorm * 98));
        const f1 = baseF + (accelerating ? 10 : 0);
        const harm = isGt3 ? 1.498 : 1.333;
        mOsc1.frequency.setTargetAtTime(f1, now, 0.04);
        mOsc2.frequency.setTargetAtTime(f1 * harm, now, 0.04);
        mOsc3.frequency.setTargetAtTime(f1 * 0.5, now, 0.04);
        const cutoff = accelerating ? (isGt3 ? 640 : 450) : (185 + rpmNorm * 220);
        mFilter.frequency.setTargetAtTime(cutoff, now, 0.045);
        mGain.gain.setTargetAtTime(accelerating ? 0.105 : 0.042 + rpmNorm * 0.028, now, 0.05);
      }

      // Turbocharger Spool Whine + Lift-Off Blow-Off Valve Flutter (ONLY on turbocharged cars!)
      if (isTurboCar && turboOsc && turboGain) {
        if (accelerating && kmh > 25) {
          turboBoost = Math.min(1.0, turboBoost + dt * 1.15);
        } else {
          if (prevAccel && turboBoost > 0.36 && kmh > 45) {
            playTurboBov(turboBoost);
          }
          turboBoost = Math.max(0.0, turboBoost - dt * 1.85);
        }
        const tFreq = 2100 + turboBoost * 3200 + norm * 320;
        turboOsc.frequency.setTargetAtTime(tFreq, now, 0.05);
        turboFilter.frequency.setTargetAtTime(tFreq, now, 0.05);
        turboGain.gain.setTargetAtTime(turboBoost * (accelerating ? 0.026 : 0.008), now, 0.06);
      } else if (turboGain) {
        turboBoost = 0;
        turboGain.gain.setTargetAtTime(0, now, 0.06);
      }
      prevAccel = Boolean(accelerating);
    } else {
      // Sleek dual-motor brushless e-scooter inverter whine
      const f1 = 92 + Math.min(1.8, norm) * 270 + (accelerating ? 60 : 0);
      mOsc1.frequency.setTargetAtTime(f1, now, 0.05);
      mOsc2.frequency.setTargetAtTime(f1 * 2.015, now, 0.05);
      mOsc3.frequency.setTargetAtTime(f1 * 0.5, now, 0.06);
      mFilter.frequency.setTargetAtTime(accelerating ? 1150 : 340 + Math.min(1.8, norm) * 520, now, 0.06);
      mGain.gain.setTargetAtTime(accelerating ? 0.065 : 0.028 + Math.min(1.8, norm) * 0.022, now, 0.07);
      if (turboGain) turboGain.gain.setTargetAtTime(0, now, 0.06);
    }

    // Quiet Ceramic Brake Pad Peep / Squeal when braking above 12 km/h!
    if (brakeOsc && brakeGain) {
      if (braking && kmh > 12) {
        const bFreq = 2850 + Math.min(1, kmh / 180) * 480 + Math.sin(now * 28.0) * 35;
        brakeOsc.frequency.setTargetAtTime(bFreq, now, 0.03);
        brakeFilter.frequency.setTargetAtTime(bFreq, now, 0.03);
        brakeGain.gain.setTargetAtTime(isCar ? 0.013 : 0.009, now, 0.045);
      } else {
        brakeGain.gain.setTargetAtTime(0, now, 0.045);
      }
    }

    // Wet asphalt tire spray hiss increases with speed & road wetness
    roadFilter.frequency.setTargetAtTime(900 + Math.min(2.4, norm) * 1500 + wetness * 700, now, 0.08);
    roadGain.gain.setTargetAtTime(Math.min(2.4, norm) * (0.014 + wetness * 0.030), now, 0.08);

    // Road-side rumble strip tactile hum
    if (rumbleGain && rumbleOsc) {
      const rAmp = Math.max(0, Math.min(1, rumbleIntensity)) * Math.min(1, kmh / 45);
      rumbleOsc.frequency.setTargetAtTime(28 + norm * 34, now, 0.04);
      rumbleGain.gain.setTargetAtTime(rAmp * 0.11, now, 0.04);
    }

    // Authentic Real-World Police Interceptor Siren (Wail when distant -> Urgent Rapid Yelp when closing in + Doppler!)
    if (sirenGain && sirenOsc1 && sirenOsc2) {
      if (policeProx > 0.01) {
        const urgent = policeProx > 0.52;
        const rate = urgent ? 2.65 : 0.42; // Slow realistic 2.4s Wail cycle vs urgent 2.65 Hz Yelp!
        sirenPhase += dt * rate * Math.PI * 2;
        // Asymmetric realistic siren sweep curve (quick rise, smooth fall)
        const s = Math.sin(sirenPhase);
        const sweep = urgent ? (0.5 + 0.5 * s) : Math.pow(0.5 + 0.5 * s, 0.78);
        const doppler = 0.94 + policeProx * 0.12;
        const freq = (660 + sweep * 860) * doppler;
        sirenOsc1.frequency.setTargetAtTime(freq, now, 0.02);
        sirenOsc2.frequency.setTargetAtTime(freq * 1.006, now, 0.02);
        sirenFilter.frequency.setTargetAtTime(freq * 1.25, now, 0.03);
        sirenGain.gain.setTargetAtTime(0.014 + policeProx * 0.052, now, 0.06);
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

  return { init, setEnabled, setVolume, updateEngine, playGearShift, playBackfire, playTurboBov, playWhoosh, playNearMiss, playHorn, playPickup, playCrash };
})();
