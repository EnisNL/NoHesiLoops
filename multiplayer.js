// APEX TUNNEL — Serverless WebRTC P2P Multiplayer Lobby & Real-Time State Sync (PeerJS)
window.TRMulti = (() => {
  const PREFIX = 'apextunnel-v1-';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  };

  let peer = null;
  let role = 'none'; // 'none' | 'host' | 'guest'
  let roomCode = '';
  let myId = '';
  let myProfile = null;
  let hostConn = null;
  const guestConns = new Map(); // peerId -> DataConnection (host only)
  const roster = new Map();     // peerId -> profile/info
  const remoteStates = new Map(); // peerId -> interpolated 3D state
  let lastSendMs = 0;
  let connectTimer = null;

  const cb = {
    onStatus: () => {},
    onRoster: () => {},
    onRaceStart: () => {},
    onEvent: () => {},
    onError: () => {}
  };

  function setCallbacks(handlers) {
    Object.assign(cb, handlers || {});
  }

  function genCode() {
    let s = '';
    for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function ensurePeerJS() {
    if (typeof window.Peer !== 'function') {
      cb.onError('Multiplayer library (PeerJS) could not load. Check your internet connection and refresh.');
      return false;
    }
    return true;
  }

  function cleanup() {
    if (connectTimer) { clearTimeout(connectTimer); connectTimer = null; }
    if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
    for (const conn of guestConns.values()) { try { conn.close(); } catch (_) {} }
    guestConns.clear();
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    role = 'none';
    roomCode = '';
    myId = '';
    roster.clear();
    remoteStates.clear();
    cb.onStatus({ role: 'none', code: '', state: 'idle', text: 'Not connected' });
    cb.onRoster([]);
  }

  function getRosterArray() {
    return Array.from(roster.values());
  }

  function broadcastToGuests(msg, excludeId) {
    for (const [pid, conn] of guestConns.entries()) {
      if (pid === excludeId) continue;
      if (conn && conn.open) {
        try { conn.send(msg); } catch (_) {}
      }
    }
  }

  function emitRoster() {
    const list = getRosterArray();
    cb.onRoster(list);
    if (role === 'host') {
      broadcastToGuests({ type: 'roster', code: roomCode, players: list });
    }
  }

  function ensureRemoteEntry(pid, info) {
    let st = remoteStates.get(pid);
    if (!st) {
      st = {
        id: pid,
        name: (info && info.name) || 'RACER',
        vehicleType: (info && info.vehicleType) || 'car',
        vehicleId: (info && info.vehicleId) || 'bavaria-m340i',
        paintId: (info && info.paintId) || 'crimson',
        trimId: (info && info.trimId) || 'red',
        ledId: (info && info.ledId) || 'cyan',
        helmetId: (info && info.helmetId) || 'carbon',
        goggleId: (info && info.goggleId) || 'gold',
        x: 1.9, targetX: 1.9,
        dist: 0, targetDist: 0,
        kmh: 0, vx: 0,
        yaw: 0, targetYaw: 0,
        lean: 0, targetLean: 0,
        pitch: 0, targetPitch: 0,
        wheelRot: 0, steer: 0,
        braking: false, alive: true, score: 0,
        inRace: false, lastRx: 0
      };
      remoteStates.set(pid, st);
    } else if (info) {
      if (info.name) st.name = info.name;
      if (info.vehicleType) st.vehicleType = info.vehicleType;
      if (info.vehicleId) st.vehicleId = info.vehicleId;
      if (info.paintId) st.paintId = info.paintId;
      if (info.trimId) st.trimId = info.trimId;
      if (info.ledId) st.ledId = info.ledId;
      if (info.helmetId) st.helmetId = info.helmetId;
      if (info.goggleId) st.goggleId = info.goggleId;
    }
    return st;
  }

  function applyStatePacket(msg) {
    if (!msg || !msg.id || msg.id === myId) return;
    const info = roster.get(msg.id);
    const st = ensureRemoteEntry(msg.id, info);
    const first = st.lastRx === 0;
    st.targetX = Number(msg.x) || 0;
    st.targetDist = Number(msg.dist) || 0;
    st.kmh = Number(msg.kmh) || 0;
    st.vx = Number(msg.vx) || 0;
    st.targetYaw = Number(msg.yaw) || 0;
    st.targetLean = Number(msg.lean) || 0;
    st.targetPitch = Number(msg.pitch) || 0;
    st.steer = Number(msg.steer) || 0;
    st.braking = Boolean(msg.braking);
    st.alive = msg.alive !== false;
    st.score = Number(msg.score) || 0;
    st.inRace = true;
    st.lastRx = performance.now();
    if (first) {
      st.x = st.targetX;
      st.dist = st.targetDist;
      st.yaw = st.targetYaw;
      st.lean = st.targetLean;
      st.pitch = st.targetPitch;
    }
  }

  function handleHostData(pid, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'join' || msg.type === 'profile') {
      const p = Object.assign({}, msg.profile || {}, { id: pid, isHost: false });
      roster.set(pid, p);
      ensureRemoteEntry(pid, p);
      emitRoster();
      if (msg.type === 'join') {
        cb.onEvent(`${p.name || 'RACER'} joined the lobby`);
      }
    } else if (msg.type === 'state') {
      msg.id = pid;
      applyStatePacket(msg);
      broadcastToGuests(msg, pid);
    } else if (msg.type === 'crash') {
      const st = remoteStates.get(pid);
      if (st) st.alive = false;
      const info = roster.get(pid);
      const who = (info && info.name) || 'OPPONENT';
      cb.onEvent(`${who} crashed!`);
      broadcastToGuests({ type: 'crash', id: pid, name: who }, pid);
    }
  }

  function handleGuestData(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'roster' && Array.isArray(msg.players)) {
      roster.clear();
      const seen = new Set();
      for (const p of msg.players) {
        roster.set(p.id, p);
        if (p.id !== myId) {
          ensureRemoteEntry(p.id, p);
          seen.add(p.id);
        }
      }
      for (const pid of Array.from(remoteStates.keys())) {
        if (!seen.has(pid)) remoteStates.delete(pid);
      }
      cb.onRoster(getRosterArray());
    } else if (msg.type === 'start') {
      for (const st of remoteStates.values()) {
        st.alive = true; st.inRace = true; st.dist = 0; st.targetDist = 0; st.lastRx = 0;
      }
      cb.onRaceStart({ vehicleType: msg.vehicleType, seed: msg.seed, players: getRosterArray() });
    } else if (msg.type === 'state') {
      applyStatePacket(msg);
    } else if (msg.type === 'crash') {
      const st = remoteStates.get(msg.id);
      if (st) st.alive = false;
      cb.onEvent(`${msg.name || 'OPPONENT'} crashed!`);
    }
  }

  function hostLobby(profile, attempt = 0) {
    if (!ensurePeerJS()) return;
    cleanup();
    role = 'host';
    roomCode = genCode();
    myProfile = Object.assign({}, profile || {}, { isHost: true });
    cb.onStatus({ role: 'host', code: roomCode, state: 'connecting', text: 'Opening lobby...' });

    const p = new window.Peer(PREFIX + roomCode, { config: ICE_CONFIG, debug: 0 });
    peer = p;

    p.on('open', (id) => {
      if (peer !== p) return;
      myId = id;
      myProfile.id = id;
      roster.set(id, myProfile);
      cb.onStatus({ role: 'host', code: roomCode, state: 'ready', text: 'Lobby live — share code with your friend!' });
      emitRoster();
    });

    p.on('connection', (conn) => {
      if (peer !== p) return;
      if (guestConns.size >= 3) {
        try { conn.close(); } catch (_) {}
        return;
      }
      guestConns.set(conn.peer, conn);
      conn.on('data', (data) => handleHostData(conn.peer, data));
      conn.on('close', () => {
        const info = roster.get(conn.peer);
        guestConns.delete(conn.peer);
        roster.delete(conn.peer);
        remoteStates.delete(conn.peer);
        emitRoster();
        if (info) cb.onEvent(`${info.name || 'RACER'} left the lobby`);
      });
      conn.on('error', () => {
        guestConns.delete(conn.peer);
        roster.delete(conn.peer);
        remoteStates.delete(conn.peer);
        emitRoster();
      });
    });

    p.on('error', (err) => {
      if (peer !== p) return;
      if (err && err.type === 'unavailable-id' && attempt < 4) {
        hostLobby(profile, attempt + 1);
        return;
      }
      cb.onError('Lobby error: ' + ((err && err.message) || (err && err.type) || 'Connection failed'));
      cleanup();
    });
  }

  function joinLobby(codeInput, profile) {
    if (!ensurePeerJS()) return;
    const clean = String(codeInput || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 4) {
      cb.onError('Please enter a valid 6-character lobby code.');
      return;
    }
    cleanup();
    role = 'guest';
    roomCode = clean;
    myProfile = Object.assign({}, profile || {}, { isHost: false });
    cb.onStatus({ role: 'guest', code: roomCode, state: 'connecting', text: `Connecting to lobby ${roomCode}...` });

    const p = new window.Peer(undefined, { config: ICE_CONFIG, debug: 0 });
    peer = p;

    connectTimer = setTimeout(() => {
      if (role === 'guest' && (!hostConn || !hostConn.open)) {
        cb.onError(`Could not find lobby "${roomCode}". Check the code and make sure the host has it open.`);
        cleanup();
      }
    }, 10000);

    p.on('open', (id) => {
      if (peer !== p) return;
      myId = id;
      myProfile.id = id;
      const conn = p.connect(PREFIX + roomCode, { reliable: true });
      hostConn = conn;
      conn.on('open', () => {
        if (connectTimer) { clearTimeout(connectTimer); connectTimer = null; }
        cb.onStatus({ role: 'guest', code: roomCode, state: 'ready', text: `Connected to lobby ${roomCode} — waiting for host to start!` });
        conn.send({ type: 'join', profile: myProfile });
      });
      conn.on('data', (data) => handleGuestData(data));
      conn.on('close', () => {
        cb.onError('Host closed the lobby.');
        cleanup();
      });
      conn.on('error', () => {
        cb.onError('Lost connection to host.');
        cleanup();
      });
    });

    p.on('error', (err) => {
      if (peer !== p) return;
      const msg = (err && err.type === 'peer-unavailable')
        ? `Lobby "${roomCode}" not found. Double-check the code!`
        : ('Connection error: ' + ((err && err.message) || (err && err.type) || 'Failed'));
      cb.onError(msg);
      cleanup();
    });
  }

  function updateProfile(profile) {
    if (role === 'none' || !myId) return;
    myProfile = Object.assign({}, myProfile || {}, profile || {}, { id: myId, isHost: role === 'host' });
    roster.set(myId, myProfile);
    if (role === 'host') {
      emitRoster();
    } else if (hostConn && hostConn.open) {
      try { hostConn.send({ type: 'profile', profile: myProfile }); } catch (_) {}
    }
  }

  function hostStartRace(vehicleType) {
    if (role !== 'host') return false;
    const seed = Math.floor(Math.random() * 1000000);
    for (const st of remoteStates.values()) {
      st.alive = true; st.inRace = true; st.dist = 0; st.targetDist = 0; st.lastRx = 0;
    }
    broadcastToGuests({ type: 'start', vehicleType, seed });
    cb.onRaceStart({ vehicleType, seed, players: getRosterArray() });
    return true;
  }

  function sendState(state) {
    if (role === 'none' || !myId) return;
    const now = performance.now();
    if (now - lastSendMs < 33) return; // 30 Hz crisp sync with minimal overhead
    lastSendMs = now;
    const pkt = {
      type: 'state',
      id: myId,
      x: Math.round(state.x * 100) / 100,
      dist: Math.round(state.dist * 100) / 100,
      kmh: Math.round(state.kmh * 10) / 10,
      vx: Math.round(state.vx * 100) / 100,
      yaw: Math.round(state.yaw * 1000) / 1000,
      lean: Math.round(state.lean * 1000) / 1000,
      pitch: Math.round(state.pitch * 1000) / 1000,
      steer: Math.round(state.steer * 100) / 100,
      braking: Boolean(state.braking),
      alive: Boolean(state.alive),
      score: Math.floor(state.score || 0)
    };
    if (role === 'host') {
      broadcastToGuests(pkt);
    } else if (hostConn && hostConn.open) {
      try { hostConn.send(pkt); } catch (_) {}
    }
  }

  function sendCrash() {
    if (role === 'none' || !myId) return;
    const name = (myProfile && myProfile.name) || 'RACER';
    if (role === 'host') {
      broadcastToGuests({ type: 'crash', id: myId, name });
    } else if (hostConn && hostConn.open) {
      try { hostConn.send({ type: 'crash', id: myId, name }); } catch (_) {}
    }
  }

  function stepRemotes(dt) {
    if (remoteStates.size === 0) return;
    const kPos = Math.min(1, dt * 13.0);
    const kRot = Math.min(1, dt * 11.0);
    for (const st of remoteStates.values()) {
      if (!st.inRace) continue;
      // Dead-reckoning forward extrapolation between 30 Hz packets so cars glide at 120+ FPS!
      if (st.alive && st.kmh > 1) {
        st.targetDist += (st.kmh / 3.6) * dt;
      }
      st.x += (st.targetX - st.x) * kPos;
      st.dist += (st.targetDist - st.dist) * kPos;
      st.yaw += (st.targetYaw - st.yaw) * kRot;
      st.lean += (st.targetLean - st.lean) * kRot;
      st.pitch += (st.targetPitch - st.pitch) * kRot;
      const wheelR = st.vehicleType === 'car' ? 0.35 : 0.15;
      st.wheelRot = (st.wheelRot + ((st.kmh / 3.6) / wheelR) * dt) % 628.3185;
    }
  }

  return {
    setCallbacks,
    hostLobby,
    joinLobby,
    updateProfile,
    hostStartRace,
    sendState,
    sendCrash,
    stepRemotes,
    leave: cleanup,
    getRole: () => role,
    getCode: () => roomCode,
    getMyId: () => myId,
    isActive: () => role !== 'none' && Boolean(myId),
    getRoster: getRosterArray,
    getRemoteStates: () => remoteStates
  };
})();
