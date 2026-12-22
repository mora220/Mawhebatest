/* Mawhiba Test 3D arena: the football match and the car race of BoardPlus (three.js), for one student.
   Engines copied from BoardPlus with small shims; window.ARENA.load() then ARENA.foot(host, opt) / ARENA.car(host, sq, opt). */
(function () {
  'use strict';
  const BASE = (function () { try { const s = document.currentScript && document.currentScript.src; if (s) return s.replace(/kid\/arena\.js.*$/, ''); } catch (e) { } return ''; })();
  let LANG = 'ar'; const TR = (a, e) => LANG === 'en' ? e : a;
  let AC = null;
  function audio() { if (window.ARENA_MUTE) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (AC && AC.state === 'suspended') AC.resume(); }, { passive: true }));
  const SFX = {
    tone(f, t0, dur, vol = .18, type = 'sine') { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05); },
    chime() { [784, 988, 1319].forEach((f, i) => this.tone(f, i * .09, .5, .12)); },
    applause() { const a = audio(); if (!a) return; const sr = a.sampleRate, len = sr * .09, buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const out = a.createGain(); out.gain.value = .9; out.connect(a.destination); for (let i = 0; i < 70; i++) { const t = a.currentTime + Math.random() * 2.2 * Math.pow(Math.random(), .6), src = a.createBufferSource(); src.buffer = buf; src.playbackRate.value = .8 + Math.random() * .6; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 1600; bp.Q.value = .9; const g = a.createGain(); g.gain.value = (.25 + Math.random() * .35) * Math.max(.15, 1 - (t - a.currentTime) / 2.6); src.connect(bp).connect(g).connect(out); src.start(t); } this.chime(); }
  };
  const FX = {
    noise(dur, f, q, vol, t0 = 0, rise = .15) { const a = audio(); if (!a) return; const n = Math.round(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0; s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(bp).connect(g).connect(a.destination); s.start(t); s.stop(t + dur + .05); },
    /* mocking "ha-HA-ha-ha-haaa" (formant synthesis: a voiced buzz through two vowel filters, with a breathy h before each syllable) */
    laugh(v = .22, p0 = 1) {
      const a = audio(); if (!a) return; const t0 = a.currentTime + .02, out = a.createGain(); out.gain.value = v; out.connect(a.destination);
      const syl = [[1, .12], [1.22, .12], [1.05, .11], [.98, .11], [1.12, .34]];
      let t = t0; syl.forEach(([k, d], i) => {
        const f = 330 * p0 * k, o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (i === syl.length - 1 ? .72 : .9), t + d);
        const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .018); g.gain.setValueAtTime(1, t + d * .45); g.gain.exponentialRampToValueAtTime(.001, t + d);
        [[780, 5, 1], [1250, 7, .6], [2600, 9, .25]].forEach(([ff, q, gg]) => { const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; const bg = a.createGain(); bg.gain.value = gg * 3; o.connect(bp).connect(bg).connect(g); });
        g.connect(out); o.start(t); o.stop(t + d + .02);
        const n = Math.round(a.sampleRate * .05), b = a.createBuffer(1, n, a.sampleRate), dd = b.getChannelData(0); for (let j = 0; j < n; j++) dd[j] = (Math.random() * 2 - 1) * (1 - j / n);
        const ns = a.createBufferSource(); ns.buffer = b; const hp = a.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1600; hp.Q.value = .8; const ng = a.createGain(); ng.gain.value = .5; ns.connect(hp).connect(ng).connect(out); ns.start(Math.max(a.currentTime, t - .03));
        t += d + .045;
      });
    },
    cheer(d = 1.3, v = .3) { this.noise(d, 1100, .6, v, 0, .25); this.noise(d * .85, 2300, 1.1, v * .5, .06, .3); for (let t = 0; t < d * .7; t += .07 + Math.random() * .06) this.noise(.05, 2600 + Math.random() * 1400, 3, v * .55, t, .005); },
    aww() { this.noise(.9, 480, 1.4, .14, 0, .25); SFX.tone(330, 0, .25, .09, 'triangle'); SFX.tone(262, .22, .5, .09, 'triangle'); },
    whistle(d = .55) { const a = audio(); if (!a) return; const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain(), t = a.currentTime; o.frequency.value = 2850; l.frequency.value = 26; lg.gain.value = 160; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .03); g.gain.setValueAtTime(.14, t + d - .06); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); l.start(t); o.stop(t + d + .05); l.stop(t + d + .05); },
    fanfare() { [[523, 0, .14], [659, .13, .14], [784, .26, .14], [1047, .39, .3], [784, .66, .12], [1047, .78, .6]].forEach(([f, t, d]) => SFX.tone(f, t, d, .15, 'square')); },
    vroom() { SFX.tone(90, 0, .5, .12, 'sawtooth'); SFX.tone(140, .05, .45, .08, 'sawtooth'); this.noise(.6, 900, .8, .12, 0, .05); }
  };
  /* natural sounds (CC0 recordings in snd/, same as BoardPlus); beds follow the 🔊 button live */
  function audioRaw() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; }
  const SND = { buf: {}, loading: {}, bus: null }, BEDS = new Set();
  function sndOut(a) { if (SND.bus && SND.bus.context === a) return SND.bus; const c = a.createDynamicsCompressor(); c.threshold.value = -14; c.knee.value = 12; c.ratio.value = 3; c.attack.value = .01; c.release.value = .25; const g = a.createGain(); g.gain.value = .9; g.connect(c).connect(a.destination); SND.bus = g; return g; }
  function sndLoad(n) { const a = audioRaw(); if (!a) return Promise.resolve(null); if (SND.buf[n]) return Promise.resolve(SND.buf[n]); if (!SND.loading[n]) SND.loading[n] = fetch(BASE + 'snd/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(b => (SND.buf[n] = b)).catch(() => { delete SND.loading[n]; return null }); return SND.loading[n]; }
  function sndPlay(n, vol = 1, opt = {}) { if (window.ARENA_MUTE) return true; const a = audioRaw(), b = SND.buf[n]; if (!a || !b) { if (a) sndLoad(n); return null } const s = a.createBufferSource(); s.buffer = b; s.playbackRate.value = opt.rate || 1; const g = a.createGain(), t = a.currentTime + (opt.at || 0), off = opt.off || 0, dur = Math.min(opt.dur || b.duration, b.duration - off); g.gain.setValueAtTime(opt.fin ? 0 : vol, t); if (opt.fin) g.gain.linearRampToValueAtTime(vol, t + opt.fin); if (opt.dur) { g.gain.setValueAtTime(vol, t + Math.max(opt.fin || 0, dur - (opt.fout || .8))); g.gain.linearRampToValueAtTime(0, t + dur) } s.connect(g).connect(sndOut(a)); s.start(t, off, dur + .02); return { s, g }; }
  function sndBed(n, vol = 0) {
    const a = audioRaw(); if (!a) return null; const out = a.createGain(); out.gain.value = 0; out.connect(sndOut(a));
    let alive = true, tm = 0, want = vol; const X = 1.5, srcs = new Set();
    const go = () => { if (!alive) return; const b = SND.buf[n]; if (!b) { sndLoad(n).then(x => alive && x && go()); return } const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime, D = b.duration; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + X); g.gain.setValueAtTime(1, t + D - X); g.gain.linearRampToValueAtTime(0, t + D); s.buffer = b; s.connect(g).connect(out); s.start(t); s.stop(t + D + .05); srcs.add(s); s.onended = () => srcs.delete(s); tm = setTimeout(go, (D - X) * 1000); };
    go();
    const bed = { set(v, r = .5) { want = v; const t = a.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(window.ARENA_MUTE ? 0 : Math.max(0, v), t, r / 3) }, stop() { alive = false; clearTimeout(tm); const t = a.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, .15); setTimeout(() => { srcs.forEach(s => { try { s.stop() } catch (e) {} }); out.disconnect() }, 900) } };
    bed.set(vol); BEDS.add(bed); const st = bed.stop; bed.stop = () => { BEDS.delete(bed); st() }; bed.re = () => bed.set(want, .2); return bed;
  }
  const TEAMS = { r: { n: 'فريقك', e: '🔴', c: '#e63946' }, b: { n: 'الخصم', e: '🔵', c: '#2f6fe0' } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let COM = null; function footCom(txt) { if (COM && COM.isConnected && LANG !== 'en') COM.textContent = txt; }
  function carLaps(n) { return Math.max(2, Math.min(8, Math.ceil((n || 1) / 3))); }
  let THREE = window.THREE, loading = null;
  function load() {
    if (window.THREE) { THREE = window.THREE; return Promise.resolve(true); }
    if (!loading) loading = new Promise(ok => {
      const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = () => { THREE = window.THREE; ok(!!THREE); }; s.onerror = next; document.head.appendChild(s); };
      add(BASE + 'kid/three.min.js', () => add('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', () => { loading = null; ok(false); }));
    });
    return loading;
  }
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
  function footEngine(host, sq, opt = {}) {
  const T3 = THREE, X = 52.5, Z = 34, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = new T3.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(opt.lite ? Math.min(devicePixelRatio || 1, 1.25) : Math.min(devicePixelRatio || 1, 1.75)); R.shadowMap.enabled = !opt.lite; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .92;
  host.prepend(R.domElement);
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(27, 1, .5, 700);
  const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t };
  scene.background = cnv(4, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#060b1f'); g.addColorStop(.55, '#15244d'); g.addColorStop(.8, '#3a3b6e'); g.addColorStop(1, '#6b5a7a'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
  scene.fog = new T3.Fog(0x15244d, 170, 420);
  scene.add(new T3.HemisphereLight(0xdbe8ff, 0x23401c, .62));
  const sun = new T3.DirectionalLight(0xfff6e8, 1.25); sun.position.set(-35, 95, 45); sun.castShadow = !opt.lite; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 48, bottom: -48, near: 20, far: 260 }); sun.shadow.bias = -.0005; scene.add(sun);
  const fill = new T3.DirectionalLight(0xbcd2ff, .35); fill.position.set(50, 60, -60); scene.add(fill);
  // pitch: mown stripes, grain and real markings
  const PX = 2048 / 105;
  const pitchTex = cnv(2048, 1326, (x, w, h) => {
    for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? '#2f7a2b' : '#388a33'; x.fillRect(i * w / 18, 0, w / 18 + 1, h) }
    for (let i = 0; i < 26000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.035)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
    x.strokeStyle = 'rgba(245,250,245,.85)'; x.lineWidth = 3; const m = v => v * PX, cx = w / 2, cy = h / 2;
    x.strokeRect(2, 2, w - 4, h - 4); x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, h); x.stroke();
    x.beginPath(); x.arc(cx, cy, m(9.15), 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill();
    [0, 1].forEach(s => { const gx = s ? w - 2 : 2, d = s ? -1 : 1;
      x.strokeRect(s ? gx - m(16.5) : gx, cy - m(20.16), m(16.5), m(40.32)); x.strokeRect(s ? gx - m(5.5) : gx, cy - m(9.16), m(5.5), m(18.32));
      x.beginPath(); x.arc(gx + d * m(11), cy, 4, 0, 7); x.fill();
      x.beginPath(); const a = Math.acos(5.5 / 9.15); x.arc(gx + d * m(11), cy, m(9.15), s ? Math.PI - a : -a, s ? Math.PI + a : a); x.stroke();
      [0, h].forEach(yy => { x.beginPath(); x.arc(gx, yy, m(1), 0, 7); x.stroke() }) });
  });
  const pitch = new T3.Mesh(new T3.PlaneGeometry(105, 68), new T3.MeshStandardMaterial({ map: pitchTex, roughness: .95 })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene.add(pitch);
  const apron = new T3.Mesh(new T3.PlaneGeometry(150, 110), new T3.MeshStandardMaterial({ color: 0x2f6f2b, roughness: 1 })); apron.rotation.x = -Math.PI / 2; apron.position.y = -.02; apron.receiveShadow = true; scene.add(apron);
  // goals with nets
  const white = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .2 });
  const netTex = cnv(256, 256, (x, w, h) => { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke() } });
  netTex.wrapS = netTex.wrapT = T3.RepeatWrapping;
  const netMat = new T3.MeshBasicMaterial({ map: netTex, transparent: true, opacity: .75, side: T3.DoubleSide, depthWrite: false });
  const nets = [];
  [-1, 1].forEach(s => {
    const g = new T3.Group(), post = (l, r = .07) => new T3.Mesh(new T3.CylinderGeometry(r, r, l, 12), white);
    const p1 = post(2.44); p1.position.set(0, 1.22, -3.66); const p2 = p1.clone(); p2.position.z = 3.66; const bar = post(7.32); bar.rotation.x = Math.PI / 2; bar.position.set(0, 2.44, 0);
    [p1, p2, bar].forEach(m => { m.castShadow = true; g.add(m) });
    const tex = (w, h) => { const t = netTex.clone(); t.needsUpdate = true; t.repeat.set(w * 2, h * 2); return t };
    const plane = (w, h, tw, th) => new T3.Mesh(new T3.PlaneGeometry(w, h), Object.assign(netMat.clone(), { map: tex(tw, th) }));
    const back = plane(7.32, 2.44, 7.32, 2.44); back.rotation.y = Math.PI / 2; back.position.set(s * 2, 1.22, 0); g.add(back);
    const top = plane(2, 7.32, 2, 7.32); top.rotation.x = Math.PI / 2; top.position.set(s * 1, 2.44, 0); g.add(top);
    [-3.66, 3.66].forEach(zz => { const sd = plane(2, 2.44, 2, 2.44); sd.position.set(s * 1, 1.22, zz); g.add(sd) });
    g.position.x = s * X; scene.add(g); nets.push({ s, back });
  });
  // LED boards
  const adTex = cnv(1024, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#6c4ce6'); g.addColorStop(.5, '#2f6fe0'); g.addColorStop(1, '#6c4ce6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.font = "800 40px 'Baloo Bhaijaan 2', sans-serif"; x.textBaseline = 'middle'; x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.fillText(i % 2 ? '⚽ موهبة تست' : 'Mawhiba Test ★', 20 + i * 256, h / 2 + 2) } });
  adTex.wrapS = T3.RepeatWrapping;
  const board = (len, x0, z0, ry) => { const t = adTex.clone(); t.needsUpdate = true; t.repeat.set(len / 32, 1); const m = new T3.Mesh(new T3.BoxGeometry(len, .9, .15), [0, 0, 0, 0, new T3.MeshBasicMaterial({ map: t }), new T3.MeshBasicMaterial({ map: t })].map(v => v || new T3.MeshStandardMaterial({ color: 0x111827 }))); m.position.set(x0, .45, z0); m.rotation.y = ry; scene.add(m) };
  board(110, 0, -37.5, 0); board(110, 0, 37.5, Math.PI); board(60, -57, 0, Math.PI / 2); board(60, 57, 0, -Math.PI / 2);
  // stands and crowd
  const standMat = new T3.MeshStandardMaterial({ color: 0x2a2f45, roughness: .9 }), seats = [];
  const stand = (len, cx, cz, ry) => {
    const g = new T3.Group();
    for (let k = 0; k < (opt.lite ? 6 : 9); k++) { const s = new T3.Mesh(new T3.BoxGeometry(len, 1.2, 2.4), standMat); s.position.set(0, .6 + k * 1.2, -k * 2.4); s.receiveShadow = true; g.add(s); for (let i = -len / 2 + .6; i < len / 2 - .4; i += opt.lite ? 1.3 : .75) seats.push({ g, x: i + rnd(-.1, .1), y: 1.2 + k * 1.2, z: -k * 2.4 + .3 }) }
    const roof = new T3.Mesh(new T3.BoxGeometry(len + 2, .5, 26), new T3.MeshStandardMaterial({ color: 0x1b1f30 })); roof.position.set(0, 21, -11); g.add(roof);
    g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g); g.updateMatrixWorld(); return g;
  };
  stand(124, 0, -42, 0); stand(80, -63, 0, Math.PI / 2); stand(80, 63, 0, -Math.PI / 2);
  const NC = seats.length, body = new T3.InstancedMesh(new T3.BoxGeometry(.46, .75, .34), new T3.MeshLambertMaterial(), NC), head = new T3.InstancedMesh(new T3.SphereGeometry(.15, 6, 5), new T3.MeshLambertMaterial(), NC);
  const pal = [0xe63946, 0xe63946, 0x2f6fe0, 0x2f6fe0, 0xffffff, 0x1c1c28, 0xffd23f, 0x6bbf59, 0xf2f2f2], skins = [0xf1c9a5, 0xd9a77a, 0xb57a4e, 0x8d5a37, 0xf6d5b5];
  const M4 = new T3.Matrix4(), V3 = new T3.Vector3(), C = new T3.Color(), base = [];
  seats.forEach((s, i) => { V3.set(s.x, s.y + .4, s.z).applyMatrix4(s.g.matrixWorld); base.push(V3.clone()); M4.makeTranslation(V3.x, V3.y, V3.z); body.setMatrixAt(i, M4); M4.makeTranslation(V3.x, V3.y + .55, V3.z); head.setMatrixAt(i, M4); body.setColorAt(i, C.setHex(pal[(Math.random() * pal.length) | 0]).convertSRGBToLinear()); head.setColorAt(i, C.setHex(skins[(Math.random() * skins.length) | 0]).convertSRGBToLinear()) });
  scene.add(body, head);
  // floodlights
  const glow = cnv(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.25, 'rgba(255,250,220,.6)'); g.addColorStop(1, 'rgba(255,250,220,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
  [[-70, -50], [70, -50], [-70, 50], [70, 50]].forEach(([x0, z0]) => {
    const pole = new T3.Mesh(new T3.CylinderGeometry(.5, .8, 46, 8), new T3.MeshStandardMaterial({ color: 0x3a3f55 })); pole.position.set(x0, 23, z0); scene.add(pole);
    const lamp = new T3.Mesh(new T3.BoxGeometry(7, 4, 1), new T3.MeshBasicMaterial({ color: 0xfffbe6 })); lamp.position.set(x0, 46, z0); lamp.lookAt(0, 0, 0); scene.add(lamp);
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: glow, color: 0xfff6d8, blending: T3.AdditiveBlending, depthWrite: false })); sp.scale.set(26, 26, 1); sp.position.set(x0, 46, z0); scene.add(sp);
  });
  // players
  const kit = { r: { shirt: 0xe63946, shorts: 0xffffff, socks: 0xe63946, gk: 0xffd23f }, b: { shirt: 0x2f6fe0, shorts: 0x13204a, socks: 0x2f6fe0, gk: 0x22c55e } };
  const skinC = [0xe9b48a, 0xc98a5e, 0x9b6540, 0xf3c9a3, 0x70452a], hairC = [0x20140e, 0x3b2416, 0x111111, 0x5a3418];
  const mat = c => new T3.MeshStandardMaterial({ color: new T3.Color(c).convertSRGBToLinear(), roughness: .72 }), cyl = (rt, rb, h, m) => { const g = new T3.CylinderGeometry(rt, rb, h, 10); g.translate(0, -h / 2, 0); const o = new T3.Mesh(g, m); o.castShadow = true; return o };
  function makePlayer(t, gk, i) {
    const k = kit[t], shirt = mat(gk ? k.gk : k.shirt), shorts = mat(gk ? 0x1c1c28 : k.shorts), socks = mat(gk ? 0x1c1c28 : k.socks), skin = mat(skinC[(i + (t === 'b' ? 2 : 0)) % 5]), hair = mat(hairC[i % 4]), boot = mat(0x111111);
    const root = new T3.Group(); root.rotation.order = 'YXZ'; const leg = side => { const hip = new T3.Group(); hip.position.set(.12 * side, .95, 0); const th = cyl(.1, .085, .46, shorts); hip.add(th); const kn = new T3.Group(); kn.position.y = -.46; hip.add(kn); const sh = cyl(.08, .06, .44, socks); kn.add(sh); const bt = new T3.Mesh(new T3.BoxGeometry(.12, .1, .28), boot); bt.position.set(0, -.47, .06); bt.castShadow = true; kn.add(bt); root.add(hip); return { hip, kn } };
    const L = leg(1), Rr = leg(-1);
    const torso = new T3.Mesh(new T3.CylinderGeometry(.22, .17, .62, 12), shirt); torso.scale.z = .72; torso.position.y = 1.27; torso.castShadow = true; root.add(torso);
    const sh = new T3.Mesh(new T3.CylinderGeometry(.19, .21, .2, 12), shorts); sh.scale.z = .8; sh.position.y = .98; root.add(sh);
    const neck = new T3.Mesh(new T3.CylinderGeometry(.06, .07, .12, 8), skin); neck.position.y = 1.62; root.add(neck);
    const hd = new T3.Mesh(new T3.SphereGeometry(.13, 16, 12), skin); hd.scale.set(.92, 1.08, 1); hd.position.y = 1.77; hd.castShadow = true; root.add(hd);
    const hr = new T3.Mesh(new T3.SphereGeometry(.137, 16, 12, 0, Math.PI * 2, 0, Math.PI * .55), hair); hr.position.y = 1.79; hr.rotation.x = -.25; root.add(hr);
    const arm = side => { const s = new T3.Group(); s.position.set(.27 * side, 1.52, 0); const up = cyl(.065, .055, .3, shirt); s.add(up); const el = new T3.Group(); el.position.y = -.3; s.add(el); const lo = cyl(.05, .045, .28, gk ? shirt : skin); el.add(lo); const hnd = new T3.Mesh(new T3.SphereGeometry(.05, 8, 6), gk ? mat(0xf5f5f5) : skin); hnd.position.y = -.3; el.add(hnd); root.add(s); return { s, el } };
    const AL = arm(1), AR = arm(-1);
    scene.add(root); return { root, L, R: Rr, AL, AR, ph: Math.random() * 6 };
  }
  const FORM = [['gk', .015, 0], ['df', .2, -22], ['df', .18, -8], ['df', .18, 8], ['df', .2, 22], ['md', .44, -21], ['md', .42, -7], ['md', .42, 7], ['md', .44, 21], ['fw', .66, -7], ['fw', .66, 7]];
  const P = [];
  ['r', 'b'].forEach(t => FORM.forEach(([role, u, z], i) => { const dir = t === 'r' ? 1 : -1, hx = -dir * X + dir * u * 105; const m = makePlayer(t, role === 'gk', i); const p = { t, role, dir, hx, hz: z * (t === 'r' ? 1 : -1), x: hx, z: z, vx: 0, vz: 0, m, face: dir > 0 ? Math.PI / 2 : -Math.PI / 2, i, ph: Math.random() * 6 }; P.push(p) }));
  // the referee (yellow shirt, black shorts) and the pitch-side VAR monitor
  const REF = (() => { const m = makePlayer('r', false, 3), shirtC = new T3.Color(kit.r.shirt).convertSRGBToLinear().getHex(), shortC = new T3.Color(kit.r.shorts).convertSRGBToLinear().getHex();
    m.root.traverse(o => { if (!o.material || !o.material.color) return; const h = o.material.color.getHex(); if (h === shirtC) o.material.color.set(0xf2d40a).convertSRGBToLinear(); else if (h === shortC) o.material.color.set(0x111111) });
    const p = { t: 'x', role: 'ref', dir: 1, hx: 0, hz: 0, x: -6, z: 10, vx: 0, vz: 0, m, face: Math.PI, i: 99, ph: 0 }; P.push(p); return p })();
  const VARM = { x: -7, z: Z + 3.2 };
  { const g = new T3.Group(), dark = new T3.MeshStandardMaterial({ color: 0x1b1f2a, roughness: .5, metalness: .4 });
    const leg = new T3.Mesh(new T3.BoxGeometry(.12, 1.3, .12), dark); leg.position.y = .65; g.add(leg);
    const scr = new T3.Mesh(new T3.BoxGeometry(1.1, .7, .08), dark); scr.position.y = 1.55; g.add(scr);
    const vtex = cnv(256, 160, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8a34'); gr.addColorStop(1, '#1e5e23'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(150, 70, 8, 8); x.fillStyle = '#38bdf8'; x.font = "900 34px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('VAR', 12, 40); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.strokeRect(150, 30, 100, 100) });
    const face = new T3.Mesh(new T3.PlaneGeometry(1, .6), new T3.MeshBasicMaterial({ map: vtex })); face.position.set(0, 1.55, -.045); face.rotation.y = Math.PI; g.add(face);
    const lab = new T3.Mesh(new T3.BoxGeometry(.6, .18, .05), new T3.MeshBasicMaterial({ color: 0x38bdf8 })); lab.position.set(0, 2.02, 0); g.add(lab);
    g.position.set(VARM.x, 0, VARM.z); g.traverse(o => { if (o.isMesh) o.castShadow = true }); scene.add(g) }
  function refTarget(p) {
    if (G.var) { const at = G.var.step === 'go' ? { x: VARM.x + .2, z: VARM.z - 1.1 } : { x: p.x, z: p.z }; return { x: at.x, z: at.z, sp: G.var.step === 'go' ? 7.5 : 0 } }
    if (G.phase === 'end') return { x: p.x, z: p.z, sp: 0 };
    const side = B.z > 0 ? -1 : 1; return { x: clamp(B.x * .82 - Math.sign(B.x || 1) * 6, -X + 8, X - 8), z: clamp(B.z * .55 + side * 9, -Z + 3, Z - 3), sp: 5.6 };
  }
  function refPose(p, m, t) {
    if (G.var && G.var.step === 'look') { p.face = Math.atan2(VARM.x - p.x, VARM.z - p.z); m.AL.s.rotation.set(-.3, 0, .3); m.AR.s.rotation.set(-.9, 0, -.2); m.AR.el.rotation.x = -1.2; return }
    if (G.var && G.var.step === 'sign') {                                   // the VAR sign: both hands draw a TV screen in the air
      p.face = Math.atan2(-p.x, -p.z) + Math.PI * 0; const k = ((t - G.var.st) / 1.6) % 1, q = k * 4, seg = Math.floor(q), f = q - seg;
      const pts = [[.25, -1.75], [1.0, -1.75], [1.0, -1.0], [.25, -1.0], [.25, -1.75]], a = pts[seg], b = pts[seg + 1], z = a[0] + (b[0] - a[0]) * f, x = a[1] + (b[1] - a[1]) * f;
      m.AL.s.rotation.set(x, 0, z); m.AR.s.rotation.set(x, 0, -z); m.AL.el.rotation.x = m.AR.el.rotation.x = -.15; return }
    if (G.refSig && t - G.refSig < 2.4) { m.AR.s.rotation.set(-1.45, 0, -.1); m.AR.el.rotation.x = 0; p.face = Math.atan2(-p.x, -p.z) }
  }
  function startVar(t, tz) {
    G.phase = 'var'; G.ts = 1; G.var = { t, tz, step: 'go', st: now() }; B.owner = null; B.fl = null; B.y = .5; B.x = oppGoalX(t) + (t === 'r' ? 1.4 : -1.4); B.z = tz;
    FX.whistle(.5); roar(.11, 3); footCom('الحكم يوقف اللعب… مراجعة VAR 🖥️');
    const d = document.createElement('div'); d.className = 'fb-var'; d.innerHTML = '🖥️ مراجعة VAR<small>تعادل في نسبة الإجابات الصحيحة… من أنهى أولًا؟</small>'; host.appendChild(d); G.var.el = d;
  }
  function varStep(t) {
    const v = G.var; if (!v || G.phase !== 'var') { if (v && v.el) v.el.remove(); if (G.phase !== 'var') G.var = null; return }
    if (v.step === 'go' && (Math.hypot(REF.x - VARM.x - .2, REF.z - VARM.z + 1.1) < .8 || t - v.st > 6)) { v.step = 'look'; v.st = t; footCom('الحكم يشاهد الإعادة على شاشة الـVAR…') }
    else if (v.step === 'look' && t - v.st > 2.8) { v.step = 'sign'; v.st = t; FX.whistle(.4); footCom(`القرار: هدف لـ${TEAMS[v.t].n}! أنهى إجاباته أسرع ⚡`); if (v.el) v.el.innerHTML = `✅ هدف لـ${TEAMS[v.t].n}<small>نفس النسبة… لكن ${TEAMS[v.t].n} أنهى العشر إجابات أسرع ⚡</small>` }
    else if (v.step === 'sign' && t - v.st > 2.2) { if (v.el) setTimeout(() => v.el.remove(), 1500); G.var = null; G.phase = 'play'; G.varOK = true; goal(v.t, v.tz) }
  }
  // ball
  const ballTex = cnv(256, 128, (x, w, h) => { x.fillStyle = '#fafafa'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b1b'; for (let i = 0; i < 12; i++) { const cx = (i % 6) * w / 6 + (i < 6 ? 0 : w / 12), cy = i < 6 ? h * .3 : h * .72; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12) } x.fill() } });
  const ball = new T3.Mesh(new T3.SphereGeometry(.22, 24, 16), new T3.MeshStandardMaterial({ map: ballTex, roughness: .45 })); ball.castShadow = true; scene.add(ball);
  const B = { x: 0, z: 0, y: .22, owner: null, fl: null };
  // match state
  const G = { shown: { r: 0, b: 0 }, want: { r: 0, b: 0 }, scorer: { r: '', b: '' }, last: { r: '', b: '' }, push: { r: 0, b: 0 }, phase: 'play', until: 0, ts: 1, cel: null, end: null, minute: 0, next: 0, attack: null };
  const ownGoalX = t => t === 'r' ? -X : X, oppGoalX = t => t === 'r' ? X : -X;
  const near = (t, x, z, ex) => { let best = null, bd = 1e9; for (const p of P) if (p.t === t && p !== ex && p.role !== 'gk') { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = p } } return best };
  function kick(to, dur, h, after) { B.fl = { x0: B.x, z0: B.z, x1: to.x, z1: to.z, t: 0, dur, h, after }; B.owner = null; sfxKick() }
  function giveTo(p) { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz); if (d < 1.2) { B.owner = p; B.fl = null; return } kick({ x: p.x, z: p.z }, clamp(d / 22, .35, 1.4), d > 25 ? 3 : .3, () => { B.owner = p }) }
  function kickoff(t) {
    P.forEach(p => { p.x = p.hx * .92; p.z = p.hz; if (p.role !== 'gk') p.x = clamp(p.x, p.t === 'r' ? -X : 1.5, p.t === 'r' ? -1.5 : X) });
    B.x = 0; B.z = 0; B.y = .22; B.fl = null; const f = P.find(p => p.t === t && p.role === 'fw'); f.x = -f.dir * .6; f.z = 0; B.owner = f; G.phase = 'play'; G.next = now() + 1.2; FX.whistle(.45);
  }
  // sounds: a low crowd bed, kicks
  let crowd = null;
  (() => { try { const bed = sndBed('stadium', .4); if (bed) { crowd = { bed, tm: 0 }; ['goal', 'kick'].forEach(sndLoad) } } catch (e) { } })();
  const roar = (v, d) => { if (!crowd) return; clearTimeout(crowd.tm); crowd.bed.set(.4 + v * 4, .3); crowd.tm = setTimeout(() => crowd && crowd.bed.set(.4, 1.5), d * 1000) };
  function sfxKick() { try { if (!sndPlay('kick', .5, { rate: .9 + Math.random() * .2 })) { SFX.tone(95, 0, .09, .22, 'sine'); SFX.tone(180, 0, .04, .06, 'square') } } catch (e) {} }
  let T0 = performance.now(), simT = 0; const now = () => simT;
  // camera
  const camPos = new T3.Vector3(0, 24, 54), camLook = new T3.Vector3();
  function resize() { const w = host.clientWidth || 800, h = host.clientHeight || 450; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  function banner(t, big, small) { const fx = host.querySelector('#tgFx') || host; const d = document.createElement('div'); d.className = 'fb-ban'; d.style.setProperty('--c', TEAMS[t] ? TEAMS[t].c : '#6c4ce6'); d.innerHTML = `<b>${big}</b>${small ? `<small>${esc(small)}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 3300) }
  function scoreBug(pop) { const s = host.querySelector('#fbSc'); if (s) { s.innerHTML = `<b>${G.shown.r}</b><i>-</i><b>${G.shown.b}</b>`; if (pop) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop') } } }
  // decisions of the player on the ball
  function decide(p) {
    const gx = oppGoalX(p.t), dist = Math.abs(gx - p.x), mine = G.want[p.t] > G.shown[p.t];
    if (p === ME && !mine && now() - meT < 3.2) { G.next = now() + .5; return }
    if (mine && dist < 30) return shoot(p, true);
    const mates = P.filter(q => q.t === p.t && q !== p && q.role !== 'gk'), ahead = mates.filter(q => (q.x - p.x) * p.dir > 3);
    if (mine) { if (ahead.length && Math.random() < .75) { const q = ahead.sort((a, b) => Math.abs(gx - a.x) - Math.abs(gx - b.x))[0]; footCom(`${TEAMS[p.t].n} يبني هجمة خطيرة…`); return giveTo(q) } G.next = now() + rnd(.4, .8); return }
    if (dist < 22 && Math.random() < .4) return shoot(p, false);
    const pool = ahead.length && Math.random() < .6 ? ahead : mates, q = pool[(Math.random() * pool.length) | 0];
    if (q && Math.hypot(q.x - p.x, q.z - p.z) < 38) giveTo(q); G.next = now() + rnd(1.2, 2.4);
  }
  function shoot(p, scores) {
    const gx = oppGoalX(p.t), side = Math.random() < .5 ? -1 : 1, keeper = P.find(q => q.t !== p.t && q.role === 'gk');
    if (scores) {
      G.phase = 'shot'; G.ts = .32; G.attack = { t: p.t, p, until: now() + 1.4 }; footCom(`${G.scorer[p.t] || TEAMS[p.t].n} يسدد…`);
      const tz = side * rnd(1.8, 3.2), ty = rnd(.6, 2);
      kick({ x: gx + p.dir * .9, z: tz }, .95, ty + .8, () => goal(p.t, tz)); keeper.dive = { side: -side, t: now() };
    } else {
      const wide = Math.random() < .5, tz = wide ? side * rnd(4.5, 7) : side * rnd(.2, 1.5);
      footCom(wide ? `تسديدة من ${TEAMS[p.t].n}… خارج المرمى!` : `تسديدة قوية… والحارس يمسكها!`); roar(.09, 1.4);
      kick({ x: gx + (wide ? p.dir * 6 : -p.dir * .8), z: tz }, .9, wide ? 2.6 : 1.2, () => { if (wide) { const gk = P.find(q => q.t !== p.t && q.role === 'gk'); B.x = gx - p.dir * 5; B.z = 0; B.owner = gk; G.next = now() + 1.6 } else { B.owner = keeper; G.next = now() + 1.4 } });
    }
  }
  function goal(t, tz) {
    if (G.varQ && G.varQ[t] > 0 && !G.varOK && G.phase !== 'end') { G.varQ[t]--; return startVar(t, tz) } G.varOK = false;
    G.shown[t]++; G.lastGoal = t; scoreBug(true); sndPlay('goal', .55); G.phase = 'goal'; G.ts = 1; G.until = now() + 4.2; B.owner = null; B.fl = null; B.y = .6; B.x = oppGoalX(t) + (t === 'r' ? 1.4 : -1.4); B.z = tz;
    const net = nets.find(n => n.s === (t === 'r' ? 1 : -1)); if (net) { net.back.position.x = net.s * 2.5; setTimeout(() => net.back.position.x = net.s * 2, 500) }
    banner(t, TR('هـــدف! ⚽','GOAL! ⚽'), `${TEAMS[t].n} ${TEAMS[t].e} · ${G.shown.r} - ${G.shown.b}`); footCom(`هدف! ${TEAMS[t].n} يسجّل — النتيجة ${G.shown.r} - ${G.shown.b}`);
    FX.whistle(.6); G.refSig = now(); try { FX.cheer(3.2, .42); SFX.applause() } catch (e) {} roar(.16, 4.5); G.cel = { t, until: now() + 4.2 };
  }
  // per-frame movement
  let step = function (dt) {
    const t = now();
    if (G.var) varStep(t);
    if (G.phase === 'goal' && t > G.until) { G.cel = null; kickoff(G.shown.r + G.shown.b ? (G.lastGoal === 'r' ? 'b' : 'r') : 'r') }
    if (G.phase === 'end') { }
    // ball flight / dribble
    if (B.fl) { const f = B.fl; f.t += dt / f.dur; const k0 = Math.min(1, f.t), k = 1 - Math.pow(1 - k0, 1.45); B.x = f.x0 + (f.x1 - f.x0) * k; B.z = f.z0 + (f.z1 - f.z0) * k; B.y = .22 + Math.sin(k0 * Math.PI) * f.h; if (k0 >= 1) f.t = 1; if (k >= 1) { B.fl = null; B.y = .22; const a = f.after; f.after = null; a && a() } }
    else if (B.owner) { const o = B.owner, r = .5 + Math.max(0, Math.sin(o.m.ph)) * .35 * Math.min(1, Math.hypot(o.vx, o.vz) / 5), tx = o.x + Math.sin(o.face) * r, tz = o.z + Math.cos(o.face) * r, d = Math.hypot(tx - B.x, tz - B.z), k = d > 2 ? Math.min(1, dt * 7) : Math.min(1, dt * 18); B.x += (tx - B.x) * k; B.z += (tz - B.z) * k; B.y = .22 }
    if (G.phase === 'shot' && G.attack && t > G.attack.until + 1.5) { G.phase = 'play'; G.ts = 1 }
    // owner logic and tackles
    if (G.phase === 'play' && B.owner && t > G.next) decide(B.owner);
    if (G.phase === 'play' && B.owner && B.owner.role !== 'gk') {
      const o = B.owner, mine = G.want[o.t] > G.shown[o.t] || (o === ME && now() - meT < 3.2);
      for (const p of P) if (p.t !== o.t && p.role !== 'gk' && p.role !== 'ref' && Math.hypot(p.x - o.x, p.z - o.z) < 1.25 && !mine && Math.random() < dt * (G.want[p.t] > G.shown[p.t] ? 4 : G.push[p.t] > 0 ? 3 : .55)) { B.owner = p; G.next = t + rnd(.5, 1.2); footCom(`${TEAMS[p.t].n} يقطع الكرة!`); sfxKick(); break }
    }
    // players
    const bx = B.x, bz = B.z, own = B.owner ? B.owner.t : (B.fl ? null : null);
    const presser = {}; ['r', 'b'].forEach(tt => { if (own && own !== tt) { const c = P.filter(p => p.t === tt && p.role !== 'gk').sort((a, b) => ((a.x - bx) ** 2 + (a.z - bz) ** 2) - ((b.x - bx) ** 2 + (b.z - bz) ** 2)); presser[tt] = c.slice(0, 2) } });
    for (const p of P) {
      let tx, tz, sp = 5.2;
      if (p.role === 'ref') { const r = refTarget(p); tx = r.x; tz = r.z; sp = r.sp }
      else if (p.champ) { tx = p.x; tz = p.z; sp = 0 }
      else if (G.phase === 'goal' && G.cel) { if (p.t === G.cel.t) { tx = oppGoalX(p.t) - p.dir * 8; tz = (p.z > 0 ? 1 : -1) * 28; sp = 7.5 } else { tx = p.x; tz = p.z; sp = 0 } }
      else if (G.phase === 'end' || G.phase === 'var') { tx = p.x; tz = p.z; sp = 0 }
      else if (p.role === 'gk') { tx = ownGoalX(p.t) + p.dir * (1 + Math.max(0, 6 - Math.abs(bx - ownGoalX(p.t)) * .1)); tz = clamp(bz * .12, -3, 3); sp = 4 }
      else if (B.owner === p) { const gx = oppGoalX(p.t); tx = gx - p.dir * 6; tz = clamp(p.z * .9 + Math.sin(t * .9 + p.i) * 1.6, -20, 20); sp = G.want[p.t] > G.shown[p.t] ? 8.4 : 6.2 + (G.push[p.t] > 0 ? 1.4 : 0) }
      else if (B.fl && B.fl.after && Math.hypot(B.fl.x1 - p.x, B.fl.z1 - p.z) < 3 && p.t === (B.fl.team || p.t)) { tx = B.fl.x1; tz = B.fl.z1; sp = 6.5 }
      else if (presser[p.t] && presser[p.t].includes(p)) { tx = bx - p.dir * .8; tz = bz; sp = 6 }
      else { const att = own === p.t ? 8 : own ? -4 : 0; tx = clamp(p.hx + (bx - 0) * .5 + p.dir * att, -X + 2, X - 2); tz = clamp(p.hz * .85 + bz * .22, -Z + 2, Z - 2); sp = 4.6 }
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), v = d > .3 ? Math.min(sp, d * 2.2) : 0;
      const ac = Math.min(1, dt * (v > Math.hypot(p.vx, p.vz) ? 2.6 : 3.4)); p.vx += ((d ? dx / d * v : 0) - p.vx) * ac; p.vz += ((d ? dz / d * v : 0) - p.vz) * ac;
      p.x += p.vx * dt; p.z += p.vz * dt; const s = Math.hypot(p.vx, p.vz);
      if (s > .4) { const df = ((Math.atan2(p.vx, p.vz) - p.face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; p.face += clamp(df, -dt * 7, dt * 7) } else if (B.owner !== p) { const df = ((Math.atan2(bx - p.x, bz - p.z) - p.face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; p.face += clamp(df, -dt * 3, dt * 3) }
      // pose
      const m = p.m; p.ph += dt * (2 + s * 1.9); const a = Math.min(1, s / 6), sw = Math.sin(p.ph) * .9 * a;
      m.L.hip.rotation.x = sw; m.R.hip.rotation.x = -sw; m.L.kn.rotation.x = Math.max(0, -Math.sin(p.ph)) * 1.2 * a; m.R.kn.rotation.x = Math.max(0, Math.sin(p.ph)) * 1.2 * a;
      m.AL.s.rotation.x = -sw * .8; m.AR.s.rotation.x = sw * .8; m.AL.el.rotation.x = -.6 * a - .15; m.AR.el.rotation.x = -.6 * a - .15;
      let y = Math.abs(Math.sin(p.ph)) * .06 * a, lean = .12 * a;
      if (p.role === 'gk' && p.dive && t - p.dive.t < 1.4) { const k = Math.min(1, (t - p.dive.t) / .45); m.root.rotation.z = p.dive.side * k * 1.25 * p.dir; y = Math.sin(k * Math.PI) * .5 } else { m.root.rotation.z = 0; if (p.dive && t - p.dive.t >= 1.4) p.dive = null }
      if (G.phase === 'goal' && G.cel && p.t === G.cel.t) { y += Math.abs(Math.sin(t * 7 + p.i)) * .35; m.AL.s.rotation.z = 2.6; m.AR.s.rotation.z = -2.6 } else { m.AL.s.rotation.z = .12; m.AR.s.rotation.z = -.12 }
      if (G.phase === 'end') { if (p.t === G.end) { y = Math.abs(Math.sin(t * 6 + p.i)) * .45; m.AL.s.rotation.z = 2.7; m.AR.s.rotation.z = -2.7 } else if (G.end !== 'd') { m.root.rotation.x = 0; lean = .5 } }
      if (p.role === 'ref') { refPose(p, m, t); lean = Math.min(lean, .08); if (G.phase === 'end') y = 0 }
      if (p.champ) { m.AL.s.rotation.set(-2.9, 0, .25); m.AR.s.rotation.set(-2.9, 0, -.25); m.AL.el.rotation.x = m.AR.el.rotation.x = 0; y = Math.abs(Math.sin(t * 4)) * .25; lean = 0; p.face = 0 }
      m.root.position.set(p.x, y, p.z); m.root.rotation.y = p.face; m.root.rotation.x = lean;
    }
    ball.position.set(B.x, B.y, B.z); const bs = B.owner ? Math.hypot(B.owner.vx, B.owner.vz) : B.fl ? 18 : 0; ball.rotation.x += bs * dt / .22 * .6; ball.rotation.z += bs * dt * .3;
    // crowd
    const loud = G.phase === 'goal' || G.phase === 'end' ? 1 : G.phase === 'shot' ? .5 : .12;
    if (!opt.lite || (CR = (CR + 1) % 3) === 0) { for (let i = 0; i < NC; i += (loud > .4 ? 1 : 3)) { const b0 = base[i], j = Math.max(0, Math.sin(t * (6 + (i % 7)) + i)) * .35 * loud * ((i % 5) / 4 + .2); M4.makeTranslation(b0.x, b0.y + j, b0.z); body.setMatrixAt(i, M4); M4.makeTranslation(b0.x, b0.y + .55 + j, b0.z); head.setMatrixAt(i, M4) }
    body.instanceMatrix.needsUpdate = true; head.instanceMatrix.needsUpdate = true; }
    // camera: broadcast view; behind the goal for shots and goals
    if (G.cer && G.cer.p) { const c = G.cer.p; camPos.lerp(V3.set(c.x + Math.sin(t * .25) * 3, 2.6, c.z + 9), Math.min(1, dt * 1.5)); camLook.lerp(V3.set(0, 2.3, -5), Math.min(1, dt * 2)) }
    else if (G.phase === 'var') { camPos.lerp(V3.set(REF.x + 3.5, 2.5, REF.z - 5.5), Math.min(1, dt * 2)); camLook.lerp(V3.set((REF.x + VARM.x) / 2, 1.5, (REF.z + VARM.z) / 2), Math.min(1, dt * 3)) }
    else if (G.phase === 'shot' && G.attack || (G.phase === 'goal' && t < G.until - 2.6)) { const gx = oppGoalX(G.attack ? G.attack.t : G.cel.t), s = Math.sign(gx); camPos.lerp(V3.set(gx + s * 14, 7.5, bz * .3 + 13 * -s), Math.min(1, dt * 2.5)); camLook.lerp(V3.set(B.x, 1, B.z), Math.min(1, dt * 5)) }
    else if (ME) { const fx = B.owner === ME || G.phase !== 'play' ? bx : (ME.x * .6 + bx * .4), fz = B.owner === ME || G.phase !== 'play' ? bz : (ME.z * .6 + bz * .4); camPos.lerp(V3.set(fx - ME.dir * 4, 13, fz + 24), Math.min(1, dt * 2)); camLook.lerp(V3.set(fx + ME.dir * 3, 0, fz - 1), Math.min(1, dt * 3)) }
    else { camPos.lerp(V3.set(clamp(bx * .8, -40, 40), 24, 54 + Math.abs(bz) * .1), Math.min(1, dt * 1.6)); camLook.lerp(V3.set(clamp(bx * .9, -45, 45), 0, bz * .35 - 1), Math.min(1, dt * 2.2)) }
    cam.position.copy(camPos); cam.lookAt(camLook);
  }
  let raf = 0, alive = true, FR = { k: 0, ema: 8, slow: false }, CR = 0;
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (opt.lite && FR.slow && (FR.k = (FR.k + 1) % 2)) return;                 // slow phones only: half rate
    if (document.hidden) { T0 = performance.now(); return }
    const n = performance.now(), dt = Math.min(.1, (n - T0) / 1000); T0 = n; const sdt = dt * G.ts; simT += sdt;
    const r0 = performance.now(); step(sdt); R.render(scene, cam); if (opt.lite) { FR.ema = FR.ema * .95 + (performance.now() - r0) * .05; if (!FR.slow && FR.ema > 13) FR.slow = true; else if (FR.slow && FR.ema < 6) FR.slow = false }
  }
  // the student's own player: a ring under the feet and his name above
  let ME = null, meRing = null, meTag = null, meT = -99;
  if (opt.me) {
    ME = P.find(p => p.t === opt.me.t && p.role === 'fw');
    meRing = new T3.Mesh(new T3.RingGeometry(.75, 1, 32), new T3.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .95, side: T3.DoubleSide, depthWrite: false })); meRing.rotation.x = -Math.PI / 2; scene.add(meRing);
    const tg = cnv(512, 128, (x, w, h) => { x.fillStyle = 'rgba(20,26,51,.85)'; x.beginPath(); x.roundRect ? x.roundRect(8, 18, w - 16, h - 36, 40) : x.rect(8, 18, w - 16, h - 36); x.fill(); x.fillStyle = '#ffd23f'; x.font = "800 58px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⭐ ' + (opt.me.name || 'أنت'), w / 2, h / 2 + 4) });
    meTag = new T3.Sprite(new T3.SpriteMaterial({ map: tg, depthTest: false })); meTag.scale.set(4.2, 1.05, 1); scene.add(meTag);
  }
  const stepBase = step;
  step = dt => { stepBase(dt); if (ME) { meRing.position.set(ME.x, .03, ME.z); meRing.scale.setScalar(1 + Math.sin(simT * 5) * .08); meTag.position.set(ME.x, 2.9, ME.z) } };
  kickoff('r'); frame();
  return {
    answer(t, name, mine) { if (mine && ME) { meT = now(); G.last[t] = name; G.push[t] = 2; setTimeout(() => G.push[t] = 0, 4000); if (G.phase === 'play' && B.owner !== ME) { B.fl = null; giveTo(ME); G.next = now() + 1.1 } return }
      G.last[t] = name; G.push[t] = 2; setTimeout(() => G.push[t] = Math.max(0, G.push[t] - 1), 2500); setTimeout(() => G.push[t] = 0, 5000);
      if (G.phase === 'play' && (!B.owner || B.owner.t !== t) && !B.fl) { const p = near(t, B.x, B.z); if (p && Math.hypot(p.x - B.x, p.z - B.z) < 14) { giveTo(p); G.next = now() + .9; footCom(`${name} يفتك الكرة لـ${TEAMS[t].n}!`) } else footCom(`${TEAMS[t].n} يضغط بقوة…`) } },
    lose() { if (ME && B.owner === ME && G.phase === 'play') { const p = near(ME.t === 'r' ? 'b' : 'r', ME.x, ME.z); if (p) { B.owner = p; G.next = now() + 1; sfxKick() } } },
    setGoals(gl) { ['r', 'b'].forEach(t => { const tie = (gl.tie || {})[t] || []; if (gl[t] > G.want[t] && tie.includes(gl[t] - 1)) { G.varQ = G.varQ || { r: 0, b: 0 }; G.varQ[t] = 1 } }); ['r', 'b'].forEach(t => { if (gl[t] > G.want[t]) { G.want[t] = gl[t]; G.scorer[t] = (gl.nm && gl.nm[t]) || G.last[t]; if (ME && ME.t === t && (gl.me ? gl.me[t] : now() - meT < 6) && G.phase === 'play') { if (B.owner !== ME) { B.fl = null; giveTo(ME) } G.next = now() + .5 } else if (G.phase === 'play' && (!B.owner || B.owner.t !== t)) { const p = P.filter(q => q.t === t && q.role === 'fw').sort((a, b) => Math.abs(oppGoalX(t) - a.x) - Math.abs(oppGoalX(t) - b.x))[0]; if (p) { B.fl = null; giveTo(p); G.next = now() + .8 } } } }) },
    clock(m) { G.minute = m; const c = host.querySelector('#fbCk'); if (c) c.textContent = m + "'" },
    motm(name, t) {                                                            // the award ceremony in the stadium
      if (G.motm) return; G.motm = true;
      if (G.var) { if (G.var.el) G.var.el.remove(); G.var = null } host.querySelectorAll('.fb-var').forEach(e => e.remove()); G.phase = 'end';
      const tx = cnv(1024, 576, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h) });
      const draw = img => { const c = tx.image, x = c.getContext('2d'), w = c.width, h = c.height; const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#fff4cc'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        if (img) { x.globalAlpha = .16; const s = Math.min(w / img.width, h / img.height) * .95; x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); x.globalAlpha = 1 }
        x.fillStyle = '#b8860b'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14);
        x.textAlign = 'center'; x.fillStyle = '#1b1f45'; x.font = "900 86px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('MAN OF THE MATCH', w / 2, 150);
        x.fillStyle = '#b8860b'; x.font = "800 44px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('أفضل لاعب في المباراة', w / 2, 225);
        x.fillStyle = TEAMS[t] ? TEAMS[t].c : '#1b1f45'; x.font = "900 96px 'Baloo Bhaijaan 2', sans-serif"; x.fillText(String(name).slice(0, 18), w / 2, 380);
        x.fillStyle = '#1b1f45'; x.font = "800 40px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('🏆 ' + (TEAMS[t] ? TEAMS[t].n : ''), w / 2, 470); tx.needsUpdate = true };
      draw(null);
      const board = new T3.Group(), post = new T3.MeshStandardMaterial({ color: 0x2b2f38, metalness: .6, roughness: .4 });
      const pl = new T3.Mesh(new T3.PlaneGeometry(8, 4.5), new T3.MeshBasicMaterial({ map: tx })); pl.position.y = 3.4; board.add(pl);
      const fr = new T3.Mesh(new T3.BoxGeometry(8.3, 4.8, .15), post); fr.position.set(0, 3.4, -.1); board.add(fr);
      [-1, 1].forEach(k => { const p = new T3.Mesh(new T3.BoxGeometry(.18, 1.2, .18), post); p.position.set(k * 3.6, .6, -.1); board.add(p) });
      board.position.set(0, 0, -7); scene.add(board);
      const pl2 = P.find(p => p.t === t && p.role === 'fw') || P.find(p => p.t === t);
      if (pl2) { pl2.x = 0; pl2.z = -3.2; pl2.vx = pl2.vz = 0; pl2.face = 0; pl2.champ = true;
        const cup = new T3.Group(), gold = new T3.MeshStandardMaterial({ color: 0xffc83d, metalness: .95, roughness: .2 });
        const bowl = new T3.Mesh(new T3.LatheGeometry([[0, 0], [.1, .02], [.06, .12], [.05, .25], [.16, .32], [.2, .5], [.19, .62], [0, .6]].map(([a, b]) => new T3.Vector2(a, b)), 20), gold); cup.add(bowl);
        cup.position.set(0, 2.05, .1); pl2.m.root.add(cup); pl2.cup = cup }
      G.cer = { p: pl2, t0: now() }; banner(t, '🏅 MAN OF THE MATCH', name); try { FX.fanfare(); FX.cheer(3, .4) } catch (e) {} roar(.18, 5);
    },
    done: () => G.phase === 'end',
    shown: () => ({ ...G.shown }),
    final(w, gl) { if (G.phase === 'end') return; if ((G.want.r > G.shown.r || G.want.b > G.shown.b) && !G.hold) { G.hold = performance.now(); } if (G.hold && performance.now() - G.hold < (G.var ? 16000 : 8000) && (G.want.r > G.shown.r || G.want.b > G.shown.b)) return; G.shown = { ...gl }; scoreBug(true); G.phase = 'end'; G.end = w; G.ts = 1; B.owner = null; B.fl = null; FX.whistle(.6); setTimeout(() => FX.whistle(.6), 700); setTimeout(() => FX.whistle(1), 1400);
      banner(w === 'd' ? 'x' : w, TR('نهاية المباراة','FULL TIME'), w === 'd' ? TR('تعادل!','Draw!') : TR(`فاز ${TEAMS[w].n} ${gl.r} - ${gl.b}`,`${TEAMS[w].n} win ${gl.r} - ${gl.b}`)); roar(.15, 5); const c = host.querySelector('#fbCk'); if (c) c.textContent = '90\'' },
    stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { if (crowd) { clearTimeout(crowd.tm); crowd.bed.stop() } } catch (e) {} scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); R.dispose(); R.domElement.remove() },
  };
}

  function carEngine(host, sq, opt = {}) {
  const T3 = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const R = new T3.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(lite ? Math.min(devicePixelRatio || 1, 1.5) : Math.min(Math.max(devicePixelRatio || 1, 1.5), 2)); R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .95;
  host.prepend(R.domElement);
  const scene = new T3.Scene(), FOV = lite ? 60 : 44, cam = new T3.PerspectiveCamera(FOV, 1, .25, 2200);
  const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t };
  const col = h => new T3.Color(h).convertSRGBToLinear(), rep = t => { t.wrapS = t.wrapT = T3.RepeatWrapping; return t };
  const TL = new T3.TextureLoader(), tex = (f, srgb = true) => { const t = TL.load(BASE + 'car/' + f); if (srgb) t.encoding = T3.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return rep(t) };
  // ---- sky (Poly Haven, CC0): the photo is the background and lights the paint with real reflections
  scene.background = cnv(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a6fb8'); g.addColorStop(.5, '#9cc4ea'); g.addColorStop(1, '#dfe9ee'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
  TL.load('car/sky.jpg', t => { if (!alive) return t.dispose(); t.mapping = T3.EquirectangularReflectionMapping; t.encoding = T3.sRGBEncoding; scene.background = t; const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose() });
  scene.fog = new T3.Fog(0xc9d9e6, 420, 1600);
  scene.add(new T3.HemisphereLight(0xdfeaff, 0x51663a, .5));
  const SUN = new T3.Vector3(.553, .743, .376).normalize();
  const sun = new T3.DirectionalLight(0xfff0d8, 2.1); sun.castShadow = !lite; sun.shadow.mapSize.set(lite ? 1024 : 4096, lite ? 1024 : 4096); sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 400 }); sun.shadow.bias = -.0003; sun.shadow.normalBias = .02; scene.add(sun); scene.add(sun.target);
  // ---- the circuit
  const P = [[0, -60], [70, -62], [105, -48], [116, -14], [92, 8], [58, 12], [40, 36], [52, 68], [26, 94], [-24, 92], [-50, 62], [-88, 58], [-112, 26], [-104, -22], [-66, -54]];
  const curve = new T3.CatmullRomCurve3(P.map(([x, z]) => new T3.Vector3(x * 1.35, 0, z * 1.35)), true, 'centripetal');
  const L = curve.getLength(), W = 16, N = lite ? 600 : 900, dS = L / N;
  const S = []; for (let i = 0; i <= N; i++) { const u = (i % N) / N, p = curve.getPointAt(u), t = curve.getTangentAt(u); S.push({ p, t, n: new T3.Vector3(-t.z, 0, t.x).normalize(), d: i * dS, h: Math.atan2(t.x, t.z) }) }
  // curvature (signed, + = turning left) and a racing line: wide on entry, inside at the apex
  const wrapI = i => ((i % N) + N) % N;
  S.forEach((s, i) => { let dh = S[wrapI(i + 2)].h - S[wrapI(i - 2)].h; dh = ((dh + Math.PI * 3) % TAU) - Math.PI; s.cv = -dh / (4 * dS) });
  const smooth = (k, w) => { const v = S.map((s, i) => { let a = 0; for (let j = -w; j <= w; j++) a += S[wrapI(i + j)][k]; return a / (2 * w + 1) }); S.forEach((s, i) => { s[k] = v[i] }) };
  smooth('cv', 8); const ahead = Math.round(30 / dS);
  S.forEach((s, i) => { s.ro = clamp(330 * s.cv - 240 * S[wrapI(i + ahead)].cv, -W / 2 + 2.2, W / 2 - 2.2) }); smooth('ro', 14);
  S.forEach((s, i) => { let m = 0; for (let j = 0; j < Math.round(45 / dS); j += 3) m = Math.max(m, Math.abs(S[wrapI(i + j)].cv)); s.vmax = clamp(Math.sqrt(11 / Math.max(m, 1e-4)), 16, 78) });
  S[N] = S[0];
  const at = dist => { const f = ((dist % L) + L) % L / dS, i = Math.min(N - 1, Math.floor(f)), k = f - i, a = S[i], b = S[i + 1]; let dh = b.h - a.h; dh = ((dh + Math.PI * 3) % TAU) - Math.PI;
    return { x: a.p.x + (b.p.x - a.p.x) * k, z: a.p.z + (b.p.z - a.p.z) * k, nx: a.n.x + (b.n.x - a.n.x) * k, nz: a.n.z + (b.n.z - a.n.z) * k, h: a.h + dh * k, ro: a.ro + (b.ro - a.ro) * k, cv: a.cv + (b.cv - a.cv) * k, vmax: Math.min(a.vmax, b.vmax) } };
  const inside = (x, z) => { let c = false; for (let i = 0, j = N - 1; i < N; j = i++) { const a = S[i].p, b = S[j].p; if (((a.z > z) !== (b.z > z)) && (x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x)) c = !c } return c };
  const outS = inside(S[0].p.x + S[0].n.x * 25, S[0].p.z + S[0].n.z * 25) ? -1 : 1;
  const ribbon = (o1, o2, y1, y2, mat, vScale, uSpan = 1) => {
    if (o1 > o2) { [o1, o2] = [o2, o1];[y1, y2] = [y2, y1] }
    const pos = [], uv = [], idx = [];
    S.forEach((s, i) => { pos.push(s.p.x + s.n.x * o1, y1, s.p.z + s.n.z * o1, s.p.x + s.n.x * o2, y2, s.p.z + s.n.z * o2); uv.push(0, s.d / vScale, uSpan, s.d / vScale); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) } });
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T3.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  };
  // asphalt (Poly Haven «asphalt track», CC0) with a darker rubbered racing line
  const asT = tex('asphalt.jpg'), asN = tex('asphalt_n.jpg', false);
  ribbon(-W / 2, W / 2, .02, .02, new T3.MeshStandardMaterial({ map: asT, normalMap: asN, normalScale: new T3.Vector2(.6, .6), roughness: .9, metalness: 0, envMapIntensity: .5 }), 8, 2.2);
  { const pos = [], uv = [], idx = []; S.forEach((s, i) => { const o = s.ro; pos.push(s.p.x + s.n.x * (o - 2.4), .026, s.p.z + s.n.z * (o - 2.4), s.p.x + s.n.x * (o + 2.4), .026, s.p.z + s.n.z * (o + 2.4)); uv.push(0, 0, 1, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) } });
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const rub = cnv(64, 4, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(10,10,12,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h) });
    const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ map: rub, transparent: true, depthWrite: false })); m.renderOrder = 1; scene.add(m) }
  const lineM = new T3.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .55 });
  ribbon(-W / 2 + .3, -W / 2 + .65, .032, .032, lineM, 10); ribbon(W / 2 - .65, W / 2 - .3, .032, .032, lineM, 10);
  const kerb = rep(cnv(8, 64, (x, w, h) => { x.fillStyle = '#d5141c'; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#f3f3f3'; x.fillRect(0, h / 2, w, h / 2) }));
  const kerbM = new T3.MeshStandardMaterial({ map: kerb, roughness: .5 });
  ribbon(-W / 2 - 1.8, -W / 2, .1, .03, kerbM, 4); ribbon(W / 2, W / 2 + 1.8, .03, .1, kerbM, 4);
  ribbon(outS * (W / 2 + 1.8), outS * (W / 2 + 9), .015, .015, new T3.MeshStandardMaterial({ map: rep(cnv(128, 128, (x, w, h) => { x.fillStyle = '#c4ad84'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 150 + Math.random() * 70 | 0; x.fillStyle = `rgb(${v},${v - 18},${v - 50})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2) } })), roughness: 1 }), 6);
  ribbon(-outS * (W / 2 + 1.8), -outS * (W / 2 + 4), .014, .014, new T3.MeshStandardMaterial({ color: col('#5b8a3a'), roughness: 1 }), 6);
  // barrier with advertising boards (all invented, no real brands)
  const adTex = rep(cnv(2048, 128, (x, w, h) => {
    const ads = [['#e10600', '#fff', 'BoardPlus'], ['#141a33', '#ffcf3a', 'سبورة تفاعلية'], ['#1e5bff', '#fff', 'Grand Prix'], ['#fff', '#e10600', 'تعلّم بمتعة'], ['#16a34a', '#fff', 'BoardPlus'], ['#ffcf3a', '#141a33', '🏁 GP']];
    ads.forEach(([bg, fg, t], i) => { const x0 = i * w / ads.length; x.fillStyle = bg; x.fillRect(x0, 0, w / ads.length, h); x.fillStyle = fg; x.font = "900 70px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, x0 + w / ads.length / 2, h / 2 + 4) });
  }));
  { const o = outS * (W / 2 + 9.5), pos = [], uv = [], idx = []; S.forEach((s, i) => { const x = s.p.x + s.n.x * o, z = s.p.z + s.n.z * o; pos.push(x, 0, z, x, 1.3, z); uv.push(s.d / 60, 0, s.d / 60, 1); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1) } });
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T3.Mesh(g, new T3.MeshStandardMaterial({ map: adTex, roughness: .6, side: T3.DoubleSide })); m.castShadow = !lite; m.receiveShadow = true; scene.add(m) }
  const grassT = tex('grass.jpg'); grassT.repeat.set(150, 150);
  const ground = new T3.Mesh(new T3.PlaneGeometry(2400, 2400), new T3.MeshStandardMaterial({ map: grassT, color: col('#cfe8b0'), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // mown stripes over the grass
  { const st = cnv(16, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,230,.10)' : 'rgba(0,30,0,.10)'; x.fillRect(0, i * h / 16, w, h / 16) } });
    const m = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.MeshBasicMaterial({ map: rep(st), transparent: true, depthWrite: false })); m.material.map.repeat.set(1, 6); m.rotation.x = -Math.PI / 2; m.position.y = .01; scene.add(m) }
  // start / finish: chequered line, gantry with lights, pit building
  const s0 = S[0], yaw0 = s0.h;
  const steel = new T3.MeshStandardMaterial({ color: 0x2b2f38, metalness: .7, roughness: .35 });
  { const chk = rep(cnv(64, 16, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 4, j * 4, 4, 4) } }));
    const line = new T3.Mesh(new T3.PlaneGeometry(W, 1.6), new T3.MeshStandardMaterial({ map: chk, roughness: .6 })); line.rotation.set(-Math.PI / 2, yaw0, 0, 'YXZ'); line.position.set(s0.p.x, .04, s0.p.z); scene.add(line);
    const gan = new T3.Group();
    [-1, 1].forEach(k => { const p = new T3.Mesh(new T3.BoxGeometry(.9, 10, .9), steel); p.position.set(k * (W / 2 + 2.5), 5, 0); p.castShadow = true; gan.add(p) });
    const banTex = cnv(1024, 128, (x, w, h) => { x.fillStyle = '#e10600'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = "900 78px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BoardPlus Grand Prix 🏁', w / 2, h / 2 + 4) });
    const bm = new T3.MeshStandardMaterial({ map: banTex, roughness: .5 }), beam = new T3.Mesh(new T3.BoxGeometry(W + 7, 2.4, 1), [steel, steel, steel, steel, bm, bm]); beam.position.y = 9.5; beam.castShadow = true; gan.add(beam);
    gan.position.copy(s0.p); gan.rotation.y = yaw0; scene.add(gan);
    // pit building inside the main straight
    const pitTex = cnv(1024, 256, (x, w, h) => { x.fillStyle = '#e9edf2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = '#2a3140'; x.fillRect(16 + i * 126, 70, 110, 186); x.fillStyle = ['#e10600', '#1e5bff', '#ffcf3a', '#16a34a'][i % 4]; x.fillRect(16 + i * 126, 52, 110, 14) } x.fillStyle = '#141a33'; x.font = "900 44px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.fillText('PIT  ·  BoardPlus', w / 2, 40) });
    const pm = new T3.MeshStandardMaterial({ map: pitTex, roughness: .6 }), wm = new T3.MeshStandardMaterial({ color: 0xdfe4ea, roughness: .7 });
    const i0 = Math.round(N * .985) % N, s = S[i0], pit = new T3.Mesh(new T3.BoxGeometry(70, 9, 12), [wm, wm, wm, wm, pm, pm]);
    pit.position.copy(s.p).addScaledVector(s.n, -outS * (W / 2 + 18)); pit.position.y = 4.5; pit.rotation.y = s.h + (outS > 0 ? 0 : Math.PI); pit.castShadow = !lite; pit.receiveShadow = true; scene.add(pit);
    const roof = new T3.Mesh(new T3.BoxGeometry(74, .6, 18), new T3.MeshStandardMaterial({ color: 0x9aa3b2, metalness: .5, roughness: .4 })); roof.position.copy(pit.position); roof.position.y = 9.3; roof.rotation.y = pit.rotation.y; roof.castShadow = !lite; scene.add(roof) }
  // grandstands, crowd and flags
  const STANDS = [], fans = [];
  { const st = new T3.MeshStandardMaterial({ color: 0x8f98a8, roughness: .85 }), roofM = new T3.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .45, metalness: .3 });
    const shirts = ['#e10600', '#1e5bff', '#ffcf3a', '#ffffff', '#16a34a', '#ff7a00', '#222', '#ff3d9a', '#7c3aed', '#00b8d9'], skins = ['#f1c7a3', '#d9a27a', '#b57a52', '#8a5636', '#f6d7bd'];
    const spots = lite ? [0.03, 0.08, 0.955, 0.42] : [0.03, 0.08, 0.955, 0.42, 0.24, 0.66];
    spots.forEach((u, k) => {
      const i = Math.round(u * N) % N, s = S[i], g = new T3.Group(), len = k < 3 ? 56 : 40, rows = 7;
      for (let r = 0; r < rows; r++) { const b = new T3.Mesh(new T3.BoxGeometry(len, 1, 2.3), st); b.position.set(0, .5 + r, -r * 2.3); b.castShadow = !lite; b.receiveShadow = true; g.add(b);
        for (let f = 0; f < len / 1.05; f++) if (Math.random() < (lite ? .5 : .9)) fans.push({ g, x: -len / 2 + .5 + f * 1.05 + rnd(-.15, .15), y: 1.1 + r, z: -r * 2.3 - .2, c: shirts[(Math.random() * shirts.length) | 0], sk: skins[(Math.random() * skins.length) | 0], ph: rnd(0, TAU), st: STANDS.length }) }
      const rf = new T3.Mesh(new T3.BoxGeometry(len + 3, .35, 18), roofM); rf.position.set(0, 10.5, -7); rf.rotation.x = -.06; rf.castShadow = !lite; g.add(rf);
      [-1, 1].forEach(q => { const p = new T3.Mesh(new T3.BoxGeometry(.5, 10.5, .5), roofM); p.position.set(q * len / 2, 5.25, -15); g.add(p) });
      const flags = []; if (!lite) for (let f = 0; f < 5; f++) { const fl = new T3.Mesh(new T3.PlaneGeometry(1.6, 1), new T3.MeshStandardMaterial({ color: col(shirts[(f * 3 + k) % shirts.length]), side: T3.DoubleSide, roughness: .7 })); fl.position.set(-len / 2 + 6 + f * len / 5, 4 + (f % 3) * 1.8, -(f % 3) * 4.6); g.add(fl); flags.push(fl) }
      g.position.copy(s.p).addScaledVector(s.n, outS * (W / 2 + 16)); g.rotation.y = s.h + (outS > 0 ? Math.PI / 2 : -Math.PI / 2); g.updateMatrixWorld(); scene.add(g);
      STANDS.push({ g, d: s.d, pos: g.position.clone(), flags, ex: 0, back: s.p.clone().addScaledVector(s.n, outS * (W / 2 + 30)).setY(13) });
    });
    const bG = new T3.BoxGeometry(.55, .75, .35), hG = new T3.SphereGeometry(.17, lite ? 6 : 10, lite ? 5 : 8), mat = new T3.MeshStandardMaterial({ roughness: .8 });
    const bodies = new T3.InstancedMesh(bG, mat, fans.length), heads = new T3.InstancedMesh(hG, mat.clone(), fans.length), M4 = new T3.Matrix4(), V = new T3.Vector3();
    fans.forEach((f, i) => { f.base = new T3.Vector3(f.x, f.y, f.z).applyMatrix4(f.g.matrixWorld); f.ry = f.g.rotation.y; M4.makeRotationY(f.ry); M4.setPosition(f.base); bodies.setMatrixAt(i, M4); bodies.setColorAt(i, col(f.c)); M4.setPosition(V.copy(f.base).setY(f.base.y + .55)); heads.setMatrixAt(i, M4); heads.setColorAt(i, col(f.sk)) });
    scene.add(bodies, heads); var CROWD = { bodies, heads };
  }
  // trees and hills
  { const far = (x, z, m) => { for (let i = 0; i < N; i += 6) { const p = S[i].p; if ((p.x - x) ** 2 + (p.z - z) ** 2 < m * m) return false } return STANDS.every(s => s.pos.distanceToSquared(new T3.Vector3(x, 0, z)) > 70 * 70) };
    const pts = []; let tries = 0; const want = lite ? 120 : 300;
    while (pts.length < want && tries++ < 8000) { const x = rnd(-380, 380), z = rnd(-360, 360); if (far(x, z, W / 2 + 34)) pts.push([x, z, rnd(.8, 1.6)]) }
    const tr = new T3.InstancedMesh(new T3.CylinderGeometry(.35, .55, 3, 6), new T3.MeshStandardMaterial({ color: col('#6b4a2b'), roughness: 1 }), pts.length);
    const cr = new T3.InstancedMesh(new T3.ConeGeometry(2.7, 8, 9), new T3.MeshStandardMaterial({ color: col('#2c5f27'), roughness: .9 }), pts.length);
    const cr2 = new T3.InstancedMesh(new T3.IcosahedronGeometry(3, 1), new T3.MeshStandardMaterial({ color: col('#3f7a30'), roughness: .9, flatShading: true }), pts.length);
    const M = new T3.Matrix4(), Q = new T3.Quaternion(), V = new T3.Vector3(), Sc = new T3.Vector3();
    pts.forEach(([x, z, k], i) => { M.compose(V.set(x, 1.5 * k, z), Q, Sc.set(k, k, k)); tr.setMatrixAt(i, M); const pine = i % 3 !== 0; M.compose(V.set(x, 6.4 * k, z), Q, pine ? Sc.set(k, k, k) : Sc.set(0, 0, 0)); cr.setMatrixAt(i, M); M.compose(V.set(x, 5.4 * k, z), Q, pine ? Sc.set(0, 0, 0) : Sc.set(k, k * .9, k)); cr2.setMatrixAt(i, M) });
    [tr, cr, cr2].forEach(m => { m.castShadow = !lite; scene.add(m) });
    const hm = new T3.MeshStandardMaterial({ color: col('#7d9a6a'), roughness: 1, flatShading: true });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = rnd(700, 900), h = new T3.Mesh(new T3.ConeGeometry(rnd(140, 260), rnd(60, 150), 7), hm); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(h) } }
  // ---- the cars: open-wheel racers with rounded bodywork, clear-coated paint, wings, halo, real tyres
  const carbon = new T3.MeshStandardMaterial({ color: 0x15171c, roughness: .42, metalness: .4 }), tyreM = new T3.MeshStandardMaterial({ color: 0x141414, roughness: .88 }), rimM = new T3.MeshStandardMaterial({ color: 0x24262b, roughness: .25, metalness: .9 });
  const glass = new T3.MeshStandardMaterial({ color: 0x05070a, roughness: .05, metalness: .9 });
  const tyreG = new T3.LatheGeometry([[.27, -.19], [.39, -.19], [.43, -.155], [.445, -.08], [.445, .08], [.43, .155], [.39, .19], [.27, .19]].map(([x, y]) => new T3.Vector2(x, y)), lite ? 14 : 28); tyreG.rotateZ(Math.PI / 2);
  const rimFace = cnv(128, 128, (x, w, h) => { x.fillStyle = '#2a2d33'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.strokeStyle = '#9aa0aa'; x.lineWidth = 9; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); x.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); x.stroke() } x.fillStyle = '#c9ced8'; x.beginPath(); x.arc(64, 64, 13, 0, 7); x.fill(); x.strokeStyle = '#ffcf3a'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 61, 0, 7); x.stroke() });
  const rimFG = new T3.CircleGeometry(.29, lite ? 12 : 20), rimFM = new T3.MeshStandardMaterial({ map: rimFace, roughness: .3, metalness: .7 });
  const prof = (pts, depth, bev) => { const sh = new T3.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([a, b]) => sh.lineTo(a, b)); const g = new T3.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: lite ? 2 : 4, curveSegments: 6 }); g.rotateY(-Math.PI / 2); g.translate(depth / 2, 0, 0); g.computeVertexNormals(); return g };
  const monoG = prof([[2.95, .3], [2.55, .4], [1.9, .5], [1.2, .6], [.75, .68], [.55, .78], [-.15, .8], [-.3, 1.1], [-.75, 1.16], [-1.35, .92], [-1.95, .66], [-2.25, .5], [-2.25, .24], [2.95, .24]], .5, .14);
  const podG = prof([[.8, .26], [.6, .62], [-.15, .66], [-1.25, .52], [-1.8, .32], [-1.8, .22], [.8, .22]], .36, .1);
  const B = (geo, m, x, y, z, g, rx = 0) => { const o = new T3.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = !lite; g.add(o); return o };
  const box = (w, h, d) => new T3.BoxGeometry(w, h, d);
  const blobT = cnv(64, 128, (x, w, h) => { const g = x.createRadialGradient(32, 64, 4, 32, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
  function makeCar(hex, num) {
    const g = new T3.Group(), body = new T3.Group(); g.add(body);
    const light = ['#ffffff', '#ffcf3a', '#a3e635', '#c0c7d1'].includes(hex);
    const paint = lite ? new T3.MeshStandardMaterial({ color: col(hex), roughness: .3, metalness: .5 }) : new T3.MeshPhysicalMaterial({ color: col(hex), roughness: .32, metalness: .55, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2 });
    const acc = new T3.MeshStandardMaterial({ color: col(light ? '#141a33' : '#ffffff'), roughness: .35, metalness: .3 });
    B(monoG, paint, 0, 0, 0, body); [-1, 1].forEach(k => { B(podG, paint, k * .62, 0, -.05, body); B(box(.05, .2, .9), acc, k * .84, .44, -.3, body) });
    B(box(1.7, .05, 3.9), carbon, 0, .17, -.15, body); B(box(1.1, .2, .34), carbon, 0, .28, -2.3, body, .35);
    B(box(.44, .08, .72), glass, 0, .79, .2, body);                                                  // cockpit opening
    const helm = new T3.Mesh(new T3.SphereGeometry(.2, 16, 12), new T3.MeshStandardMaterial({ color: col(num % 3 === 0 ? '#ffcf3a' : num % 3 === 1 ? '#ffffff' : hex), roughness: .2, metalness: .3 })); helm.position.set(0, .93, .05); helm.scale.set(1, 1, 1.12); body.add(helm);
    const visor = new T3.Mesh(new T3.SphereGeometry(.205, 16, 8, -Math.PI * .35, Math.PI * .7, Math.PI * .38, Math.PI * .22), glass); visor.position.copy(helm.position); body.add(visor);
    const halo = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([[-.28, .84, -.12], [-.26, .98, .22], [0, 1.03, .48], [.26, .98, .22], [.28, .84, -.12]].map(a => new T3.Vector3(...a))), 20, .036, 6), carbon); halo.castShadow = !lite; body.add(halo); B(box(.05, .2, .05), carbon, 0, .9, .52, body);
    [-1, 1].forEach(k => { B(box(.03, .03, .3), carbon, k * .36, .86, .62, body); B(box(.14, .08, .05), carbon, k * .48, .9, .64, body) });
    // wings
    B(box(1.96, .04, .44), carbon, 0, .15, 2.78, body); B(box(1.96, .03, .26), acc, 0, .23, 2.62, body, -.28); B(box(1.6, .03, .2), paint, 0, .3, 2.5, body, -.5);
    [-1, 1].forEach(k => B(box(.03, .28, .62), paint, k * .99, .25, 2.72, body));
    B(box(1.26, .05, .34), carbon, 0, 1.02, -2.15, body); B(box(1.26, .04, .24), paint, 0, 1.15, -2.22, body, -.42); B(box(.05, .36, .12), carbon, 0, .82, -2.05, body);
    [-1, 1].forEach(k => B(box(.04, .5, .66), paint, k * .65, .98, -2.15, body));
    const brake = new T3.Mesh(box(.2, .08, .03), new T3.MeshBasicMaterial({ color: 0x400000 })); brake.position.set(0, .62, -2.34); body.add(brake);
    const numTex = cnv(128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(w / 2, h / 2, 56, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = "900 70px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(num), w / 2, h / 2 + 4) });
    const decal = new T3.Mesh(new T3.PlaneGeometry(.36, .36), new T3.MeshStandardMaterial({ map: numTex, transparent: true, roughness: .4 })); decal.rotation.set(-Math.PI / 2 + .14, 0, 0); decal.position.set(0, .66, 1.55); body.add(decal);
    // wheels: tyre + rim face + suspension arms; fronts steer
    const wheels = [], steer = [];
    [[-1, 1.55, 1, 1], [1, 1.55, 1, 1], [-1, -1.45, 1.08, 1.25], [1, -1.45, 1.08, 1.25]].forEach(([k, z, s, wd], wi) => {
      const st = new T3.Group(), sp = new T3.Group(); st.position.set(k * .98, .445 * s, z); st.add(sp); body.add(st);
      const t = new T3.Mesh(tyreG, tyreM); t.scale.set(wd, s, s); t.castShadow = !lite; sp.add(t);
      const rf = new T3.Mesh(rimFG, rimFM); rf.rotation.y = k * Math.PI / 2; rf.position.x = k * .19 * wd; sp.add(rf);
      wheels.push(sp); if (wi < 2) steer.push(st);
      [.08, -.06].forEach(dy => { const arm = new T3.Mesh(box(.62, .025, .05), carbon); arm.position.set(k * .63, .42 * s + dy, z); arm.rotation.z = -k * dy * 2; body.add(arm) });
    });
    const flame = new T3.Mesh(new T3.ConeGeometry(.12, 1.1, 10), new T3.MeshBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: .9, depthWrite: false, blending: T3.AdditiveBlending })); flame.rotation.x = -Math.PI / 2; flame.position.set(0, .66, -2.85); flame.visible = false; body.add(flame);
    if (lite) { const sh = new T3.Mesh(new T3.PlaneGeometry(2.6, 6), new T3.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .03; g.add(sh) }
    scene.add(g); return { g, body, wheels, steer, flame, brake };
  }
  const tagDraw = (x, w, h, txt, hex, me) => { x.clearRect(0, 0, w, h); x.fillStyle = me ? '#ffcf3a' : 'rgba(14,18,36,.82)'; x.beginPath(); x.roundRect ? x.roundRect(10, 22, w - 20, h - 44, 34) : x.rect(10, 22, w - 20, h - 44); x.fill(); x.fillStyle = hex; x.fillRect(30, 40, 14, h - 80); x.fillStyle = me ? '#141a33' : '#fff'; const tx = String(txt).slice(0, 24); let fs = 52; x.font = `800 ${fs}px 'Baloo Bhaijaan 2', sans-serif`; while (x.measureText(tx).width > w - 90 && fs > 26) { fs -= 4; x.font = `800 ${fs}px 'Baloo Bhaijaan 2', sans-serif` } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx, w / 2 + 12, h / 2 + 3) };
  const tag = (txt, hex, me) => { const t = cnv(512, 128, (x, w, h) => tagDraw(x, w, h, txt, hex, me));
    const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(5.2, 1.3, 1); s.renderOrder = 10; scene.add(s); return s };
  // ---- smoke, sparks, fireworks
  const smokeTex = cnv(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(230,230,230,.85)'); g.addColorStop(1, 'rgba(230,230,230,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) });
  const sparkTex = cnv(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(.4, 'rgba(255,190,60,.9)'); g.addColorStop(1, 'rgba(255,120,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32) });
  const parts = [];
  const emit = (p, kind, n = 1, c) => { for (let i = 0; i < n; i++) { const m = new T3.Sprite(new T3.SpriteMaterial({ map: kind === 'smoke' ? smokeTex : sparkTex, color: c || 0xffffff, transparent: true, depthWrite: false, blending: kind === 'smoke' ? T3.NormalBlending : T3.AdditiveBlending })); m.position.copy(p); m.position.y += kind === 'smoke' ? .5 : .6;
    const sp = kind === 'fw' ? rnd(14, 26) : kind === 'spark' ? rnd(4, 9) : 0, a = rnd(0, TAU), e = kind === 'fw' ? rnd(-1, 1) : rnd(.2, 1); m.scale.setScalar(kind === 'smoke' ? 1.6 : kind === 'fw' ? 2.2 : .45); scene.add(m);
    parts.push({ m, kind, t: 0, life: kind === 'smoke' ? 1.1 : kind === 'fw' ? 1.8 : .5, v: new T3.Vector3(Math.cos(a) * sp * Math.sqrt(1 - e * e), kind === 'fw' ? e * sp : rnd(1, 4), Math.sin(a) * sp * Math.sqrt(1 - e * e)) }) } };
  // ---- the TV helicopter
  const heli = new T3.Group(); { const wm = new T3.MeshStandardMaterial({ color: 0xf3f3f3, roughness: .35, metalness: .3 }), rm = new T3.MeshStandardMaterial({ color: col('#e10600'), roughness: .4 });
    const bd = new T3.Mesh(new T3.SphereGeometry(1.2, 16, 12), wm); bd.scale.set(1, .95, 1.9); heli.add(bd);
    const cp = new T3.Mesh(new T3.SphereGeometry(1.05, 14, 10, 0, TAU, 0, Math.PI / 2), glass); cp.rotation.x = Math.PI / 2.4; cp.position.set(0, .15, 1.2); heli.add(cp);
    const tail = new T3.Mesh(new T3.CylinderGeometry(.18, .38, 5, 10), wm); tail.rotation.x = Math.PI / 2; tail.position.set(0, .35, -3.6); heli.add(tail);
    const st = new T3.Mesh(box(.12, 1.3, .7), rm); st.position.set(0, .9, -5.9); heli.add(st); const stripe = new T3.Mesh(box(2.44, .3, 2.5), rm); stripe.position.y = -.2; heli.add(stripe);
    [-1, 1].forEach(k => { const sk = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 3.8, 6), steel); sk.rotation.x = Math.PI / 2; sk.position.set(k * .9, -1.45, 0); heli.add(sk); [-.8, .8].forEach(z => { const s2 = new T3.Mesh(box(.06, .5, .06), steel); s2.position.set(k * .8, -1.15, z); heli.add(s2) }) });
    var rotor = new T3.Group(); [0, 1].forEach(k => { const b = new T3.Mesh(box(.28, .04, 10), steel); b.rotation.y = k * Math.PI / 2; rotor.add(b) }); rotor.position.y = 1.35; heli.add(rotor);
    var trot = new T3.Group(); const tb = new T3.Mesh(box(.04, 1.6, .16), steel); trot.add(tb); trot.position.set(.12, .95, -6.1); heli.add(trot);
    heli.traverse(o => { if (o.isMesh) o.castShadow = !lite }); heli.position.set(0, 40, -80); scene.add(heli) }
  // ---- cars state
  const C = new Map(), nQ = Math.max(1, sq.n || 1), LAPS = carLaps(nQ), total = L * LAPS;
  function upsert(sid, info) {
    let c = C.get(sid);
    if (!c) { const m = makeCar(info.col, info.idx + 1), row = Math.floor(info.idx / 2);
      c = { sid, ...m, idx: info.idx, col: info.col, dist: -(row * 9 + 8), v: 0, lat: info.idx % 2 ? -3.2 : 3.2, bias: 0, tq: 0, fin: false, spin: 0, spinY: 0, spinDir: 1, boost: 0, wob: 0, pitch: 0, roll: 0, vPrev: 0, me: !!info.me, label: null };
      c.name = info.name || (info.me ? TR('أنت','You') : ''); c.label = tag(c.name || '•', info.col, info.me); if (lite && !info.me) c.label.scale.set(2.6, .65, 1); C.set(sid, c) }
    return c;
  }
  const hits = new Map();
  const setFocus = (sid, ms) => { const n = performance.now(), c = C.get(sid); if (n < focusLock || (c && c.fin)) return; focus = { sid, until: n + ms }; focusLock = n + 3200 };   // at most one switch every ~3 s
  let T0 = performance.now(), simT = 0, focusLock = 0, finN = 0, camB = 0, lastTgt = null, podT = 0, podI = -1, focus = null, camMode = 'chase', camT = 0, camLen = 7, tvP = null, standCam = null, shake = 0, celebrate = 0, excite = 0;
  const camPos = new T3.Vector3(0, 40, -120), camLook = new T3.Vector3(), V3 = new T3.Vector3(), V4 = new T3.Vector3();
  const TV = []; for (let i = 0; i < 28; i++) { const s = S[Math.round(i / 28 * N) % N]; TV.push(s.p.clone().addScaledVector(s.n, (i % 2 ? outS : -outS) * (W / 2 + 16)).setY(5.5)) }
  function step(dt) {
    const cars = [...C.values()];
    // driving: chase the target the answers set, brake for corners, racing line, side by side, contact
    for (const c of cars) {
      if (c.fin && c.finIdx == null) c.finIdx = finN++;
      // a smooth drive: the car runs ahead of its answers by most of a sector and eases off as it gets there, so it keeps rolling while
      // its driver thinks; right answers (and, less, wrong ones) move that point on. Finished cars park in race order past the line.
      const park = total + 170 - ((c.pos || (c.finIdx || 0) + 1) - 1) * 12, tgt = c.fin ? park : Math.min(total - 8, (c.tq + .9) / nQ * total), a = at(c.dist + 25), gap = tgt - c.dist;
      let vDes = gap > .2 ? Math.min(Math.max(gap * .3, Math.min(5, gap * 1.1)) + (c.fin ? 22 : 0), a.vmax * (c.boost > 0 ? 1.15 : 1)) : 0; if (c.fin && c.dist > park - 50) vDes = Math.max(0, (park - c.dist) * .6);
      if (c.spin > 0) vDes = 0;
      const accR = c.boost > 0 ? 18 : 10; c.vPrev = c.v; c.v += vDes > c.v ? Math.min(vDes - c.v, accR * dt) : -Math.min(c.v - vDes, 14 * dt); c.v = Math.max(0, c.v);
      c.dist += c.v * dt; if (!c.fin && c.dist > tgt + .5) { c.dist = tgt + .5; c.v = Math.min(c.v, 2) }
      c.boost -= dt; c.spin -= dt; c.wob = Math.max(0, c.wob - dt * 1.5); c.bias *= Math.max(0, 1 - dt * .35);
    }
    // side by side: a car closing on another moves to the free side
    cars.sort((x, y) => y.dist - x.dist);
    for (let i = 0; i < cars.length; i++) for (let j = 0; j < i; j++) {
      const c = cars[i], o = cars[j], dd = o.dist - c.dist, dl = c.lat - o.lat;
      if (dd > 0 && dd < 11 && Math.abs(dl) < 2.6 && c.v > o.v - .5) c.bias += (dl >= 0 ? 1 : -1) * dt * 5;
      if (dd > 0 && dd < 9 && Math.abs(dl) < 2.3) { c.v = Math.min(c.v, o.v + Math.max(0, dd - 6) * 1.5); if (dd < 5.4) c.dist = o.dist - 5.4 }   // keep a car's length between them
      if (Math.abs(dd) < 4.7 && Math.abs(dl) < 1.95 && Math.min(c.v, o.v) > 12) {        // contact (only when racing)
        const push = (1.95 - Math.abs(dl)) * .55, s = dl >= 0 ? 1 : -1; c.lat += s * push; o.lat -= s * push; c.wob = o.wob = .5; c.v *= .985;
        const k = c.sid < o.sid ? c.sid + o.sid : o.sid + c.sid, now = performance.now();
        if (!hits.has(k) || now - hits.get(k) > 6000) { hits.set(k, now); V3.copy(c.g.position).lerp(o.g.position, .5); emit(V3, 'spark', lite ? 6 : 14); if (!lite) { try { SFX.tone(95, 0, .14, .12, 'square'); SFX.tone(1800, .02, .08, .03, 'sawtooth') } catch (e) {} } opt.onHit && opt.onHit(c.sid, o.sid); setFocus(c.sid, 4000) }
      }
    }
    let lead = null;
    for (const c of cars) {
      const a = at(c.dist), half = W / 2 - 1.3, want = clamp(a.ro + clamp(c.bias, -5.5, 5.5) + (c.fin && c.dist > total + 60 ? outS * 5 : 0), -half, half);
      c.lat += (want - c.lat) * Math.min(1, dt * 1.4); c.lat = clamp(c.lat, -half, half);
      const aL = (c.v - c.vPrev) / Math.max(dt, 1e-3), aLat = c.v * c.v * a.cv;
      c.pitch += (clamp(aL * .0035, -.045, .03) - c.pitch) * Math.min(1, dt * 5); c.roll += (clamp(aLat * .0032, -.05, .05) - c.roll) * Math.min(1, dt * 4);
      if (c.spin > 0) { c.spinY += c.spinDir * 9 * dt; if (Math.random() < .6) emit(c.g.position, 'smoke', 1) } else { let r = ((c.spinY % TAU) + TAU) % TAU; if (r > Math.PI) r -= TAU; c.spinY = r * Math.max(0, 1 - dt * 5) }
      const slip = clamp(a.cv * c.v * .02, -.1, .1);
      c.g.position.set(a.x + a.nx * c.lat, 0, a.z + a.nz * c.lat); c.g.rotation.y = a.h + slip + c.spinY + Math.sin(simT * 22) * c.wob * .06;
      c.body.rotation.set(-c.pitch, 0, -c.roll); c.body.position.y = Math.sin(simT * 31 + c.idx) * .006 * Math.min(1, c.v / 20);
      const ws = c.v / .445 * dt; c.wheels.forEach(w => { w.rotation.x += ws }); c.steer.forEach(s => { s.rotation.y = clamp(Math.atan(a.cv * 3.6) * 1.4, -.35, .35) });
      c.flame.visible = c.boost > 0 && c.v > 5; if (c.flame.visible) { c.flame.scale.set(1, .7 + Math.random() * .9, 1); c.flame.material.color.setHex(Math.random() < .5 ? 0x6fd3ff : 0xffa640) }
      c.brake.material.color.setHex(aL < -4 || c.v < 1 ? 0xff1a1a : 0x400000);
      if (c.label) c.label.position.set(c.g.position.x, 2.5, c.g.position.z);
      if (!lead || c.dist > lead.dist) lead = c;
    }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) { const f = parts[i]; f.t += dt; const k = f.t / f.life;
      if (f.kind === 'smoke') { f.m.scale.setScalar(1.6 + f.t * 5); f.m.position.y += dt * .9; f.m.material.opacity = Math.max(0, .75 * (1 - k)) }
      else { f.v.y -= (f.kind === 'fw' ? 6 : 14) * dt; f.m.position.addScaledVector(f.v, dt); f.m.material.opacity = Math.max(0, 1 - k) }
      if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); parts.splice(i, 1) } }
    if (celebrate > 0) { celebrate -= dt; if (Math.random() < dt * 2.2) { const s = STANDS[(Math.random() * STANDS.length) | 0]; emit(V3.copy(s.pos).setY(rnd(40, 60)).add(V4.set(rnd(-30, 30), 0, rnd(-30, 30))), 'fw', lite ? 30 : 70, new T3.Color().setHSL(Math.random(), 1, .6)) } }
    // crowd: jumps when the cars pass its stand, flags wave
    if (CROWD && (!lite || (simT * 10 | 0) % 3 === 0)) {
      STANDS.forEach(s => { let near = 0; for (const c of cars) { const d = Math.abs(((c.dist - s.d) % L + L * 1.5) % L - L / 2); if (d < 70) near = Math.max(near, 1 - d / 70) } s.ex += ((Math.max(near, celebrate > 0 ? 1 : 0)) - s.ex) * Math.min(1, dt * 2); s.flags.forEach((f, i) => { f.rotation.y = Math.sin(simT * 3 + i) * .6 * (.3 + s.ex) }) });
      const M = new T3.Matrix4(); fans.forEach((f, i) => { if (lite && i % 2) return; const ex = STANDS[f.st].ex, y = f.base.y + Math.max(0, Math.sin(simT * 9 + f.ph)) * .32 * ex; M.makeRotationY(f.ry); M.setPosition(f.base.x, y, f.base.z); CROWD.bodies.setMatrixAt(i, M); M.setPosition(f.base.x, y + .55, f.base.z); CROWD.heads.setMatrixAt(i, M) });
      CROWD.bodies.instanceMatrix.needsUpdate = CROWD.heads.instanceMatrix.needsUpdate = true;
      excite = STANDS.reduce((m, s) => Math.max(m, s.ex), 0);
    }
    // the helicopter follows the leader
    rotor.rotation.y += dt * 38; trot.rotation.x += dt * 50;
    // who the camera shows: the cars still racing (the event car, else the leader of the race); once nobody is racing or
    // answering any more, the finished cars one after another in finishing order
    const tgtC = (() => { const me = cars.find(c => c.me); if (me) return me;
      const racing = cars.filter(c => !c.fin), live = racing.filter(c => c.v > 1.5);
      if (racing.length && (live.length || !cars.some(c => c.fin))) { const f = focus && C.get(focus.sid); if (f && !f.fin && performance.now() < focus.until) return f; return (live.length ? live : racing).reduce((b, c) => c.dist > b.dist ? c : b) }
      const fins = cars.filter(c => c.fin).sort((x, y) => (x.finIdx || 0) - (y.finIdx || 0)); if (!fins.length) return lead;
      if (!podT || simT - podT > 4.5) { podT = simT; podI = (podI + 1) % fins.length } return fins[podI % fins.length] })();
    if (tgtC) { const yaw = tgtC.g.rotation.y - tgtC.spinY; V4.set(tgtC.g.position.x - Math.sin(yaw) * 26 + Math.cos(yaw) * 20, 34 + Math.sin(simT * .5) * 2, tgtC.g.position.z - Math.cos(yaw) * 26 - Math.sin(yaw) * 20); heli.position.lerp(V4, Math.min(1, dt * .6));
      const hd = Math.atan2(tgtC.g.position.x - heli.position.x, tgtC.g.position.z - heli.position.z); let dh = hd - heli.rotation.y; dh = ((dh + Math.PI * 3) % TAU) - Math.PI; heli.rotation.y += dh * Math.min(1, dt * 1.5); heli.rotation.x = .12 + Math.sin(simT * .7) * .03 }
    // cameras: chase, onboard, trackside TV, helicopter, crowd, overview (teacher); chase for the student.
    // No cuts: every change of shot or of car glides there (eased over ~2 s), then the camera locks on.
    camT += dt; camB += dt;
    const isMe = cars.some(c => c.me);
    if (!isMe && camT > camLen) { const modes = ['chase', 'tv', 'heli', 'onboard', 'crowd', 'tv', 'chase', 'overview'].filter(m => m !== camMode); camMode = modes[(Math.random() * modes.length) | 0]; camT = 0; camB = 0; camLen = { chase: 10, tv: 9, heli: 9, onboard: 7, crowd: 7, overview: 7 }[camMode]; tvP = null; standCam = null }
    if (tgtC && tgtC !== lastTgt) { lastTgt = tgtC; camB = 0 }
    const ease = Math.min(1, camB / 2.2), sm = ease * ease * (3 - 2 * ease);
    let fov = FOV, rate = 3, lr = 5;
    if (tgtC) {
      const gp = tgtC.g.position, yaw = tgtC.g.rotation.y - tgtC.spinY, fx = Math.sin(yaw), fz = Math.cos(yaw), mode = isMe ? 'chase' : camMode;
      if (mode === 'chase') { const back = tgtC.me ? 9.5 : 12, kv = Math.min(1, tgtC.v / 60); V3.set(gp.x - fx * (back + kv * 2), (tgtC.me ? 3.6 : 4.6) - kv * .6, gp.z - fz * (back + kv * 2)); V4.set(gp.x + fx * 8, 1, gp.z + fz * 8); fov = FOV + kv * 10; rate = 3.2; lr = 6 }
      else if (mode === 'onboard') { V3.set(gp.x - fx * .35, 1.42, gp.z - fz * .35); V4.set(gp.x + fx * 20, .9, gp.z + fz * 20); fov = 66; rate = 16; lr = 16 }
      else if (mode === 'tv') { if (!tvP || tvP.distanceTo(gp) > 110) tvP = TV.reduce((b, p) => p.distanceToSquared(gp) < b.distanceToSquared(gp) ? p : b, TV[0]); V3.copy(tvP); V4.set(gp.x, 1, gp.z); fov = clamp(650 / Math.max(15, tvP.distanceTo(gp)), 12, 45); rate = 1.3; lr = 4 }
      else if (mode === 'heli') { V3.copy(heli.position).y -= 2; V4.set(gp.x + fx * 6, 0, gp.z + fz * 6); fov = 32; rate = 2; lr = 3 }
      else if (mode === 'crowd') { if (!standCam) standCam = STANDS.reduce((b, s) => s.back.distanceToSquared(gp) < b.back.distanceToSquared(gp) ? s : b, STANDS[0]); V3.copy(standCam.back); V4.set(gp.x, 1, gp.z); fov = clamp(900 / Math.max(20, standCam.back.distanceTo(gp)), 14, 50); rate = 1.2; lr = 3 }
      else { V3.set(gp.x * .3, 230, gp.z * .3 - 260); V4.set(gp.x * .5, 0, gp.z * .5); rate = .8; lr = 1.5 }
      sun.position.copy(gp).addScaledVector(SUN, 160); sun.target.position.copy(gp);
    } else { V3.set(s0.p.x + s0.t.x * 30 + s0.n.x * 9, 6.5, s0.p.z + s0.t.z * 30 + s0.n.z * 9); V4.set(s0.p.x - s0.t.x * 20, 1, s0.p.z - s0.t.z * 20); rate = 2; lr = 2; sun.position.copy(s0.p).addScaledVector(SUN, 160); sun.target.position.copy(s0.p) }
    V3.y = Math.max(1.1, V3.y);
    const k = Math.min(1, dt * (.7 + (rate - .7) * sm)), kl = Math.min(1, dt * (1.2 + (lr - 1.2) * sm));
    camPos.lerp(V3, k); camLook.lerp(V4, kl);
    cam.fov += (fov - cam.fov) * Math.min(1, dt * (1 + 2 * sm)); cam.updateProjectionMatrix();
    cam.position.copy(camPos); cam.lookAt(camLook);
  }
  const ro = new ResizeObserver(() => { const w = host.clientWidth || 1, h = host.clientHeight || 1; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }); ro.observe(host);
  let raf = 0, alive = true, FR = { k: 0, ema: 8, slow: false };
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (lite && FR.slow && (FR.k = (FR.k + 1) % 2)) return;
    if (document.hidden) { T0 = performance.now(); return }
    const n = performance.now(), dt = Math.min(.1, (n - T0) / 1000); T0 = n; simT += dt; const r0 = performance.now(); step(dt); R.render(scene, cam);
    if (lite) { FR.ema = FR.ema * .95 + (performance.now() - r0) * .05; if (!FR.slow && FR.ema > 13) FR.slow = true; else if (FR.slow && FR.ema < 6) FR.slow = false }
  }
  // sound (teacher): engines that follow the pace + a crowd that swells when the cars pass the stands
  let snd = null; try { const race = sndBed('race', 0); if (race) { snd = { race, crowd: null, pt: 0 }; ['pass1', 'crash'].forEach(sndLoad) } } catch (e) {}
  const sT = setInterval(() => { if (!snd) return; let v = 0; C.forEach(c => { v = Math.max(v, c.v) }); const on = !document.hidden;
    snd.race.set(on ? (v > 1 ? .35 + Math.min(.35, v * .006) : .1) : 0, 1.2);
    const n = performance.now(); if (on && v > 5 && n - snd.pt > 6000 && Math.random() < .25) { snd.pt = n; sndPlay('pass1', .45, { rate: .9 + Math.random() * .2 }) } }, 250);
  frame();
  return {
    sync(list) { list.forEach(x => { const c = upsert(x.sid, x); c.tq = x.fin ? nQ : x.prog; c.fin = x.fin }) },
    nitro(sid) { const c = C.get(sid); if (c) { c.boost = 2; setFocus(sid, 3500) } },
    spin(sid) { const c = C.get(sid); if (c) { if (!sndPlay('crash', .35, { rate: 1.1 })) SFX.tone(160, 0, .2, .1, 'square'); c.spin = 1.4; c.spinDir = Math.random() < .5 ? -1 : 1; c.bias += (Math.random() < .5 ? -1 : 1) * 3; setFocus(sid, 3000) } },
    party() { celebrate = 8 },
    ranks(order) { order.forEach((sid, i) => { const c = C.get(sid); if (!c || c.pos === i + 1) return; c.pos = i + 1; const txt = c.me ? `${c.name} · المركز ${i + 1}` : c.name ? `${c.name} · ${i + 1}` : `P${i + 1}`; const t = c.label.material.map, cv = t.image; tagDraw(cv.getContext('2d'), cv.width, cv.height, txt, c.col, c.me); t.needsUpdate = true }) },
    stop() { alive = false; cancelAnimationFrame(raf); clearInterval(sT); ro.disconnect(); try { if (snd) { snd.race.stop(); snd.crowd && snd.crowd.stop() } } catch (e) {} scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); if (scene.environment) scene.environment.dispose(); R.dispose(); R.domElement.remove() },
  };
}

  /* 🏰 3D castle defence (Mawhiba Test original, same three.js kit as the match and the race) */
  function castleEngine(host, opt) {
    const T = THREE, lite = !!opt.lite;
    const W = () => host.clientWidth || 600, H = () => host.clientHeight || 400;
    const R = new T.WebGLRenderer({ antialias: !lite, alpha: false, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2)); R.setSize(W(), H());
    if (!lite) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; }
    R.outputEncoding = T.sRGBEncoding;
    host.appendChild(R.domElement);
    const S = new T.Scene(); S.background = new T.Color('#9fd3ff'); S.fog = new T.Fog('#bfe3ff', 45, 120);
    const C = new T.PerspectiveCamera(50, W() / H(), .1, 300);
    const CAM = new T.Vector3(0, 11.5, 14), LOOK = new T.Vector3(0, 1.5, -20);
    C.position.copy(CAM); C.lookAt(LOOK);
    S.add(new T.HemisphereLight('#e8f4ff', '#5a7a3a', .85));
    const sun = new T.DirectionalLight('#fff4d6', 1.05); sun.position.set(-18, 30, 10); S.add(sun);
    if (!lite) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.far = 90; }
    const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0 }, o));
    const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
    const shadow = m => { if (!lite) { m.castShadow = true; m.receiveShadow = true; } return m; };
    // ground, path, hills, trees
    const grassT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6dbb4f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(40,110,40,.35)' : 'rgba(170,220,110,.3)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 3 + Math.random() * 4); } }, [30, 30]);
    const ground = new T.Mesh(new T.PlaneGeometry(260, 260), M('#ffffff', { map: grassT })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = !lite; S.add(ground);
    const dirtT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#c9a26b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${120 + Math.random() * 60},${90 + Math.random() * 40},50,.35)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, 7); g.fill(); } }, [2, 12]);
    const path = new T.Mesh(new T.PlaneGeometry(22, 90), M('#ffffff', { map: dirtT })); path.rotation.x = -Math.PI / 2; path.position.set(0, .02, -45); path.receiveShadow = !lite; S.add(path);
    [[-70, -110, 38, '#7aa56a'], [-20, -125, 30, '#8fb87a'], [40, -118, 42, '#6f9a60'], [90, -100, 30, '#88b276']].forEach(([x, z, r, c]) => { const m = new T.Mesh(new T.ConeGeometry(r, r * .9, 24), M(c)); m.position.set(x, r * .45 - 2, z); S.add(m); const cap = new T.Mesh(new T.ConeGeometry(r * .32, r * .3, 16), M('#ffffff')); cap.position.set(x, r * .9 - 2 - r * .15 + .5, z); S.add(cap); });
    const tree = (x, z, s = 1) => { const g = new T.Group(); const tr = shadow(new T.Mesh(new T.CylinderGeometry(.25 * s, .35 * s, 1.6 * s, 8), M('#7a4a26'))); tr.position.y = .8 * s; g.add(tr); [[2.2, 1.9, 2.4], [1.7, 1.7, 3.6], [1.1, 1.4, 4.6]].forEach(([r, h, y]) => { const c = shadow(new T.Mesh(new T.ConeGeometry(r * s, h * s, 10), M('#2f8a3e'))); c.position.y = y * s; g.add(c); }); g.position.set(x, 0, z); S.add(g); };
    for (let i = 0; i < (lite ? 10 : 22); i++) { const side = i % 2 ? 1 : -1; tree(side * (15 + Math.random() * 22), -8 - Math.random() * 70, .8 + Math.random() * .6); }
    // castle
    const brickT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#cdb994'; g.fillRect(0, 0, w, h); const bh = 16, bw = 32; for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) { g.fillStyle = `hsl(36,${22 + Math.random() * 10}%,${66 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2); } g.strokeStyle = 'rgba(90,70,50,.35)'; g.lineWidth = 1; for (let y = 0; y <= h; y += bh) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [6, 1.5]);
    const stone = M('#ffffff', { map: brickT });
    const castle = new T.Group(); S.add(castle);
    const wall = shadow(new T.Mesh(new T.BoxGeometry(26, 4.2, 2.2), stone)); wall.position.set(0, 2.1, 0); castle.add(wall);
    const merl = [];
    for (let x = -12.5; x <= 12.5; x += 2.1) { const m = shadow(new T.Mesh(new T.BoxGeometry(1.1, 1.1, 2.2), stone)); m.position.set(x, 4.75, 0); castle.add(m); merl.push(m); }
    const roofM = M('#c2412d'), flagCols = ['#e63946', '#2f6fe0'];
    const flags = [];
    [-13.5, 13.5].forEach((x, k) => {
      const tw = shadow(new T.Mesh(new T.CylinderGeometry(2.3, 2.6, 8, 18), stone)); tw.position.set(x, 4, 0); castle.add(tw);
      const rim = shadow(new T.Mesh(new T.CylinderGeometry(2.7, 2.7, .7, 18), stone)); rim.position.set(x, 8.2, 0); castle.add(rim);
      const roof = shadow(new T.Mesh(new T.ConeGeometry(3, 3.6, 18), roofM)); roof.position.set(x, 10.3, 0); castle.add(roof);
      const pole = new T.Mesh(new T.CylinderGeometry(.06, .06, 2.2, 6), M('#555')); pole.position.set(x, 13.1, 0); castle.add(pole);
      const fg = new T.PlaneGeometry(1.7, 1, 8, 2); const f = new T.Mesh(fg, M(flagCols[k], { side: T.DoubleSide })); f.position.set(x + .85, 13.6, 0); castle.add(f); flags.push(f);
      const win = new T.Mesh(new T.BoxGeometry(.7, 1.2, .1), M('#2b2b3a')); win.position.set(x, 5.2, -2.45); castle.add(win);
    });
    const gate = new T.Mesh(new T.BoxGeometry(3.4, 3.2, .2), M('#6b4423')); gate.position.set(0, 1.6, -1.15); castle.add(gate);
    for (let i = -1; i <= 1; i++) { const p = new T.Mesh(new T.BoxGeometry(.08, 3.1, .25), M('#3d2612')); p.position.set(i * 1.05, 1.6, -1.2); castle.add(p); }
    // cannon on the wall
    const cannon = new T.Group(); cannon.position.set(0, 5.35, -.2); castle.add(cannon);
    const cart = shadow(new T.Mesh(new T.BoxGeometry(1.6, .5, 1.4), M('#8a5a2b'))); cart.position.y = -.05; cannon.add(cart);
    [-.85, .85].forEach(x => { const wh = shadow(new T.Mesh(new T.CylinderGeometry(.42, .42, .18, 16), M('#5a3a1c'))); wh.rotation.z = Math.PI / 2; wh.position.set(x, -.1, 0); cannon.add(wh); });
    const barrelG = new T.Group(); barrelG.position.y = .35; cannon.add(barrelG);
    const barrel = shadow(new T.Mesh(new T.CylinderGeometry(.32, .45, 2.4, 16), M('#2d3440', { metalness: .6, roughness: .35 }))); barrel.rotation.x = Math.PI / 2; barrel.position.z = -.9; barrelG.add(barrel);
    const muzzle = new T.Mesh(new T.TorusGeometry(.36, .09, 8, 16), M('#1d222b', { metalness: .6, roughness: .4 })); muzzle.position.z = -2.1; barrelG.add(muzzle);
    barrelG.rotation.x = .18;
    // monsters
    const MCOL = ['#7c3aed', '#16a34a', '#db2777', '#ea580c', '#0891b2', '#65a30d'];
    const mons = [];
    function makeMonster(k) {
      const g = new T.Group(), col = MCOL[k % MCOL.length];
      const bodyM = M(col, { roughness: .55 });
      const body = shadow(new T.Mesh(new T.SphereGeometry(1, 20, 16), bodyM)); body.scale.set(1, 1.12, .95); body.position.y = 1.45; g.add(body);
      const belly = new T.Mesh(new T.SphereGeometry(.7, 16, 12), M('#fde68a', { roughness: .7 })); belly.scale.set(1, 1, .45); belly.position.set(0, 1.25, .62); g.add(belly);
      const eyes = [];
      [-.36, .36].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.3, 14, 12), M('#ffffff', { roughness: .3 })); e.position.set(x, 1.95, .72); g.add(e); const p = new T.Mesh(new T.SphereGeometry(.14, 10, 8), M('#111')); p.position.set(x, 1.95, .99); g.add(p); eyes.push(e); });
      const mouth = new T.Mesh(new T.TorusGeometry(.32, .07, 8, 16, Math.PI), M('#3b0a0a')); mouth.position.set(0, 1.45, .93); mouth.rotation.z = Math.PI; g.add(mouth);
      [-.14, .14].forEach(x => { const t = new T.Mesh(new T.ConeGeometry(.07, .17, 6), M('#fff')); t.position.set(x, 1.5, .96); t.rotation.x = Math.PI; g.add(t); });
      [-.55, .55].forEach(x => { const h = new T.Mesh(new T.ConeGeometry(.17, .6, 10), M('#fef3c7')); h.position.set(x, 2.55, 0); h.rotation.z = -x * .7; g.add(h); });
      const legs = [-.45, .45].map(x => { const l = shadow(new T.Mesh(new T.CylinderGeometry(.2, .24, .8, 8), bodyM)); l.position.set(x, .4, 0); g.add(l); return l; });
      const arms = [-1, 1].map(s => { const a = new T.Mesh(new T.SphereGeometry(.28, 10, 8), bodyM); a.position.set(s * 1.0, 1.4, .25); g.add(a); return a; });
      g.scale.setScalar(1.15);
      return { g, body, legs, arms, eyes, ph: Math.random() * 6, z: -60, x: 0, sp: 1, state: 'walk', t: 0 };
    }
    const LANES = [-6.5, -2.2, 2.2, 6.5];
    function spawn(k, z) { const m = makeMonster(k); m.x = LANES[k % 4] + (Math.random() - .5) * 1.4; m.z = z; m.g.position.set(m.x, 0, m.z); m.g.rotation.y = 0; S.add(m.g); mons.push(m); return m; }
    for (let k = 0; k < 4; k++) spawn(k, -38 - k * 9);
    let spawnK = 4;
    // effects
    const fx = [];
    function puff(pos, col, n, sp, life, size) { for (let i = 0; i < n; i++) { const p = new T.Mesh(new T.SphereGeometry(size * (.5 + Math.random()), 8, 6), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .95 })); p.position.copy(pos); const v = new T.Vector3((Math.random() - .5) * sp, Math.random() * sp * .9, (Math.random() - .5) * sp); S.add(p); fx.push({ m: p, v, life, t: 0, g: -9 }); } }
    function debris(pos, n) { for (let i = 0; i < n; i++) { const b = shadow(new T.Mesh(new T.BoxGeometry(.5, .35, .4), stone)); b.position.copy(pos); const v = new T.Vector3((Math.random() - .5) * 8, 4 + Math.random() * 5, -2 - Math.random() * 5); S.add(b); fx.push({ m: b, v, life: 1.8, t: 0, g: -14, spin: new T.Vector3(Math.random() * 8, Math.random() * 8, 0), solid: 1 }); } }
    let shake = 0, aimX = 0;
    function banner(big, small, col) { const d = document.createElement('div'); d.className = 'fb-ban'; d.style.setProperty('--c', col); d.innerHTML = `<b>${esc(big)}</b>${small ? `<small>${esc(small)}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 3300); }
    const front = () => mons.filter(m => m.state === 'walk').sort((a, b) => b.z - a.z)[0];
    let ball = null, push = 0, rush = 0;
    function fire() {
      const tg = front(); if (!tg) return;
      tg.state = 'target'; aimX = Math.atan2(-(tg.x), -(tg.z - 0)) ;
      const from = new T.Vector3(0, 6, -2.4), to = new T.Vector3(tg.x, 1.6, tg.z + 1);
      const b = new T.Mesh(new T.SphereGeometry(.38, 14, 10), M('#1f2937', { metalness: .5, roughness: .4 })); b.position.copy(from); S.add(b);
      ball = { m: b, from, to, t: 0, dur: .95, tg };
      puff(from.clone(), '#ffffff', lite ? 6 : 14, 3, .9, .35); puff(from.clone(), '#ffb020', 6, 2, .35, .3);
      barrelG.position.z = .45; FX.noise(.5, 160, .7, .5, 0, .01); SFX.tone(70, 0, .35, .25, 'sawtooth');
    }
    function explode(tg) {
      const p = new T.Vector3(tg.x, 1.6, tg.z);
      puff(p, '#ffb020', lite ? 10 : 22, 9, .8, .45); puff(p, '#ff4d2e', lite ? 6 : 12, 7, .7, .4); puff(p.clone().add(new T.Vector3(0, 1, 0)), '#6b7280', lite ? 6 : 14, 4, 1.4, .6);
      tg.state = 'die'; tg.t = 0; shake = .35; FX.noise(.9, 120, .6, .6, 0, .01); FX.cheer(1.1, .22);
    }
    function attack() {
      const tg = front(); if (!tg) return null; tg.state = 'charge'; tg.t = 0; rush = 0; return tg;
    }
    let raf = 0, last = performance.now(), dead = false, ended = null, tAll = 0;
    const shown = { me: 0, op: 0 }, want = { me: 0, op: 0 };
    function loop(now) {
      if (dead) return; raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now; tAll += dt;
      // flags wave
      flags.forEach((f, k) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .85; p.setZ(i, Math.sin(tAll * 5 + x * 3 + k) * .12 * x); } p.needsUpdate = true; });
      // monsters
      const minZ = -12 + push * 0;
      mons.forEach(m => {
        m.ph += dt * (m.state === 'charge' ? 14 : 6);
        if (m.state === 'walk' || m.state === 'target') {
          const sp = (.9 + rush * 2.2) * (m.state === 'target' ? .3 : 1);
          if (push > 0) m.z -= push * dt * 6; else if (m.z < minZ) m.z += sp * dt;
          m.z = Math.min(m.z, minZ);
          m.legs[0].rotation.x = Math.sin(m.ph) * .6; m.legs[1].rotation.x = -Math.sin(m.ph) * .6; m.body.position.y = 1.45 + Math.abs(Math.sin(m.ph)) * .12; m.arms.forEach((a, i) => a.position.y = 1.4 + Math.sin(m.ph + i * 3) * .15);
          m.g.rotation.z = Math.sin(m.ph * .5) * .05;
        } else if (m.state === 'charge') {
          m.t += dt; m.z += dt * 16; m.legs[0].rotation.x = Math.sin(m.ph) * .9; m.legs[1].rotation.x = -Math.sin(m.ph) * .9;
          if (m.z >= -2.2) { m.state = 'bounce'; m.t = 0; shake = .55; debris(new T.Vector3(m.x, 3, -1.3), lite ? 5 : 10); puff(new T.Vector3(m.x, 2, -1.5), '#a8a29e', lite ? 6 : 14, 5, 1, .5); FX.noise(.7, 90, .6, .6, 0, .01); FX.aww(); const mi = merl.reduce((b, q) => Math.abs(q.position.x - m.x) < Math.abs(b.position.x - m.x) ? q : b, merl[0]); if (mi.visible) { mi.visible = false; setTimeout(() => mi.visible = true, 6000); } shown.op = want.op; banner(TR('الوحش ضرب الأسوار! 🧱', 'The monster hit the wall! 🧱'), '', '#ef4444'); }
        } else if (m.state === 'bounce') {
          m.t += dt; m.z -= dt * 30 * Math.max(0, 1 - m.t); m.g.position.y = Math.sin(Math.min(1, m.t) * Math.PI) * 2.5; m.g.rotation.x = -m.t * 2;
          if (m.t > 1.1) { m.state = 'gone'; }
        } else if (m.state === 'die') {
          m.t += dt; const k = Math.max(0, 1 - m.t / .55); m.g.scale.setScalar(1.15 * k + .001); m.g.rotation.y += dt * 14; m.g.position.y = m.t * 3;
          if (m.t > .6) m.state = 'gone';
        } else if (m.state === 'dance') { m.t += dt; m.g.position.y = Math.abs(Math.sin(m.t * 8)) * .8; m.g.rotation.y = Math.sin(m.t * 4) * .8; }
        m.g.position.x = m.x; m.g.position.z = m.z;
      });
      for (let i = mons.length - 1; i >= 0; i--) if (mons[i].state === 'gone') { S.remove(mons[i].g); mons.splice(i, 1); if (!ended) setTimeout(() => { if (!dead && !ended) spawn(spawnK++, -62 - Math.random() * 6); }, 700); }
      push = Math.max(0, push - dt * 1.5); rush = Math.max(0, rush - dt * .25);
      // ball
      if (ball) { ball.t += dt / ball.dur; const k = Math.min(1, ball.t); ball.m.position.lerpVectors(ball.from, ball.to, k); ball.m.position.y += Math.sin(k * Math.PI) * 7; if (k >= 1) { S.remove(ball.m); explode(ball.tg); shown.me = want.me; banner(TR('إصابة مباشرة! 💥', 'Direct hit! 💥'), '', '#f59e0b'); ball = null; } }
      barrelG.position.z += (0 - barrelG.position.z) * Math.min(1, dt * 6);
      const tg = front(); const ay = tg ? Math.atan2(-tg.x, -tg.z) * -1 : 0; cannon.rotation.y += ((tg ? -Math.atan2(tg.x, -tg.z) : 0) - cannon.rotation.y) * Math.min(1, dt * 4);
      // fx
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.v.y += f.g * dt * (f.solid ? 1 : .3); f.m.position.addScaledVector(f.v, dt); if (f.spin) { f.m.rotation.x += f.spin.x * dt; f.m.rotation.y += f.spin.y * dt; } if (f.m.position.y < .15 && f.solid) { f.m.position.y = .15; f.v.set(0, 0, 0); } if (!f.solid) { f.m.material.opacity = Math.max(0, .95 * (1 - f.t / f.life)); f.m.scale.multiplyScalar(1 + dt * 1.4); } if (f.t > f.life + (f.solid ? 1.5 : 0)) { S.remove(f.m); fx.splice(i, 1); } }
      // camera
      shake = Math.max(0, shake - dt * 1.2);
      C.position.set(CAM.x + Math.sin(tAll * .35) * .8 + (Math.random() - .5) * shake, CAM.y + (Math.random() - .5) * shake, CAM.z);
      C.lookAt(LOOK);
      R.render(S, C);
    }
    raf = requestAnimationFrame(loop);
    const fit = () => { R.setSize(W(), H()); C.aspect = W() / H(); C.fov = C.aspect < .8 ? 64 : C.aspect < 1.2 ? 56 : 50; CAM.z = C.aspect < .8 ? 17 : 14; C.updateProjectionMatrix(); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(host);
    return {
      answer(ok) { if (ok) { push = 1; SFX.tone(660, 0, .12, .08); } else { rush = Math.min(1, rush + .6); SFX.tone(180, 0, .2, .08, 'triangle'); } },
      fire() { want.me++; fire(); },
      attack() { want.op++; attack(); },
      shown: () => ({ ...shown }),
      final(res) {
        const win = res === true || res === 'w';
        ended = win ? 'win' : 'lose';
        if (res === 'd') { ended = 'draw'; banner(TR('صمدت القلعة! 🛡️', 'The castle held! 🛡️'), '', '#0ea5e9'); FX.cheer(1, .2); return; }
        if (win) { banner(TR('حميت القلعة! 🏰', 'Castle saved! 🏰'), '', '#16a34a'); FX.fanfare(); SFX.applause(); mons.forEach(m => { if (m.state === 'walk') { m.state = 'die'; m.t = 0; } }); let n = 0; const iv = setInterval(() => { if (dead || n++ > 7) return clearInterval(iv); puff(new T.Vector3((Math.random() - .5) * 26, 14 + Math.random() * 5, -6 - Math.random() * 10), ['#f43f5e', '#facc15', '#22c55e', '#3b82f6'][n % 4], lite ? 10 : 22, 10, 1.2, .25); SFX.tone(900 + Math.random() * 500, 0, .15, .06); }, 280); }
        else { banner(TR('الوحوش انتصرت هذه المرة', 'The monsters won this time'), '', '#7c3aed'); FX.aww(); mons.forEach(m => { if (m.state === 'walk') { m.state = 'dance'; m.t = Math.random(); } }); }
      },
      stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); }
    };
  }

  /* 🏀 3D basketball challenge (Mawhiba Test original): one hoop per answer; aim, time the power bar, shoot */
  function hoopsEngine(host, opt) {
    const T = THREE, lite = !!opt.lite;
    const W = () => host.clientWidth || 600, H = () => host.clientHeight || 400;
    const R = new T.WebGLRenderer({ antialias: !lite, alpha: false, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2)); R.setSize(W(), H());
    if (!lite) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; }
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    host.appendChild(R.domElement);
    const S = new T.Scene(); S.background = new T.Color('#141a33'); S.fog = new T.Fog('#141a33', 30, 70);
    const C = new T.PerspectiveCamera(55, W() / H(), .1, 200);
    const CAM = new T.Vector3(0, 2.9, 5.2), LOOK = new T.Vector3(0, 3, -9);
    const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, metalness: 0 }, o));
    const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
    const sh = m => { if (!lite) { m.castShadow = true; m.receiveShadow = true; } return m; };
    const HZ = -9, RIM_Y = 3.05, RIM_R = .34;
    // lights
    S.add(new T.HemisphereLight('#dfe8ff', '#3b2a1a', .75));
    const key = new T.DirectionalLight('#fff6e0', 1.1); key.position.set(4, 16, 8); S.add(key);
    if (!lite) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const c = key.shadow.camera; c.left = -16; c.right = 16; c.top = 16; c.bottom = -16; c.far = 50; key.shadow.bias = -.0005; }
    const fill = new T.PointLight('#8fb4ff', .6, 40); fill.position.set(-8, 8, 2); S.add(fill);
    // wooden court
    const woodT = tex(512, 512, (g, w, h) => {
      const ph = 32; for (let y = 0; y < h; y += ph) { let x = -((y / ph) % 3) * 70; while (x < w) { const L = 120 + Math.random() * 140; g.fillStyle = `hsl(${30 + Math.random() * 6},${55 + Math.random() * 10}%,${52 + Math.random() * 10}%)`; g.fillRect(x, y, L, ph); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(120,70,30,.12)'; g.beginPath(); const yy = y + Math.random() * ph; g.moveTo(x, yy); g.bezierCurveTo(x + L * .3, yy + 3, x + L * .6, yy - 3, x + L, yy); g.stroke(); } g.fillStyle = 'rgba(70,40,15,.45)'; g.fillRect(x + L - 1, y, 1.5, ph); x += L; } g.fillStyle = 'rgba(70,40,15,.4)'; g.fillRect(0, y, w, 1.5); }
    }, [5, 5]);
    const floorM = M('#ffffff', { map: woodT, roughness: .32, metalness: .05 });
    const floor = new T.Mesh(new T.PlaneGeometry(44, 40), floorM); floor.rotation.x = -Math.PI / 2; floor.position.z = -6; floor.receiveShadow = !lite; S.add(floor);
    // painted lines + centre logo
    const paint = tex(1024, 1024, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 9;
      g.fillStyle = 'rgba(37,99,235,.55)'; g.fillRect(0, 0, w, 300); g.strokeRect(6, 6, w - 12, h - 12);
      g.beginPath(); g.moveTo(0, 300); g.lineTo(w, 300); g.stroke();
      g.beginPath(); g.arc(w / 2, 300, 520, .05 * Math.PI, .95 * Math.PI); g.stroke();
      g.beginPath(); g.arc(w / 2, 860, 120, 0, 7); g.fillStyle = 'rgba(234,88,12,.55)'; g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '900 64px Tahoma,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🏀', w / 2, 860);
    });
    const lines = new T.Mesh(new T.PlaneGeometry(24, 24), new T.MeshStandardMaterial({ map: paint, transparent: true, roughness: .35, depthWrite: false }));
    lines.rotation.x = -Math.PI / 2; lines.position.set(0, .01, -3.2); lines.receiveShadow = !lite; S.add(lines);
    // stands + crowd behind the hoops
    const standM = M('#26304f', { roughness: .9 });
    for (let r = 0; r < 7; r++) { const st = new T.Mesh(new T.BoxGeometry(46, .7, 1.4), standM); st.position.set(0, .35 + r * .7, -16 - r * 1.4); S.add(st); }
    [-1, 1].forEach(sd => { for (let r = 0; r < 6; r++) { const st = new T.Mesh(new T.BoxGeometry(1.4, .7, 22), standM); st.position.set(sd * (17 + r * 1.4), .35 + r * .7, -6); S.add(st); } });
    const wallT = tex(512, 64, (g, w, h) => { const cs = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b']; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.fillRect(i * 64, 0, 64, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 26px Tahoma'; g.textAlign = 'center'; g.fillText(['موهبة', '★', 'MAWHIBA', '🏀'][i % 4], i * 64 + 32, 42); } }, [3, 1]);
    const ad = new T.Mesh(new T.BoxGeometry(46, 1, .3), M('#ffffff', { map: wallT, emissive: '#ffffff', emissiveMap: wallT, emissiveIntensity: .35 })); ad.position.set(0, .5, -14.9); S.add(ad);
    const nCrowd = lite ? 160 : 420, fans = new T.InstancedMesh(new T.CylinderGeometry(.2, .26, .8, 8), M('#ffffff', { roughness: .8 }), nCrowd);
    const fanD = [], dm = new T.Object3D(), fanCols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f97316', '#a855f7', '#ffffff', '#0ea5e9', '#f472b6'];
    for (let i = 0; i < nCrowd; i++) {
      let x, y, z; const side = i % 5;
      if (side < 3) { const r = (Math.random() * 7) | 0; x = (Math.random() - .5) * 44; y = .7 + r * .7 + .55; z = -16 - r * 1.4; }
      else { const sd = side === 3 ? -1 : 1, r = (Math.random() * 6) | 0; x = sd * (17 + r * 1.4); y = .7 + r * .7 + .55; z = -16 + Math.random() * 20; }
      fanD.push({ x, y, z, ph: Math.random() * 7, sp: 4 + Math.random() * 4 }); dm.position.set(x, y, z); dm.updateMatrix(); fans.setMatrixAt(i, dm.matrix); fans.setColorAt(i, new T.Color(fanCols[(Math.random() * fanCols.length) | 0]));
    }
    S.add(fans);
    const heads = new T.InstancedMesh(new T.SphereGeometry(.17, 8, 6), M('#e0ac69', { roughness: .8 }), nCrowd); const skins = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
    for (let i = 0; i < nCrowd; i++) heads.setColorAt(i, new T.Color(skins[i % 5])); S.add(heads);
    // roof lights + light beams
    for (let i = -2; i <= 2; i++) { const l = new T.Mesh(new T.BoxGeometry(1.6, .2, .6), M('#ffffff', { emissive: '#fff8e1', emissiveIntensity: 1.4 })); l.position.set(i * 6, 15, -6); S.add(l); if (!lite) { const b = new T.Mesh(new T.ConeGeometry(3.2, 15, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: .045, depthWrite: false, side: T.DoubleSide })); b.position.set(i * 6, 7.5, -6); S.add(b); } }
    // jumbotron
    const jc = document.createElement('canvas'); jc.width = 512; jc.height = 160; const jt = new T.CanvasTexture(jc); jt.encoding = T.sRGBEncoding;
    const jumbo = new T.Group(); jumbo.position.set(0, 10.2, -12); S.add(jumbo);
    jumbo.add(new T.Mesh(new T.BoxGeometry(7.4, 2.5, .5), M('#111827', { metalness: .4, roughness: .4 })));
    const scr = new T.Mesh(new T.PlaneGeometry(7, 2.2), new T.MeshBasicMaterial({ map: jt })); scr.position.z = .26; jumbo.add(scr);
    [-2.6, 2.6].forEach(x => { const c = new T.Mesh(new T.CylinderGeometry(.04, .04, 6, 6), M('#555')); c.position.set(x, 4.2, 0); jumbo.add(c); });
    let sc = { me: 0, op: 0, msg: '' };
    const jDraw = () => { const g = jc.getContext('2d'); g.fillStyle = '#05070f'; g.fillRect(0, 0, 512, 160); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ef4444'; g.font = '900 34px Tahoma'; g.fillText(TR('أنت', 'YOU'), 90, 40); g.fillStyle = '#60a5fa'; g.fillText(TR('الخصم', 'RIVALS'), 422, 40); g.fillStyle = '#fde047'; g.font = '900 86px Tahoma'; g.fillText(String(sc.me), 90, 108); g.fillText(String(sc.op), 422, 108); g.fillStyle = '#fff'; g.font = '900 30px Tahoma'; g.fillText(sc.msg || '🏀', 256, 80); jt.needsUpdate = true; };
    jDraw();
    // hoops
    const netT = tex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 64, h); g.stroke(); g.beginPath(); g.moveTo(i * 16 + 64, 0); g.lineTo(i * 16, h); g.stroke(); } }, [3, 1]);
    const boardTex = (L, col) => tex(256, 170, (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = col; g.strokeRect(6, 6, w - 12, h - 12); g.lineWidth = 7; g.strokeRect(w / 2 - 44, h - 92, 88, 70); g.fillStyle = col; g.beginPath(); g.arc(w / 2, 56, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 54px Tahoma,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L, w / 2, 58); });
    let hoops = [];
    function makeHoop(L, col) {
      const g = new T.Group();
      const base = sh(new T.Mesh(new T.BoxGeometry(1, .5, 1.4), M(col, { roughness: .5 }))); base.position.set(0, .25, -1.9); g.add(base);
      const pole = sh(new T.Mesh(new T.CylinderGeometry(.09, .11, 4.1, 10), M('#9ca3af', { metalness: .6, roughness: .35 }))); pole.position.set(0, 2.3, -1.9); g.add(pole);
      const arm = sh(new T.Mesh(new T.BoxGeometry(.14, .14, 1.4), M('#9ca3af', { metalness: .6, roughness: .35 }))); arm.position.set(0, 3.7, -1.25); g.add(arm);
      const bt = boardTex(L, col), bm = new T.MeshStandardMaterial({ map: bt, roughness: .15, metalness: .1, transparent: true, opacity: .96, emissive: '#000000' });
      const board = sh(new T.Mesh(new T.BoxGeometry(1.9, 1.26, .05), bm)); board.position.set(0, 3.6, -.55); g.add(board);
      const rimM = M('#f97316', { metalness: .5, roughness: .3, emissive: '#000000' });
      const rim = sh(new T.Mesh(new T.TorusGeometry(RIM_R, .028, 10, 32), rimM)); rim.rotation.x = Math.PI / 2; rim.position.set(0, RIM_Y, 0); g.add(rim);
      const brace = new T.Mesh(new T.BoxGeometry(.12, .05, .2), rimM); brace.position.set(0, RIM_Y, -.44); g.add(brace);
      const net = new T.Mesh(new T.CylinderGeometry(RIM_R, RIM_R * .6, .55, 16, 1, true), new T.MeshBasicMaterial({ map: netT, transparent: true, alphaTest: .3, side: T.DoubleSide })); net.position.set(0, RIM_Y - .28, 0); g.add(net);
      const glow = new T.Mesh(new T.RingGeometry(.9, 1.25, 40), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(0, .03, .9); g.add(glow);
      S.add(g); return { g, rim, rimM, board, bm, net, glow, col, pulse: 0, flash: 0, flashC: new T.Color('#22c55e'), swish: 0 };
    }
    let aimK = -1, nH = 0;
    function layout() {
      const port = C.aspect < .8, sp = nH > 3 ? (port ? 2.7 : 3.3) : (port ? 3 : 3.8);
      hoops.forEach((h, i) => { const k = (i - (nH - 1) / 2) * (opt.rtl ? -1 : 1); h.g.position.set(k * sp, 0, HZ - Math.abs(k) * .35); h.g.rotation.y = -Math.atan2(h.g.position.x, -(h.g.position.z - CAM.z)) * .6; });
      const wd = (nH - 1) * sp + 2.4, D = CAM.z - HZ, need = 2 * Math.atan(Math.tan(Math.atan((wd / 2) / D)) / C.aspect) * 180 / Math.PI;
      C.fov = Math.max(44, Math.min(86, need + 4)); C.updateProjectionMatrix();
    }
    function setRound(n, lets, cols) {
      hoops.forEach(h => { S.remove(h.g); h.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map && o.material.map !== netT) o.material.map.dispose(); }); });
      nH = n; hoops = []; for (let i = 0; i < n; i++) hoops.push(makeHoop(lets[i] || String(i + 1), cols[i % cols.length]));
      aimK = -1; layout(); resetBall();
    }
    // ball
    const ballT = tex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f08a3a'); gr.addColorStop(1, '#d4621c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(90,30,0,.18)'; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } g.strokeStyle = '#1a0d05'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); [w / 4, w * 3 / 4].forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }); g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, h / 2 + Math.sin(x / w * Math.PI * 2) * h * .38); g.stroke(); });
    const ballM = M('#ffffff', { map: ballT, roughness: .55, emissive: '#ff4d00', emissiveIntensity: 0 });
    const ball = sh(new T.Mesh(new T.SphereGeometry(.24, 32, 20), ballM)); S.add(ball);
    const bShadow = new T.Mesh(new T.CircleGeometry(.26, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .35, depthWrite: false })); bShadow.rotation.x = -Math.PI / 2; S.add(bShadow);
    const HAND = new T.Vector3(0, 2.3, 1.4);
    let fly = null, phys = null, held = true, hold = 0, onFire = false;
    function resetBall() { fly = null; phys = null; held = true; ball.position.copy(HAND); ball.scale.setScalar(1); }
    // aim guide (dotted arc)
    const dotsN = 18, dots = new T.InstancedMesh(new T.SphereGeometry(.05, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }), dotsN); dots.visible = false; S.add(dots);
    const rimPos = k => { const h = hoops[k]; return h ? new T.Vector3(h.g.position.x, RIM_Y + .02, h.g.position.z) : new T.Vector3(0, RIM_Y, HZ); };
    const arcAt = (a, b, apex, u, out) => out.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + apex * 4 * u * (1 - u), a.z + (b.z - a.z) * u);
    function drawDots(k) { if (k < 0) { dots.visible = false; return; } const a = ball.position.clone(), b = rimPos(k), v = new T.Vector3(); for (let i = 0; i < dotsN; i++) { arcAt(a, b, 2.4, (i + 1) / (dotsN + 4), v); dm.position.copy(v); dm.scale.setScalar(1 - i / dotsN * .5); dm.updateMatrix(); dots.setMatrixAt(i, dm.matrix); } dots.instanceMatrix.needsUpdate = true; dots.visible = true; }
    // particles
    const fx = []; const pGeo = new T.BoxGeometry(.12, .12, .02);
    function confetti(p, n, cols) { for (let i = 0; i < n; i++) { const m = new T.Mesh(pGeo, new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide })); m.position.copy(p); S.add(m); fx.push({ m, v: new T.Vector3((Math.random() - .5) * 6, 3 + Math.random() * 5, (Math.random() - .5) * 4 + 1), s: new T.Vector3(Math.random() * 9, Math.random() * 9, 0), t: 0, life: 1.8 + Math.random() }); } }
    const flameM = new T.MeshBasicMaterial({ color: '#ff8a00', transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending }), flameG = new T.SphereGeometry(.16, 8, 6);
    function flame() { const m = new T.Mesh(flameG, flameM.clone()); m.position.copy(ball.position); S.add(m); fx.push({ m, v: new T.Vector3((Math.random() - .5) * .6, 1 + Math.random(), (Math.random() - .5) * .6), t: 0, life: .45, fade: true }); }
    // sounds
    const crowd = (() => { try { return sndBed('stadium', .22); } catch (e) { return null; } })(); ['cheer', 'applause'].forEach(n => { try { sndLoad(n); } catch (e) { } });
    const sBounce = (v = .2) => SFX.tone(105, 0, .12, v, 'sine');
    const sRim = () => { SFX.tone(1480, 0, .16, .06, 'square'); SFX.tone(2210, 0, .1, .04, 'triangle'); };
    const sSwish = () => FX.noise(.32, 3200, .7, .22, 0, .02);
    const roar = (v, d) => { if (!crowd) return; crowd.set(.22 + v, .25); clearTimeout(roar.t); roar.t = setTimeout(() => crowd.set(.22, 1.5), d * 1000); };
    function cheer(big) { roar(big ? .9 : .5, big ? 3 : 1.8); if (!sndPlay('cheer', big ? .7 : .45, { off: Math.random() * 3, dur: big ? 3.2 : 2, fin: .1, fout: .9 })) FX.cheer(big ? 2 : 1.2, .3); }
    // shooting
    let resolveShot = null;
    function shoot(k, kind) {
      return new Promise(done => {
        if (!hoops[k]) return done(kind);
        aimK = k; drawDots(-1); held = false; const a = ball.position.clone(), r = rimPos(k);
        let b = r.clone(); if (kind === 'short') b.add(new T.Vector3(0, .05, RIM_R + .02).applyAxisAngle(new T.Vector3(0, 1, 0), hoops[k].g.rotation.y)); else if (kind === 'long') b.add(new T.Vector3(0, .62, -.46).applyAxisAngle(new T.Vector3(0, 1, 0), hoops[k].g.rotation.y));
        fly = { a, b, k, kind, u: 0, dur: .95 + a.distanceTo(b) * .018, apex: kind === 'long' ? 2.2 : 2.6 };
        resolveShot = done; SFX.tone(220, 0, .08, .05, 'triangle');
      });
    }
    function endFly() {
      const f = fly; fly = null; const h = hoops[f.k];
      if (f.kind === 'in') { sSwish(); h.swish = 1; phys = { v: new T.Vector3(0, -2.6, 0), t: 0, thru: h, bounces: 0 }; }
      else if (f.kind === 'short') { sRim(); h.flash = .4; h.flashC.set('#f97316'); phys = { v: new T.Vector3((Math.random() - .5) * 1.6, 2.2, 2.6), t: 0, bounces: 0 }; FX.aww && setTimeout(() => FX.aww(), 250); roar(.25, 1.2); }
      else { SFX.tone(300, 0, .1, .1, 'square'); sRim(); phys = { v: new T.Vector3((Math.random() < .5 ? -1 : 1) * (.8 + Math.random()), 1.2, 2.2), t: 0, bounces: 0 }; roar(.25, 1.2); }
      const done = resolveShot; resolveShot = null; setTimeout(() => done && done(f.kind), f.kind === 'in' ? 420 : 900);
    }
    // loop
    let raf = 0, dead = false, t0 = performance.now(), tAll = 0, ended = '', shake = 0, fireT = 0;
    const V = new T.Vector3();
    function loop() {
      if (dead) return; raf = requestAnimationFrame(loop);
      const n = performance.now(), dt = Math.min(.05, (n - t0) / 1000); t0 = n; tAll += dt; if (document.hidden) return;
      // crowd bob
      const ex = ended === 'win' ? 1 : 0;
      for (let i = 0; i < nCrowd; i += lite ? 2 : 1) { const f = fanD[i]; const jump = Math.max(0, Math.sin(tAll * f.sp + f.ph)) * (.05 + hold * .35 + ex * .4); dm.position.set(f.x, f.y + jump, f.z); dm.scale.setScalar(1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); fans.setMatrixAt(i, dm.matrix); dm.position.y += .58; dm.updateMatrix(); heads.setMatrixAt(i, dm.matrix); }
      fans.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true; hold = Math.max(0, hold - dt * .5);
      // hoops
      hoops.forEach((h, i) => {
        const on = i === aimK && held; h.pulse += dt * 5;
        h.glow.material.opacity += ((on ? .55 + Math.sin(h.pulse) * .2 : 0) - h.glow.material.opacity) * Math.min(1, dt * 8);
        if (h.flash > 0) { h.flash -= dt; h.bm.emissive.copy(h.flashC).multiplyScalar(Math.max(0, h.flash) * 1.4); h.rimM.emissive.copy(h.flashC).multiplyScalar(Math.max(0, h.flash)); } else { h.bm.emissive.set(on ? '#333333' : '#000000'); h.rimM.emissive.set('#000000'); }
        if (h.swish > 0) { h.swish = Math.max(0, h.swish - dt * 2.4); h.net.scale.set(1 - h.swish * .25, 1 + h.swish * .55, 1 - h.swish * .25); h.net.position.y = RIM_Y - .28 - h.swish * .14; }
      });
      // ball
      if (held) { ball.position.set(HAND.x, HAND.y + Math.abs(Math.sin(tAll * 3.2)) * .12, HAND.z); ball.rotation.x -= dt * 2; if (aimK >= 0) drawDots(aimK); }
      else if (fly) { fly.u += dt / fly.dur; const u = Math.min(1, fly.u); arcAt(fly.a, fly.b, fly.apex, u, ball.position); ball.rotation.x -= dt * 9; ball.scale.setScalar(1); if (onFire && Math.random() < .8) flame(); if (u >= 1) endFly(); }
      else if (phys) {
        phys.t += dt; phys.v.y -= 9.8 * dt; if (phys.thru && phys.t < .25) { phys.v.x *= .9; phys.v.z *= .9; }
        ball.position.addScaledVector(phys.v, dt); ball.rotation.x -= dt * 6;
        if (ball.position.y < .24) { ball.position.y = .24; if (phys.v.y < -1) { sBounce(Math.min(.25, -phys.v.y * .03)); phys.bounces++; } phys.v.y = -phys.v.y * .62; phys.v.x *= .8; phys.v.z = phys.v.z * .8 + (phys.thru ? .5 : 0); }
        if (phys.t > 2.2) { ball.scale.setScalar(Math.max(.01, 1 - (phys.t - 2.2) * 3)); }
        if (phys.t > 2.55) resetBall();
      }
      bShadow.position.set(ball.position.x, .02, ball.position.z); bShadow.material.opacity = Math.max(.05, .4 - ball.position.y * .06);
      if (onFire) { ballM.emissiveIntensity = .35 + Math.sin(tAll * 12) * .15; fireT += dt; if (held && fireT > .06) { fireT = 0; flame(); } } else ballM.emissiveIntensity = 0;
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.fade) { f.m.position.addScaledVector(f.v, dt); f.m.scale.multiplyScalar(1 - dt * 2.2); f.m.material.opacity = Math.max(0, .8 * (1 - f.t / f.life)); } else { f.v.y -= 6 * dt; f.v.multiplyScalar(1 - dt * .8); f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.s.x * dt; f.m.rotation.y += f.s.y * dt; } if (f.t > f.life) { S.remove(f.m); f.m.material.dispose(); fx.splice(i, 1); } }
      shake = Math.max(0, shake - dt * 1.5);
      C.position.set(CAM.x + Math.sin(tAll * .3) * .25 + (Math.random() - .5) * shake, CAM.y + Math.sin(tAll * .5) * .05 + (Math.random() - .5) * shake, CAM.z);
      C.lookAt(LOOK); R.render(S, C);
    }
    raf = requestAnimationFrame(loop);
    const fit = () => { R.setSize(W(), H()); C.aspect = W() / H(); if (C.aspect < .8) { CAM.set(0, 2.9, 6.2); LOOK.set(0, 3.05, -9); } else { CAM.set(0, 2.9, 5.2); LOOK.set(0, 3, -9); } layout(); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(host);
    return {
      round(n, lets, cols) { setRound(n, lets, cols); },
      aim(k) { if (!held || !hoops[k]) return; aimK = k; SFX.tone(520 + k * 80, 0, .06, .05, 'triangle'); },
      shoot,
      fire(on) { onFire = !!on; },
      score(me, op, msg) { sc = { me, op, msg: msg || '' }; jDraw(); },
      result(k, ok) {
        const h = hoops[k]; if (!h) return; h.flash = 1.2; h.flashC.set(ok ? '#22c55e' : '#ef4444');
        if (ok) { cheer(onFire); hold = 1; confetti(rimPos(k).add(new T.Vector3(0, .4, .3)), lite ? 24 : 60, ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#ffffff']); SFX.tone(784, .05, .3, .08); SFX.tone(1046, .15, .4, .08); }
        else { FX.aww(); roar(.15, 1.2); shake = .12; }
      },
      final(res) {
        ended = res === 'w' || res === true ? 'win' : res === 'd' ? 'draw' : 'lose';
        if (ended === 'win') { FX.fanfare(); if (!sndPlay('applause', .6, { fin: .3 })) SFX.applause(); cheer(true); let i = 0; const iv = setInterval(() => { if (dead || i++ > 8) return clearInterval(iv); confetti(new T.Vector3((Math.random() - .5) * 14, 7 + Math.random() * 3, -6 - Math.random() * 4), lite ? 18 : 40, ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#ffffff']); }, 300); }
        else if (ended === 'draw') cheer(false); else FX.aww();
      },
      stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(roar.t); try { crowd && crowd.stop(); } catch (e) { } try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); }
    };
  }

  /* 🗺️ 3D treasure maze (Mawhiba Test original): an ancient-ruins maze drawn under the game's own HTML layer.
     The camera is orthographic and tilted, so arena pixels map exactly onto the maze floor. */
  function mazeEngine(opt) {
    const T = THREE, lite = !!opt.lite, A = .62, cosA = Math.cos(A), sinA = Math.sin(A);
    const R = new T.WebGLRenderer({ antialias: !lite, alpha: false, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2));
    if (!lite) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; }
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    const cv = R.domElement; cv.className = 'mz-3d';
    const S = new T.Scene(); S.background = new T.Color('#1a2b1f');
    const C = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200);
    const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, o));
    const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
    const sh = (m, cast = true) => { if (!lite) { m.castShadow = cast; m.receiveShadow = true; } return m; };
    S.add(new T.HemisphereLight('#fff4dc', '#2d3a22', .55));
    const sun = new T.DirectionalLight('#ffe9c4', 1.05); S.add(sun); S.add(sun.target);
    if (!lite) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; }
    const floorT = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#5e4a30'; g.fillRect(0, 0, w, h);
      const tiles = [[0, 0, 128, 128], [128, 0, 128, 128], [0, 128, 128, 128], [128, 128, 128, 128]];
      tiles.forEach(([x, y, tw, th]) => { g.fillStyle = `hsl(${32 + Math.random() * 8},${28 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; g.fillRect(x + 3, y + 3, tw - 6, th - 6); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '60,40,20' : '255,240,210'},${Math.random() * .12})`; g.fillRect(x + Math.random() * tw, y + Math.random() * th, 2 + Math.random() * 4, 2 + Math.random() * 4); } });
      g.strokeStyle = 'rgba(70,50,25,.55)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, h); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke();
      g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 40); g.lineTo(60, 70); g.lineTo(55, 100); g.stroke();
    });
    floorT.wrapS = floorT.wrapT = T.RepeatWrapping;
    const stoneT = tex(256, 128, (g, w, h) => {
      g.fillStyle = '#3b2c1c'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32; g.fillStyle = `hsl(${26 + Math.random() * 10},${30 + Math.random() * 12}%,${30 + Math.random() * 10}%)`; g.fillRect(x + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x + 2, y + 2, 60, 4); g.fillStyle = 'rgba(40,25,10,.25)'; g.fillRect(x + 2, y + 26, 60, 4); }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,110,40,${Math.random() * .35})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .5, 3 + Math.random() * 7, 0, 7); g.fill(); }
    });
    const wallM = M('#ffffff', { map: stoneT, roughness: .9 });
    const mossM = M('#2c5a12', { roughness: 1 });
    const pillarM = M('#d9c29a', { map: stoneT, roughness: .85 });
    const goldM = M('#facc15', { metalness: .85, roughness: .25, emissive: '#8a5a00', emissiveIntensity: .35 });
    let G = null, U = 1, getState = null, chests = [], coins = new Map(), me = null, ghost = null, fx = [], dead = false, raf = 0, t0 = performance.now(), tAll = 0, torches = [];
    const W2 = (px, py, y = 0) => new T.Vector3(px / U, y, py / (U * cosA));
    function makeMe() {
      const g = new T.Group(), skin = M('#f1c27d'), khaki = M('#15803d'), brown = M('#a16207');
      const legs = []; [-.09, .09].forEach(x => { const l = sh(new T.Mesh(new T.CylinderGeometry(.06, .06, .26, 8), brown)); l.position.set(x, .13, 0); g.add(l); legs.push(l); });
      const body = sh(new T.Mesh(new T.CylinderGeometry(.15, .17, .32, 12), khaki)); body.position.y = .42; g.add(body);
      const pack = sh(new T.Mesh(new T.BoxGeometry(.24, .24, .12), M('#b45309'))); pack.position.set(0, .45, -.16); g.add(pack);
      const head = sh(new T.Mesh(new T.SphereGeometry(.15, 16, 12), skin)); head.position.y = .7; g.add(head);
      const brim = sh(new T.Mesh(new T.CylinderGeometry(.26, .26, .025, 20), M('#d6a75c'))); brim.position.y = .8; g.add(brim);
      const top = sh(new T.Mesh(new T.CylinderGeometry(.13, .15, .12, 16), M('#d6a75c'))); top.position.y = .87; g.add(top);
      const band = new T.Mesh(new T.CylinderGeometry(.152, .152, .03, 16), M('#7c2d12')); band.position.y = .83; g.add(band);
      [-.055, .055].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.025, 8, 6), M('#111')); e.position.set(x, .72, .135); g.add(e); });
      const arms = []; [-.2, .2].forEach(x => { const a = sh(new T.Mesh(new T.CylinderGeometry(.05, .05, .26, 8), khaki)); a.position.set(x, .43, 0); g.add(a); arms.push(a); });
      const shad = new T.Mesh(new T.CircleGeometry(.24, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); shad.rotation.x = -Math.PI / 2; shad.position.y = .01; g.add(shad);
      g.userData = { legs, arms, last: null, walk: 0, face: 0 }; return g;
    }
    function makeGhost() {
      const g = new T.Group(), gm = new T.MeshStandardMaterial({ color: '#f8fafc', emissive: '#c4b5fd', emissiveIntensity: .45, transparent: true, opacity: .88, roughness: .4 });
      const head = new T.Mesh(new T.SphereGeometry(.26, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), gm); head.position.y = .62; g.add(head);
      const skirt = new T.Mesh(new T.CylinderGeometry(.26, .3, .38, 20, 1, true), gm); skirt.position.y = .43; g.add(skirt);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, t = new T.Mesh(new T.ConeGeometry(.07, .14, 8), gm); t.position.set(Math.cos(a) * .25, .19, Math.sin(a) * .25); t.rotation.x = Math.PI; g.add(t); }
      [-.09, .09].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.05, 10, 8), M('#1e1b4b')); e.position.set(x, .66, .22); g.add(e); });
      const mo = new T.Mesh(new T.SphereGeometry(.04, 10, 8), M('#1e1b4b')); mo.scale.set(1, 1.4, .6); mo.position.set(0, .54, .25); g.add(mo);
      const glow = new T.Mesh(new T.CircleGeometry(.36, 24), new T.MeshBasicMaterial({ color: '#a78bfa', transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.y = .02; g.add(glow);
      g.userData = { mat: gm, last: null }; return g;
    }
    function makeChest(col, letter) {
      const g = new T.Group(), wood = M('#92400e', { roughness: .6 }), band = goldM;
      const box = sh(new T.Mesh(new T.BoxGeometry(.62, .34, .42), wood)); box.position.y = .17; g.add(box);
      [-.22, .22].forEach(x => { const b = new T.Mesh(new T.BoxGeometry(.06, .36, .44), band); b.position.set(x, .17, 0); g.add(b); });
      const lid = new T.Group(); lid.position.set(0, .34, -.21); g.add(lid);
      const lidM = sh(new T.Mesh(new T.CylinderGeometry(.21, .21, .62, 16, 1, false, 0, Math.PI), wood)); lidM.rotation.z = Math.PI / 2; lidM.rotation.y = Math.PI / 2; lidM.position.z = .21; lid.add(lidM);
      const lock = new T.Mesh(new T.BoxGeometry(.1, .12, .04), band); lock.position.set(0, .3, .22); g.add(lock);
      const gold = new T.Mesh(new T.SphereGeometry(.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldM); gold.position.y = .33; gold.scale.set(1.4, .5, 1); gold.visible = false; g.add(gold);
      const badgeT = tex(128, 128, (c, w, h) => { c.fillStyle = col; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 70px Tahoma,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, 64, 70); });
      const badge = new T.Sprite(new T.SpriteMaterial({ map: badgeT, depthTest: false })); badge.scale.set(.5, .5, 1); badge.position.y = .95; g.add(badge);
      const ring = new T.Mesh(new T.RingGeometry(.42, .55, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; g.add(ring);
      g.userData = { lid, gold, badge, ring, open: 0, shake: 0, flash: 0 }; return g;
    }
    function burst(p, n, cols) { for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.BoxGeometry(.07, .07, .07), new T.MeshBasicMaterial({ color: cols[i % cols.length] })); m.position.copy(p); G.add(m); fx.push({ m, v: new T.Vector3((Math.random() - .5) * 2.4, 2 + Math.random() * 2.5, (Math.random() - .5) * 2.4), t: 0, life: 1.2 + Math.random() * .6 }); } }
    function clear() { if (!G) return; S.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m !== wallM && m !== mossM && m !== pillarM && m !== goldM) { if (m.map && m.map !== floorT && m.map !== stoneT) m.map.dispose(); m.dispose(); } }); } }); G = null; fx = []; chests = []; coins.clear(); torches = []; }
    function build(c) {
      clear(); G = new T.Group(); S.add(G);
      const { W, H, P, cw, ch, Cn, Rn, open, rooms, cols, lets } = c; U = Math.min(cw, ch);
      const cellW = cw / U, cellD = ch / (U * cosA), mW = W / U, mD = H / (U * cosA);
      const ft = floorT.clone(); ft.needsUpdate = true; ft.repeat.set(Cn / 2, Rn / 2); ft.offset.set(-P / cw / 2, -P / ch / 2);
      const fl = sh(new T.Mesh(new T.PlaneGeometry(mW, mD), M('#ffffff', { map: ft, roughness: .85 })), false); fl.rotation.x = -Math.PI / 2; fl.position.set(mW / 2, 0, mD / 2); G.add(fl);
      rooms.forEach((r, k) => {
        const x0 = P + r.x * cw, y0 = P + r.y * ch, rwP = r.w * cw, rhP = r.h * ch, c0 = W2(x0 + rwP / 2, y0 + rhP / 2);
        const rf = new T.Mesh(new T.PlaneGeometry(rwP / U - .1, rhP / (U * cosA) - .1), M(cols[k], { emissive: cols[k], emissiveIntensity: .55, roughness: .5, transparent: true, opacity: .7 })); rf.rotation.x = -Math.PI / 2; rf.position.set(c0.x, .012, c0.z); rf.receiveShadow = !lite; G.add(rf);
        const strip = Math.min(rhP * .38, 64), cp = W2(x0 + rwP / 2, y0 + strip * .72);
        const che = makeChest(cols[k], lets[k] || String(k + 1)); const sc = Math.min(1.7, Math.max(.75, Math.min(rwP / U * .5, strip / (U * cosA)) * 1.05)); che.scale.setScalar(sc); che.position.copy(cp); G.add(che); chests.push(che);
      });
      const segs = [], wallH = .62, th = .16, pts = new Set();
      for (let i = 0; i < Cn * Rn; i++) {
        const x = i % Cn, y = (i / Cn) | 0;
        if (x < Cn - 1 && !open[i].has(i + 1)) { segs.push([P + (x + 1) * cw, P + (y + .5) * ch, th, cellD + th]); pts.add((x + 1) + ',' + y); pts.add((x + 1) + ',' + (y + 1)); }
        if (y < Rn - 1 && !open[i].has(i + Cn)) { segs.push([P + (x + .5) * cw, P + (y + 1) * ch, cellW + th, th]); pts.add(x + ',' + (y + 1)); pts.add((x + 1) + ',' + (y + 1)); }
      }
      segs.push([W / 2, P, mW - 2 * P / U + th, th], [W / 2, H - P, mW - 2 * P / U + th, th], [P, H / 2, th, mD - 2 * P / (U * cosA) + th], [W - P, H / 2, th, mD - 2 * P / (U * cosA) + th]);
      for (let x = 0; x <= Cn; x++) { pts.add(x + ',0'); pts.add(x + ',' + Rn); } for (let y = 0; y <= Rn; y++) { pts.add('0,' + y); pts.add(Cn + ',' + y); }
      const wI = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wallM, segs.length), mI = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mossM, segs.length), dm = new T.Object3D();
      segs.forEach(([px, py, sx, sz], i) => { const p = W2(px, py); dm.position.set(p.x, wallH / 2, p.z); dm.scale.set(sx, wallH, sz); dm.updateMatrix(); wI.setMatrixAt(i, dm.matrix); dm.position.y = wallH + .03; dm.scale.set(sx + .04, .07, sz + .04); dm.updateMatrix(); mI.setMatrixAt(i, dm.matrix); });
      sh(wI); sh(mI); G.add(wI, mI);
      const pa = [...pts], pI = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), pillarM, pa.length);
      pa.forEach((k, i) => { const [x, y] = k.split(',').map(Number), p = W2(P + x * cw, P + y * ch); dm.position.set(p.x, (wallH + .14) / 2, p.z); dm.scale.set(th + .1, wallH + .14, th + .1); dm.updateMatrix(); pI.setMatrixAt(i, dm.matrix); });
      sh(pI); G.add(pI);
      const flM = new T.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false });
      [[0, 0], [Cn, 0], [0, Rn], [Cn, Rn]].forEach(([x, y]) => { const p = W2(P + x * cw, P + y * ch); const f = new T.Mesh(new T.SphereGeometry(.12, 10, 8), flM.clone()); f.position.set(p.x, wallH + .3, p.z); G.add(f); const h = new T.Mesh(new T.CircleGeometry(.9, 24), new T.MeshBasicMaterial({ color: '#ff9a1f', transparent: true, opacity: .18, blending: T.AdditiveBlending, depthWrite: false })); h.rotation.x = -Math.PI / 2; h.position.set(p.x, .015, p.z); G.add(h); torches.push(f); });
      (c.coins || []).forEach(o => { const m = new T.Mesh(new T.CylinderGeometry(.17, .17, .05, 24), goldM); m.rotation.x = Math.PI / 2; const g = new T.Group(); g.add(m); const p = W2(o.x, o.y); g.position.set(p.x, .32, p.z); sh(m); G.add(g); coins.set(o.i, g); });
      me = makeMe(); ghost = makeGhost(); G.add(me, ghost); const ps = Math.min(1.1, Math.max(.7, Math.min(cellW, cellD) * .95)); me.scale.setScalar(ps); ghost.scale.setScalar(ps);
      C.left = -mW / 2; C.right = mW / 2; C.top = H / U / 2; C.bottom = -H / U / 2; C.updateProjectionMatrix();
      const tgt = new T.Vector3(mW / 2, 0, mD / 2); C.position.set(tgt.x, 40 * cosA, tgt.z + 40 * sinA); C.lookAt(tgt);
      sun.position.set(tgt.x + mW * .35, 18, tgt.z + mD * .55); sun.target.position.copy(tgt);
      const sc2 = sun.shadow.camera, ext = Math.max(mW, mD) * .75; sc2.left = -ext; sc2.right = ext; sc2.top = ext; sc2.bottom = -ext; sc2.near = 1; sc2.far = 60; sc2.updateProjectionMatrix();
      R.setSize(W, H);
    }
    function loop() {
      if (dead) return; raf = requestAnimationFrame(loop);
      const n = performance.now(), dt = Math.min(.05, (n - t0) / 1000); t0 = n; tAll += dt; if (document.hidden || !G || !cv.isConnected) return;
      const st = getState ? getState() : null;
      if (st) {
        if (st.me) { const p = W2(st.me[0], st.me[1] + 4), u = me.userData; if (u.last) { const dx = p.x - u.last.x, dz = p.z - u.last.z, sp = Math.hypot(dx, dz) / dt; if (sp > .3) { u.face = Math.atan2(dx, dz); u.walk += dt * 14; } else u.walk *= .8; } u.last = p.clone(); me.position.copy(p); let df = u.face - me.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); me.rotation.y += df * Math.min(1, dt * 14); const sw = Math.sin(u.walk) * .5; u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw; u.arms[0].rotation.x = -sw; u.arms[1].rotation.x = sw; me.position.y = Math.abs(Math.sin(u.walk)) * .05; me.rotation.z = st.stun ? Math.sin(tAll * 40) * .15 : 0; }
        if (st.ghost) { const p = W2(st.ghost[0], st.ghost[1] + 4), u = ghost.userData; if (u.last) { const dx = p.x - u.last.x, dz = p.z - u.last.z; if (Math.hypot(dx, dz) > .001) ghost.rotation.y += (Math.atan2(dx, dz) - ghost.rotation.y) * .15; } u.last = p.clone(); ghost.position.set(p.x, .12 + Math.sin(tAll * 3) * .08, p.z); u.mat.emissiveIntensity = st.stun ? .9 + Math.sin(tAll * 30) * .3 : .45; }
        if (st.coins) { const live = new Set(st.coins); coins.forEach((g, i) => { if (!live.has(i)) { burst(g.position.clone(), 10, ['#facc15', '#fde68a', '#fff']); G.remove(g); coins.delete(i); } }); }
      }
      coins.forEach((g, i) => { g.rotation.y = tAll * 2.2 + i * 1.3; g.position.y = .32 + Math.sin(tAll * 3 + g.position.x) * .05; });
      torches.forEach((f, i) => { f.scale.setScalar(.85 + Math.sin(tAll * 13 + i * 2) * .15 + Math.random() * .08); });
      chests.forEach((c, i) => { const u = c.userData; u.badge.position.y = .92 + Math.sin(tAll * 2.4 + i) * .05; u.ring.material.opacity = .4 + Math.sin(tAll * 3 + i) * .15;
        if (u.open > 0) { u.lid.rotation.x = Math.max(-1.9, u.lid.rotation.x - dt * 5); u.gold.visible = true; if (Math.random() < .3) burst(c.position.clone().add(new T.Vector3(0, .4, 0)), 1, ['#facc15', '#fff7c2']); }
        if (u.shake > 0) { u.shake -= dt; c.rotation.z = Math.sin(tAll * 50) * .12 * u.shake; } else c.rotation.z = 0;
        if (u.flash > 0) { u.flash -= dt; u.ring.material.color.set(u.flashC); u.ring.scale.setScalar(1 + (1 - u.flash) * .4); } });
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.v.y -= 7 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 6; if (f.t > f.life) { G.remove(f.m); f.m.material.dispose(); f.m.geometry.dispose(); fx.splice(i, 1); } }
      R.render(S, C);
    }
    raf = requestAnimationFrame(loop);
    return {
      kind: 'maze',
      mount(host, c, gs) { getState = gs; build(c); host.insertBefore(cv, host.firstChild); },
      open(k) { const c = chests[k]; if (!c) return; c.userData.open = 1; c.userData.flash = 1.2; c.userData.flashC = '#22c55e'; burst(c.position.clone().add(new T.Vector3(0, .5, 0)), lite ? 24 : 50, ['#facc15', '#fde68a', '#f59e0b', '#ffffff', '#22c55e']); },
      lock(k) { const c = chests[k]; if (!c) return; c.userData.shake = 1; c.userData.flash = 1; c.userData.flashC = '#ef4444'; },
      stop() { dead = true; cancelAnimationFrame(raf); clear(); try { R.dispose(); R.forceContextLoss(); } catch (e) { } cv.remove(); }
    };
  }

  /* 🏀 BoardPlus basketball (5 v 5 arena), copied with small shims */
  function bbEngine(host, sq, opt = {}) {
    const T3 = THREE, lite = !!opt.lite, CX = 14, CZ = 7.5, HX = 12.425, RIM = 3.05, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const R = new T3.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap; host.prepend(R.domElement);
    const scene = new T3.Scene(); scene.background = new T3.Color(0x07090f); scene.fog = new T3.Fog(0x07090f, 40, 90);
    const cam = new T3.PerspectiveCamera(38, 16 / 9, .1, 200);
    const col = h => new T3.Color(h).convertSRGBToLinear();
    const mat = (c, r = .6, m = 0) => new T3.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m });
    const box = (w, h, d, m) => new T3.Mesh(new T3.BoxGeometry(w, h, d), m), cyl = (a, b, h, m, s = 12) => new T3.Mesh(new T3.CylinderGeometry(a, b, h, s), m);
    const KIT = { r: { j: TEAMS.r.c || '#e63946', s: TEAMS.r.c || '#e63946', tr: '#ffffff', no: '#ffffff' }, b: { j: TEAMS.b.c || '#2f6fe0', s: TEAMS.b.c || '#2f6fe0', tr: '#ffffff', no: '#ffffff' } };
    const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } return t };

    /* ---------- the court: maple planks, painted keys, FIBA lines ---------- */
    const PX = 64, W2 = CX + 2, D2 = CZ + 2;
    const floorTex = canvasTex(Math.round(W2 * 2 * PX), Math.round(D2 * 2 * PX), (x, w, h) => {
      const sx = v => (v + W2) * PX, sz = v => (v + D2) * PX;
      for (let z = 0; z < h; z += 7) { let x0 = -Math.random() * 400; while (x0 < w) { const L = 180 + Math.random() * 360, t = 150 + Math.random() * 40; x.fillStyle = `rgb(${t + 58},${t + 12},${t - 62})`; x.fillRect(x0, z, L, 7); x.fillStyle = 'rgba(60,30,0,.25)'; x.fillRect(x0, z, 1, 7); x0 += L } }
      for (let i = 0; i < 2600; i++) { x.strokeStyle = `rgba(110,60,20,${Math.random() * .12})`; x.lineWidth = 1; const yy = Math.random() * h, xx = Math.random() * w; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 40 + Math.random() * 120, yy + (Math.random() - .5) * 2); x.stroke() }
      x.fillStyle = 'rgba(20,26,51,.88)'; x.fillRect(0, 0, w, sz(-CZ)); x.fillRect(0, sz(CZ), w, h - sz(CZ)); x.fillRect(0, 0, sx(-CX), h); x.fillRect(sx(CX), 0, w - sx(CX), h);
      const paint = (side, c) => { const hx = side * HX, bx = side * CX; x.fillStyle = c; x.globalAlpha = .82; x.fillRect(Math.min(sx(bx), sx(bx - side * 5.8)), sz(-2.45), 5.8 * PX, 4.9 * PX); x.globalAlpha = 1 };
      paint(-1, TEAMS.b.c || '#2f6fe0'); paint(1, TEAMS.r.c || '#e63946');
      x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.arc(sx(0), sz(0), 1.8 * PX, 0, 7); x.fill();
      x.strokeStyle = '#ffffff'; x.lineWidth = .075 * PX; const L2 = (a, b, c, d) => { x.beginPath(); x.moveTo(sx(a), sz(b)); x.lineTo(sx(c), sz(d)); x.stroke() };
      x.strokeRect(sx(-CX), sz(-CZ), 2 * CX * PX, 2 * CZ * PX); L2(0, -CZ, 0, CZ);
      x.beginPath(); x.arc(sx(0), sz(0), 1.8 * PX, 0, 7); x.stroke();
      [-1, 1].forEach(s => {
        const hx = s * HX, bx = s * CX, ft = bx - s * 5.8;
        x.strokeRect(Math.min(sx(bx), sx(ft)), sz(-2.45), 5.8 * PX, 4.9 * PX);
        x.beginPath(); x.arc(sx(ft), sz(0), 1.8 * PX, 0, 7); x.stroke();
        x.beginPath(); x.arc(sx(hx), sz(0), 1.25 * PX, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? 3 * Math.PI / 2 : Math.PI / 2); x.stroke();
        const a = Math.asin(6.6 / 6.75), cxl = hx - s * Math.cos(a) * 6.75;
        L2(bx, -6.6, cxl, -6.6); L2(bx, 6.6, cxl, 6.6);
        x.beginPath(); if (s > 0) x.arc(sx(hx), sz(0), 6.75 * PX, Math.PI - a, Math.PI + a); else x.arc(sx(hx), sz(0), 6.75 * PX, -a, a); x.stroke();
      });
      x.save(); x.translate(sx(0), sz(0)); x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `900 ${.62 * PX}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MAWHIBA', 0, 0); x.restore();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.font = `900 ${.9 * PX}px Tahoma, sans-serif`; x.textAlign = 'center'; [[-1, TEAMS.b.n], [1, TEAMS.r.n]].forEach(([s, n]) => { x.save(); x.translate(sx(s * (CX + .95)), sz(0)); x.rotate(s * Math.PI / 2); x.fillText(n || '', 0, 0); x.restore() });
    });
    const floor = new T3.Mesh(new T3.PlaneGeometry(W2 * 2, D2 * 2), new T3.MeshStandardMaterial({ map: floorTex, roughness: .28, metalness: 0 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const outer = new T3.Mesh(new T3.PlaneGeometry(80, 60), mat(0x10131c, .9)); outer.rotation.x = -Math.PI / 2; outer.position.y = -.01; scene.add(outer);

    /* ---------- arena: lit bowl of fans, LED ribbons, scorer's table ---------- */
    const crowdTex = canvasTex(1024, 256, (x, w, h) => {
      x.fillStyle = '#151821'; x.fillRect(0, 0, w, h); const shirts = ['#e63946', '#2f6fe0', '#f1f1f1', '#ffd166', '#222', '#e63946', '#2f6fe0', '#7a7f8c', '#ff7a00', '#1f9d55'];
      for (let r = 0; r < 4; r++) for (let i = 0; i < 34; i++) { const cx = i * 30 + (r % 2) * 15 + Math.random() * 6, cy = 54 + r * 62; x.fillStyle = '#20242f'; x.fillRect(cx - 13, cy + 8, 26, 22); x.fillStyle = shirts[(Math.random() * shirts.length) | 0]; x.beginPath(); x.ellipse(cx, cy + 22, 12, 15, 0, Math.PI, 0); x.fill(); x.fillStyle = ['#f1c9a2', '#d8a477', '#a8703f', '#6e4426', '#f6d7b8'][(Math.random() * 5) | 0]; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); x.fillStyle = '#1b120b'; x.beginPath(); x.arc(cx, cy - 3, 8, Math.PI, 0); x.fill() }
    }, [8, 1]);
    const crowdM = new T3.MeshStandardMaterial({ map: crowdTex, roughness: .95, emissive: col(0xffffff), emissiveMap: crowdTex, emissiveIntensity: .18 });
    const stands = new T3.Group(); scene.add(stands);
    const stand = (len, rows, x, z, ry) => { const g = new T3.Group(); for (let i = 0; i < rows; i++) { const p = new T3.Mesh(new T3.PlaneGeometry(len, 1.6), crowdM); p.position.set(0, .9 + i * 1.05, -i * 1.25); p.rotation.x = -.55; g.add(p); const st = box(len, .25, 1.3, mat(0x2a2f3d, .8)); st.position.set(0, .2 + i * 1.05, -i * 1.25 + .3); g.add(st) } g.position.set(x, 0, z); g.rotation.y = ry; stands.add(g); return g };
    const rows = lite ? 6 : 10;
    stand(40, rows, 0, -11.5, 0); stand(40, rows, 0, 11.5 + 4, Math.PI).visible = !lite; stand(26, rows, -19, 0, Math.PI / 2); stand(26, rows, 19, 0, -Math.PI / 2);
    const ribTex = canvasTex(2048, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0b1d4a'); g.addColorStop(.5, '#3a1460'); g.addColorStop(1, '#0b1d4a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.font = '900 40px sans-serif'; x.textBaseline = 'middle'; for (let i = 0; i < 6; i++) x.fillText(i % 2 ? '🏀 MAWHIBA' : 'تعلّم · العب · فز', 60 + i * 340, 34) });
    ribTex.wrapS = T3.RepeatWrapping;
    const ribM = new T3.MeshBasicMaterial({ map: ribTex, toneMapped: false });
    [[0, -10.7, 0, 40], [-18.2, 0, Math.PI / 2, 26], [18.2, 0, -Math.PI / 2, 26]].forEach(([x, z, ry, l]) => { const r = new T3.Mesh(new T3.PlaneGeometry(l, .7), ribM); r.position.set(x, .75, z); r.rotation.y = ry; scene.add(r) });
    const table = box(9, .8, .9, mat(0x161a24, .5)); table.position.set(0, .4, -CZ - 1.6); scene.add(table);
    const tlTex = canvasTex(1024, 96, () => {});
    const tl = new T3.Mesh(new T3.PlaneGeometry(9, .7), new T3.MeshBasicMaterial({ map: tlTex, toneMapped: false })); tl.position.set(0, .42, -CZ - 1.14); scene.add(tl);
    [[-7.5], [7.5]].forEach(([x]) => { const bench = box(5, .45, .5, mat(0x2a2f3d, .7)); bench.position.set(x, .23, -CZ - 1.5); scene.add(bench) });

    /* ---------- the baskets: padded stanchion, glass board, rim and a cloth net ---------- */
    const nets = [];
    const hoop = s => {
      const g = new T3.Group(); g.position.x = s * HX; scene.add(g);
      const pad = mat(0x1a1f2e, .7), steel = mat(0x9aa3b5, .35, .6);
      const base = box(1.2, 1.1, 1.8, pad); base.position.set(s * 2.9, .55, 0); base.castShadow = true; g.add(base);
      const post = cyl(.11, .13, 3.3, steel); post.position.set(s * 2.9, 2.6, 0); g.add(post);
      const arm = box(2.2, .18, .18, steel); arm.position.set(s * 1.85, 3.5, 0); arm.rotation.z = s * .28; g.add(arm);
      const glass = new T3.Mesh(new T3.BoxGeometry(.04, 1.05, 1.8), new T3.MeshStandardMaterial({ color: col(0xdff3ff), roughness: .05, metalness: .1, transparent: true, opacity: .28 }));
      glass.position.set(s * .375, 2.9 + .525, 0); g.add(glass);
      const edge = new T3.MeshBasicMaterial({ color: 0xffffff }), sqm = new T3.MeshBasicMaterial({ color: 0xffffff });
      [[0, 1.05 / 2, 1.8], [0, -1.05 / 2, 1.8]].forEach(([, y, w]) => { const b = box(.05, .05, w, edge); b.position.set(s * .36, 3.425 + y, 0); g.add(b) });
      [-1, 1].forEach(k => { const b = box(.05, 1.05, .05, edge); b.position.set(s * .36, 3.425, k * .9); g.add(b) });
      [[.15, .59], [-.15, .59]].forEach(([y]) => { const b = box(.03, .03, .59, sqm); b.position.set(s * .355, 3.05 + .15 + y * .5 + .0, 0); g.add(b) });
      [-1, 1].forEach(k => { const b = box(.03, .45, .03, sqm); b.position.set(s * .355, 3.27, k * .295); g.add(b) });
      const rim = new T3.Mesh(new T3.TorusGeometry(.225, .012, 8, 32), mat(0xff5a1f, .35, .5)); rim.rotation.x = Math.PI / 2; rim.position.set(0, RIM, 0); rim.castShadow = !lite; g.add(rim);
      const br = box(.15, .03, .05, mat(0xff5a1f, .4, .4)); br.position.set(s * .3, RIM, 0); g.add(br);
      const sc = new T3.Mesh(new T3.BoxGeometry(.12, .3, .6), mat(0x0d0d10, .5)); sc.position.set(s * .45, 4.15, 0); g.add(sc);
      const scTex = canvasTex(128, 64, () => {}), scS = new T3.Mesh(new T3.PlaneGeometry(.55, .27), new T3.MeshBasicMaterial({ map: scTex, toneMapped: false })); scS.position.set(-s * .07 + s * .45, 4.15, 0); scS.rotation.y = -s * Math.PI / 2; g.add(scS);
      // net: rings of points joined in a diamond mesh, sagging; pulled on a swish
      const NR = 7, NS = 12, pos = new Float32Array(NR * NS * 3), idx = [];
      for (let r = 0; r < NR; r++) for (let i = 0; i < NS; i++) { const k = (r * NS + i) * 3, a = (i + (r % 2) * .5) / NS * Math.PI * 2, rr = .225 - r * .018; pos[k] = Math.cos(a) * rr; pos[k + 1] = -r * .07; pos[k + 2] = Math.sin(a) * rr }
      for (let r = 0; r < NR - 1; r++) for (let i = 0; i < NS; i++) { const a = r * NS + i, b = (r + 1) * NS + i, c = (r + 1) * NS + (i + (r % 2 ? 1 : NS - 1)) % NS; idx.push(a, b, a, c) }
      const ng = new T3.BufferGeometry(); ng.setAttribute('position', new T3.BufferAttribute(pos, 3)); ng.setIndex(idx);
      const net = new T3.LineSegments(ng, new T3.LineBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: .9 })); net.position.set(0, RIM - .01, 0); g.add(net);
      nets.push({ s, net, base: pos.slice(), pull: 0, scTex, scS, g });
    };
    hoop(-1); hoop(1);
    const netAt = s => nets.find(n => n.s === s);

    /* ---------- light: dark arena, hot court ---------- */
    scene.add(new T3.HemisphereLight(0xbfd4ff, 0x2a1d10, .45)); scene.add(new T3.AmbientLight(0xffffff, .12));
    const key = new T3.DirectionalLight(0xfff3e0, 1.25); key.position.set(-4, 22, 9); key.castShadow = !lite; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -17, right: 17, top: 11, bottom: -11, near: 5, far: 50 }); key.shadow.bias = -.0004; scene.add(key);
    if (!lite) [[-9, -4], [9, -4], [-9, 4], [9, 4], [0, 0]].forEach(([x, z]) => { const s = new T3.SpotLight(0xfff1d6, .55, 40, .6, .6, 1.4); s.position.set(x, 18, z); s.target.position.set(x * .9, 0, z * .6); scene.add(s, s.target) });
    const rigM = new T3.MeshBasicMaterial({ color: 0xfff6e0, toneMapped: false });
    for (let i = -3; i <= 3; i++) for (const z of [-6, 6]) { const l = box(.8, .12, .4, rigM); l.position.set(i * 4, 18, z); scene.add(l) }
    if (!lite) { try { const rt = new T3.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter }), cc = new T3.CubeCamera(.1, 80, rt); cc.position.set(0, 4, 0); scene.add(cc); floor.visible = false; cc.update(R, scene); floor.visible = true; floor.material.envMap = rt.texture; floor.material.envMapIntensity = .55; floor.material.needsUpdate = true } catch (e) {} }

    /* ---------- people ---------- */
    const FSKIN = [0xf3bf94, 0xdc9f70, 0xc27e50, 0xa0663d, 0x80502e, 0x603a20, 0xf6c9a2, 0xcf9061, 0xe8ad80];
    const FHAIR = [0x18100b, 0x2a1910, 0x0d0d0d, 0x3f2716, 0x5c3c22, 0x1d1510, 0x8a6236, 0x0f0b09];
    const FIRIS = ['#4a2c17', '#3b2414', '#5a3a1e', '#2d1a0e', '#6b4a2b', '#3f6e8c', '#5c7a3a', '#3a2516'];
    const css = h => '#' + new T3.Color(h).getHexString(), tint = (h, f, a) => { const c = new T3.Color(h); return `rgba(${Math.round(Math.min(255, c.r * 255 * f))},${Math.round(Math.min(255, c.g * 255 * f))},${Math.round(Math.min(255, c.b * 255 * f))},${a == null ? 1 : a})` };
    const faceMemo = new Map(), cnv = (w, h, f) => canvasTex(w, h, f);
    function faceTex(skin, hair, o) {
      const key = [skin, hair, o.beard, o.iris, o.bald].join('|'); if (faceMemo.has(key)) return faceMemo.get(key);
      const tx = cnv(512, 256, (x, w, h) => {
        const cx = 128, ey = 126, blob = (X, Y, rx, ry, col, blur) => { x.save(); x.filter = blur ? `blur(${blur}px)` : 'none'; x.fillStyle = col; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.restore() };
        x.fillStyle = css(skin); x.fillRect(0, 0, w, h);
        let g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, tint(skin, .7)); g.addColorStop(.28, tint(skin, .95)); g.addColorStop(.5, tint(skin, 1.05)); g.addColorStop(.72, tint(skin, .95)); g.addColorStop(1, tint(skin, .7)); x.fillStyle = g; x.fillRect(0, 0, 256, h);
        x.fillStyle = tint(skin, .72); x.fillRect(256, 0, 256, h);
        g = x.createLinearGradient(0, 180, 0, 256); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.6, tint(skin, .55, .45)); g.addColorStop(1, tint(skin, .45, .8)); x.fillStyle = g; x.fillRect(0, 180, 512, 76);
        // forehead light, brow shadow, eye sockets, cheeks
        blob(cx, 96, 52, 22, 'rgba(255,255,255,.08)', 10); blob(cx, 116, 58, 9, tint(skin, .7, .35), 5);
        [-1, 1].forEach(s => { blob(cx + s * 34, ey, 22, 11, tint(skin, .72, .35), 4); blob(cx + s * 44, 155, 20, 14, 'rgba(205,90,70,.13)', 8) });
        // hairline
        if (!o.bald) { x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 92); x.lineTo(cx + 70, 92); x.quadraticCurveTo(cx + 55, 70, cx, 76); x.quadraticCurveTo(cx - 55, 70, cx - 70, 92); x.lineTo(0, 92); x.fill(); x.save(); x.filter = 'blur(3px)'; x.strokeStyle = css(hair); x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 70, 92); x.quadraticCurveTo(cx - 55, 70, cx, 76); x.quadraticCurveTo(cx + 55, 70, cx + 70, 92); x.stroke(); x.restore() }
        else { x.save(); x.globalAlpha = .55; x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 96); x.lineTo(cx + 66, 96); x.quadraticCurveTo(cx, 70, cx - 66, 96); x.lineTo(0, 96); x.fill(); x.restore(); x.fillStyle = tint(hair, 1, .35); for (let j = 0; j < 900; j++) { const px = Math.random() * 512, py = Math.random() * 95; if (Math.abs(px - cx) < 60 && py > 72) continue; x.fillRect(px, py, 1.4, 1.4) } }
        // eyebrows
        x.strokeStyle = css(hair); x.lineCap = 'round';
        [-1, 1].forEach(s => { x.lineWidth = 6; x.beginPath(); x.moveTo(cx + s * 15, 113); x.quadraticCurveTo(cx + s * 34, 104, cx + s * 52, 110); x.stroke(); x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx + s * 13, 115); x.lineTo(cx + s * 20, 112); x.stroke() });
        // eyes: almond, iris, pupil, catch-light, lids
        [-1, 1].forEach(s => {
          const X = cx + s * 34; x.save(); x.beginPath(); x.moveTo(X - 16, ey); x.quadraticCurveTo(X, ey - 10, X + 16, ey); x.quadraticCurveTo(X, ey + 8, X - 16, ey); x.closePath(); x.fillStyle = '#f3ede4'; x.fill(); x.clip();
          blob(X - s * 1, ey + .5, 7, 7, o.iris); blob(X - s * 1, ey + .5, 3, 3, '#0b0807'); blob(X - s * 1 + 2.5, ey - 2, 1.6, 1.6, 'rgba(255,255,255,.95)'); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 17, ey - 10, 34, 5); x.restore();
          x.strokeStyle = 'rgba(25,15,10,.9)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 17, ey + 1); x.quadraticCurveTo(X, ey - 11, X + 17, ey); x.stroke();
          x.strokeStyle = tint(skin, .6, .6); x.lineWidth = 1.4; x.beginPath(); x.moveTo(X - 14, ey + 3); x.quadraticCurveTo(X, ey + 9, X + 14, ey + 2); x.stroke();
          x.strokeStyle = tint(skin, .75, .5); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X - 13, ey - 9); x.quadraticCurveTo(X, ey - 15, X + 14, ey - 8); x.stroke();
        });
        // nose: bridge light, side shade, tip and nostrils
        blob(cx, 138, 5, 16, 'rgba(255,255,255,.12)', 3); blob(cx - 9, 142, 4, 14, tint(skin, .75, .35), 3); blob(cx, 158, 15, 6, tint(skin, .62, .45), 3);
        [-1, 1].forEach(s => blob(cx + s * 7, 157, 4, 2.5, 'rgba(40,20,15,.6)'));
        // mouth: lips and a calm smile
        x.fillStyle = tint(skin, .68, 1); x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx - 6, 171, cx, 174); x.quadraticCurveTo(cx + 6, 171, cx + 17, 178); x.quadraticCurveTo(cx, 180, cx - 17, 178); x.fill();
        x.fillStyle = 'rgba(190,95,85,.55)'; x.beginPath(); x.moveTo(cx - 15, 179); x.quadraticCurveTo(cx, 190, cx + 15, 179); x.quadraticCurveTo(cx, 181, cx - 15, 179); x.fill();
        x.strokeStyle = 'rgba(45,20,15,.75)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx, 182, cx + 17, 177); x.stroke();
        blob(cx, 196, 16, 7, tint(skin, .7, .3), 4); blob(cx, 188, 10, 3, 'rgba(255,255,255,.1)', 2);
        // stubble or a beard
        x.save(); x.fillStyle = tint(hair, 1, o.beard ? .5 : .1); for (let j = 0; j < (o.beard ? 2600 : 900); j++) { const a = Math.random() * Math.PI, r = 30 + Math.random() * 42, px = cx + Math.cos(a) * r * 1.15, py = 168 + Math.sin(a) * r * .9; if (py > 166 && !(Math.abs(px - cx) < 15 && py > 171 && py < 186)) x.fillRect(px, py, 1.5, 1.5) } x.restore();
        if (o.beard) { x.strokeStyle = tint(hair, 1, .75); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 16, 170); x.quadraticCurveTo(cx, 164, cx + 16, 170); x.stroke() }
      });
      faceMemo.set(key, tx); return tx;
    }  const SKIN = ['#f1c9a2', '#d8a477', '#a8703f', '#6e4426', '#f6d7b8', '#8a5a34'], HAIR = ['#120c08', '#2b1a10', '#4a2c17', '#0b0b0b', '#6b3e1e'];
    const jerseyTex = (t, num, ref) => canvasTex(256, 256, (x, w, h) => {
      if (ref) { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#111' : '#a9adb5'; x.fillRect(i * 16, 0, 16, h) } return }
      const k = KIT[t]; x.fillStyle = k.j; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1);
      x.fillStyle = k.tr; x.fillRect(0, 0, w, 10); x.font = '900 78px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.35)';
      [0, 256, 128].forEach((cx, i) => { x.font = `900 ${i < 2 ? 64 : 84}px sans-serif`; x.strokeText(String(num), cx, i < 2 ? 120 : 150); x.fillStyle = k.no; x.fillText(String(num), cx, i < 2 ? 120 : 150) });
      x.font = '800 22px sans-serif'; x.fillText(TEAMS[t].n || '', 128, 80);
    });
    function mkPlayer(t, i, ref) {
      const seed = i * 5 + (t === 'b' ? 2 : 0), skin = mat(SKIN[seed % SKIN.length], .55), hair = mat(HAIR[seed % HAIR.length], .9);
      const k = ref ? null : KIT[t], jm = new T3.MeshStandardMaterial({ map: jerseyTex(t, [4, 7, 11, 23, 30, 8, 13, 0, 3, 24][seed % 10], ref), roughness: .72 });
      const shortM = mat(ref ? '#111' : k.s, .7), trimM = mat(ref ? '#111' : k.tr, .6), shoe = mat(['#f6f6f6', '#111', '#f6f6f6', '#ff5a1f', '#f6f6f6'][seed % 5], .45), sock = mat(ref ? '#111' : '#f4f4f4', .8);
      const P = (geo, m, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !lite; return o };
      const root = new T3.Group(), body = new T3.Group(); root.add(body);
      const hips = new T3.Group(); hips.position.y = 1.0; body.add(hips);
      const sh = P(new T3.CylinderGeometry(.19, .21, .22, 14), shortM, 0, -.02, 0); sh.scale.z = .75; hips.add(sh);
      const legs = [-1, 1].map(sd => {
        const th = new T3.Group(); th.position.set(.105 * sd, -.06, 0); hips.add(th);
        th.add(P(new T3.CylinderGeometry(.115, .11, .34, 12), shortM, 0, -.16, 0)); if (!lite) th.add(P(new T3.BoxGeometry(.02, .32, .05), trimM, .11 * sd, -.16, 0));
        th.add(P(new T3.CylinderGeometry(.075, .062, .3, 10), skin, 0, -.32, 0));
        const kn = new T3.Group(); kn.position.y = -.46; th.add(kn);
        kn.add(P(new T3.CylinderGeometry(.06, .045, .4, 10), skin, 0, -.2, 0)); kn.add(P(new T3.CylinderGeometry(.05, .047, .14, 10), sock, 0, -.36, 0));
        const sn = P(new T3.SphereGeometry(.075, 12, 8), shoe, 0, -.46, .04); sn.scale.set(.95, .7, 1.75); kn.add(sn);
        return { th, kn };
      });
      const ch = new T3.Group(); ch.position.y = 1.02; body.add(ch);
      const tor = P(new T3.LatheGeometry([[.16, 0], [.175, .12], [.21, .32], [.215, .45], [.16, .55]].map(([r, y]) => new T3.Vector2(r, y)), 18), jm); tor.scale.z = .68; ch.add(tor);
      ch.add(P(new T3.CylinderGeometry(.05, .055, .1, 10), skin, 0, .59, 0));
      const head = new T3.Group(); head.position.y = .72; ch.add(head);
      const skinHex = FSKIN[(seed * 3) % FSKIN.length], hairHex = FHAIR[seed % FHAIR.length], look = { beard: seed % 5 === 1 || seed % 7 === 3, iris: FIRIS[(seed * 11) % FIRIS.length], bald: seed % 6 === 4 };
      skin.color = new T3.Color(skinHex).convertSRGBToLinear(); hair.color = new T3.Color(hairHex).convertSRGBToLinear();
      const ft = faceTex(skinHex, hairHex, look), hm = P(new T3.SphereGeometry(.118, lite ? 18 : 30, lite ? 14 : 22), new T3.MeshStandardMaterial({ map: ft, roughness: .62, color: 0xfefefe, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: .08 }), 0, .02, 0); hm.scale.set(.9, 1.1, .98); head.add(hm);
      const st = seed % 4; if (!look.bald && st !== 0) { const hc = P(new T3.SphereGeometry(.122, 16, 10, 0, Math.PI * 2, 0, st === 1 ? 1.1 : .9), hair, 0, .03, -.012); hc.scale.set(.93, st === 1 ? 1.2 : 1.08, 1); head.add(hc) }
      if (!lite) {
        [-1, 1].forEach(sd => { const e = P(new T3.SphereGeometry(.03, 8, 6), skin, .104 * sd, .015, -.005); e.scale.set(.55, 1, .8); head.add(e) });
        const ns = P(new T3.SphereGeometry(.015, 8, 6), skin, 0, .006, .107); ns.scale.set(.75, 1.5, .8); head.add(ns);
        if (seed % 3 === 0) { const hb = P(new T3.TorusGeometry(.115, .014, 6, 20), trimM, 0, .045, 0); hb.rotation.x = Math.PI / 2; head.add(hb) }
      }
      const arms = [-1, 1].map(sd => {
        const s0 = new T3.Group(); s0.position.set(.24 * sd, .48, 0); ch.add(s0);
        s0.add(P(new T3.SphereGeometry(.06, 10, 8), skin, 0, 0, 0)); s0.add(P(new T3.CylinderGeometry(.052, .045, .3, 10), skin, 0, -.16, 0));
        const el = new T3.Group(); el.position.y = -.31; s0.add(el);
        el.add(P(new T3.CylinderGeometry(.043, .036, .27, 10), skin, 0, -.14, 0)); if (!lite && seed % 2) el.add(P(new T3.CylinderGeometry(.046, .046, .05, 10), trimM, 0, -.22, 0));
        el.add(P(new T3.SphereGeometry(.048, 10, 8), skin, 0, -.3, 0)); s0.rotation.z = .12 * sd; return { s0, el };
      });
      root.scale.setScalar(ref ? 1.02 : 1.08 + (seed % 3) * .03); scene.add(root);
      return { root, body, hips, ch, head, legs, arms };
    }

    const P = []; const homeX = t => t === 'r' ? 1 : -1;   // red attacks the right basket, blue the left
    ['r', 'b'].forEach(t => { for (let i = 0; i < 5; i++) { const m = mkPlayer(t, i), p = { t, i, m, x: -homeX(t) * (2 + i), z: (i - 2) * 2.2, tx: 0, tz: 0, vx: 0, vz: 0, face: 0, ph: Math.random() * 6, act: 'run', at: 0, jump: 0 }; P.push(p) } });
    const REFS = [0, 1].map(i => { const m = mkPlayer('r', 30 + i, true); return { t: 'x', i, m, x: i ? 6 : -6, z: i ? 8.2 : -8.2, tx: 0, tz: 0, vx: 0, vz: 0, face: 0, ph: 0, act: 'run', at: 0, jump: 0, ref: true } });
    const team = t => P.filter(p => p.t === t);
    const ballTex = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#d2601a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '90,30,0' : '255,170,110'},.18)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2) } x.strokeStyle = '#1b0e06'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); [w / 4, 3 * w / 4].forEach(cx => { x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, h); x.stroke() }); [0, w / 2].forEach(c => { x.beginPath(); x.ellipse(c + w / 4, h / 2, w / 7, h / 2, 0, 0, 7); x.stroke() }) });
    const ball = new T3.Mesh(new T3.SphereGeometry(.12, 24, 16), new T3.MeshStandardMaterial({ map: ballTex, roughness: .7 })); ball.castShadow = !lite; scene.add(ball);
    const bshadow = new T3.Mesh(new T3.CircleGeometry(.14, 16), new T3.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35 })); bshadow.rotation.x = -Math.PI / 2; bshadow.position.y = .005; if (lite) scene.add(bshadow);

    /* ---------- sound ---------- */
    let snd = null; try { const bed = sndBed('bb_arena', 0); if (bed) { bed.set(lite ? .2 : .42, 2.5); snd = { bed } } ['bb_bounce', 'bb_swish', 'bb_rim', 'bb_buzzer', 'bb_squeak1', 'bb_squeak2', 'bb_cheer', 'bb_three'].forEach(sndLoad) } catch (e) {}
    const play = (n, v = 1, o) => { try { return sndPlay(n, v * (lite ? .6 : 1), o) } catch (e) { return null } };
    const swell = (v, s) => { if (snd) { snd.bed.set(Math.min(.95, v), .25); setTimeout(() => snd && snd.bed.set(lite ? .2 : .42, 2.5), s * 1000) } };

    /* ---------- overlays ---------- */
    const $h = s => host.querySelector(s);
    function bug() {
      const b = $h('#bkSc'); if (b) b.innerHTML = `<b>${G.shown.r}</b><i>-</i><b>${G.shown.b}</b>`;
      nets.forEach(n => { const c = n.scTex.image, x = c.getContext('2d'); x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#ff2b2b'; x.font = '900 46px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(Math.max(0, Math.ceil(G.shot))).padStart(2, '0'), 64, 34); n.scTex.needsUpdate = true });
    }
    function led() {
      const c = tlTex.image, x = c.getContext('2d'); x.fillStyle = '#05070d'; x.fillRect(0, 0, 1024, 96); x.textBaseline = 'middle'; x.font = '900 54px sans-serif';
      x.fillStyle = KIT.r.j; x.textAlign = 'left'; x.fillText(`${TEAMS.r.e || ''} ${G.shown.r}`, 30, 50); x.fillStyle = KIT.b.j; x.textAlign = 'right'; x.fillText(`${G.shown.b} ${TEAMS.b.e || ''}`, 994, 50);
      x.fillStyle = '#ffd23f'; x.textAlign = 'center'; x.font = '900 40px sans-serif'; x.fillText(G.qtxt || 'Q1', 512, 50); tlTex.needsUpdate = true;
    }
    function pop(t, txt) { const b = $h('#bkSc'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop') } if (opt.onPop) opt.onPop(t, txt) }
    function banner(t, big, small) { const d = document.createElement('div'); d.className = 'fb-ban'; d.style.setProperty('--c', t === 'x' ? '#ffd23f' : TEAMS[t].c); d.innerHTML = `<b>${big}</b>${small ? `<small>${esc(small)}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 3300) }
    const com = txt => { const c = $h('#bkCom'); if (c) c.textContent = txt; footCom(txt) };

    /* ---------- game state ---------- */
    const G = { shown: { r: 0, b: 0 }, want: { r: 0, b: 0 }, q: [], phase: 'play', poss: Math.random() < .5 ? 'r' : 'b', step: null, shot: 24, ts: 1, end: null, qtxt: 'Q1', hold: 0, pace: 0, lastPass: 0, lastEv: 0, nextProbe: 5, arr: 0 };
    const B = { owner: null, fl: null, dph: 0, x: 0, y: 1, z: 0, lastB: 0 };
    let tNow = 0; const now = () => tNow;
    const hoopX = t => homeX(t) * HX;
    function spots(t) {   // a five-out shape around the basket this team attacks, drifting a little
      const s = homeX(t), hx = s * HX, j = Math.sin(tNow * .5) * .6;
      return [[hx - s * 8.1, j], [hx - s * 6.1, -4.6 + j * .5], [hx - s * 6.1, 4.6 - j * .5], [hx - s * 1.2, -6.4], [hx - s * 2.6, 1.6 + j]];
    }
    function setup() { const a = G.poss, d = a === 'r' ? 'b' : 'r', sp = spots(a); team(a).forEach((p, i) => { p.tx = sp[i][0]; p.tz = sp[i][1] }); team(d).forEach((p, i) => guard(p, team(a)[i], a)) }
    function guard(p, o, a) { const hx = hoopX(a), dx = hx - o.x, dz = -o.z, L = Math.hypot(dx, dz) || 1; p.tx = o.x + dx / L * 1.1; p.tz = o.z + dz / L * 1.1; p.mark = o }
    function giveBall(p) { B.owner = p; B.fl = null; G.poss = p.t; G.shot = 24 }
    function throwTo(to, dur, peak, after, from) {
      const s = from || { x: B.x, y: B.y, z: B.z }; B.owner = null;
      B.fl = { x0: s.x, y0: s.y, z0: s.z, x1: to.x, y1: to.y, z1: to.z, t0: now(), d: dur, h: peak, after };
    }
    function pass(to) { if (!B.owner || B.owner === to) return; const d = Math.hypot(to.x - B.x, to.z - B.z); throwTo({ x: to.x, y: 1.3, z: to.z }, Math.max(.35, d / 13), Math.min(.9, d * .05), () => giveBall(to)); G.lastPass = now(); if (Math.random() < .35) play(Math.random() < .5 ? 'bb_squeak1' : 'bb_squeak2', .35) }

    // a play driven by one answer: ev = { t, pts (0 miss, 2, 3), name }
    function run(ev) {
      const t = ev.t, o = t === 'r' ? 'b' : 'r', s = homeX(t), hx = s * HX, seq = [];
      if (G.poss !== t || !B.owner) seq.push([0, () => { const thief = team(t).reduce((a, p) => Math.hypot(p.x - B.x, p.z - B.z) < Math.hypot(a.x - B.x, a.z - B.z) ? p : a); if (B.owner && B.owner.t !== t) { com(`✋ ${TEAMS[t].n} يقطع الكرة`); play('bb_squeak2', .5) } throwTo({ x: thief.x, y: 1.2, z: thief.z }, .35, .2, () => giveBall(thief)) }], [.5, () => setup()]);
      let sh = null, spot = null, fdur = 1.2;
      seq.push([seq.length ? .9 : .1, () => {
        const tm = team(t); sh = ev.pts === 3 ? tm[1 + ((Math.random() * 3) | 0)] : tm[(Math.random() * 5) | 0];
        // a three from behind the arc (6.75 m; 6.6 m in the corners), a two from inside it, a miss from around the basket
        const a = ev.pts === 3 ? rnd(-1.25, 1.25) : rnd(-1.1, 1.1), d = ev.pts === 3 ? rnd(7.3, 7.8) : ev.pts === 2 ? (Math.random() < .45 ? rnd(.9, 1.3) : rnd(2.4, 4.8)) : rnd(1.4, 5.2);
        spot = { x: hx - s * Math.cos(a) * d, z: clamp(Math.sin(a) * d, -7.05, 7.05) };
        if (ev.pts === 3 && Math.abs(Math.sin(a) * d) > 6.3) { spot.z = Math.sign(Math.sin(a)) * 7.05; spot.x = hx - s * rnd(.3, 1.6) }
        G.arr = now();
        sh.tx = spot.x; sh.tz = spot.z; if (B.owner !== sh) pass(sh);
        com(ev.pts === 3 ? `${ev.name || TEAMS[t].n} خلف القوس…` : ev.pts ? `${ev.name || TEAMS[t].n} يهاجم السلة` : ev.idle ? `${TEAMS[t].n} يبني هجمة…` : `${TEAMS[t].n} يحاول التسجيل`);
      }]);
      seq.push([() => !spot || Math.hypot(sh.x - spot.x, sh.z - spot.z) < .3 || now() - G.arr > 2.6 ? 0 : 1e9, () => { if (spot) { sh.x = spot.x; sh.z = spot.z; sh.vx = sh.vz = 0 } if (B.owner !== sh) giveBall(sh); sh.act = 'shoot'; sh.at = now(); sh.tx = sh.x; sh.tz = sh.z; G.focus = { x: hx * .82, z: 0, until: now() + 2.6 } }]);
      seq.push([.42, () => {
        const make = ev.pts > 0, rel = { x: sh.x + (hx - sh.x) * .04, y: 2.75, z: sh.z }, dist = Math.hypot(hx - sh.x, sh.z), dur = .75 + dist * .055; fdur = dur;
        const lay = dist < 1.6, peak = lay ? .6 : 1.6 + dist * .09;
        if (make) throwTo({ x: hx, y: RIM + .02, z: rnd(-.03, .03) }, dur, peak, () => {
          const n = netAt(s); n.pull = 1; play('bb_swish', .9); if (Math.random() < .3) play('bb_rim', .25);
          B.fl = { x0: hx, y0: RIM, z0: 0, x1: hx - s * .4, y1: .12, z1: rnd(-.5, .5), t0: now(), d: .5, h: 0, drop: 1, after: () => {} };
          G.shown[t] += ev.pts; bug(); led(); pop(t, ev.pts);
          if (ev.pts === 3) { banner(t, TR('🔥 ثلاثية!', '🔥 THREE!'), ev.name); play('bb_three', 1); swell(.95, 4) } else { play('bb_cheer', .75); swell(.8, 2.6) }
          com(`🏀 ${ev.pts === 3 ? 'ثلاثية' : 'سلة'} لـ${TEAMS[t].n}${ev.name ? ` · ${ev.name}` : ''}`); if (opt.onScore) opt.onScore(t, ev.pts, ev.name);
          P.filter(p => p.t === t).forEach(p => { if (Math.random() < .6) { p.act = 'cel'; p.at = now() } });
        }, rel);
        else throwTo({ x: hx - s * .2, y: RIM + .05, z: rnd(-.12, .12) }, dur, peak, () => {
          play('bb_rim', .8); const rb = team(o).reduce((a, p) => Math.abs(p.x - hx) < Math.abs(a.x - hx) ? p : a);
          B.fl = { x0: B.x, y0: B.y, z0: B.z, x1: rb.x, y1: 1.6, z1: rb.z, t0: now(), d: .7, h: 1.1, after: () => { giveBall(rb); rb.act = 'reb'; rb.at = now() } }; com(`❌ الرمية ضاعت… ${TEAMS[o].n} يلتقط المرتدة`);
        }, rel);
      }]);
      seq.push([() => fdur + (ev.pts ? 1.5 : 1.3), () => {
        if (ev.pts) { const ib = team(o)[0]; ib.x = hx + s * 1.2; ib.z = -7.9; ib.tx = ib.x; ib.tz = ib.z; const r = team(o)[1]; giveBall(ib); G.poss = o; setup(); r.tx = hx - s * 2; r.tz = -4; pass(r) }
        else { G.poss = o; setup() }
      }]);
      seq.push([.5, () => {}]);
      G.step = { seq, i: 0, t: now() }; G.lastEv = now();
    }
    function stepSeq() {
      const st = G.step; if (!st) return;
      const d = st.seq[st.i][0], dd = typeof d === 'function' ? d() : d;
      if (now() - st.t >= dd) { st.seq[st.i][1](); st.i++; st.t = now(); if (st.i >= st.seq.length) G.step = null }
    }

    /* ---------- per-frame motion ---------- */
    function movePlayer(p, dt) {
      if (p.ref) { p.tx = clamp(B.x * .8 + (p.i ? 3 : -3), -12, 12); p.tz = p.i ? 8.3 : -8.3 }
      else if (G.poss && p.t !== G.poss && p.mark && !G.step) guard(p, p.mark, G.poss);
      else if (p.mark && p.t !== G.poss) guard(p, p.mark, G.poss);
      const busy = p.act === 'shoot' || p.act === 'cel' && now() - p.at < 1.4;
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz), vmax = p.ref ? 4 : (p.t === G.poss ? 6.5 : 6.8);
      let ax = 0, az = 0; if (!busy && d > .08) { const want = Math.min(vmax, d * 2.4); ax = (dx / d * want - p.vx) * 4; az = (dz / d * want - p.vz) * 4 } else { ax = -p.vx * 6; az = -p.vz * 6 }
      p.vx += ax * dt; p.vz += az * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.x = clamp(p.x, -CX - 1, CX + 1); p.z = clamp(p.z, -CZ - 1.6, CZ + 1.6);
      const sp = Math.hypot(p.vx, p.vz), look = B.owner === p || sp > .6 ? Math.atan2(p.vx, p.vz) : Math.atan2(B.x - p.x, B.z - p.z);
      let df = (B.owner === p && sp < .6 ? Math.atan2(hoopX(p.t) - p.x, -p.z) : look) - p.face; df = Math.atan2(Math.sin(df), Math.cos(df)); p.face += df * Math.min(1, dt * 8);
      p.ph += dt * (2.2 + sp * 2.1); pose(p, sp, dt);
    }
    function pose(p, sp, dt) {
      const m = p.m, a = Math.min(1, sp / 6), sw = Math.sin(p.ph), cw = Math.cos(p.ph), def = !p.ref && p.t !== G.poss && !G.step;
      let y = Math.abs(Math.sin(p.ph)) * .05 * a, lean = .1 * a, crouch = def ? .16 : 0;
      m.legs[0].th.rotation.x = sw * .75 * a - crouch * 1.4; m.legs[1].th.rotation.x = -sw * .75 * a - crouch * 1.4;
      m.legs[0].kn.rotation.x = Math.max(0, -cw) * 1.1 * a + crouch * 2.2; m.legs[1].kn.rotation.x = Math.max(0, cw) * 1.1 * a + crouch * 2.2;
      m.arms.forEach((A, k) => { const s = k ? 1 : -1; A.s0.rotation.x = -(k ? sw : -sw) * .6 * a; A.s0.rotation.z = .12 * s + (def ? .8 * s : 0); A.el.rotation.x = -.5 - .4 * a });
      m.hips.position.y = 1 - crouch * .55; m.ch.position.y = 1.02 - crouch * .55; m.ch.rotation.y = -sw * .15 * a; m.head.rotation.y = 0;
      if (B.owner === p && p.act !== 'shoot') { const A = m.arms[1], dph = Math.abs(Math.sin(B.dph)); A.s0.rotation.x = -.5 - dph * .35; A.el.rotation.x = -.7 + dph * .5; lean += .12 }
      if (p.act === 'shoot') {
        const k = (now() - p.at) / .9; if (k > 1.3) p.act = 'run';
        const up = k < .25 ? -k * .5 : k < 1 ? Math.sin((k - .25) / .75 * Math.PI) * .55 : 0; y = Math.max(0, up); m.legs.forEach(L => { L.th.rotation.x = k < .25 ? -.6 : -.1; L.kn.rotation.x = k < .25 ? 1.1 : .15 });
        m.arms.forEach((A, i) => { A.s0.rotation.x = -2.6 - (k > .45 ? .3 : 0); A.s0.rotation.z = (i ? 1 : -1) * .1; A.el.rotation.x = k > .45 ? -.1 : -1.4 }); lean = -.05;
      } else if (p.act === 'cel') { const k = now() - p.at; if (k > 1.6) p.act = 'run'; m.arms.forEach((A, i) => { A.s0.rotation.x = -2.9; A.s0.rotation.z = (i ? 1 : -1) * (.4 + Math.sin(k * 12) * .15); A.el.rotation.x = -.2 }); y = Math.abs(Math.sin(k * 7)) * .18 }
      else if (p.act === 'reb') { const k = now() - p.at; if (k > .8) p.act = 'run'; y = Math.sin(Math.min(1, k / .6) * Math.PI) * .45; m.arms.forEach(A => { A.s0.rotation.x = -2.8; A.el.rotation.x = -.2 }) }
      m.root.position.set(p.x, y, p.z); m.root.rotation.y = p.face; m.body.rotation.x = lean;
    }
    function moveBall(dt) {
      if (B.fl) {
        const f = B.fl, k = Math.min(1, (now() - f.t0) / f.d), e = f.drop ? k * k : k;
        B.x = f.x0 + (f.x1 - f.x0) * e; B.z = f.z0 + (f.z1 - f.z0) * e; B.y = f.y0 + (f.y1 - f.y0) * e + f.h * 4 * k * (1 - k);
        if (k >= 1) { B.fl = null; if (f.drop) { play('bb_bounce', .5); B.loose = { t0: now(), x: B.x, z: B.z } } f.after && f.after() }
      } else if (B.owner) {
        const p = B.owner, f = p.face, side = .32, hx = p.x + Math.sin(f) * .3 + Math.cos(f) * side, hz = p.z + Math.cos(f) * .3 - Math.sin(f) * side;
        if (p.act === 'shoot') { B.x = p.x + Math.sin(f) * .15; B.z = p.z + Math.cos(f) * .15; B.y = 2.4 + p.m.root.position.y }
        else { const per = Math.hypot(p.vx, p.vz) > 1 ? .42 : .58, prev = Math.sin(B.dph); B.dph += dt * Math.PI / per; const s = Math.abs(Math.sin(B.dph)); B.x = hx; B.z = hz; B.y = .12 + s * .9; if (Math.sign(Math.sin(B.dph)) !== Math.sign(prev) && now() - B.lastB > .2) { B.lastB = now(); play('bb_bounce', lite ? .12 : .22, { rate: .95 + Math.random() * .1 }) } }
      } else if (B.loose) { const k = now() - B.loose.t0; B.y = .12 + Math.abs(Math.sin(k * 7)) * Math.max(0, .9 - k * .6) }
      ball.position.set(B.x, B.y, B.z); ball.rotation.x += dt * 6; bshadow.position.set(B.x, .005, B.z);
    }
    function idle() {   // ball movement between plays: swing passes around the arc
      if (G.step || G.phase !== 'play' || !B.owner) return;
      G.shot = Math.max(0, G.shot - 1 / 60 * G.ts);
      if (now() - G.lastPass > rnd(1.6, 2.8)) { const mates = team(B.owner.t).filter(p => p !== B.owner); pass(mates[(Math.random() * mates.length) | 0]) }
      if (G.shot <= 0) { G.shot = 24; play('bb_buzzer', .25) }
      // nobody is scoring: the team with the ball still attacks, gets near the basket, and misses
      if (!G.q.length && now() - G.lastEv > G.nextProbe) { G.nextProbe = rnd(6, 10); run({ t: G.poss, pts: 0, name: '', idle: 1 }) }
    }
    function nets_(dt) { nets.forEach(n => { if (n.pull <= 0) return; n.pull = Math.max(0, n.pull - dt * 1.6); const a = n.net.geometry.attributes.position, k = Math.sin(n.pull * Math.PI); for (let i = 0; i < a.count; i++) { const r = Math.floor(i / 12); a.array[i * 3 + 1] = n.base[i * 3 + 1] * (1 + k * .5); a.array[i * 3] = n.base[i * 3] * (1 - k * .25 * r / 6); a.array[i * 3 + 2] = n.base[i * 3 + 2] * (1 - k * .25 * r / 6) } a.needsUpdate = true }) }

    /* ---------- camera: broadcast from the side, leaning in on shots ---------- */
    const camPos = new T3.Vector3(0, 7.5, 19), camLook = new T3.Vector3(0, 1.2, 0);
    function camera(dt) {
      if (window.__BBCAM) { const c = window.__BBCAM; cam.position.set(...c.p); cam.lookAt(...c.l); return }
      const f = G.focus && now() < G.focus.until ? G.focus : null, bx = f ? f.x : B.x;
      const tp = new T3.Vector3(clamp(bx * .62, -8, 8), f ? 5.6 : 7.2, f ? 14.5 : 18.5), tl = new T3.Vector3(clamp(bx * .82, -10, 10), 1.3, f ? 0 : -.6);
      if (G.phase === 'end') { tp.set(Math.sin(tNow * .1) * 14, 8, Math.cos(tNow * .1) * 16); tl.set(0, 1, 0) }
      camPos.lerp(tp, Math.min(1, dt * 1.6)); camLook.lerp(tl, Math.min(1, dt * 2.2)); cam.position.copy(camPos); cam.lookAt(camLook);
    }

    /* ---------- loop ---------- */
    let alive = true, raf = 0, last = performance.now(), rs = 0;
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(32 * Math.PI / 180) / cam.aspect) * 180 / Math.PI, 38, 80); cam.updateProjectionMatrix() };
    const ro = new ResizeObserver(size); ro.observe(host); size();
    giveBall(team(G.poss)[0]); setup(); P.forEach(p => { p.x = p.tx; p.z = p.tz }); bug(); led();
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      let dt = Math.min(.05, (t - last) / 1000); last = t; if (document.hidden) return;
      G.ts = G.q.length > 3 ? 1.8 : G.q.length > 1 ? 1.35 : 1; dt *= G.ts; tNow += dt;
      if (!G.step && G.q.length && G.phase === 'play') run(G.q.shift());
      stepSeq(); idle(); P.forEach(p => movePlayer(p, dt)); REFS.forEach(p => movePlayer(p, dt)); moveBall(dt); nets_(dt); camera(dt);
      if ((rs += dt) > .25) { rs = 0; bug() }
      R.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);
    if (!lite) setTimeout(() => { play('bb_buzzer', .5); swell(.7, 2) }, 400);

    return {
      event(t, pts, name) {   // one answer from team t
        if (G.phase !== 'play') return; if (!pts && (G.q.length || G.step)) return;   // misses only play out when nothing else is waiting
        if (G.q.length > 6) { const e = G.q.shift(); G.shown[e.t] += e.pts; bug(); led() }   // a long backlog: older baskets count straight away
        G.q.push({ t, pts, name });
      },
      setScore(w) { G.want = { ...w }; if (!G.q.length && !G.step && (w.r < G.shown.r || w.b < G.shown.b)) { G.shown = { ...w }; bug(); led() } },
      clock(pr, txt) { const q = clamp(1 + Math.floor(pr * 4 - 1e-9), 1, 4); G.qtxt = txt || `Q${q}`; const c = $h('#bkCk'); if (c) { const left = (1 - (pr * 4 - (q - 1))) * 600; c.textContent = pr >= 1 ? 'نهاية' : `${G.qtxt}  ${String(Math.floor(left / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}` } led() },
      done: () => G.phase === 'end',
      final(w) {
        if (G.phase === 'end') return; if ((G.q.length || G.step) && !G.hold) G.hold = performance.now();
        if (G.hold && performance.now() - G.hold < 9000 && (G.q.length || G.step)) return;
        G.q = []; G.shown = { ...G.want }; bug(); led(); G.phase = 'end'; play('bb_buzzer', .9); swell(.95, 5);
        banner(w === 'd' ? 'x' : w, TR('نهاية المباراة', 'FULL TIME'), w === 'd' ? TR(`تعادل ${G.shown.r} - ${G.shown.b}`, `Draw ${G.shown.r} - ${G.shown.b}`) : TR(`فاز ${TEAMS[w].n} ${G.shown.r} - ${G.shown.b}`, `${TEAMS[w].n} win ${G.shown.r} - ${G.shown.b}`));
        if (w !== 'd') team(w).forEach(p => { p.act = 'cel'; p.at = now() + Math.random() });
        const c = $h('#bkCk'); if (c) c.textContent = 'نهاية المباراة';
      },
      stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { snd && snd.bed.stop() } catch (e) {} scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); R.dispose(); R.domElement.remove() },
      _dbg: { G, B, P, cam, scene, R },
    };
  }

  /* 🏝️ BoardPlus island challenge (paintball), copied with small shims — updated Dec 22 2026: green team, paintball kit, wash station */
  /* 🟢 the island's own team colours (BoardPlus FT_G): your team is green, the rivals blue (never red on the island) */
  const FT_G = { n: 'فريقك', e: '🟢', c: '#1fa64f', p: '#2fd36a' };
  function ftEngine(host, sq, opt = {}) {
    /* تحدي الجزيرة: جزيرة استوائية فيها أشجار وصخور وصناديق وحصنين وبرج في النص، فريقين (الأخضر والأزرق) بلبس بينت بول حقيقي
       (قميص بأكمام، صديري، بنطلون كارجو، جوانتي، بوت، نضارة حماية) وكل واحد معاه مسدس ألوان. كل إجابة صحيحة = طلقة ألوان على لاعب الفريق التاني
       اللي فريقك بيلوّنه (التلوين بيزيد: ١/٣ ثم ٢/٣)، والإجابة التالتة تكمّل تلوينه بالكامل = نقطة للفريق. اللاعب اللي اتلوّن بالكامل يرفع إيده
       ويروح محطة الغسيل عند حصن فريقه، يغسل اللون ويرجع. الفريق المتقدّم بيرفع علمه على البرج، والعاصفة البنفسجية بتضيق مع الأسئلة. */
    const T3 = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
    const R = new T3.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap; host.prepend(R.domElement);
    const scene = new T3.Scene(); scene.fog = new T3.Fog(0xbfe3ff, 70, 170);
    const cam = new T3.PerspectiveCamera(42, 16 / 9, .1, 500);
    const col = h => new T3.Color(h).convertSRGBToLinear();
    const mat = (c, r = .7, m = 0) => new T3.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m });
    const TM = { r: typeof FT_G !== 'undefined' ? FT_G : TEAMS.r, b: TEAMS.b };   // the island's teams: green and blue (no red: it must never look like blood)
    const KIT = { r: { j: TM.r.c, s: '#2b2f3a', tr: '#ffffff', no: '#ffffff' }, b: { j: TM.b.c, s: '#2b2f3a', tr: '#ffffff', no: '#ffffff' } };
    const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } return t };
    const IR = 22;   // island radius

    /* ---------- sky, sea, island ---------- */
    const skyTex = canvasTex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f7fe0'); g.addColorStop(.45, '#8fd0ff'); g.addColorStop(.5, '#d9f1ff'); g.addColorStop(1, '#d9f1ff'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
    scene.add(new T3.Mesh(new T3.SphereGeometry(240, 32, 16), new T3.MeshBasicMaterial({ map: skyTex, side: T3.BackSide, fog: false, depthWrite: false })));
    const cloudTex = canvasTex(256, 128, (x) => { for (let i = 0; i < 18; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); const cx = 40 + Math.random() * 176, cy = 50 + Math.random() * 40, r = 18 + Math.random() * 26; x.save(); x.translate(cx, cy); x.scale(r, r * .7); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore() } });
    const clouds = []; for (let i = 0; i < (lite ? 5 : 12); i++) { const c = new T3.Sprite(new T3.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, transparent: true, opacity: rnd(.6, .95) })); c.scale.set(rnd(30, 60), rnd(12, 22), 1); const a = rnd(0, 6.28), r = rnd(90, 170); c.position.set(Math.cos(a) * r, rnd(35, 70), Math.sin(a) * r); scene.add(c); clouds.push(c) }
    const seaTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#1c8fd6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(255,255,255,${Math.random() * .25})`; x.lineWidth = 1.5; const y = Math.random() * h, x0 = Math.random() * w; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 8, y - 3, x0 + 16, y); x.stroke() } }, [40, 40]);
    const sea = new T3.Mesh(new T3.CircleGeometry(400, 48), new T3.MeshStandardMaterial({ map: seaTex, roughness: .25, metalness: .1, color: col('#ffffff') })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.35; scene.add(sea);
    const sand = new T3.Mesh(new T3.CircleGeometry(IR + 4.5, 64), mat('#f2d9a0', .95)); sand.rotation.x = -Math.PI / 2; sand.position.y = -.12; sand.receiveShadow = true; scene.add(sand);
    const grassTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#5cb84a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '30,90,20' : '170,230,120'},${Math.random() * .18})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 4) } for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(120,180,70,.25)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 80, 20 + Math.random() * 50, Math.random() * 3, 0, 7); x.fill() } });
    const grass = new T3.Mesh(new T3.CircleGeometry(IR, 64), new T3.MeshStandardMaterial({ map: grassTex, roughness: .95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
    scene.add(new T3.HemisphereLight(0xdff2ff, 0x5c8a3a, .7));
    const sun = new T3.DirectionalLight(0xfff3dc, 1.35); sun.position.set(-20, 34, 18); sun.castShadow = !lite; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -.0005; scene.add(sun);

    /* ---------- props: trees, rocks, crates, the two forts and the tower ---------- */
    const COVER = [];   // circles the players walk around
    const tree = (x, z, s = 1) => { const g = new T3.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); const tk = new T3.Mesh(new T3.CylinderGeometry(.18, .26, 1.6, 7), mat('#7a5232', .9)); tk.position.y = .8; tk.castShadow = !lite; g.add(tk);
      const lm = mat(['#3f9b3a', '#4caf50', '#2e8b57'][(Math.random() * 3) | 0], .85); for (let i = 0; i < 3; i++) { const c = new T3.Mesh(new T3.ConeGeometry(1.1 - i * .25, 1.4, 8), lm); c.position.y = 1.9 + i * .7; c.castShadow = !lite; g.add(c) } scene.add(g); COVER.push({ x, z, r: .9 * s }) };
    const palm = (x, z) => { const g = new T3.Group(); g.position.set(x, 0, z); let y = 0; for (let i = 0; i < 6; i++) { const s = new T3.Mesh(new T3.CylinderGeometry(.16, .2, .6, 7), mat('#a07a4a', .9)); s.position.set(i * .06, y + .3, 0); s.rotation.z = -.05 * i; s.castShadow = !lite; g.add(s); y += .58 }
      const lm = mat('#3fae4a', .8); for (let i = 0; i < 6; i++) { const l = new T3.Mesh(new T3.ConeGeometry(.28, 2.2, 4), lm); l.position.set(.36, y + .1, 0); l.rotation.set(0, i * 1.05, 1.9); l.translateY(1); g.add(l) } scene.add(g); COVER.push({ x, z, r: .5 }) };
    const rock = (x, z, s) => { const m = new T3.Mesh(new T3.DodecahedronGeometry(s, 0), mat('#9aa3ad', .95)); m.position.set(x, s * .5, z); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.castShadow = m.receiveShadow = !lite; scene.add(m); COVER.push({ x, z, r: s }) };
    const crateTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c58a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.beginPath(); x.moveTo(8, 8); x.lineTo(w - 8, h - 8); x.stroke(); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(80,40,10,.15)'; x.fillRect(0, i * 22, w, 2) } });
    const crate = (x, z, s = 1.1, ry = 0) => { const m = new T3.Mesh(new T3.BoxGeometry(s, s, s), new T3.MeshStandardMaterial({ map: crateTex, roughness: .8 })); m.position.set(x, s / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = !lite; scene.add(m); COVER.push({ x, z, r: s * .75 }) };
    const fort = (t, x) => { const g = new T3.Group(); g.position.set(x, 0, 0); const c = TM[t].c; const wm = mat('#e8e2d4', .8), cm = mat(c, .6);
      const base = new T3.Mesh(new T3.BoxGeometry(4.2, 2.6, 4.2), wm); base.position.y = 1.3; base.castShadow = base.receiveShadow = !lite; g.add(base);
      for (let i = 0; i < 4; i++) { const tw = new T3.Mesh(new T3.CylinderGeometry(.55, .6, 3.6, 10), wm); tw.position.set(i % 2 ? 2.1 : -2.1, 1.8, i < 2 ? 2.1 : -2.1); tw.castShadow = !lite; g.add(tw); const rf = new T3.Mesh(new T3.ConeGeometry(.75, 1.1, 10), cm); rf.position.set(tw.position.x, 4.15, tw.position.z); g.add(rf) }
      const door = new T3.Mesh(new T3.BoxGeometry(.1, 1.4, 1.1), mat('#5a3a20', .8)); door.position.set(x < 0 ? 2.12 : -2.12, .7, 0); g.add(door);
      const pole = new T3.Mesh(new T3.CylinderGeometry(.05, .05, 2.6, 6), mat('#dddddd', .3, .6)); pole.position.set(0, 3.9, 0); g.add(pole);
      const fg = new T3.PlaneGeometry(1.4, .85, 10, 3), fl = new T3.Mesh(fg, new T3.MeshStandardMaterial({ color: col(c), side: T3.DoubleSide, roughness: .7 })); fl.position.set(.7, 4.75, 0); g.add(fl);
      scene.add(g); COVER.push({ x, z: 0, r: 3.4 }); return { fl, base: fg.attributes.position.array.slice() } };
    const flags = [fort('r', -15.5), fort('b', 15.5)], TOWER = { fl: null, t: null };
    { // the tower in the middle
      const g = new T3.Group(); const wm = mat('#d8c7a4', .85); for (let i = 0; i < 4; i++) { const f = new T3.Mesh(new T3.BoxGeometry(2.6 - i * .3, .2, 2.6 - i * .3), mat('#8a6a48', .85)); f.position.y = .1 + i * 1.6; f.castShadow = f.receiveShadow = !lite; g.add(f);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const p = new T3.Mesh(new T3.BoxGeometry(.18, 1.6, .18), wm); p.position.set(a * (1.15 - i * .15), .9 + i * 1.6, b * (1.15 - i * .15)); g.add(p) }) }
      const top = new T3.Mesh(new T3.ConeGeometry(1.4, 1.2, 4), mat('#ffb020', .6)); top.position.y = 7; top.rotation.y = Math.PI / 4; g.add(top);
      const pole = new T3.Mesh(new T3.CylinderGeometry(.05, .05, 2.4, 6), mat('#dddddd', .3, .6)); pole.position.y = 8.6; g.add(pole);
      const fg = new T3.PlaneGeometry(1.5, .9, 10, 3); TOWER.fl = new T3.Mesh(fg, new T3.MeshStandardMaterial({ color: col('#ffffff'), side: T3.DoubleSide, roughness: .7 })); TOWER.fl.position.set(.75, 9.3, 0); TOWER.fl.visible = false; g.add(TOWER.fl);
      flags.push({ fl: TOWER.fl, base: fg.attributes.position.array.slice() });
      scene.add(g); COVER.push({ x: 0, z: 0, r: 1.9 });
    }
    const NT = lite ? 10 : 22; for (let i = 0; i < NT; i++) { const a = i / NT * 6.28 + rnd(-.1, .1), r = rnd(IR - 3.5, IR - .8); (i % 3 ? tree : palm)(Math.cos(a) * r, Math.sin(a) * r, rnd(.9, 1.3)) }
    /* ---------- the wash stations: a shower by each fort where a fully painted player washes the paint off ---------- */
    const WASH = {};
    ['r', 'b'].forEach(t => { const s = t === 'r' ? -1 : 1, x = s * 11.6, z = -7.6, g = new T3.Group(); g.position.set(x, 0, z);
      const tile = new T3.Mesh(new T3.CylinderGeometry(1.15, 1.2, .1, 28), mat('#d6eef7', .35)); tile.position.y = .05; tile.receiveShadow = true; g.add(tile);
      const rim = new T3.Mesh(new T3.TorusGeometry(1.15, .06, 6, 28), mat(TM[t].c, .5)); rim.rotation.x = Math.PI / 2; rim.position.y = .1; g.add(rim);
      const pm = mat('#c9ced6', .3, .7); [-1, 1].forEach(k => { const p = new T3.Mesh(new T3.CylinderGeometry(.06, .07, 2.7, 8), pm); p.position.set(k * .9, 1.35, -.2); p.castShadow = !lite; g.add(p) });
      const bar = new T3.Mesh(new T3.CylinderGeometry(.05, .05, 1.9, 8), pm); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.68, -.2); g.add(bar);
      const arm = new T3.Mesh(new T3.CylinderGeometry(.035, .035, .45, 8), pm); arm.rotation.x = Math.PI / 2; arm.position.set(0, 2.62, .02); g.add(arm);
      const hd = new T3.Mesh(new T3.CylinderGeometry(.2, .12, .1, 14), pm); hd.position.set(0, 2.55, .22); g.add(hd);
      const sign = new T3.Sprite(new T3.SpriteMaterial({ map: canvasTex(256, 96, (x, w, h) => { x.fillStyle = TM[t].c; x.beginPath(); x.roundRect ? x.roundRect(4, 6, w - 8, h - 12, 30) : x.rect(4, 6, w - 8, h - 12); x.fill(); x.fillStyle = '#fff'; x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText('🚿 غسيل', w / 2, h / 2 + 2) }), depthWrite: false }));
      sign.scale.set(1.7, .64, 1); sign.position.set(0, 3.25, -.2); g.add(sign);
      const pud = new T3.Mesh(new T3.CircleGeometry(.95, 24), new T3.MeshBasicMaterial({ color: col('#7cc6ff'), transparent: true, opacity: 0, depthWrite: false })); pud.rotation.x = -Math.PI / 2; pud.position.y = .12; g.add(pud);
      scene.add(g); WASH[t] = { x, z: z + .15, head: new T3.Vector3(x, 2.5, z + .22), pud, on: 0 }; COVER.push({ x, z: z - .2, r: .5 });
    });
    for (let i = 0, k = 0; i < (lite ? 5 : 9) && k < 80; k++) { const a = rnd(0, 6.28), r = rnd(5, IR - 5), x = Math.cos(a) * r, z = Math.sin(a) * r, s = rnd(.5, 1.1); if (COVER.some(c => Math.hypot(c.x - x, c.z - z) < c.r + s + 1.2)) continue; rock(x, z, s); i++ }
    [[-8, 5], [-8, -5.5], [8, 5.5], [8, -5], [-3.5, 9], [3.5, -9], [0, 10.5], [0, -10.5], [-11, 0], [11, 0]].forEach(([x, z], i) => crate(x, z, rnd(.9, 1.25), i));

    /* ---------- the storm: a violet wall that closes in as the questions go by ---------- */
    const stormTex = canvasTex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(150,80,255,0)'); g.addColorStop(.35, 'rgba(150,80,255,.1)'); g.addColorStop(1, 'rgba(110,40,220,.26)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { x.strokeStyle = `rgba(230,200,255,${Math.random() * .22})`; x.lineWidth = 2; const xx = Math.random() * w; x.beginPath(); x.moveTo(xx, h); x.lineTo(xx + rnd(-30, 30), 0); x.stroke() } }, [6, 1]);
    const storm = new T3.Mesh(new T3.CylinderGeometry(1, 1, 30, 64, 1, true), new T3.MeshBasicMaterial({ map: stormTex, transparent: true, side: T3.DoubleSide, depthWrite: false })); storm.position.y = 14.5; scene.add(storm);
    let stormR = IR + 40, stormT = IR + 40;   // starts far beyond the beach, closes in to the middle

    /* ---------- people ---------- */
    const FSKIN = [0xf3bf94, 0xdc9f70, 0xc27e50, 0xa0663d, 0x80502e, 0x603a20, 0xf6c9a2, 0xcf9061, 0xe8ad80];
    const FHAIR = [0x18100b, 0x2a1910, 0x0d0d0d, 0x3f2716, 0x5c3c22, 0x1d1510, 0x8a6236, 0x0f0b09];
    const FIRIS = ['#4a2c17', '#3b2414', '#5a3a1e', '#2d1a0e', '#6b4a2b', '#3f6e8c', '#5c7a3a', '#3a2516'];
    const css = h => '#' + new T3.Color(h).getHexString(), tint = (h, f, a) => { const c = new T3.Color(h); return `rgba(${Math.round(Math.min(255, c.r * 255 * f))},${Math.round(Math.min(255, c.g * 255 * f))},${Math.round(Math.min(255, c.b * 255 * f))},${a == null ? 1 : a})` };
    const faceMemo = new Map(), cnv = (w, h, f) => canvasTex(w, h, f);
    function faceTex(skin, hair, o) {
      const key = [skin, hair, o.beard, o.iris, o.bald].join('|'); if (faceMemo.has(key)) return faceMemo.get(key);
      const tx = cnv(512, 256, (x, w, h) => {
        const cx = 128, ey = 126, blob = (X, Y, rx, ry, col, blur) => { x.save(); x.filter = blur ? `blur(${blur}px)` : 'none'; x.fillStyle = col; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.restore() };
        x.fillStyle = css(skin); x.fillRect(0, 0, w, h);
        let g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, tint(skin, .7)); g.addColorStop(.28, tint(skin, .95)); g.addColorStop(.5, tint(skin, 1.05)); g.addColorStop(.72, tint(skin, .95)); g.addColorStop(1, tint(skin, .7)); x.fillStyle = g; x.fillRect(0, 0, 256, h);
        x.fillStyle = tint(skin, .72); x.fillRect(256, 0, 256, h);
        g = x.createLinearGradient(0, 180, 0, 256); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.6, tint(skin, .55, .45)); g.addColorStop(1, tint(skin, .45, .8)); x.fillStyle = g; x.fillRect(0, 180, 512, 76);
        // forehead light, brow shadow, eye sockets, cheeks
        blob(cx, 96, 52, 22, 'rgba(255,255,255,.08)', 10); blob(cx, 116, 58, 9, tint(skin, .7, .35), 5);
        [-1, 1].forEach(s => { blob(cx + s * 34, ey, 22, 11, tint(skin, .72, .35), 4); blob(cx + s * 44, 155, 20, 14, 'rgba(205,90,70,.13)', 8) });
        // hairline
        if (!o.bald) { x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 92); x.lineTo(cx + 70, 92); x.quadraticCurveTo(cx + 55, 70, cx, 76); x.quadraticCurveTo(cx - 55, 70, cx - 70, 92); x.lineTo(0, 92); x.fill(); x.save(); x.filter = 'blur(3px)'; x.strokeStyle = css(hair); x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 70, 92); x.quadraticCurveTo(cx - 55, 70, cx, 76); x.quadraticCurveTo(cx + 55, 70, cx + 70, 92); x.stroke(); x.restore() }
        else { x.save(); x.globalAlpha = .55; x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 96); x.lineTo(cx + 66, 96); x.quadraticCurveTo(cx, 70, cx - 66, 96); x.lineTo(0, 96); x.fill(); x.restore(); x.fillStyle = tint(hair, 1, .35); for (let j = 0; j < 900; j++) { const px = Math.random() * 512, py = Math.random() * 95; if (Math.abs(px - cx) < 60 && py > 72) continue; x.fillRect(px, py, 1.4, 1.4) } }
        // eyebrows
        x.strokeStyle = css(hair); x.lineCap = 'round';
        [-1, 1].forEach(s => { x.lineWidth = 6; x.beginPath(); x.moveTo(cx + s * 15, 113); x.quadraticCurveTo(cx + s * 34, 104, cx + s * 52, 110); x.stroke(); x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx + s * 13, 115); x.lineTo(cx + s * 20, 112); x.stroke() });
        // eyes: almond, iris, pupil, catch-light, lids
        [-1, 1].forEach(s => {
          const X = cx + s * 34; x.save(); x.beginPath(); x.moveTo(X - 16, ey); x.quadraticCurveTo(X, ey - 10, X + 16, ey); x.quadraticCurveTo(X, ey + 8, X - 16, ey); x.closePath(); x.fillStyle = '#f3ede4'; x.fill(); x.clip();
          blob(X - s * 1, ey + .5, 7, 7, o.iris); blob(X - s * 1, ey + .5, 3, 3, '#0b0807'); blob(X - s * 1 + 2.5, ey - 2, 1.6, 1.6, 'rgba(255,255,255,.95)'); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 17, ey - 10, 34, 5); x.restore();
          x.strokeStyle = 'rgba(25,15,10,.9)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 17, ey + 1); x.quadraticCurveTo(X, ey - 11, X + 17, ey); x.stroke();
          x.strokeStyle = tint(skin, .6, .6); x.lineWidth = 1.4; x.beginPath(); x.moveTo(X - 14, ey + 3); x.quadraticCurveTo(X, ey + 9, X + 14, ey + 2); x.stroke();
          x.strokeStyle = tint(skin, .75, .5); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X - 13, ey - 9); x.quadraticCurveTo(X, ey - 15, X + 14, ey - 8); x.stroke();
        });
        // nose: bridge light, side shade, tip and nostrils
        blob(cx, 138, 5, 16, 'rgba(255,255,255,.12)', 3); blob(cx - 9, 142, 4, 14, tint(skin, .75, .35), 3); blob(cx, 158, 15, 6, tint(skin, .62, .45), 3);
        [-1, 1].forEach(s => blob(cx + s * 7, 157, 4, 2.5, 'rgba(40,20,15,.6)'));
        // mouth: lips and a calm smile
        x.fillStyle = tint(skin, .68, 1); x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx - 6, 171, cx, 174); x.quadraticCurveTo(cx + 6, 171, cx + 17, 178); x.quadraticCurveTo(cx, 180, cx - 17, 178); x.fill();
        x.fillStyle = 'rgba(190,95,85,.55)'; x.beginPath(); x.moveTo(cx - 15, 179); x.quadraticCurveTo(cx, 190, cx + 15, 179); x.quadraticCurveTo(cx, 181, cx - 15, 179); x.fill();
        x.strokeStyle = 'rgba(45,20,15,.75)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx, 182, cx + 17, 177); x.stroke();
        blob(cx, 196, 16, 7, tint(skin, .7, .3), 4); blob(cx, 188, 10, 3, 'rgba(255,255,255,.1)', 2);
        // stubble or a beard
        x.save(); x.fillStyle = tint(hair, 1, o.beard ? .5 : .1); for (let j = 0; j < (o.beard ? 2600 : 900); j++) { const a = Math.random() * Math.PI, r = 30 + Math.random() * 42, px = cx + Math.cos(a) * r * 1.15, py = 168 + Math.sin(a) * r * .9; if (py > 166 && !(Math.abs(px - cx) < 15 && py > 171 && py < 186)) x.fillRect(px, py, 1.5, 1.5) } x.restore();
        if (o.beard) { x.strokeStyle = tint(hair, 1, .75); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 16, 170); x.quadraticCurveTo(cx, 164, cx + 16, 170); x.stroke() }
      });
      faceMemo.set(key, tx); return tx;
    }  const SKIN = ['#f1c9a2', '#d8a477', '#a8703f', '#6e4426', '#f6d7b8', '#8a5a34'], HAIR = ['#120c08', '#2b1a10', '#4a2c17', '#0b0b0b', '#6b3e1e'];
    const jerseyTex = (t, num, ref) => canvasTex(256, 256, (x, w, h) => {
      if (ref) { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#111' : '#a9adb5'; x.fillRect(i * 16, 0, 16, h) } return }
      const k = KIT[t]; x.fillStyle = k.j; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1);
      x.fillStyle = k.tr; x.fillRect(0, 0, w, 10); x.font = '900 78px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.35)';
      [0, 256, 128].forEach((cx, i) => { x.font = `900 ${i < 2 ? 64 : 84}px sans-serif`; x.strokeText(String(num), cx, i < 2 ? 120 : 150); x.fillStyle = k.no; x.fillText(String(num), cx, i < 2 ? 120 : 150) });
      x.font = '800 22px sans-serif'; x.fillText(TEAMS[t].n || '', 128, 80);
    });
    function mkPlayer(t, i, ref) {
      const seed = i * 5 + (t === 'b' ? 2 : 0), skin = mat(SKIN[seed % SKIN.length], .55), hair = mat(HAIR[seed % HAIR.length], .9);
      const k = ref ? null : KIT[t], jm = new T3.MeshStandardMaterial({ map: jerseyTex(t, [4, 7, 11, 23, 30, 8, 13, 0, 3, 24][seed % 10], ref), roughness: .72 });
      const shortM = mat(ref ? '#111' : k.s, .7), trimM = mat(ref ? '#111' : k.tr, .6), shoe = mat(['#f6f6f6', '#111', '#f6f6f6', '#ff5a1f', '#f6f6f6'][seed % 5], .45), sock = mat(ref ? '#111' : '#f4f4f4', .8);
      const P = (geo, m, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !lite; return o };
      const root = new T3.Group(), body = new T3.Group(); root.add(body);
      const hips = new T3.Group(); hips.position.y = 1.0; body.add(hips);
      const sh = P(new T3.CylinderGeometry(.19, .21, .22, 14), shortM, 0, -.02, 0); sh.scale.z = .75; hips.add(sh);
      const legs = [-1, 1].map(sd => {
        const th = new T3.Group(); th.position.set(.105 * sd, -.06, 0); hips.add(th);
        th.add(P(new T3.CylinderGeometry(.115, .11, .34, 12), shortM, 0, -.16, 0)); if (!lite) th.add(P(new T3.BoxGeometry(.02, .32, .05), trimM, .11 * sd, -.16, 0));
        th.add(P(new T3.CylinderGeometry(.075, .062, .3, 10), skin, 0, -.32, 0));
        const kn = new T3.Group(); kn.position.y = -.46; th.add(kn);
        kn.add(P(new T3.CylinderGeometry(.06, .045, .4, 10), skin, 0, -.2, 0)); kn.add(P(new T3.CylinderGeometry(.05, .047, .14, 10), sock, 0, -.36, 0));
        const sn = P(new T3.SphereGeometry(.075, 12, 8), shoe, 0, -.46, .04); sn.scale.set(.95, .7, 1.75); kn.add(sn);
        return { th, kn };
      });
      const ch = new T3.Group(); ch.position.y = 1.02; body.add(ch);
      const tor = P(new T3.LatheGeometry([[.16, 0], [.175, .12], [.21, .32], [.215, .45], [.16, .55]].map(([r, y]) => new T3.Vector2(r, y)), 18), jm); tor.scale.z = .68; ch.add(tor);
      ch.add(P(new T3.CylinderGeometry(.05, .055, .1, 10), skin, 0, .59, 0));
      const head = new T3.Group(); head.position.y = .72; ch.add(head);
      const skinHex = FSKIN[(seed * 3) % FSKIN.length], hairHex = FHAIR[seed % FHAIR.length], look = { beard: seed % 5 === 1 || seed % 7 === 3, iris: FIRIS[(seed * 11) % FIRIS.length], bald: seed % 6 === 4 };
      skin.color = new T3.Color(skinHex).convertSRGBToLinear(); hair.color = new T3.Color(hairHex).convertSRGBToLinear();
      const ft = faceTex(skinHex, hairHex, look), hm = P(new T3.SphereGeometry(.118, lite ? 18 : 30, lite ? 14 : 22), new T3.MeshStandardMaterial({ map: ft, roughness: .62, color: 0xfefefe, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: .08 }), 0, .02, 0); hm.scale.set(.9, 1.1, .98); head.add(hm);
      const st = seed % 4; if (!look.bald && st !== 0) { const hc = P(new T3.SphereGeometry(.122, 16, 10, 0, Math.PI * 2, 0, st === 1 ? 1.1 : .9), hair, 0, .03, -.012); hc.scale.set(.93, st === 1 ? 1.2 : 1.08, 1); head.add(hc) }
      if (!lite) {
        [-1, 1].forEach(sd => { const e = P(new T3.SphereGeometry(.03, 8, 6), skin, .104 * sd, .015, -.005); e.scale.set(.55, 1, .8); head.add(e) });
        const ns = P(new T3.SphereGeometry(.015, 8, 6), skin, 0, .006, .107); ns.scale.set(.75, 1.5, .8); head.add(ns);
        if (seed % 3 === 0) { const hb = P(new T3.TorusGeometry(.115, .014, 6, 20), trimM, 0, .045, 0); hb.rotation.x = Math.PI / 2; head.add(hb) }
      }
      const arms = [-1, 1].map(sd => {
        const s0 = new T3.Group(); s0.position.set(.24 * sd, .48, 0); ch.add(s0);
        s0.add(P(new T3.SphereGeometry(.06, 10, 8), skin, 0, 0, 0)); s0.add(P(new T3.CylinderGeometry(.052, .045, .3, 10), skin, 0, -.16, 0));
        const el = new T3.Group(); el.position.y = -.31; s0.add(el);
        el.add(P(new T3.CylinderGeometry(.043, .036, .27, 10), skin, 0, -.14, 0)); if (!lite && seed % 2) el.add(P(new T3.CylinderGeometry(.046, .046, .05, 10), trimM, 0, -.22, 0));
        el.add(P(new T3.SphereGeometry(.048, 10, 8), skin, 0, -.3, 0)); s0.rotation.z = .12 * sd; return { s0, el };
      });
      root.scale.setScalar(ref ? 1.02 : 1.08 + (seed % 3) * .03); scene.add(root);
      return { root, body, hips, ch, head, legs, arms };
    }


    /* ---------- paint on cloth: glossy splats with droplets and drips, drawn into each player's own cloth textures ---------- */
    const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
    const shade = (hex, f) => { const c = new T3.Color(hex); return `rgb(${Math.round(clamp(c.r * 255 * f, 0, 255))},${Math.round(clamp(c.g * 255 * f, 0, 255))},${Math.round(clamp(c.b * 255 * f, 0, 255))})` };
    const PAINT = { r: TM.r.p || TM.r.c, b: TM.b.p || TM.b.c };
    function splat(x, cx, cy, r, color, seed, drips = true) {
      const R = rng(seed), n = 22, pts = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = r * (.78 + .22 * Math.sin(a * 3 + seed) * Math.cos(a * 2 - seed * .7) + R() * .16) * (R() < .12 ? 1.28 : 1); pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k * .9]) }
      const path = () => { x.beginPath(); const m0 = [(pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2]; x.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) } x.closePath() };
      x.save(); x.fillStyle = color;
      for (let i = 0; i < 4; i++) { const a = R() * 6.28, l = r * (1.1 + R() * .7), w = r * (.1 + R() * .1); x.beginPath(); x.moveTo(cx + Math.cos(a + 1.57) * w, cy + Math.sin(a + 1.57) * w); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.lineTo(cx - Math.cos(a + 1.57) * w, cy - Math.sin(a + 1.57) * w); x.fill(); x.beginPath(); x.arc(cx + Math.cos(a) * l, cy + Math.sin(a) * l, w * .9, 0, 7); x.fill() }
      path(); x.fill();
      for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = r * (1.15 + R() * .9), s = r * (.05 + R() * .12); x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, 0, 7); x.fill() }
      if (drips) for (let i = 0; i < 1 + (R() * 3 | 0); i++) { const dx = cx + (R() - .5) * r * 1.2, w = r * (.1 + R() * .09), l = r * (.5 + R() * 1.4); x.fillRect(dx - w / 2, cy, w, l); x.beginPath(); x.arc(dx, cy + l, w * .75, 0, 7); x.fill() }
      x.save(); path(); x.clip(); const g = x.createRadialGradient(cx - r * .35, cy - r * .4, 0, cx - r * .2, cy - r * .2, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.35, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(cx - r * 1.5, cy - r * 1.5, r * 3, r * 3); x.restore();
      x.lineWidth = Math.max(1, r * .05); x.strokeStyle = 'rgba(0,0,0,.14)'; path(); x.stroke(); x.restore();
    }
    // a cloth canvas that can be painted, and washed back to its clean look
    function cloth(w, h, base) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); base(x, w, h);
      const clean = document.createElement('canvas'); clean.width = w; clean.height = h; clean.getContext('2d').drawImage(c, 0, 0);
      const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; tx.anisotropy = lite ? 1 : 4; tx.wrapS = T3.RepeatWrapping;
      return { c, x, w, h, tx, clean, dirty: 0 };
    }
    function dab(o, color, n, r0, r1, seed, front) {   // n splats, radius r0..r1 of the cloth width; wrapped round the seam
      const R = rng(seed);
      for (let i = 0; i < n; i++) { const r = (r0 + R() * (r1 - r0)) * o.w, cx = front ? ((R() - .5) * .3 + 1) % 1 * o.w : R() * o.w, cy = (.15 + R() * .7) * o.h, sd = (seed * 31 + i * 7) | 0;
        [0, -o.w, o.w].forEach(off => { if (cx + off + r * 2.5 > 0 && cx + off - r * 2.5 < o.w) splat(o.x, cx + off, cy, r, color, sd) }) }
      o.dirty = 1; o.tx.needsUpdate = true;
    }
    function wash(o, a) { o.x.save(); o.x.globalAlpha = a; o.x.drawImage(o.clean, 0, 0); o.x.restore(); if (a >= 1) o.dirty = 0; o.tx.needsUpdate = true }

    /* ---------- the players: real paintball kit ---------- */
    const PANTS = ['#3d4249', '#4a4d3a', '#353a42', '#51493b'], BOOTS = ['#2a221b', '#1b1b1d', '#3a2c20'];
    function mkSoldier(t, i) {
      const seed = i * 5 + (t === 'b' ? 2 : 0), tc = TM[t].c, R = rng(seed * 97 + 13);
      const skinHex = FSKIN[(seed * 3) % FSKIN.length], hairHex = FHAIR[seed % FHAIR.length], look = { beard: seed % 7 === 3, iris: FIRIS[(seed * 11) % FIRIS.length], bald: seed % 6 === 4 };
      const skin = new T3.MeshStandardMaterial({ color: new T3.Color(skinHex).convertSRGBToLinear(), roughness: .55 }), hair = new T3.MeshStandardMaterial({ color: new T3.Color(hairHex).convertSRGBToLinear(), roughness: .9 });
      // the jersey: team colour, dark side panels, a white chest stripe, quilted padding
      const sh = cloth(256, 256, (x, w, h) => { x.fillStyle = tc; x.fillRect(0, 0, w, h); x.fillStyle = shade(tc, .55); [.25, .75].forEach(u => x.fillRect(u * w - 22, 0, 44, h)); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, h * .3, w, 10); x.fillStyle = shade(tc, .8); x.fillRect(0, h * .3 + 10, w, 6);
        x.strokeStyle = 'rgba(0,0,0,.06)'; x.lineWidth = 1.5; for (let y = 10; y < h; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke() } for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(R() * w, R() * h, 2, 2) } });
      const pa = cloth(256, 256, (x, w, h) => { const pc = PANTS[seed % PANTS.length]; x.fillStyle = pc; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.06)`; x.fillRect(R() * w, R() * h, 2, 3) } x.strokeStyle = shade(pc, .7); x.lineWidth = 3; [.25, .75].forEach(u => { x.beginPath(); x.moveTo(u * w, 0); x.lineTo(u * w, h); x.stroke() }) });
      const ve = cloth(128, 128, (x, w, h) => { x.fillStyle = '#20242b'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 14; y < h; y += 30) x.fillRect(0, y, w, 3); x.fillStyle = '#2a2f37'; [.12, .88].forEach(u => x.fillRect(u * w - 10, 20, 20, h - 40)); x.fillStyle = tc; x.fillRect(0, 4, w, 4) });
      const shirtM = new T3.MeshStandardMaterial({ map: sh.tx, roughness: .78 }), pantsM = new T3.MeshStandardMaterial({ map: pa.tx, roughness: .9 }), vestM = new T3.MeshStandardMaterial({ map: ve.tx, roughness: .6 });
      const gloveM = mat('#1c1d21', .6), bootM = mat(BOOTS[seed % BOOTS.length], .7), soleM = mat('#111111', .9), padM = mat('#24272d', .5), teamM = mat(tc, .45);
      const lensM = new T3.MeshStandardMaterial({ color: col('#d6ecff'), roughness: .04, metalness: .25, transparent: true, opacity: .3, side: T3.DoubleSide, depthWrite: false });
      const P = (geo, m, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !lite; return o };
      const root = new T3.Group(), body = new T3.Group(); root.add(body);
      const hips = new T3.Group(); hips.position.y = .98; body.add(hips);
      const pel = P(new T3.CylinderGeometry(.185, .2, .22, 16), pantsM, 0, -.02, 0); pel.scale.z = .78; hips.add(pel);
      const belt = P(new T3.CylinderGeometry(.205, .205, .05, 16), padM, 0, .08, 0); belt.scale.z = .8; hips.add(belt);
      if (!lite) { const pack = P(new T3.BoxGeometry(.28, .12, .09), padM, 0, .04, -.17); hips.add(pack); for (let k = 0; k < 3; k++) { const pod = P(new T3.CylinderGeometry(.034, .034, .24, 10), new T3.MeshStandardMaterial({ color: col('#e9eef2'), roughness: .2, transparent: true, opacity: .85 }), (k - 1) * .08, .17, -.2); pod.rotation.x = -.25; hips.add(pod); const cap = P(new T3.CylinderGeometry(.037, .037, .04, 10), teamM, (k - 1) * .08, .29, -.23); cap.rotation.x = -.25; hips.add(cap) } }
      const legs = [-1, 1].map(sd => {
        const th = new T3.Group(); th.position.set(.1 * sd, -.06, 0); hips.add(th);
        th.add(P(new T3.CylinderGeometry(.098, .082, .44, 12), pantsM, 0, -.21, 0));
        if (!lite) th.add(P(new T3.BoxGeometry(.05, .13, .11), pantsM, .095 * sd, -.24, 0));
        const kn = new T3.Group(); kn.position.y = -.44; th.add(kn);
        const pad = P(new T3.SphereGeometry(.07, 12, 8), padM, 0, -.02, .05); pad.scale.set(1, 1.15, .6); kn.add(pad);
        kn.add(P(new T3.CylinderGeometry(.074, .06, .38, 12), pantsM, 0, -.2, 0));
        kn.add(P(new T3.CylinderGeometry(.068, .072, .13, 12), bootM, 0, -.41, 0));
        const ft = P(new T3.BoxGeometry(.115, .085, .25), bootM, 0, -.47, .05); kn.add(ft); const toe = P(new T3.SphereGeometry(.058, 12, 8), bootM, 0, -.47, .17); toe.scale.set(1, .75, .9); kn.add(toe);
        kn.add(P(new T3.BoxGeometry(.12, .025, .29), soleM, 0, -.52, .06));
        return { th, kn };
      });
      const ch = new T3.Group(); ch.position.y = 1.0; body.add(ch);
      const tor = P(new T3.LatheGeometry([[.17, 0], [.19, .1], [.222, .3], [.236, .44], [.205, .52], [.11, .585]].map(([r, y]) => new T3.Vector2(r, y)), 20), shirtM); tor.scale.z = .7; ch.add(tor);
      const vest = P(new T3.LatheGeometry([[.205, .1], [.235, .22], [.248, .33], [.25, .43]].map(([r, y]) => new T3.Vector2(r, y)), 20), vestM); vest.scale.z = .74; ch.add(vest);
      if (!lite) [-1, 1].forEach(sd => { const st = P(new T3.BoxGeometry(.05, .2, .29), vestM, .13 * sd, .5, 0); st.rotation.z = -.35 * sd; st.scale.z = .62; ch.add(st) });
      ch.add(P(new T3.CylinderGeometry(.052, .06, .1, 10), skin, 0, .6, 0));
      const collar = P(new T3.CylinderGeometry(.075, .09, .05, 14), shirtM, 0, .57, 0); collar.scale.z = .85; ch.add(collar);
      const head = new T3.Group(); head.position.y = .725; head.scale.setScalar(.93); ch.add(head);
      const ftx = faceTex(skinHex, hairHex, look), hm = P(new T3.SphereGeometry(.118, lite ? 18 : 30, lite ? 14 : 22), new T3.MeshStandardMaterial({ map: ftx, roughness: .62, color: 0xfefefe, emissive: 0xffffff, emissiveMap: ftx, emissiveIntensity: .08 }), 0, .02, 0); hm.scale.set(.9, 1.1, .98); head.add(hm);
      const hs = seed % 4; if (seed % 3 === 0) { const wrap = P(new T3.SphereGeometry(.124, 16, 10, 0, Math.PI * 2, 0, 1.25), teamM, 0, .035, -.012); wrap.scale.set(.94, 1.12, 1.01); head.add(wrap) }
      else if (!look.bald && hs !== 0) { const hc = P(new T3.SphereGeometry(.122, 16, 10, 0, Math.PI * 2, 0, hs === 1 ? 1.1 : .9), hair, 0, .03, -.012); hc.scale.set(.93, hs === 1 ? 1.2 : 1.08, 1); head.add(hc) }
      [-1, 1].forEach(sd => { const e = P(new T3.SphereGeometry(.03, 8, 6), skin, .104 * sd, .015, -.005); e.scale.set(.55, 1, .8); head.add(e) });
      // safety goggles: a frame in the team colour, a smoked lens, a strap round the head
      const fm = teamM.clone(); fm.side = T3.DoubleSide;   // a clear lens (the eyes show through) in a thin frame of the team colour; the strap goes round the back
      [.064, .006].forEach(y => { const r = P(new T3.CylinderGeometry(.13, .13, .012, 24, 1, true, -1.15, 2.3), fm, 0, y, 0); r.scale.set(.93, 1, 1.03); head.add(r) });
      [-1, 1].forEach(sd => { const c = P(new T3.BoxGeometry(.02, .07, .035), fm, .118 * sd, .035, .045); c.rotation.y = .5 * sd; head.add(c) });
      const gl = P(new T3.CylinderGeometry(.131, .131, .058, 24, 1, true, -1.1, 2.2), lensM, 0, .035, 0); gl.scale.set(.93, 1, 1.03); gl.castShadow = false; head.add(gl);
      const strap = P(new T3.TorusGeometry(.12, .01, 6, 20, Math.PI), padM, 0, .035, 0); strap.rotation.x = -Math.PI / 2; strap.scale.set(.93, 1.02, 1); head.add(strap);
      const arms = [-1, 1].map(sd => {
        const s0 = new T3.Group(); s0.position.set(.25 * sd, .47, 0); ch.add(s0);
        s0.add(P(new T3.SphereGeometry(.068, 12, 9), shirtM, 0, 0, 0)); s0.add(P(new T3.CylinderGeometry(.058, .05, .3, 12), shirtM, 0, -.16, 0));
        const el = new T3.Group(); el.position.y = -.31; s0.add(el);
        el.add(P(new T3.SphereGeometry(.052, 10, 8), padM, 0, 0, -.01));
        el.add(P(new T3.CylinderGeometry(.05, .043, .25, 12), shirtM, 0, -.13, 0));
        el.add(P(new T3.CylinderGeometry(.047, .047, .05, 10), gloveM, 0, -.26, 0));
        const hand = P(new T3.SphereGeometry(.048, 10, 8), gloveM, 0, -.31, .005); hand.scale.set(.85, 1.15, .7); el.add(hand);
        s0.rotation.z = .12 * sd; return { s0, el };
      });
      root.scale.setScalar(1.05 + (seed % 3) * .035); scene.add(root);
      return { root, body, hips, ch, head, legs, arms, cl: { sh, pa, ve }, gloveM, bootM, lensM, lens0: lensM.color.clone(), glove0: gloveM.color.clone(), boot0: bootM.color.clone() };
    }

    /* ---------- paint guns ---------- */
    const NP = lite ? 4 : 6, P = [], SPAWN = { r: -15.5, b: 15.5 };
    const blasterM = { r: mat(TM.r.c, .4, .3), b: mat(TM.b.c, .4, .3) };
    const hopperM = mat('#262a31', .35, .2), metalM = mat('#2b2f3a', .35, .7), tankM = mat('#c9ced6', .25, .8);
    const ballM = { r: new T3.MeshStandardMaterial({ color: col(PAINT.r), roughness: .2, emissive: col(PAINT.r), emissiveIntensity: .35 }), b: new T3.MeshStandardMaterial({ color: col(PAINT.b), roughness: .2, emissive: col(PAINT.b), emissiveIntensity: .35 }) };
    function mkGun(t) {
      const g = new T3.Group(); g.position.set(0, -.34, 0); g.scale.setScalar(1.3);   // in the hand: forward is the forearm (-y), up is +z
      const body = new T3.Mesh(new T3.BoxGeometry(.08, .3, .1), metalM); body.position.set(0, -.1, .07); g.add(body);
      const side = new T3.Mesh(new T3.BoxGeometry(.084, .16, .06), blasterM[t]); side.position.set(0, -.12, .07); g.add(side);
      const grip = new T3.Mesh(new T3.BoxGeometry(.055, .07, .13), metalM); grip.position.set(0, .02, -.01); g.add(grip);
      const brl = new T3.Mesh(new T3.CylinderGeometry(.024, .028, .38, 10), metalM); brl.position.set(0, -.42, .1); g.add(brl);
      const tip = new T3.Mesh(new T3.CylinderGeometry(.032, .032, .04, 10), blasterM[t]); tip.position.set(0, -.6, .1); g.add(tip);
      const hop = new T3.Mesh(new T3.SphereGeometry(.045, 12, 9), hopperM); hop.scale.set(1, 1.45, 1); hop.position.set(0, -.1, .16); g.add(hop);
      const lid = new T3.Mesh(new T3.CylinderGeometry(.03, .034, .02, 12), blasterM[t]); lid.position.set(0, -.1, .205); lid.rotation.x = Math.PI / 2; g.add(lid);
      const neck = new T3.Mesh(new T3.CylinderGeometry(.025, .025, .05, 8), metalM); neck.position.set(0, -.06, .145); neck.rotation.x = Math.PI / 2; g.add(neck);
      const tank = new T3.Mesh(new T3.CylinderGeometry(.042, .042, .22, 12), tankM); tank.position.set(0, .17, .05); g.add(tank);
      return g;
    }
    ['r', 'b'].forEach(t => { for (let i = 0; i < NP; i++) { const m = mkSoldier(t, i); m.root.scale.multiplyScalar(1.2);
      m.arms[1].el.add(mkGun(t));
      const s = t === 'r' ? -1 : 1, a = (i / NP) * Math.PI * 1.2 - Math.PI * .6;
      const p = { t, i, m, x: SPAWN[t] + Math.cos(a) * 4 * -s, z: Math.sin(a) * 5, tx: 0, tz: 0, sp: rnd(2.1, 2.8), ph: rnd(0, 6), state: 'walk', st: 0, face: s > 0 ? -1.57 : 1.57, lvl: 0, by: null }; p.tx = p.x; p.tz = p.z; m.root.position.set(p.x, 0, p.z); P.push(p) } });
    function pickTarget(p) { // wander: stay inside the storm, drift toward the middle as it closes
      const maxR = Math.max(3, Math.min(IR - 2, stormR - 2.5)); let x, z, k = 0;
      do { const side = p.t === 'r' ? -1 : 1, a = rnd(0, 6.28), r = rnd(1.5, maxR); x = Math.cos(a) * r * .9 + side * Math.min(5, maxR * .3); z = Math.sin(a) * r; k++ } while (k < 12 && (Math.hypot(x, z) > maxR || COVER.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .5)));
      p.tx = x; p.tz = z;
    }
    P.forEach(pickTarget);

    /* ---------- effects ---------- */
    const parts = [], pg = new T3.SphereGeometry(.05, 8, 6), puffM = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 });
    const dropM = { r: new T3.MeshBasicMaterial({ color: col(PAINT.r) }), b: new T3.MeshBasicMaterial({ color: col(PAINT.b) }) }, waterM = new T3.MeshBasicMaterial({ color: col('#bfe6ff'), transparent: true, opacity: .8 });
    const spray = (x, y, z, m, n, sp = 3, up = 3) => { for (let i = 0; i < n; i++) { const o = new T3.Mesh(pg, m); o.position.set(x, y, z); o.scale.setScalar(rnd(.6, 1.5)); scene.add(o); parts.push({ o, vx: rnd(-sp, sp), vy: rnd(.5, up), vz: rnd(-sp, sp), life: rnd(.5, 1), g: 9.8 }) } };
    const puff = (x, y, z, c) => { for (let i = 0; i < (lite ? 6 : 14); i++) { const m = puffM.clone(); if (c) m.color = col(c); const o = new T3.Mesh(new T3.SphereGeometry(rnd(.18, .4), 8, 6), m); o.position.set(x + rnd(-.4, .4), y + rnd(0, 1.2), z + rnd(-.4, .4)); scene.add(o); parts.push({ o, vx: rnd(-.6, .6), vy: rnd(.4, 1.4), vz: rnd(-.6, .6), life: rnd(.7, 1.2), g: -.5, fade: true, grow: true }) } };
    const splatTex = { r: [], b: [] }; ['r', 'b'].forEach(t => { for (let k = 0; k < 4; k++) splatTex[t].push(canvasTex(256, 256, (x, w, h) => splat(x, w / 2, h / 2, w * .24, PAINT[t], 100 + k * 17, false))) });
    const decalG = new T3.PlaneGeometry(1.6, 1.6), decals = [];
    const decal = (x, z, t, s = 1) => { const d = new T3.Mesh(decalG, new T3.MeshBasicMaterial({ map: splatTex[t][(Math.random() * 4) | 0], transparent: true, opacity: .95, depthWrite: false })); d.rotation.set(-Math.PI / 2, 0, rnd(0, 6.28)); d.position.set(x, .025 + decals.length * .0004, z); d.scale.setScalar(s * rnd(.8, 1.2)); scene.add(d); decals.push({ d, life: 16 }); if (decals.length > 40) { const o = decals.shift(); scene.remove(o.d); o.d.material.dispose() } };
    const glowTex = canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
    const glowM = { r: new T3.SpriteMaterial({ map: glowTex, color: col(PAINT.r), transparent: true, depthWrite: false, blending: T3.AdditiveBlending }), b: new T3.SpriteMaterial({ map: glowTex, color: col(PAINT.b), transparent: true, depthWrite: false, blending: T3.AdditiveBlending }) };
    const shots = [], ballG = new T3.SphereGeometry(.09, 12, 10);
    const tagTex = new Map(), nameTag = (txt, t, ic = '🎯') => { const key = t + ic + txt; let tx = tagTex.get(key); if (!tx) { tx = canvasTex(512, 96, (x, w, h) => { x.fillStyle = TM[t].c; x.beginPath(); x.roundRect ? x.roundRect(4, 8, w - 8, h - 16, 36) : x.rect(4, 8, w - 8, h - 16); x.fill(); x.fillStyle = '#fff'; x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(ic + ' ' + txt, w / 2, h / 2 + 2) }); tagTex.set(key, tx) } const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, depthTest: false, sizeAttenuation: false })); s.scale.set(lite ? .2 : .17, lite ? .038 : .032, 1); s.renderOrder = 9; return s };
    /* ---------- free play (after the quiz, for fun): one green player is driven by the student; both computer teams fire on their own ---------- */
    const PLAY = !!opt.play, CTRL = { x: 0, z: 0 }; let MEP = null;
    if (PLAY) { MEP = P.find(p => p.t === 'r'); if (MEP) { MEP.ctrl = 1; MEP.sp = 4.2; const tg = nameTag('أنت', 'r', '⭐'); tg.position.y = 2.25; MEP.m.root.add(tg) } }
    function ctrlStep(p, dt) {
      const mg = Math.hypot(CTRL.x, CTRL.z), aim = tNow - (p.fT || -9) < .45;
      if (mg > .15) { walkTo(p, p.x + CTRL.x * 3, p.z + CTRL.z * 3, 4.6 * Math.min(1, mg), dt); animWalk(p) } else animIdle(p);
      if (aim) { if (p.tgt) turnTo(p, p.tgt.x, p.tgt.z, dt * 14); animAim(p) }
      const d = Math.hypot(p.x, p.z); if (d > IR - 1.2) { p.x *= (IR - 1.2) / d; p.z *= (IR - 1.2) / d }
      flinch(p);
    }
    function shotAt(sh, tg, name) { const lvl = Math.min(3, (tg.lvl || 0) + 1), done = lvl >= 3 && !tg.doomed; if (done) tg.doomed = true; sh.state = 'aim'; sh.st = tNow; sh.tgt = tg; setTimeout(() => { if (alive && G.phase === 'play') shoot(sh, tg, { lvl, done, name }) }, sh.ctrl ? 60 : 320) }
    function botTick(dt) {
      for (const t of ['r', 'b']) {
        G.bt[t] = (G.bt[t] == null ? 1.5 : G.bt[t]) - dt; if (G.bt[t] > 0) continue; G.bt[t] = t === 'b' ? rnd(1.1, 1.9) : rnd(1.5, 2.4);
        const sh = P.filter(p => p.t === t && !p.ctrl && ready(p)); if (!sh.length) continue; const a = sh[(Math.random() * sh.length) | 0];
        let foes = P.filter(q => q.t !== t && ready(q) && !q.doomed && Math.hypot(q.x - a.x, q.z - a.z) < 18); if (!foes.length) continue;
        const tg = t === 'b' && MEP && foes.includes(MEP) && Math.random() < .4 ? MEP : foes.sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0];
        shotAt(a, tg, '');
      }
    }
    const ringM = { r: new T3.MeshBasicMaterial({ color: col(TM.r.c), transparent: true, opacity: .8, depthWrite: false }), b: new T3.MeshBasicMaterial({ color: col(TM.b.c), transparent: true, opacity: .8, depthWrite: false }) };
    const meterG = new T3.RingGeometry(.55, .7, 32, 1, 0, Math.PI * 2 / 3 - .12);

    /* ---------- the banner (big moments) ---------- */
    const ban = document.createElement('div'); ban.className = 'ft-ban'; host.appendChild(ban); let banT = 0, banUntil = 0;
    function banner(big, small, c, low) { const n = performance.now(); if (low && n < banUntil) return; banUntil = n + 2400; ban.classList.toggle('sm', !!low); ban.style.setProperty('--c', c || '#fff'); ban.innerHTML = `<b>${big}</b>${small ? `<small>${small}</small>` : ''}`; ban.classList.remove('on'); void ban.offsetWidth; ban.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => ban.classList.remove('on'), 2300) }

    /* ---------- sound ---------- */
    const A = (() => { try { return audioRaw() } catch (e) { return null } })(), VL = lite ? .5 : 1, loops = {}, MU = () => window.ARENA_MUTE ? 0 : 1;
    const loop = (n, v) => { if (!A) return; const g = A.createGain(); g.gain.value = 0; g.connect(sndOut(A)); const o = { g, s: null, want: v }; sndLoad(n).then(b => { if (!b || !alive) return; const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); o.s = s; g.gain.setTargetAtTime(o.want, A.currentTime, .8) }).catch(() => {}); loops[n] = o };
    const lset = (n, v, tc = .5) => { const o = loops[n]; if (!o || !A) return; o.want = v; if (o.s) o.g.gain.setTargetAtTime(v * MU(), A.currentTime, tc) };
    const muteHook = { re() { Object.keys(loops).forEach(n => lset(n, loops[n].want, .2)) } }; BEDS.add(muteHook);
    const play = (n, v = 1, o) => { try { return sndPlay(n, v * VL, o) } catch (e) { return null } };
    const water = (dur, v) => { if (!A) return; try { const t0 = A.currentTime, len = Math.ceil(A.sampleRate * dur), b = A.createBuffer(1, len, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / 900)); const s = A.createBufferSource(); s.buffer = b; const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .6; const g = A.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v * VL, t0 + .25); g.gain.setValueAtTime(v * VL, t0 + dur - .4); g.gain.linearRampToValueAtTime(0, t0 + dur); s.connect(f).connect(g).connect(sndOut(A)); s.start(t0); s.stop(t0 + dur) } catch (e) {} };
    ['ft_shot', 'ft_zap', 'ft_splat', 'ft_pop', 'ft_win', 'ft_laugh1', 'ft_laugh2', 'ft_laugh3'].forEach(n => { try { sndLoad(n) } catch (e) {} });
    loop('ft_music', .22 * VL); loop('ft_wind', .08 * VL);

    /* ---------- game state ---------- */
    const G = { sc: { r: 0, b: 0 }, bt: {}, phase: 'play', win: null, endAt: 0, q: [], nextQ: 0, focus: null, slow: null, ts: 1, shake: 0, mark: { r: null, b: null } };
    let tNow = 0;
    const ready = p => p.state === 'walk' || p.state === 'aim';
    const other = t => t === 'r' ? 'b' : 'r';
    function setMark(t, p) { const o = G.mark[t]; if (o && o.ring) { o.p.m.root.remove(o.ring); } G.mark[t] = p ? { p, lvl: p.lvl, ring: null } : null; if (p) { const g = new T3.Group(); for (let k = 0; k < 3; k++) { const s = new T3.Mesh(meterG, k < p.lvl ? ringM[t] : new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); s.rotation.z = k * Math.PI * 2 / 3 + .06; g.add(s) } g.rotation.x = -Math.PI / 2; g.position.y = .06; p.m.root.add(g); G.mark[t].ring = g } }
    function ringLvl(t) { const o = G.mark[t]; if (!o || !o.ring) return; o.ring.children.forEach((s, k) => { if (k < o.p.lvl) s.material = ringM[t] }) }
    function event(t, e) {
      const foe = other(t), shooters = P.filter(p => p.t === t && ready(p)); if (!shooters.length) return;
      let mk = G.mark[t]; if (e.step === 1 || !mk || !mk.p || mk.p.doomed || !(ready(mk.p) || mk.p.state === 'hit')) {
        const c = P.filter(p => p.t === foe && ready(p) && !p.doomed); const pool = c.length ? c : P.filter(p => p.t === foe && !p.doomed && p.state !== 'wash' && p.state !== 'out'); if (!pool.length) return;
        const ref = shooters[(Math.random() * shooters.length) | 0]; pool.sort((a, b) => Math.hypot(a.x - ref.x, a.z - ref.z) - Math.hypot(b.x - ref.x, b.z - ref.z)); setMark(t, pool[(Math.random() * Math.min(2, pool.length)) | 0]); mk = G.mark[t];
      }
      const tg = mk.p; shooters.sort((a, b) => Math.hypot(a.x - tg.x, a.z - tg.z) - Math.hypot(b.x - tg.x, b.z - tg.z));
      const sh = shooters[(Math.random() * Math.min(3, shooters.length)) | 0];
      sh.state = 'aim'; sh.st = tNow; sh.tgt = tg; const lvl = Math.max(1, Math.min(3, e.step || 1)), done = !!e.done || lvl >= 3;
      if (done) { tg.doomed = true; setMark(t, null); G.focus = { a: sh, b: tg, t: tNow, big: true } } else if (!G.focus || tNow - G.focus.t > 4) G.focus = { a: sh, b: tg, t: tNow };
      if (e.name) { if (sh.tag) sh.m.root.remove(sh.tag); sh.tag = nameTag(e.name, t, done ? '🎨' : '🎯'); sh.tag.position.y = 2.2; sh.m.root.add(sh.tag); sh.tagT = tNow }
      const n = done ? 3 : 1; for (let k = 0; k < n; k++) setTimeout(() => { if (!alive) return; shoot(sh, tg, k === n - 1 ? { lvl, done, name: e.name, streak: e.streak } : null) }, 380 + k * 170);
    }
    function shoot(sh, tg, hitInfo) {
      const hand = new T3.Vector3(); sh.m.arms[1].el.getWorldPosition(hand); hand.y = Math.max(hand.y, 1.3);
      const to = new T3.Vector3(tg.x + rnd(-.1, .1), 1.25 + rnd(-.15, .3), tg.z + rnd(-.1, .1));
      const b = new T3.Mesh(ballG, ballM[sh.t]); b.position.copy(hand); scene.add(b); if (!lite) { const gs = new T3.Sprite(glowM[sh.t]); gs.scale.setScalar(.55); b.add(gs) }
      shots.push({ b, from: hand.clone(), to, t0: tNow, dur: clamp(hand.distanceTo(to) / 24, .18, .65), tg: hitInfo ? tg : null, info: hitInfo, team: sh.t, sh });
      play(Math.random() < .5 ? 'ft_shot' : 'ft_zap', .5, { rate: rnd(.9, 1.15) }); spray(hand.x, hand.y, hand.z, puffM, 2, .6, .6);
    }
    function paintTo(p, team, lvl) {   // paint him up to level lvl (1 and 2: patches; 3: covered)
      const c = PAINT[team], cl = p.m.cl, sd = p.i * 131 + (team === 'r' ? 7 : 3) + (p.washes || 0) * 977;
      for (let l = p.lvl + 1; l <= lvl; l++) {
        if (l === 1) { dab(cl.sh, c, 2, .14, .2, sd + 1, true); dab(cl.ve, c, 1, .18, .24, sd + 2, true); dab(cl.pa, c, 1, .1, .14, sd + 9, true) }
        if (l === 2) { dab(cl.sh, c, 3, .1, .17, sd + 3); dab(cl.pa, c, 3, .09, .15, sd + 4); dab(cl.ve, c, 1, .16, .22, sd + 5) }
        if (l === 3) { dab(cl.sh, c, lite ? 7 : 11, .16, .26, sd + 6); dab(cl.pa, c, lite ? 6 : 10, .14, .24, sd + 7); dab(cl.ve, c, 5, .2, .3, sd + 8); const k = col(c); p.m.gloveM.color.copy(p.m.glove0).lerp(k, .75); p.m.bootM.color.copy(p.m.boot0).lerp(k, .55); p.m.lensM.color.copy(p.m.lens0).lerp(k, .5) }
      }
      p.lvl = Math.max(p.lvl, lvl); p.by = team;
    }
    function hit(tg, team, info) {
      if (!tg || tg.state === 'wash' || tg.state === 'out' || G.phase === 'end') return;
      spray(tg.x, 1.2, tg.z, dropM[team], lite ? 10 : 22, 2.6, 3); decal(tg.x + rnd(-.5, .5), tg.z + rnd(-.5, .5), team, .8); play('ft_splat', .8, { rate: rnd(.9, 1.1) }); G.shake = info.done ? .9 : .35;
      tg.flinch = tNow; tg.x -= Math.sin(tg.face) * .4; tg.z -= Math.cos(tg.face) * .4;
      paintTo(tg, team, info.lvl); if (G.mark[team] && G.mark[team].p === tg) ringLvl(team);
      if (info.done) {
        spray(tg.x, 1.4, tg.z, dropM[team], lite ? 16 : 30, 4, 4.5); decal(tg.x, tg.z, team, 1.8); decal(tg.x + rnd(-1, 1), tg.z + rnd(-1, 1), team, 1.1); play('ft_pop', .7);
        { const lt = performance.now(); if (!G.lLaugh || lt - G.lLaugh > 1500) { G.lLaugh = lt; setTimeout(() => { if (alive) try { play('ft_laugh' + (1 + Math.floor(Math.random() * 3)), .85, { rate: rnd(.95, 1.08) }) || FX.laugh(lite ? .16 : .22, rnd(.92, 1.12)) } catch (e) {} }, 300) } }
        G.slow = { t: tNow, p: tg }; tg.state = 'hit'; tg.st = tNow; G.sc[team]++; if (opt.onScore) try { opt.onScore(team, tg === MEP, G.sc) } catch (e) {}
        banner(info.streak > 1 ? `🔥 سلسلة ×${info.streak}` : '🎨 تلوين كامل!', info.name ? `${esc(info.name)} كمّل تلوين لاعب من ${TM[other(team)].n}` : `${TM[team].n} لوّن لاعب بالكامل`, TM[team].c);
      }
    }

    /* ---------- animation ---------- */
    function animWalk(p) {
      const m = p.m, k = Math.sin(tNow * 8.6 * p.sp / 2.5 + p.ph), k2 = Math.cos(tNow * 8.6 * p.sp / 2.5 + p.ph);
      m.legs.forEach((l, i) => { const s = (i ? 1 : -1) * k; l.th.rotation.x = s * .55 - .12; l.kn.rotation.x = Math.max(0, -s) * .95 + .15 });
      m.arms[0].s0.rotation.set(-1.05, 0, .42); m.arms[0].el.rotation.x = -1.25; m.arms[1].s0.rotation.set(-.95, 0, -.1); m.arms[1].el.rotation.x = -.55;   // both hands on the gun, carried across the chest
      m.body.rotation.x = .16; m.body.rotation.z = k * .03; m.ch.rotation.y = k * .08; m.head.rotation.set(-.1, -k * .06 + Math.sin(tNow * .7 + p.ph) * .25, 0); m.root.position.y = Math.abs(k2) * .045 - .03;
    }
    function animIdle(p) { const m = p.m, b = Math.sin(tNow * 1.8 + p.ph); m.legs.forEach((l, i) => { l.th.rotation.x = (i ? .12 : -.18); l.kn.rotation.x = .2 }); m.body.rotation.x = .05; m.ch.rotation.y = 0; m.ch.scale.y = 1 + b * .006; m.root.position.y = 0 }
    function flinch(p) { const k = tNow - (p.flinch || -9); if (k < .45) { const e = Math.sin(k / .45 * Math.PI); p.m.body.rotation.x -= e * .5; p.m.head.rotation.x = -e * .35; p.m.ch.rotation.y += e * .4 } }
    function animAim(p) { const m = p.m; m.legs.forEach((l, i) => { l.th.rotation.x = (i ? .3 : -.42); l.kn.rotation.x = .38 }); m.arms[1].s0.rotation.set(-1.55, 0, -.05); m.arms[1].el.rotation.x = 0; m.arms[0].s0.rotation.set(-1.4, 0, .62); m.arms[0].el.rotation.x = -.5; m.body.rotation.x = .05; m.body.rotation.z = 0; m.ch.rotation.y = -.12; m.head.rotation.set(.05, .1, 0); m.root.position.y = -.05 }
    function animOut(p) {   // painted all over: left hand up, gun pointed at the sky, walking off to wash
      animWalk(p); const m = p.m; m.arms[0].s0.rotation.set(-2.95, 0, .15); m.arms[0].el.rotation.x = -.15; m.arms[1].s0.rotation.set(-2.3, 0, -.25); m.arms[1].el.rotation.x = -.9; m.body.rotation.x = .04; m.head.rotation.x = .12;
    }
    function turnTo(p, x, z, k) { const want = Math.atan2(x - p.x, z - p.z); let df = want - p.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; p.face += df * Math.min(1, k) }
    function walkTo(p, x, z, sp, dt) {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); let vx = dx / (d || 1), vz = dz / (d || 1);
      COVER.forEach(c => { const ox = p.x - c.x, oz = p.z - c.z, od = Math.hypot(ox, oz), rr = c.r + .6; if (od < rr + .8 && od > 0) { vx += ox / od * (rr + .8 - od) * 1.5; vz += oz / od * (rr + .8 - od) * 1.5 } });
      P.forEach(q => { if (q === p || q.state === 'wash') return; const ox = p.x - q.x, oz = p.z - q.z, od = Math.hypot(ox, oz); if (od < 1.1 && od > 0) { vx += ox / od * .8; vz += oz / od * .8 } });
      const vl = Math.hypot(vx, vz) || 1; p.x += vx / vl * sp * dt; p.z += vz / vl * sp * dt; turnTo(p, p.x + vx, p.z + vz, dt * 8); return d;
    }
    function step(p, dt) {
      if (p.tag && tNow - p.tagT > 2.6) { p.m.root.remove(p.tag); p.tag = null }
      if (p.ctrl && PLAY && G.phase === 'play' && (p.state === 'walk' || p.state === 'aim')) ctrlStep(p, dt);
      else if (p.state === 'walk') {
        if (Math.hypot(p.tx - p.x, p.tz - p.z) < .4 || Math.hypot(p.x, p.z) > stormR - 1) { if (!p.pause) p.pause = tNow + rnd(.4, 1.6); if (tNow > p.pause) { p.pause = 0; pickTarget(p) } animIdle(p); turnTo(p, 0, 0, dt * 2) }
        else { walkTo(p, p.tx, p.tz, p.sp * (G.phase === 'end' ? .4 : 1), dt); animWalk(p) }
        flinch(p);
      } else if (p.state === 'aim') {
        if (p.tgt) turnTo(p, p.tgt.x, p.tgt.z, dt * 12);
        animAim(p); flinch(p); if (tNow - p.st > 1.5) { p.state = 'walk'; pickTarget(p) }
      } else if (p.state === 'hit') {   // just covered in paint: a stagger and a look down at the paint
        const k = tNow - p.st; animIdle(p); p.m.body.rotation.x = .3 + Math.sin(Math.min(1, k) * Math.PI) * .25; p.m.head.rotation.x = .55; p.m.arms[0].s0.rotation.set(-.6, 0, .5); p.m.arms[0].el.rotation.x = -.8;
        if (k > 1.3) { p.state = 'out'; p.st = tNow; const w = WASH[p.t]; p.tx = w.x; p.tz = w.z; p.osp = Math.max(3, Math.hypot(w.x - p.x, w.z - p.z) / 5.6) }   // the whole wash trip lasts 10 s at most: 1.3 s stagger + ≤5.9 s walk + 2.8 s shower
      } else if (p.state === 'out') {
        const w = WASH[p.t], d = walkTo(p, w.x, w.z, p.osp || 3, dt); animOut(p);
        if (d < .35 || tNow - p.st > 5.9) { p.state = 'wash'; p.st = tNow; p.x = w.x; p.z = w.z; w.on = (w.on || 0) + 1; water(2.6, .22) }
      } else if (p.state === 'wash') {   // the shower rinses the paint off bit by bit
        const k = (tNow - p.st) / 2.8, w = WASH[p.t]; animIdle(p); p.face += dt * 1.6; const m = p.m; m.arms[0].s0.rotation.set(-2.6 + Math.sin(tNow * 9) * .3, 0, .4); m.arms[0].el.rotation.x = -1.6; m.arms[1].s0.rotation.set(-.4, 0, -.2); m.head.rotation.x = -.35;
        if (Math.random() < dt * 40) { const o = new T3.Mesh(pg, Math.random() < .35 && p.by ? dropM[p.by] : waterM); o.position.set(w.head.x + rnd(-.25, .25), w.head.y, w.head.z + rnd(-.25, .1)); o.scale.set(.5, 1.6, .5); scene.add(o); parts.push({ o, vx: 0, vy: -4, vz: 0, life: .62, g: 6 }) }
        w.pud.material.opacity = Math.min(.55, w.pud.material.opacity + dt); if (p.by) w.pud.material.color.lerp(col(PAINT[p.by]), dt * .5);
        if (!p.wl || tNow - p.wl > .35) { p.wl = tNow; Object.values(m.cl).forEach(o => o.dirty && wash(o, .3)); m.gloveM.color.lerp(m.glove0, .35); m.bootM.color.lerp(m.boot0, .35); m.lensM.color.lerp(m.lens0, .35) }
        if (k >= 1) { Object.values(m.cl).forEach(o => wash(o, 1)); m.gloveM.color.copy(m.glove0); m.bootM.color.copy(m.boot0); m.lensM.color.copy(m.lens0); p.lvl = 0; p.by = null; p.doomed = false; p.washes = (p.washes || 0) + 1; p.state = 'walk'; w.on = Math.max(0, w.on - 1); puff(p.x, .2, p.z); play('ft_pop', .35, { rate: 1.3 }); pickTarget(p) }
      } else if (p.state === 'cel') {
        const j = Math.abs(Math.sin(tNow * 5 + p.ph)) * .45; p.m.root.position.y = j; p.m.arms[0].s0.rotation.set(-2.9 + Math.sin(tNow * 9) * .2, 0, .2); p.m.arms[0].el.rotation.x = -.2; p.m.arms[1].s0.rotation.set(-2.6, 0, -.2); p.m.arms[1].el.rotation.x = -.4; p.m.legs.forEach(l => { l.th.rotation.x = -j * .6; l.kn.rotation.x = j }); p.m.body.rotation.x = 0; p.m.head.rotation.x = -.2;
        turnTo(p, cam.position.x, cam.position.z, dt * 3);
      } else if (p.state === 'sad') { animIdle(p); p.m.body.rotation.x = .35; p.m.head.rotation.x = .5; p.m.arms[0].s0.rotation.set(.1, 0, .15); p.m.arms[0].el.rotation.x = 0; p.m.arms[1].s0.rotation.set(-.2, 0, -.1); p.m.arms[1].el.rotation.x = -.3 }
      Object.values(WASH).forEach(w => { if (!w.on) w.pud.material.opacity = Math.max(0, w.pud.material.opacity - dt * .05) });
      p.m.root.position.x = p.x; p.m.root.position.z = p.z; p.m.root.rotation.y = p.face;
    }

    /* ---------- camera: a slow helicopter orbit, diving in on shots, slow motion on a full colouring, a victory orbit ---------- */
    const camPos = new T3.Vector3(0, 22, 30), camLook = new T3.Vector3(0, 0, 0);
    function camera(dt) {
      if (window.__FTCAM) { const c = window.__FTCAM; cam.position.set(...c.p); cam.lookAt(...c.l); return }
      let tp, tl; const f = G.focus, sl = G.slow && tNow - G.slow.t < 2.4 && !lite ? G.slow : null;
      const clear = v => Math.hypot(v.x, v.z) < IR + 6 && !COVER.some(c => Math.hypot(c.x - v.x, c.z - v.z) < c.r + (c.r > 1.5 ? 2.2 : .9));
      if (PLAY && MEP && G.phase === 'play') { tp = new T3.Vector3(MEP.x, 10.5, MEP.z + 11.5); tl = new T3.Vector3(MEP.x, .8, MEP.z - 2.5) }
      else if (G.phase === 'end') { const a = tNow * .18; tp = new T3.Vector3(Math.sin(a) * 11, 5.5, Math.cos(a) * 11 + 2); tl = new T3.Vector3(0, 1.4, 2) }
      else if (sl) { const p = sl.p; if (sl.a == null) { const a0 = Math.atan2(camPos.x - p.x, camPos.z - p.z); sl.a = a0; for (let k = 0; k < 12; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .52, ok = [0, .6, 1.2].every(d => clear({ x: p.x + Math.sin(a + d) * 4.8, z: p.z + Math.cos(a + d) * 4.8 })); if (ok) { sl.a = a; break } } }
        const a = sl.a + (tNow - sl.t) * .5; tp = new T3.Vector3(p.x + Math.sin(a) * 4.8, 2.7, p.z + Math.cos(a) * 4.8); tl = new T3.Vector3(p.x, 1.25, p.z); if (!sl.cut) { sl.cut = 1; camPos.copy(tp); camLook.copy(tl) } }
      else if (f && tNow - f.t < 2.6 && f.a && f.b && !lite) { const mx = (f.a.x + f.b.x) / 2, mz = (f.a.z + f.b.z) / 2, dx = f.b.x - f.a.x, dz = f.b.z - f.a.z, dl = Math.hypot(dx, dz) || 1;
        tp = new T3.Vector3(f.a.x - dx / dl * 4.5 - dz / dl * 3, 3.4, f.a.z - dz / dl * 4.5 + dx / dl * 3); tl = new T3.Vector3(mx, 1.2, mz); if (!clear(tp)) { tp.set(f.a.x - dx / dl * 7, 7.5, f.a.z - dz / dl * 7) } }
      else { const a = tNow * .06; tp = new T3.Vector3(Math.sin(a) * 30, 21 + Math.sin(tNow * .2) * 2, Math.cos(a) * 30); tl = new T3.Vector3(0, 0, 0) }
      camPos.lerp(tp, Math.min(1, dt * (sl ? 3 : 1.6))); camLook.lerp(tl, Math.min(1, dt * (sl ? 4 : 2.4))); if (!clear(camPos) && camPos.y < 8) camPos.y = Math.min(8, camPos.y + dt * 14);
      G.shake = Math.max(0, G.shake - dt * 2); const s = G.shake * .08; cam.position.set(camPos.x + rnd(-s, s), camPos.y + rnd(-s, s), camPos.z); cam.lookAt(camLook);
    }

    /* ---------- loop ---------- */
    let alive = true, raf = 0, last = performance.now();
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() };
    const ro = new ResizeObserver(size); ro.observe(host); size();
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame); if (!host.isConnected) return api.stop();
      const rdt = Math.min(.05, (t - last) / 1000); last = t; if (document.hidden) return;
      const slowOn = G.slow && tNow - G.slow.t < 1.1 && !lite; G.ts += ((slowOn ? .3 : 1) - G.ts) * Math.min(1, rdt * 8); const dt = rdt * G.ts; tNow += dt;
      if (G.q.length && tNow >= G.nextQ && G.phase === 'play') { const e = G.q.shift(); event(e.t, e); G.nextQ = tNow + (G.q.length > 6 ? .08 : .2) }
      stormR += (stormT - stormR) * Math.min(1, dt * .6); storm.scale.set(stormR, 1, stormR); stormTex.offset.x -= dt * .03; storm.rotation.y += dt * .05;
      if (PLAY && G.phase === 'play') botTick(dt);
      P.forEach(p => step(p, dt));
      for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], k = (tNow - s.t0) / s.dur; if (k >= 1) { scene.remove(s.b); shots.splice(i, 1); if (s.tg) hit(s.tg, s.team, s.info); else { spray(s.to.x, s.to.y, s.to.z, dropM[s.team], 6, 1.4, 1.4); decal(s.to.x + rnd(-.6, .6), s.to.z + rnd(-.6, .6), s.team, .45) } continue } s.b.position.lerpVectors(s.from, s.to, k); s.b.position.y += Math.sin(k * Math.PI) * .5 }
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.vy -= q.g * dt; q.o.position.x += q.vx * dt; q.o.position.y = Math.max(.03, q.o.position.y + q.vy * dt); q.o.position.z += q.vz * dt; if (q.grow) q.o.scale.multiplyScalar(1 + dt * .8); if (q.fade) q.o.material.opacity = Math.max(0, q.life); if (q.life <= 0) { scene.remove(q.o); if (q.fade) q.o.material.dispose(); parts.splice(i, 1) } }
      for (let i = decals.length - 1; i >= 0; i--) { const d = decals[i]; d.life -= dt; if (d.life < 2) d.d.material.opacity = Math.max(0, d.life / 2 * .95); if (d.life <= 0) { scene.remove(d.d); d.d.material.dispose(); decals.splice(i, 1) } }
      Object.values(G.mark).forEach(o => { if (o && o.ring) o.ring.rotation.z += dt * 1.4 });
      flags.forEach(f => { const a = f.fl.geometry.attributes.position.array, b = f.base; for (let i = 0; i < a.length; i += 3) { const u = b[i] + .7; a[i + 2] = b[i + 2] + Math.sin(u * 5 - tNow * 6) * .1 * u } f.fl.geometry.attributes.position.needsUpdate = true });
      seaTex.offset.x += dt * .004; seaTex.offset.y += dt * .002; clouds.forEach(c => { c.position.x += dt * .5; if (c.position.x > 180) c.position.x = -180 });
      camera(rdt); R.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);

    const api = {
      move(x, z) { CTRL.x = x; CTRL.z = z },
      fire() {
        const me = MEP; if (!me || !ready(me) || G.phase !== 'play' || tNow - (me.fT || -9) < .38) return null; me.fT = tNow;
        let best = null, bd = 1e9; for (const q of P) { if (q.t === me.t || !ready(q) || q.doomed) continue; const dx = q.x - me.x, dz = q.z - me.z, d = Math.hypot(dx, dz); if (d > 17) continue; let df = Math.atan2(dx, dz) - me.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; const sc = d + Math.abs(df) * 7; if (Math.abs(df) < 1.25 && sc < bd) { bd = sc; best = q } }
        if (!best) { shoot(me, { x: me.x + Math.sin(me.face) * 12, z: me.z + Math.cos(me.face) * 12 }, null); return 'miss' }
        me.tgt = best; shotAt(me, best, 'أنت'); return 'hit';
      },
      score: () => ({ ...G.sc }), meState: () => MEP ? MEP.state : '',
      event(t, e, name) { if (G.phase !== 'play' || e == null) return; if (typeof e === 'number') { if (!(e > 0)) return; for (let k = 0; k < Math.min(3, e); k++) G.q.push({ t, step: 3, done: true, name: name || '', streak: e > 1 ? 2 : 1 }); return } G.q.push({ t, ...e }); if (G.q.length > 30) G.q.splice(0, G.q.length - 30) },
      clock(k) { k = clamp(k, 0, 1); stormT = k < .15 ? IR + 40 - k / .15 * 30 : IR + 10 - (k - .15) / .85 * (IR + 4); lset('ft_wind', (.06 + clamp(k, 0, 1) * .22) * VL) },
      tower(t) {   // the leading team raises its flag on the tower in the middle
        if (t === TOWER.t) return; TOWER.t = t; const f = TOWER.fl; if (!t) { f.visible = false; return }
        f.visible = true; f.material.color = col(TM[t].c); if (G.phase === 'play' && tNow > 3) { play('ft_pop', .5, { rate: .8 }); banner(`🏳️ ${TM[t].n} رفع علمه على البرج`, '', TM[t].c, true) }
      },
      setScore() {},
      final(w) {
        if (G.phase === 'end') return; G.phase = 'end'; G.win = w; G.endAt = tNow; G.q.length = 0; G.slow = null; lset('ft_music', .08 * VL); lset('ft_wind', .03 * VL); setTimeout(() => play('ft_win', .9), 400);
        if (w !== 'd') api.tower(w);
        const win = P.filter(p => w === 'd' || p.t === w), lose = P.filter(p => w !== 'd' && p.t !== w);
        win.forEach((p, i) => { p.state = 'cel'; p.m.root.visible = true; const a = i / win.length * 6.28; p.x = Math.cos(a) * 3.2; p.z = Math.sin(a) * 3.2 + 3; p.m.root.position.y = 0; p.m.body.rotation.x = 0 });
        lose.forEach((p, i) => { p.state = 'sad'; p.m.root.visible = true; const a = i / Math.max(1, lose.length) * 6.28; p.x = Math.cos(a) * 7 + (p.t === 'r' ? -6 : 6); p.z = Math.sin(a) * 4 - 4; p.m.root.position.y = 0 });
        Object.values(WASH).forEach(w => w.on = 0);
        const confM = [PAINT.r, PAINT.b, '#ffd23f', '#4cc9f0', '#ffffff'].map(c => new T3.MeshBasicMaterial({ color: col(c), side: T3.DoubleSide })), cg = new T3.PlaneGeometry(.12, .07);
        for (let i = 0; i < (lite ? 80 : 240); i++) { const o = new T3.Mesh(cg, confM[i % 5]); o.position.set(rnd(-8, 8), rnd(6, 12), rnd(-6, 8)); scene.add(o); parts.push({ o, vx: rnd(-.5, .5), vy: rnd(-1.6, -.8), vz: rnd(-.3, .3), life: 9, g: 0 }) }
      },
      done: () => G.phase === 'end' && tNow - G.endAt > 3.5,
      stop() { if (!alive) return; alive = false; BEDS.delete(muteHook); cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(banT); ban.remove(); Object.values(loops).forEach(o => { try { o.g.gain.setTargetAtTime(0, A.currentTime, .3); setTimeout(() => { try { o.s && o.s.stop(); o.g.disconnect() } catch (e) {} }, 1200) } catch (e) {} }); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose() }); R.dispose(); R.domElement.remove() },
      _dbg: { G, P, cam, paintTo },
    };
    return api;
  }


  /* 🚀 Rocket football (Mawhiba Test original): 3 v 3 rocket cars play football with a giant ball in a night arena.
     event(t) scripts a full attack that ends in a goal for team t; otherwise the cars just keep the ball busy. */
  function rocketEngine(host, opt) {
    const T = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
    const L = 20, Wd = 13, GW = 4.2, GH = 3.6, BR = 1.25, NP = lite ? 2 : 3;
    const R = new T.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T.PCFSoftShadowMap; host.prepend(R.domElement);
    const S = new T.Scene(); S.background = new T.Color('#070b1f'); S.fog = new T.Fog('#070b1f', 60, 140);
    const cam = new T.PerspectiveCamera(42, 16 / 9, .1, 400);
    const col = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: r, metalness: m }, o));
    const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    const CR = TEAMS.r.c, CB = TEAMS.b.c, dirOf = t => t === 'r' ? 1 : -1;
    // lights
    S.add(new T.HemisphereLight(0xbfd4ff, 0x1a2340, .6));
    const sun = new T.DirectionalLight(0xffffff, 1.1); sun.position.set(-12, 30, 16); sun.castShadow = !lite; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.bias = -.0005; S.add(sun);
    [[-1, CR], [1, CB]].forEach(([s, c]) => { const p = new T.PointLight(col(c), 1.2, 30); p.position.set(s * (L - 2), 6, 0); S.add(p); });
    // pitch
    const turf = ctex(1024, 672, (x, w, h) => {
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#2f8f3a' : '#37a344'; x.fillRect(i * w / 16, 0, w / 16 + 1, h); }
      for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '10,60,15' : '140,220,120'},${Math.random() * .12})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.beginPath(); x.moveTo(w / 2, 8); x.lineTo(w / 2, h - 8); x.stroke();
      x.beginPath(); x.arc(w / 2, h / 2, 90, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(w / 2, h / 2, 8, 0, 7); x.fill();
      [[8, 1], [w - 8, -1]].forEach(([x0, s]) => { x.strokeRect(s > 0 ? x0 : x0 - 120, h / 2 - 170, 120, 340); x.strokeRect(s > 0 ? x0 : x0 - 50, h / 2 - 90, 50, 180); });
      [[.25, .2], [.25, .8], [.75, .2], [.75, .8], [.5, .08], [.5, .92]].forEach(([u, v]) => { const g = x.createRadialGradient(u * w, v * h, 0, u * w, v * h, 30); g.addColorStop(0, 'rgba(255,200,60,.95)'); g.addColorStop(.6, 'rgba(255,140,0,.6)'); g.addColorStop(1, 'rgba(255,140,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(u * w, v * h, 30, 0, 7); x.fill(); });
    });
    const pitch = new T.Mesh(new T.PlaneGeometry(2 * L, 2 * Wd), new T.MeshStandardMaterial({ map: turf, roughness: .9 })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = !lite; S.add(pitch);
    const apron = new T.Mesh(new T.PlaneGeometry(2 * L + 30, 2 * Wd + 30), mat('#141a33', .9)); apron.rotation.x = -Math.PI / 2; apron.position.y = -.02; S.add(apron);
    // glass walls with glowing rails
    const glassM = new T.MeshStandardMaterial({ color: col('#9cc8ff'), transparent: true, opacity: .12, roughness: .1, metalness: .2, depthWrite: false });
    const wallH = 3.2, rail = (x, z, sx, sz, c) => { const m = new T.Mesh(new T.BoxGeometry(sx, .14, sz), new T.MeshBasicMaterial({ color: col(c) })); m.position.set(x, wallH, z); S.add(m); };
    [-1, 1].forEach(s => { const g = new T.Mesh(new T.BoxGeometry(2 * L, wallH, .15), glassM); g.position.set(0, wallH / 2, s * (Wd + .1)); S.add(g); rail(-L / 2, s * (Wd + .1), L, .18, CR); rail(L / 2, s * (Wd + .1), L, .18, CB); });
    [-1, 1].forEach(s => { [-1, 1].forEach(q => { const len = Wd - GW; const g = new T.Mesh(new T.BoxGeometry(.15, wallH, len), glassM); g.position.set(s * (L + .1), wallH / 2, q * (GW + len / 2)); S.add(g); rail(s * (L + .1), q * (GW + len / 2), .18, len, s < 0 ? CR : CB); }); });
    // goals
    const goals = {};
    [['r', -1], ['b', 1]].forEach(([t, s]) => {
      const c = TEAMS[t].c, g = new T.Group(); g.position.x = s * L; S.add(g);
      const pm = mat(c, .35, .3, { emissive: col(c), emissiveIntensity: .8 });
      [-GW, GW].forEach(z => { const p = new T.Mesh(new T.BoxGeometry(.3, GH, .3), pm); p.position.set(0, GH / 2, z); p.castShadow = !lite; g.add(p); });
      const bar = new T.Mesh(new T.BoxGeometry(.3, .3, 2 * GW + .3), pm); bar.position.y = GH; g.add(bar);
      const netT = ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, [4, 2]);
      const nm = new T.MeshBasicMaterial({ map: netT, transparent: true, side: T.DoubleSide, depthWrite: false });
      const back = new T.Mesh(new T.PlaneGeometry(2 * GW, GH), nm); back.rotation.y = Math.PI / 2; back.position.set(s * 3, GH / 2, 0); g.add(back);
      const top = new T.Mesh(new T.PlaneGeometry(3, 2 * GW), nm); top.rotation.x = -Math.PI / 2; top.position.set(s * 1.5, GH, 0); g.add(top);
      [-GW, GW].forEach(z => { const sd = new T.Mesh(new T.PlaneGeometry(3, GH), nm); sd.position.set(s * 1.5, GH / 2, z); g.add(sd); });
      const glow = new T.Mesh(new T.PlaneGeometry(3, 2 * GW), new T.MeshBasicMaterial({ color: col(c), transparent: true, opacity: .25, depthWrite: false, blending: T.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.set(s * 1.5, .02, 0); g.add(glow);
      goals[t] = { g, back, glow };
    });
    // stands + crowd + light towers
    const standM = mat('#1f2747', .9);
    for (let r = 0; r < 6; r++) { [-1, 1].forEach(s => { const st = new T.Mesh(new T.BoxGeometry(2 * L + 14, .8, 1.6), standM); st.position.set(0, .4 + r * .8, s * (Wd + 3 + r * 1.6)); S.add(st); }); [-1, 1].forEach(s => { const st = new T.Mesh(new T.BoxGeometry(1.6, .8, 2 * Wd + 10), standM); st.position.set(s * (L + 6 + r * 1.6), .4 + r * .8, 0); S.add(st); }); }
    const nF = lite ? 160 : 480, fans = new T.InstancedMesh(new T.BoxGeometry(.45, .7, .4), new T.MeshStandardMaterial({ roughness: .8 }), nF), fanD = [], dm = new T.Object3D(), fc = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f97316', '#a855f7', '#ffffff', '#f472b6'];
    for (let i = 0; i < nF; i++) { const r = (Math.random() * 6) | 0, side = i % 4; let x, z; if (side < 2) { x = rnd(-L - 6, L + 6); z = (side ? 1 : -1) * (Wd + 3 + r * 1.6); } else { z = rnd(-Wd - 4, Wd + 4); x = (side === 2 ? -1 : 1) * (L + 6 + r * 1.6); } const y = .8 + r * .8 + .35; fanD.push({ x, y, z, ph: rnd(0, 7), sp: rnd(4, 8) }); dm.position.set(x, y, z); dm.updateMatrix(); fans.setMatrixAt(i, dm.matrix); fans.setColorAt(i, col(fc[(Math.random() * fc.length) | 0])); }
    S.add(fans);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const p = new T.Mesh(new T.CylinderGeometry(.25, .35, 18, 8), mat('#4b5563', .5, .6)); p.position.set(a * (L + 9), 9, b * (Wd + 9)); S.add(p); const h = new T.Mesh(new T.BoxGeometry(3, 1.4, .4), mat('#ffffff', .3, 0, { emissive: col('#fff7e0'), emissiveIntensity: 1.6 })); h.position.set(a * (L + 9), 18, b * (Wd + 9)); h.lookAt(0, 0, 0); S.add(h); });
    // ball
    const ballTex = ctex(1024, 512, (x, w, h) => { x.fillStyle = '#c9ced6'; x.fillRect(0, 0, w, h); const r = 34; x.strokeStyle = '#6b7280'; x.lineWidth = 5; for (let row = -1; row < h / (r * 1.5) + 1; row++) for (let c = -1; c < w / (r * 1.73) + 1; c++) { const cx = c * r * 1.732 + (row % 2) * r * .866, cy = row * r * 1.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.stroke(); } x.fillStyle = '#ff8a1f'; x.fillRect(0, h / 2 - 14, w, 28); x.fillStyle = '#ffd08a'; x.fillRect(0, h / 2 - 4, w, 8); });
    const ballM = new T.MeshStandardMaterial({ map: ballTex, roughness: .45, metalness: .35, emissive: col('#ff8a1f'), emissiveIntensity: .08 });
    const ball = new T.Mesh(new T.SphereGeometry(BR, 40, 28), ballM); ball.castShadow = !lite; S.add(ball);
    const bShadow = new T.Mesh(new T.CircleGeometry(BR, 28), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .35, depthWrite: false })); bShadow.rotation.x = -Math.PI / 2; S.add(bShadow);
    const B = { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, script: null };
    // cars
    const wheelG = new T.CylinderGeometry(.42, .42, .34, 18), wheelM = mat('#111318', .8), rimM = mat('#d1d5db', .3, .8), glassM2 = mat('#0b1220', .15, .6), flameG = new T.ConeGeometry(.28, 1.4, 12);
    function mkCar(t, i) {
      const c = TEAMS[t].c, g = new T.Group(), body = new T.Group(); g.add(body);
      const bm = mat(c, .3, .5), dk = mat('#1f2937', .5, .4);
      const ch = new T.Mesh(new T.BoxGeometry(2.4, .5, 1.35), bm); ch.position.y = .62; body.add(ch);
      const nose = new T.Mesh(new T.BoxGeometry(.7, .32, 1.3), bm); nose.position.set(1.25, .52, 0); nose.rotation.z = -.25; body.add(nose);
      const cab = new T.Mesh(new T.BoxGeometry(1.05, .42, 1.1), glassM2); cab.position.set(-.15, 1.05, 0); body.add(cab);
      const roof = new T.Mesh(new T.BoxGeometry(.9, .08, 1.12), bm); roof.position.set(-.2, 1.28, 0); body.add(roof);
      const sp = new T.Mesh(new T.BoxGeometry(.3, .07, 1.5), dk); sp.position.set(-1.2, 1.18, 0); body.add(sp);
      [-.5, .5].forEach(z => { const st = new T.Mesh(new T.BoxGeometry(.08, .32, .08), dk); st.position.set(-1.15, 1, z); body.add(st); });
      [-.45, .45].forEach(z => { const hl = new T.Mesh(new T.BoxGeometry(.06, .12, .28), new T.MeshBasicMaterial({ color: '#fff8d0' })); hl.position.set(1.52, .6, z); body.add(hl); const tl = new T.Mesh(new T.BoxGeometry(.06, .1, .3), new T.MeshBasicMaterial({ color: '#ff2d2d' })); tl.position.set(-1.21, .7, z); body.add(tl); });
      const num = ctex(128, 128, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.fillStyle = c; x.font = '900 76px Tahoma'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 70); });
      const nm = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: num, transparent: true })); nm.rotation.x = -Math.PI / 2; nm.position.set(-.2, 1.33, 0); body.add(nm);
      const wheels = []; [[.85, .7], [.85, -.7], [-.8, .7], [-.8, -.7]].forEach(([x, z]) => { const w = new T.Group(); w.position.set(x, .42, z); const ty = new T.Mesh(wheelG, wheelM); ty.rotation.x = Math.PI / 2; w.add(ty); const rm = new T.Mesh(new T.CylinderGeometry(.22, .22, .36, 10), rimM); rm.rotation.x = Math.PI / 2; w.add(rm); g.add(w); wheels.push(w); });
      const flame = new T.Mesh(flameG, new T.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); flame.rotation.z = Math.PI / 2; flame.position.set(-1.9, .7, 0); flame.visible = false; body.add(flame);
      const fl2 = new T.Mesh(flameG, new T.MeshBasicMaterial({ color: '#4cc9f0', transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false })); fl2.scale.set(.6, .7, .6); fl2.rotation.z = Math.PI / 2; fl2.position.set(-1.7, .7, 0); fl2.visible = false; body.add(fl2);
      g.traverse(o => { if (o.isMesh && !lite) { o.castShadow = true; } });
      S.add(g); return { t, i, g, body, wheels, flame, fl2, x: 0, z: 0, y: 0, vy: 0, h: 0, sp: 0, boost: 0, role: i, spin: 0 };
    }
    const C = []; ['r', 'b'].forEach(t => { for (let i = 0; i < NP; i++) C.push(mkCar(t, i)); });
    function kickoff() {
      Object.assign(B, { x: 0, y: 7, z: 0, vx: 0, vy: 0, vz: 0, script: null });
      C.forEach(c => { const d = dirOf(c.t), spots = [[-9, 0], [-13, 6], [-17, -3]]; const [sx, sz] = spots[c.i]; c.x = sx * d; c.z = sz * (c.t === 'r' ? 1 : -1); c.h = c.t === 'r' ? 0 : Math.PI; c.sp = 0; c.y = 0; c.vy = 0; });
    }
    kickoff();
    // sounds
    const crowd = (() => { try { return sndBed('stadium', .35) } catch (e) { return null } })(), motor = (() => { try { return sndBed('race', .1) } catch (e) { return null } })();
    ['goal', 'kick', 'crash'].forEach(n => { try { sndLoad(n) } catch (e) { } });
    const hitSnd = (v) => { if (!sndPlay('kick', clamp(v, .15, .7), { rate: .7 + Math.random() * .2 })) SFX.tone(110, 0, .1, .2, 'sine'); };
    const roar = (v, d) => { if (!crowd) return; crowd.set(.35 + v, .3); clearTimeout(roar.t); roar.t = setTimeout(() => crowd && crowd.set(.35, 1.5), d * 1000); };
    // particles
    const parts = [], pg = new T.SphereGeometry(.18, 8, 6);
    function boom(x, z, c) {
      for (let i = 0; i < (lite ? 50 : 140); i++) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: col(i % 3 ? c : '#ffffff'), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, rnd(.5, 3), z + rnd(-2, 2)); S.add(m); const a = rnd(0, 6.28), e = rnd(-.2, 1.2), sp = rnd(6, 16); parts.push({ m, vx: Math.cos(a) * Math.cos(e) * sp, vy: Math.sin(e) * sp, vz: Math.sin(a) * Math.cos(e) * sp, life: rnd(.8, 1.6), t: 0, g: 9 }); }
      const ring = new T.Mesh(new T.RingGeometry(.5, 1.1, 48), new T.MeshBasicMaterial({ color: col(c), transparent: true, opacity: .9, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); ring.position.set(x, 1.5, z); ring.rotation.y = Math.PI / 2; S.add(ring); parts.push({ m: ring, ring: true, t: 0, life: .9 });
    }
    function confetti() { const cm = ['#ffd23f', '#ff4d6d', '#3ddc97', '#4cc9f0', '#ffffff'].map(c => new T.MeshBasicMaterial({ color: col(c), side: T.DoubleSide })), cg = new T.PlaneGeometry(.2, .12); for (let i = 0; i < (lite ? 80 : 220); i++) { const m = new T.Mesh(cg, cm[i % 5]); m.position.set(rnd(-14, 14), rnd(8, 14), rnd(-9, 9)); S.add(m); parts.push({ m, vx: rnd(-.5, .5), vy: rnd(-2, -1), vz: rnd(-.3, .3), life: 8, t: 0, g: 0, spin: true }); } }
    // banner
    const css = document.createElement('style'); css.textContent = '.rl-ban{position:absolute;left:50%;top:44%;white-space:nowrap;transform:translate(-50%,-50%) scale(.6);z-index:3;pointer-events:none;text-align:center;font:900 clamp(28px,7.5vw,84px)/1 Tahoma,Arial,sans-serif;color:#fff;letter-spacing:2px;text-shadow:0 0 18px var(--c),0 0 42px var(--c),0 6px 0 rgba(0,0,0,.4);animation:rlBan 2.2s cubic-bezier(.2,1.4,.4,1) forwards}.rl-ban small{display:block;font-size:.32em;margin-top:8px;text-shadow:0 2px 6px #000}@keyframes rlBan{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.2)}}'; document.head.appendChild(css);
    function banner(c, big, small) { const d = document.createElement('div'); d.className = 'rl-ban'; d.style.setProperty('--c', c); d.innerHTML = `<b>${big}</b>${small ? `<small>${small}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 2300); }
    // game state
    const G = { q: [], play: null, shown: { r: 0, b: 0 }, want: { r: 0, b: 0 }, phase: 'play', win: null, endAt: 0, pause: 0, shake: 0, k: 0, focus: null };
    let tNow = now(), alive = true, raf = 0, last = now();
    function startPlay(ev) { const t = ev.t, d = dirOf(t), team = C.filter(c => c.t === t); const atk = team.reduce((a, c) => Math.hypot(c.x - B.x, c.z - B.z) < Math.hypot(a.x - B.x, a.z - B.z) ? c : a); const keeper = C.filter(c => c.t !== t).reduce((a, c) => Math.abs(c.x - d * L) < Math.abs(a.x - d * L) ? c : a); G.play = { t, d, atk, keeper, ph: 'setup', t0: tNow, gz: rnd(-GW + 1.2, GW - 1.2), name: ev.name, super: ev.pts > 1 }; }
    function launch(p) { const tx = p.d * (L + 1.6), tz = p.gz, ty = rnd(1.4, GH - 1.2), Tf = .85, g = 18; B.vx = (tx - B.x) / Tf; B.vz = (tz - B.z) / Tf; B.vy = (ty - B.y) / Tf + .5 * g * Tf; B.script = p; p.ph = 'fly'; hitSnd(.7); G.shake = .25; p.keeper.dive = { z: tz > 0 ? -GW + .5 : GW - .5, t0: tNow }; if (p.super) roar(.6, 1.5); }
    function scored(t) {
      const p = B.script; B.script = null; G.play = null; G.shown[t]++; const c = TEAMS[t].c; boom(dirOf(t) * L, B.z, c); G.shake = .9; G.pause = 2.4; G.focus = { x: dirOf(t) * (L - 4), t: tNow };
      banner(c, p && p.super ? TR('🚀 هدف صاروخي!', '🚀 ROCKET GOAL!') : TR('⚽ هدف!', '⚽ GOAL!'), (p && p.name) || TEAMS[t].n);
      if (!sndPlay('goal', .7)) FX.fanfare(); roar(1, 3); SFX.tone(70, 0, .5, .35, 'sine'); goals[t === 'r' ? 'b' : 'r'].glow.material.opacity = .9;
      C.filter(q => q.t === t).forEach(q => { q.vy = 9; q.spin = 1; });
    }
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame); if (!host.isConnected) return api.stop();
      const n = now(), dt = Math.min(.1, n - last); last = n; tNow += dt; if (document.hidden) return;
      // queue
      if (G.phase === 'play' && !G.play && !B.script && G.pause <= 0 && G.q.length) startPlay(G.q.shift());
      if (G.pause > 0) { G.pause -= dt; if (G.pause <= 0 && G.phase === 'play') { kickoff(); G.focus = null; } }
      const p = G.play;
      // cars
      C.forEach(c => {
        const d = dirOf(c.t); let tx, tz, top = 10, boost = false;
        if (G.phase === 'end') { const won = G.win === 'd' || G.win === c.t; if (won) { tx = Math.cos(tNow * .8 + c.i * 2 + (c.t === 'r' ? 0 : 3)) * 8; tz = Math.sin(tNow * .8 + c.i * 2 + (c.t === 'r' ? 0 : 3)) * 6; top = 9; if (c.y === 0 && Math.random() < .01) c.vy = 7; } else { tx = c.x; tz = c.z; top = 0; } }
        else if (p && c === p.atk) {
          const gx = p.d * L, gz = p.gz, ux = gx - B.x, uz = gz - B.z, ul = Math.hypot(ux, uz) || 1;
          if (p.ph === 'setup') { tx = B.x - ux / ul * 3.6; tz = B.z - uz / ul * 3.6; top = 17; boost = true; if (Math.hypot(tx - c.x, tz - c.z) < 1.6 || tNow - p.t0 > 2.6) { p.ph = 'strike'; p.t1 = tNow; } }
          else if (p.ph === 'strike') { tx = B.x; tz = B.z; top = 24; boost = true; if (B.y > 2.2 && c.y === 0) c.vy = 8; if (Math.hypot(B.x - c.x, B.z - c.z) < BR + 1.4 || tNow - p.t1 > 1.6) launch(p); }
          else { tx = B.x; tz = B.z; top = 8; }
        } else if (p && c === p.keeper && c.dive) { tx = p.d * (L - 1.5); tz = c.dive.z; top = 14; if (c.y === 0 && tNow - c.dive.t0 > .25 && tNow - c.dive.t0 < .35) c.vy = 6; }
        else if (G.pause > 0) { tx = c.x + Math.cos(c.h) * 2; tz = c.z - Math.sin(c.h) * 2; top = 6; }
        else {
          if (c.role === 0) { tx = B.x - d * 2.5; tz = B.z; top = 11; }
          else if (c.role === 1) { tx = clamp(B.x - d * 8, -L + 3, L - 3); tz = clamp(B.z + (c.i % 2 ? 6 : -6), -Wd + 2, Wd - 2); top = 10; }
          else { tx = -d * (L - 3); tz = clamp(B.z * .3, -GW + 1, GW - 1); top = 9; }
          tx += Math.sin(tNow * .7 + c.i * 3) * 1.5; tz += Math.cos(tNow * .9 + c.i * 2) * 1.5;
        }
        if (!(p && c === p.keeper && c.dive)) c.dive = null;
        const dx = tx - c.x, dz = tz - c.z, dist = Math.hypot(dx, dz);
        if (dist > .4 && top > 0) { const want = Math.atan2(-dz, dx); let df = want - c.h; df = Math.atan2(Math.sin(df), Math.cos(df)); c.h += clamp(df, -3.4 * dt, 3.4 * dt); const tgt = Math.min(top, dist * 3) * (Math.abs(df) > 1.6 ? .4 : 1); c.sp += (tgt - c.sp) * Math.min(1, dt * 3); }
        else c.sp *= 1 - Math.min(1, dt * 4);
        c.x += Math.cos(c.h) * c.sp * dt; c.z -= Math.sin(c.h) * c.sp * dt; c.x = clamp(c.x, -L + 1.3, L - 1.3); c.z = clamp(c.z, -Wd + 1, Wd - 1);
        if (c.vy || c.y > 0) { c.vy -= 20 * dt; c.y += c.vy * dt; if (c.y <= 0) { c.y = 0; c.vy = 0; } }
        if (c.spin > 0) c.spin = Math.max(0, c.spin - dt * .9);
        c.g.position.set(c.x, c.y, c.z); c.g.rotation.y = c.h; c.body.rotation.z = c.y > 0 ? -.25 : 0; c.body.rotation.x = c.spin > 0 ? (1 - c.spin) * Math.PI * 2 : 0;
        c.wheels.forEach(w => w.children[0].rotation.y = w.children[1].rotation.y = 0); c.wheels.forEach(w => { w.rotation.z -= c.sp * dt / .42; });
        const bst = boost && c.sp > 12; c.flame.visible = c.fl2.visible = bst; if (bst) { const s = .8 + Math.random() * .5; c.flame.scale.set(1, s, 1); }
        // car-ball contact (only the attacker touches the ball during a scripted play)
        if (!B.script && (!p || c === p.atk) && G.phase === 'play') { const bx = B.x - c.x, bz = B.z - c.z, by = B.y - (c.y + .7), bd = Math.hypot(bx, by, bz); if (bd < BR + 1.15) { const nx = bx / bd, ny = by / bd, nz = bz / bd, cvx = Math.cos(c.h) * c.sp, cvz = -Math.sin(c.h) * c.sp, rel = (cvx - B.vx) * nx + (cvz - B.vz) * nz + (c.vy - B.vy) * ny; if (rel > 0) { const k = rel * 1.35 + 2; B.vx += nx * k; B.vz += nz * k; B.vy += Math.max(2.5, ny * k + rel * .25); hitSnd(rel * .04); } B.x = c.x + nx * (BR + 1.16); B.z = c.z + nz * (BR + 1.16); } }
      });
      // ball physics
      B.vy -= 18 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt;
      if (B.y < BR) { B.y = BR; if (B.vy < -2) hitSnd(-B.vy * .02); B.vy = -B.vy * .62; B.vx *= .985; B.vz *= .985; if (Math.abs(B.vy) < 1) B.vy = 0; }
      const drag = B.y <= BR + .01 ? .6 : .1; B.vx *= 1 - drag * dt; B.vz *= 1 - drag * dt;
      if (Math.abs(B.z) > Wd - BR) { B.z = Math.sign(B.z) * (Wd - BR); B.vz = -B.vz * .7; }
      if (B.y > 14) { B.y = 14; B.vy = -Math.abs(B.vy) * .5; }
      const inMouth = Math.abs(B.z) < GW - BR * .5 && B.y < GH - BR * .3;
      if (Math.abs(B.x) > L - BR) {
        if (B.script && inMouth && Math.sign(B.x) === B.script.d) { if (Math.abs(B.x) > L + BR) { const t = B.script.t; scored(t); B.vx *= .2; B.vz *= .2; } }
        else if (!(Math.abs(B.x) > L && inMouth)) { B.x = Math.sign(B.x) * (L - BR); B.vx = -B.vx * .7; }
      }
      if (Math.abs(B.x) > L + 2.6) { B.x = Math.sign(B.x) * (L + 2.6); B.vx = -B.vx * .3; const gl = goals[B.x > 0 ? 'b' : 'r']; gl.back.scale.set(1, 1, 1); }
      if (!B.script && !G.pause && G.phase === 'play' && Math.abs(B.x) > L - 4 && Math.abs(B.z) < GW + 1) { B.vx -= Math.sign(B.x) * 14 * dt; }
      ball.position.set(B.x, B.y, B.z); ball.rotation.z -= B.vx * dt / BR; ball.rotation.x += B.vz * dt / BR;
      bShadow.position.set(B.x, .03, B.z); bShadow.material.opacity = clamp(.45 - B.y * .03, .08, .45); ballM.emissiveIntensity = B.script ? .5 + Math.sin(tNow * 30) * .2 : .08;
      if (B.script && B.script.super && Math.random() < .9) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: col('#ff8a1f'), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(B.x, B.y, B.z); S.add(m); parts.push({ m, vx: 0, vy: 0, vz: 0, life: .4, t: 0, g: 0, fade: true }); }
      Object.values(goals).forEach(g => { g.glow.material.opacity += (.25 - g.glow.material.opacity) * Math.min(1, dt * 1.5); });
      // fans
      const ex = G.pause > 0 || G.phase === 'end' ? 1 : 0;
      for (let i = 0; i < nF; i += lite ? 2 : 1) { const f = fanD[i]; dm.position.set(f.x, f.y + Math.max(0, Math.sin(tNow * f.sp + f.ph)) * (.04 + ex * .35), f.z); dm.updateMatrix(); fans.setMatrixAt(i, dm.matrix); } fans.instanceMatrix.needsUpdate = true;
      // particles
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.ring) { const s = 1 + q.t * 14; q.m.scale.set(s, s, s); q.m.material.opacity = Math.max(0, .9 * (1 - q.t / q.life)); } else { q.vy -= (q.g || 0) * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; if (q.spin) { q.m.rotation.x += dt * 4; q.m.rotation.y += dt * 3; } if (q.m.material.transparent && !q.spin) q.m.material.opacity = Math.max(0, 1 - q.t / q.life); if (q.fade) q.m.scale.multiplyScalar(1 - dt * 3); } if (q.t > q.life) { S.remove(q.m); if (!q.spin) q.m.material.dispose(); parts.splice(i, 1); } }
      // engine sound follows speed
      if (motor) { let v = 0; C.forEach(c => v = Math.max(v, c.sp)); motor.set(.06 + v * .012, .4); }
      // camera
      G.shake = Math.max(0, G.shake - dt * 1.4);
      const fx = G.focus ? G.focus.x : clamp(B.x * .55, -L * .45, L * .45), port = cam.aspect < 1;
      const cx = fx, cy = port ? 21 : 19, cz = port ? 21 : 25; cam.position.x += (cx - cam.position.x) * Math.min(1, dt * 2.5); cam.position.y += (cy - cam.position.y) * Math.min(1, dt * 2); cam.position.z += (cz - cam.position.z) * Math.min(1, dt * 2);
      cam.position.x += (Math.random() - .5) * G.shake; cam.position.y += (Math.random() - .5) * G.shake;
      cam.lookAt(cam.position.x * .95, 0, -1.5);
      R.render(S, cam);
    }
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(24 * Math.PI / 180) * 1.6 / cam.aspect) * 180 / Math.PI, 38, 78); cam.updateProjectionMatrix(); };
    size(); cam.position.set(0, 19, 25); const ro = new ResizeObserver(size); ro.observe(host);
    raf = requestAnimationFrame(frame);
    const api = {
      event(t, pts, name) { if (G.phase !== 'play') return; G.q.push({ t, pts, name }); },
      setScore(s) { if (s) G.want = { r: s.r | 0, b: s.b | 0 }; },
      clock(k) { G.k = clamp(k, 0, 1); },
      final(w) { if (G.phase === 'end') return; if (G.q.length || G.play || B.script || G.pause > 0) return; G.phase = 'end'; G.win = w; G.endAt = tNow; banner(w === 'd' ? '#ffd23f' : TEAMS[w].c, TR('نهاية المباراة', 'FULL TIME'), w === 'd' ? TR(`تعادل ${G.shown.r} - ${G.shown.b}`, `Draw ${G.shown.r} - ${G.shown.b}`) : TR(`فاز ${TEAMS[w].n} ${G.shown.r} - ${G.shown.b}`, `${TEAMS[w].n} win ${G.shown.r} - ${G.shown.b}`)); FX.whistle && FX.whistle(); roar(1, 4); if (w !== 'd') confetti(); Object.assign(B, { vx: 0, vz: 0 }); },
      done: () => G.phase === 'end' && tNow - G.endAt > 3.2,
      stop() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(roar.t); try { crowd && crowd.stop(); motor && motor.stop(); } catch (e) { } css.remove(); S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } }); try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); },
      _dbg: { G, B, C }
    };
    return api;
  }

  /* 🧱 Obby race (Mawhiba Test original): two blocky runners race over a floating obstacle course above lava.
     event(t, pts) = the runner of team t jumps over pts obstacles; the first to the golden arch wins. */
  function obbyEngine(host, opt) {
    const T = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
    const NQ = Math.max(3, opt.n || 10), NPL = NQ * 2 + 2, DX = 4.4, LZ = { r: 2.3, b: -2.3 };
    const R = new T.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T.PCFSoftShadowMap; host.prepend(R.domElement);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(45, 16 / 9, .1, 600);
    const col = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: r, metalness: m }, o));
    const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    // sky, clouds, lava
    const sky = ctex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a7bd5'); g.addColorStop(.55, '#9fd3ff'); g.addColorStop(.75, '#ffd6a0'); g.addColorStop(1, '#ff8a3d'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    S.add(new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false, fog: false })));
    S.fog = new T.Fog(0xffc89a, 40, 200);
    const cloudT = ctex(256, 128, (x) => { for (let i = 0; i < 16; i++) { const cx = rnd(40, 216), cy = rnd(50, 90), r = rnd(18, 40), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
    for (let i = 0; i < (lite ? 8 : 18); i++) { const c = new T.Sprite(new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: rnd(.7, 1) })); c.scale.set(rnd(18, 34), rnd(8, 14), 1); c.position.set(rnd(-30, NPL * DX + 40), rnd(10, 26), rnd(-70, -30)); S.add(c); }
    const lavaT = ctex(256, 256, (x, w, h) => { x.fillStyle = '#ff5a00'; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), cx = rnd(0, w), cy = rnd(0, h), r = rnd(10, 40); x.save(); x.translate(cx, cy); x.scale(r, r); g.addColorStop(0, 'rgba(255,230,80,.9)'); g.addColorStop(1, 'rgba(255,80,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(120,20,0,.35)'; x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(6, 20), 0, 7); x.fill(); } }, [40, 14]);
    const lava = new T.Mesh(new T.PlaneGeometry(NPL * DX + 400, 260), new T.MeshBasicMaterial({ map: lavaT })); lava.rotation.x = -Math.PI / 2; lava.position.set(NPL * DX / 2, -14, -40); S.add(lava);
    const lavaGlow = new T.PointLight(0xff6a00, 1.2, 40); S.add(lavaGlow);
    S.add(new T.HemisphereLight(0xdff0ff, 0xff8a3d, .75));
    const sun = new T.DirectionalLight(0xfff1d6, 1.2); sun.castShadow = !lite; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 14, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -.0006; S.add(sun); S.add(sun.target);
    // course
    const studT = ctex(128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const cx = 32 + i * 64, cy = 32 + j * 64; x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.arc(cx + 3, cy + 4, 18, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(cx, cy, 18, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); } });
    const PC = ['#22c55e', '#facc15', '#a855f7', '#06b6d4', '#f97316', '#ec4899'], plats = { r: [], b: [] }, movers = [], spinners = [];
    function block(x, y, z, sx, sy, sz, c) { const t = studT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(sx, sz); const top = new T.MeshStandardMaterial({ color: col(c), map: t, roughness: .55 }), side = mat(c, .6); const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), [side, side, top, side, side, side]); m.position.set(x, y - sy / 2, z); m.castShadow = m.receiveShadow = !lite; S.add(m); return m; }
    for (const t of ['r', 'b']) {
      for (let i = 0; i < NPL; i++) {
        const x = i * DX, kind = i === 0 || i === NPL - 1 ? 'base' : ['plain', 'high', 'spin', 'move', 'low', 'plain'][i % 6], y = kind === 'high' ? 1.2 : kind === 'low' ? -.6 : 0;
        const z = LZ[t], m = block(x, y, z, i === 0 ? 3.6 : 2.4, 1, 2.4, i === NPL - 1 ? '#fbbf24' : PC[(i + (t === 'b' ? 3 : 0)) % PC.length]);
        const p = { x, y, z, m, kind }; plats[t].push(p);
        if (kind === 'move') movers.push({ p, ph: rnd(0, 6) });
        if (kind === 'spin') { const bar = new T.Mesh(new T.BoxGeometry(2.6, .22, .22), mat('#ef4444', .4, .2, { emissive: col('#7f1d1d'), emissiveIntensity: .4 })); bar.position.set(x, y + .45, z); const hub = new T.Mesh(new T.CylinderGeometry(.18, .18, .5, 10), mat('#374151', .4, .5)); hub.position.set(x, y + .25, z); S.add(bar, hub); bar.castShadow = !lite; spinners.push(bar); }
        if (i > 0 && i % 4 === 0 && i < NPL - 1) { const pole = new T.Mesh(new T.CylinderGeometry(.06, .06, 2.2, 8), mat('#e5e7eb', .3, .6)); pole.position.set(x - .9, y + 1.1, z - .9 * Math.sign(z)); const fl = new T.Mesh(new T.PlaneGeometry(.9, .55), new T.MeshStandardMaterial({ color: col(TEAMS[t].c), side: T.DoubleSide })); fl.position.set(x - .45, y + 1.9, z - .9 * Math.sign(z)); S.add(pole, fl); p.flag = fl; }
      }
    }
    // finish arch
    const FX0 = (NPL - 1) * DX, arch = new T.Group(); arch.position.set(FX0, 0, 0); S.add(arch);
    const chk = ctex(256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } });
    [-4, 4].forEach(z => { const p = new T.Mesh(new T.BoxGeometry(.5, 5, .5), mat('#fbbf24', .3, .6)); p.position.set(0, 2.5, z); arch.add(p); });
    const top = new T.Mesh(new T.BoxGeometry(.5, 1, 8.5), [mat('#fbbf24'), mat('#fbbf24'), mat('#fbbf24'), mat('#fbbf24'), new T.MeshStandardMaterial({ map: chk }), new T.MeshStandardMaterial({ map: chk })]); top.position.y = 5.2; arch.add(top);
    const trophy = new T.Group(); trophy.position.set(FX0 + 1.6, 0, 0); S.add(trophy); const gm = mat('#fbbf24', .25, .9, { emissive: col('#a16207'), emissiveIntensity: .3 }); const cup = new T.Mesh(new T.CylinderGeometry(.55, .25, .8, 20), gm); cup.position.y = 1.4; const stem = new T.Mesh(new T.CylinderGeometry(.08, .08, .5, 8), gm); stem.position.y = .8; const base = new T.Mesh(new T.BoxGeometry(.6, .25, .6), gm); base.position.y = .5; trophy.add(cup, stem, base);
    // blocky runners
    function face() { return ctex(128, 128, (x) => { x.fillStyle = '#ffd36b'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1f2937'; x.fillRect(36, 40, 14, 22); x.fillRect(78, 40, 14, 22); x.lineWidth = 8; x.strokeStyle = '#1f2937'; x.beginPath(); x.arc(64, 70, 26, .2 * Math.PI, .8 * Math.PI); x.stroke(); }); }
    function mkRunner(t) {
      const g = new T.Group(), c = TEAMS[t].c, skin = mat('#ffd36b', .6), shirt = mat(c, .5), pants = mat(t === 'r' ? '#1e3a8a' : '#374151', .6);
      const head = new T.Mesh(new T.BoxGeometry(.7, .7, .7), [new T.MeshStandardMaterial({ map: face(), roughness: .6 }), skin, skin, skin, skin, skin]); head.position.y = 2.15;
      const hat = new T.Mesh(new T.BoxGeometry(.76, .16, .76), shirt); hat.position.y = .42; head.add(hat);
      const body = new T.Mesh(new T.BoxGeometry(.5, .8, .9), shirt); body.position.y = 1.4;
      const mk = (w, h, d, m, x, y, z) => { const pv = new T.Group(); pv.position.set(x, y, z); const mm = new T.Mesh(new T.BoxGeometry(w, h, d), m); mm.position.y = -h / 2; pv.add(mm); g.add(pv); mm.castShadow = !lite; return pv; };
      const aL = mk(.32, .8, .32, shirt, 0, 1.8, .62), aR = mk(.32, .8, .32, shirt, 0, 1.8, -.62), lL = mk(.36, .8, .36, pants, 0, 1, .22), lR = mk(.36, .8, .36, pants, 0, 1, -.22);
      [head, body].forEach(m => { m.castShadow = !lite; g.add(m); });
      const tag = new T.Sprite(new T.SpriteMaterial({ map: ctex(256, 64, (x, w, h) => { x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(4, 6, w - 8, h - 12, 26) : x.rect(4, 6, w - 8, h - 12); x.fill(); x.fillStyle = '#fff'; x.font = '900 34px Tahoma'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TEAMS[t].n, w / 2, h / 2 + 2); }), depthTest: false })); tag.scale.set(1.8, .45, 1); tag.position.y = 3; g.add(tag);
      g.rotation.y = -.5; tag.material.depthTest = false; S.add(g); return { t, g, aL, aR, lL, lR, i: 0, x: 0, y: 0, z: LZ[t], jump: null, q: 0, run: 0, state: 'idle' };
    }
    const RN = { r: mkRunner('r'), b: mkRunner('b') };
    const sh = { r: 0, b: 0 };
    // sounds
    const music = (() => { try { return sndBed('ft_music', lite ? .08 : .12) } catch (e) { return null } })(); ['cheer', 'applause', 'kick'].forEach(n => { try { sndLoad(n) } catch (e) { } });
    const sJump = () => { SFX.tone(420, 0, .08, .08, 'square'); SFX.tone(640, .05, .12, .07, 'square'); }, sLand = () => { if (!sndPlay('kick', .25, { rate: 1.4 })) SFX.tone(120, 0, .08, .15); };
    // particles
    const parts = [], pg = new T.BoxGeometry(.16, .16, .16);
    function puff(x, y, z, c, n = 14, up = 3) { for (let i = 0; i < n; i++) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: col(c) })); m.position.set(x, y, z); S.add(m); parts.push({ m, v: new T.Vector3(rnd(-2, 2), rnd(1, up), rnd(-2, 2)), t: 0, life: rnd(.6, 1.2) }); } }
    // banner
    const css = document.createElement('style'); css.textContent = '.ob-ban{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;white-space:nowrap;font:900 clamp(26px,7vw,72px)/1 Tahoma,Arial,sans-serif;color:#fff;text-shadow:0 0 16px var(--c),0 5px 0 rgba(0,0,0,.35);animation:obBan 2s cubic-bezier(.2,1.4,.4,1) forwards}.ob-ban small{display:block;font-size:.34em;margin-top:6px}@keyframes obBan{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.15)}}'; document.head.appendChild(css);
    function banner(c, big, small) { const d = document.createElement('div'); d.className = 'ob-ban'; d.style.setProperty('--c', c); d.innerHTML = `<b>${big}</b>${small ? `<small>${small}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 2100); }
    const G = { phase: 'play', win: null, endAt: 0, shown: sh };
    let tNow = 0, alive = true, raf = 0, last = now();
    const platTop = (t, i) => { const p = plats[t][Math.min(i, NPL - 1)]; return { x: p.x, y: p.y, z: p.z }; };
    function hop(r) { if (r.q <= 0 || r.jump || r.i >= NPL - 1) return; r.q--; const a = { x: r.x, y: r.y, z: r.z }, b = platTop(r.t, r.i + 1), p = plats[r.t][r.i + 1]; r.jump = { a, b, t0: tNow, d: .62, hgt: 1.9 + Math.max(0, b.y - a.y), p }; sJump(); }
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame); if (!host.isConnected) return api.stop();
      const n = now(), dt = Math.min(.1, n - last); last = n; tNow += dt; if (document.hidden) return;
      movers.forEach(m => { m.p.m.position.y = m.p.y - .5 + Math.sin(tNow * 1.6 + m.ph) * .35; });
      spinners.forEach((b, i) => { b.rotation.y += dt * (2 + i % 3 * .4); });
      lavaT.offset.x += dt * .02; lavaT.offset.y += dt * .01; trophy.rotation.y += dt;
      ['r', 'b'].forEach(t => {
        const r = RN[t]; if (!r.jump) hop(r);
        let sw = 0;
        if (r.jump) { const j = r.jump, u = Math.min(1, (tNow - j.t0) / j.d); r.x = j.a.x + (j.b.x - j.a.x) * u; r.z = j.a.z + (j.b.z - j.a.z) * u; r.y = j.a.y + (j.b.y - j.a.y) * u + j.hgt * 4 * u * (1 - u); sw = .9; if (u >= 1) { r.jump = null; r.i++; sh[t]++; sLand(); puff(r.x, r.y + .1, r.z, '#ffffff', 8, 2); if (j.p.flag) { puff(r.x, r.y + 1.5, r.z, TEAMS[t].c, 20, 4); SFX.chime && SFX.chime(); } if (r.i >= NPL - 1) { banner(TEAMS[t].c, TR('🏁 وصل للنهاية!', '🏁 Finished!'), TEAMS[t].n); } } r.run += dt * 14; }
        else if (G.phase === 'end') { const won = G.win === 'd' || G.win === t; if (won) { const ph = (tNow * 2.2) % 1; r.y = platTop(t, r.i).y + Math.sin(ph * Math.PI) * 1.2; sw = 1.3; r.run += dt * 10; } else { sw = 0; r.g.rotation.x = .25; } }
        else { r.run += dt * 3; sw = .12; const p = plats[t][r.i]; r.y = p.kind === 'move' ? p.m.position.y + .5 : platTop(t, r.i).y; }
        const s = Math.sin(r.run) * sw; r.aL.rotation.z = s; r.aR.rotation.z = -s; r.lL.rotation.z = -s * .8; r.lR.rotation.z = s * .8;
        if (G.phase === 'end' && (G.win === 'd' || G.win === t)) { r.aL.rotation.x = -2.6; r.aR.rotation.x = 2.6; } else { r.aL.rotation.x = 0; r.aR.rotation.x = 0; }
        r.g.position.set(r.x, r.y, r.z);
      });
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.v.y -= 9 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += dt * 5; if (q.t > q.life) { S.remove(q.m); q.m.material.dispose(); parts.splice(i, 1); } }
      // camera follows the race
      const mx = Math.max(RN.r.x, RN.b.x), mn = Math.min(RN.r.x, RN.b.x), cx = (mx + mn) / 2 + 2, spread = mx - mn, port = cam.aspect < 1;
      const dist = (port ? 15 : 12) + spread * (port ? .9 : .5), tx = cx - 4, ty = (port ? 5.6 : 4.4) + spread * .1, tz = dist;
      cam.position.x += (tx - cam.position.x) * Math.min(1, dt * 2); cam.position.y += (ty - cam.position.y) * Math.min(1, dt * 2); cam.position.z += (tz - cam.position.z) * Math.min(1, dt * 2);
      cam.lookAt(cam.position.x + 4, 1.8, 0);
      sun.position.set(cam.position.x - 8, 24, 14); sun.target.position.set(cam.position.x + 4, 0, 0); lavaGlow.position.set(cam.position.x + 4, -6, 0);
      R.render(S, cam);
    }
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(22 * Math.PI / 180) * 1.6 / cam.aspect) * 180 / Math.PI, 40, 80); cam.updateProjectionMatrix(); };
    size(); cam.position.set(-2, 4.4, 12); const ro = new ResizeObserver(size); ro.observe(host);
    raf = requestAnimationFrame(frame);
    const api = {
      event(t, pts) { if (G.phase !== 'play' || !RN[t]) return; RN[t].q += Math.max(1, pts | 0); },
      setScore() { }, clock() { },
      final(w) { if (G.phase === 'end') return; if (RN.r.q || RN.b.q || RN.r.jump || RN.b.jump) return; G.phase = 'end'; G.win = w; G.endAt = tNow; banner(w === 'd' ? '#fbbf24' : TEAMS[w].c, TR('🏁 نهاية السباق', '🏁 RACE OVER'), w === 'd' ? TR('تعادل', 'Draw') : TR(`فاز ${TEAMS[w].n}`, `${TEAMS[w].n} win`)); if (w !== 'd') { const r = RN[w]; for (let k = 0; k < 4; k++) setTimeout(() => alive && puff(r.x, r.y + 3, r.z, ['#facc15', '#22c55e', '#38bdf8', '#f472b6'][k], 30, 6), k * 300); if (!sndPlay('applause', .6)) FX.fanfare(); } },
      done: () => G.phase === 'end' && tNow - G.endAt > 3,
      stop() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { music && music.stop(); } catch (e) { } css.remove(); S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); },
      _dbg: { G, RN }
    };
    return api;
  }

  /* 🛠️ Build battle (Mawhiba Test original): two squads on a cartoon island inside a shrinking storm.
     event(t, pts): a hero of team t builds a ramp + walls, climbs to the high ground and tags pts rivals with a foam blaster.
     Tagged heroes are beamed up and glide back in a moment — no one gets hurt. */
  function brEngine(host, opt) {
    const T = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
    const RI = 30, NP = lite ? 3 : 4;
    const R = new T.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T.PCFSoftShadowMap; host.prepend(R.domElement);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, .1, 700);
    const col = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: r, metalness: m }, o));
    const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    const sky = ctex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b7de9'); g.addColorStop(.6, '#8fd0ff'); g.addColorStop(1, '#e9f7ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    S.add(new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false, fog: false })));
    S.fog = new T.Fog(0xcfeaff, 90, 300);
    S.add(new T.HemisphereLight(0xe8f4ff, 0x5a7a3a, .8));
    const sun = new T.DirectionalLight(0xfff3d6, 1.25); sun.position.set(25, 40, 18); sun.castShadow = !lite; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 10, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; S.add(sun);
    const cloudT = ctex(256, 128, (x) => { for (let i = 0; i < 16; i++) { const cx = rnd(40, 216), cy = rnd(50, 90), r = rnd(18, 40), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
    for (let i = 0; i < (lite ? 8 : 16); i++) { const c = new T.Sprite(new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false })); c.scale.set(rnd(30, 50), rnd(12, 20), 1); const a = rnd(0, 6.28), d = rnd(90, 160); c.position.set(Math.cos(a) * d, rnd(30, 60), Math.sin(a) * d); S.add(c); }
    // sea + island
    const seaT = ctex(256, 256, (x, w, h) => { x.fillStyle = '#1e88e5'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(255,255,255,${rnd(.05, .25)})`; x.lineWidth = 2; const y = rnd(0, h), x0 = rnd(0, w); x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 10, y - 4, x0 + 20, y); x.stroke(); } }, [40, 40]);
    const sea = new T.Mesh(new T.PlaneGeometry(800, 800), new T.MeshStandardMaterial({ map: seaT, roughness: .3, metalness: .1 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.2; S.add(sea);
    const grassT = ctex(256, 256, (x, w, h) => { x.fillStyle = '#5fbf4a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,120,30' : '150,230,110'},${rnd(.1, .3)})`; x.fillRect(rnd(0, w), rnd(0, h), 2, 4); } }, [14, 14]);
    const sand = new T.Mesh(new T.CylinderGeometry(RI + 6, RI + 9, 2, 64), mat('#f2d9a0', .9)); sand.position.y = -1.35; sand.receiveShadow = !lite; S.add(sand);
    const isl = new T.Mesh(new T.CylinderGeometry(RI, RI + 2, 1.2, 64), new T.MeshStandardMaterial({ map: grassT, roughness: .9 })); isl.position.y = -.62; S.add(isl); const top = new T.Mesh(new T.PlaneGeometry(2 * RI, 2 * RI), new T.MeshStandardMaterial({ map: grassT, roughness: .9, alphaMap: ctex(128, 128, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 1, 0, 7); c.fill(); }), alphaTest: .5 })); top.rotation.x = -Math.PI / 2; top.position.y = .001; top.receiveShadow = !lite; S.add(top);
    [[-14, -10, 9, 2.2], [12, 14, 8, 1.8], [16, -12, 6, 1.4]].forEach(([x, z, r, h]) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 12, 0, 6.29, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: grassT, roughness: .9 })); m.scale.y = h / r; m.position.set(x, -.05, z); m.receiveShadow = !lite; S.add(m); });
    const blockers = [];
    const tree = (x, z, s) => { const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.25 * s, .35 * s, 2.4 * s, 8), mat('#8b5a2b')); tr.position.y = 1.2 * s; g.add(tr); [[2.6, 1.6], [3.5, 1.2], [4.2, .8]].forEach(([y, r]) => { const f = new T.Mesh(new T.ConeGeometry(r * s, 1.6 * s, 10), mat('#2e8b3a', .8)); f.position.y = y * s; g.add(f); }); g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = !lite; }); S.add(g); blockers.push({ x, z, r: .8 * s }); };
    for (let i = 0; i < (lite ? 14 : 28); i++) { const a = rnd(0, 6.28), d = rnd(8, RI - 2); tree(Math.cos(a) * d, Math.sin(a) * d, rnd(.8, 1.3)); }
    for (let i = 0; i < 10; i++) { const a = rnd(0, 6.28), d = rnd(5, RI - 1), m = new T.Mesh(new T.DodecahedronGeometry(rnd(.6, 1.4)), mat('#9ca3af', .9)); m.position.set(Math.cos(a) * d, .3, Math.sin(a) * d); m.castShadow = !lite; S.add(m); }
    const house = (x, z, ry, c) => { const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(5, 3.2, 4), mat('#f5ecd7', .8)); b.position.y = 1.6; g.add(b); const rf = new T.Mesh(new T.ConeGeometry(4, 2, 4), mat(c, .7)); rf.position.y = 4.2; rf.rotation.y = Math.PI / 4; rf.scale.z = .8; g.add(rf); const dr = new T.Mesh(new T.BoxGeometry(1.1, 1.8, .1), mat('#7c4a1e')); dr.position.set(0, .9, 2.02); g.add(dr); [[-1.6, 2.05], [1.6, 2.05]].forEach(([wx, wz]) => { const w = new T.Mesh(new T.BoxGeometry(.9, .8, .1), mat('#7dd3fc', .2, .3)); w.position.set(wx, 2, wz); g.add(w); }); g.position.set(x, 0, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) { o.castShadow = !lite; o.receiveShadow = !lite; } }); S.add(g); blockers.push({ x, z, r: 3.2 }); };
    house(-20, 6, .6, '#e63946'); house(19, 2, -1.2, '#2f6fe0'); house(-4, -22, 0, '#f59e0b'); house(5, 21, 3, '#8b5cf6');
    const tower = new T.Group(); [[0, 2], [0, 6]].forEach(([_, y]) => { }); const tb = new T.Mesh(new T.CylinderGeometry(1.6, 2, 8, 10), mat('#d6cdb8', .8)); tb.position.y = 4; tower.add(tb); const tt = new T.Mesh(new T.ConeGeometry(2.4, 2.4, 10), mat('#ef4444', .7)); tt.position.y = 9.2; tower.add(tt); tower.position.set(-3, 0, -24); tower.traverse(o => { if (o.isMesh) o.castShadow = !lite; }); S.add(tower); blockers.push({ x: -3, z: -24, r: 2.6 });
    // storm
    const stormM = new T.MeshBasicMaterial({ color: col('#a855f7'), transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false });
    const storm = new T.Mesh(new T.CylinderGeometry(1, 1, 60, 64, 1, true), stormM); storm.position.y = 28; S.add(storm);
    const stormEdge = new T.Mesh(new T.TorusGeometry(1, .02, 6, 96), new T.MeshBasicMaterial({ color: col('#e9d5ff') })); stormEdge.rotation.x = Math.PI / 2; stormEdge.position.y = .2; S.add(stormEdge);
    // wood + hologram build materials
    const woodT = ctex(128, 128, (x, w, h) => { for (let i = 0; i < 4; i++) { x.fillStyle = `hsl(${28 + rnd(-3, 3)},${55 + rnd(-5, 5)}%,${48 + rnd(-6, 6)}%)`; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(60,30,10,.5)'; x.fillRect(0, i * 32 + 30, w, 2); for (let k = 0; k < 5; k++) { x.strokeStyle = 'rgba(90,45,15,.25)'; x.beginPath(); const yy = i * 32 + rnd(4, 28); x.moveTo(0, yy); x.bezierCurveTo(40, yy + 3, 80, yy - 3, w, yy); x.stroke(); } } x.fillStyle = '#5b3a1a'; [[8, 8], [w - 12, 8], [8, h - 12], [w - 12, h - 12]].forEach(([a, b]) => x.fillRect(a, b, 4, 4)); }, [1, 1]);
    const woodM = new T.MeshStandardMaterial({ map: woodT, roughness: .8 }), holoM = new T.MeshBasicMaterial({ color: col('#60a5fa'), transparent: true, opacity: .45, depthWrite: false });
    // heroes
    const skinC = ['#f1c27d', '#e0ac69', '#c68642', '#ffdbac', '#8d5524'];
    function mkHero(t, i) {
      const g = new T.Group(), c = TEAMS[t].c, outfit = mat(c, .55), dark = mat('#1f2937', .6), skin = mat(skinC[(i + (t === 'b' ? 2 : 0)) % 5], .6);
      const legs = [-.16, .16].map(x => { const p = new T.Group(); p.position.set(x, .7, 0); const l = new T.Mesh(new T.CylinderGeometry(.13, .12, .7, 8), dark); l.position.y = -.35; p.add(l); g.add(p); return p; });
      const body = new T.Mesh(new T.CylinderGeometry(.32, .36, .8, 12), outfit); body.position.y = 1.1; g.add(body);
      const belt = new T.Mesh(new T.CylinderGeometry(.37, .37, .08, 12), dark); belt.position.y = .78; g.add(belt);
      const pack = new T.Mesh(new T.BoxGeometry(.42, .5, .22), mat('#475569', .6)); pack.position.set(0, 1.15, -.34); g.add(pack);
      const head = new T.Mesh(new T.SphereGeometry(.32, 16, 12), skin); head.position.y = 1.78; g.add(head);
      const hair = new T.Mesh(new T.SphereGeometry(.34, 16, 10, 0, 6.29, 0, Math.PI / 2.2), mat(['#3b2416', '#111827', '#a16207', '#7c2d12'][i % 4], .8)); hair.position.y = 1.82; hair.rotation.x = -.25; g.add(hair);
      [-.11, .11].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.05, 8, 6), mat('#111')); e.position.set(x, 1.82, .28); g.add(e); });
      const arms = [-.44, .44].map(x => { const p = new T.Group(); p.position.set(x, 1.42, 0); const a = new T.Mesh(new T.CylinderGeometry(.1, .1, .6, 8), outfit); a.position.y = -.3; p.add(a); g.add(p); return p; });
      const gun = new T.Group(); gun.position.set(.2, 1.15, .45); const gb = new T.Mesh(new T.BoxGeometry(.16, .2, .7), mat('#f8fafc', .4)); gun.add(gb); const gt = new T.Mesh(new T.CylinderGeometry(.09, .09, .2, 10), mat(c, .4, .2, { emissive: col(c), emissiveIntensity: .6 })); gt.rotation.x = Math.PI / 2; gt.position.z = .42; gun.add(gt); g.add(gun);
      const glider = new T.Group(); const can = new T.Mesh(new T.SphereGeometry(1.4, 16, 8, 0, 6.29, 0, Math.PI / 3), new T.MeshStandardMaterial({ color: col(c), side: T.DoubleSide, roughness: .6 })); can.position.y = 1.5; glider.add(can); [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const l = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.6, 4), mat('#e5e7eb')); l.position.set(a * .6, 1.6, b * .6); l.rotation.z = -a * .45; l.rotation.x = b * .45; glider.add(l); }); glider.position.y = 1.6; glider.visible = false; g.add(glider);
      g.traverse(o => { if (o.isMesh) o.castShadow = !lite; });
      S.add(g); return { t, i, g, legs, arms, glider, x: 0, z: 0, y: 0, h: 0, st: 'idle', tx: 0, tz: 0, walk: 0, next: 0 };
    }
    const H = []; ['r', 'b'].forEach(t => { for (let i = 0; i < NP; i++) H.push(mkHero(t, i)); });
    let stormR = 46, stormT = 46;
    function freeSpot(t) { for (let k = 0; k < 40; k++) { const side = t === 'r' ? -1 : 1, a = rnd(0, 6.28), d = rnd(4, Math.min(stormR - 4, RI - 3)); let x = Math.cos(a) * d, z = Math.sin(a) * d; x = (Math.abs(x) * .7 + 2) * side + rnd(-3, 3); if (Math.hypot(x, z) > Math.min(stormR - 3, RI - 2)) continue; if (blockers.some(b => Math.hypot(b.x - x, b.z - z) < b.r + 1)) continue; return [x, z]; } return [(t === 'r' ? -6 : 6), rnd(-4, 4)]; }
    function drop(h, delay = 0) { const [x, z] = freeSpot(h.t); h.x = x + rnd(-6, 6); h.z = z + rnd(-6, 6); h.tx = x; h.tz = z; h.y = 13 + rnd(0, 3); h.st = 'glide'; h.wait = delay; h.g.visible = delay <= 0; h.g.scale.setScalar(1); }
    H.forEach((h, k) => drop(h, .2 + k * .2));
    // flying bus (balloon bus)
    const bus = new T.Group(); const bb = new T.Mesh(new T.BoxGeometry(6, 2.2, 2.4), mat('#38bdf8', .4, .2)); bus.add(bb); const bw = new T.Mesh(new T.BoxGeometry(6.05, .7, 2.45), mat('#0f172a', .2, .5)); bw.position.y = .35; bus.add(bw); const bal = new T.Mesh(new T.SphereGeometry(3, 20, 14), mat('#fbbf24', .5)); bal.position.y = 5; bus.add(bal); const stripe = new T.Mesh(new T.TorusGeometry(3.02, .25, 8, 40), mat('#ef4444', .5)); stripe.position.y = 5; stripe.rotation.x = Math.PI / 2; bus.add(stripe); [[-2, 1], [2, 1], [-2, -1], [2, -1]].forEach(([x, z]) => { const r = new T.Mesh(new T.CylinderGeometry(.04, .04, 3, 4), mat('#6b7280')); r.position.set(x * .7, 2.6, z * .7); bus.add(r); }); S.add(bus); bus.position.set(-50, 22, -8);
    // sounds
    const music = (() => { try { return sndBed('ft_music', lite ? .08 : .13) } catch (e) { return null } })(), wind = (() => { try { return sndBed('ft_wind', .05) } catch (e) { return null } })();
    ['ft_shot', 'ft_pop', 'ft_zap', 'ft_win', 'ft_splat'].forEach(n => { try { sndLoad(n) } catch (e) { } });
    const sBuild = () => { if (!sndPlay('ft_pop', .35, { rate: rnd(1.4, 1.7) })) SFX.tone(520, 0, .05, .08, 'square'); SFX.tone(240, .02, .06, .08, 'square'); };
    // particles + builds
    const parts = [], pg = new T.SphereGeometry(.3, 10, 8), sg = new T.OctahedronGeometry(.18), builds = [];
    function poof(x, y, z, c) { for (let i = 0; i < (lite ? 14 : 30); i++) { const star = i % 3 === 0, m = new T.Mesh(star ? sg : pg, new T.MeshBasicMaterial({ color: col(star ? c : '#ffffff'), transparent: true, depthWrite: false })); m.position.set(x, y, z); S.add(m); parts.push({ m, v: new T.Vector3(rnd(-3, 3), rnd(1, 5), rnd(-3, 3)), t: 0, life: rnd(.6, 1.1), g: star ? 6 : -1, grow: !star }); } }
    function piece(geo, x, y, z, ry, rx, delay) { const m = new T.Mesh(geo, holoM); const gr = new T.Group(); gr.position.set(x, y, z); gr.rotation.y = ry; m.rotation.x = rx; gr.add(m); gr.scale.setScalar(.01); S.add(gr); m.castShadow = !lite; const p = { gr, m, t0: tNow + delay, done: false }; return p; }
    const wallG = new T.BoxGeometry(2.8, 3, .22), rampG = new T.BoxGeometry(2.8, .22, 4.4);
    function build(h, dx, dz) {
      const yaw = Math.atan2(dx, dz), px = -dz, pz = dx, Hh = 3, Lr = 4.4, hz = Math.sqrt(Lr * Lr - Hh * Hh), a = Math.atan2(Hh, hz), b = { t0: tNow, pieces: [] };
      b.pieces.push(piece(wallG, h.x + dx * (hz + .4), 1.5, h.z + dz * (hz + .4), yaw, 0, 0));
      b.pieces.push(piece(rampG, h.x + dx * hz / 2, Hh / 2, h.z + dz * hz / 2, yaw, -a, .3));
      b.pieces.push(piece(wallG, h.x + dx * hz / 2 + px * 1.5, 1.5, h.z + dz * hz / 2 + pz * 1.5, yaw + Math.PI / 2, 0, .6));
      b.pieces.push(piece(wallG, h.x + dx * hz / 2 - px * 1.5, 1.5, h.z + dz * hz / 2 - pz * 1.5, yaw + Math.PI / 2, 0, .9));
      builds.push(b); if (builds.length > 6) { const o = builds.shift(); o.pieces.forEach(p => p.kill = tNow); }
      return { hz, Hh };
    }
    // banner
    const css = document.createElement('style'); css.textContent = '.br-ban{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;white-space:nowrap;font:900 clamp(26px,7vw,72px)/1 Tahoma,Arial,sans-serif;color:#fff;text-shadow:0 0 16px var(--c),0 5px 0 rgba(0,0,0,.35);animation:brBan 2s cubic-bezier(.2,1.4,.4,1) forwards}.br-ban small{display:block;font-size:.34em;margin-top:6px}@keyframes brBan{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.15)}}'; document.head.appendChild(css);
    function banner(c, big, small) { const d = document.createElement('div'); d.className = 'br-ban'; d.style.setProperty('--c', c); d.innerHTML = `<b>${big}</b>${small ? `<small>${small}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 2100); }
    const G = { q: [], play: null, shown: { r: 0, b: 0 }, phase: 'play', win: null, endAt: 0 }, shots = [];
    let tNow = 0, alive = true, raf = 0, last = now(), camA = .6;
    const focus = new T.Vector3(), camF = new T.Vector3();
    function startPlay(ev) {
      const mine = H.filter(h => h.t === ev.t && h.st === 'idle'), foes = H.filter(h => h.t !== ev.t && (h.st === 'idle'));
      if (!mine.length || !foes.length) return false;
      const a = mine[(Math.random() * mine.length) | 0]; foes.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z));
      const tg = foes.slice(0, Math.min(ev.pts, foes.length)); let dx = tg[0].x - a.x, dz = tg[0].z - a.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
      a.h = Math.atan2(dx, dz); const geo = build(a, dx, dz); a.st = 'act'; G.play = { a, tg, dx, dz, geo, ph: 'build', t0: tNow, ox: a.x, oz: a.z, fired: 0, pts: ev.pts, t: ev.t }; sBuild(); return true;
    }
    function fire(p, target) { const a = p.a, s = new T.Vector3(a.x + p.dx * .6, a.y + 1.3, a.z + p.dz * .6), e = new T.Vector3(target.x, target.y + 1.1, target.z); const m = new T.Mesh(new T.SphereGeometry(.22, 10, 8), new T.MeshBasicMaterial({ color: col(TEAMS[p.t].c) })); m.position.copy(s); S.add(m); shots.push({ m, s, e, t0: tNow, d: Math.max(.25, s.distanceTo(e) / 38), target, t: p.t }); if (!sndPlay('ft_shot', .45, { rate: rnd(.95, 1.1) })) SFX.tone(700, 0, .08, .1, 'square'); }
    function tagOut(h, by) { h.st = 'out'; h.outT = tNow; poof(h.x, h.y + 1.2, h.z, TEAMS[by].c); if (!sndPlay('ft_splat', .6)) SFX.tone(200, 0, .2, .15); G.shown[by]++; banner(TEAMS[by].c, by === 'r' ? TR('🎯 أقصيت لاعبًا!', '🎯 Tagged out!') : TR('😮 أُقصي لاعب منكم', '😮 One of yours is out'), TEAMS[by].n); try { if (by === 'r' || Math.random() < .5) FX.laugh && setTimeout(() => alive && FX.laugh(lite ? .14 : .2, rnd(.95, 1.1)), 300); } catch (e) { } const beam = new T.Mesh(new T.CylinderGeometry(.9, .9, 40, 16, 1, true), new T.MeshBasicMaterial({ color: col('#7dd3fc'), transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.set(h.x, 20, h.z); S.add(beam); parts.push({ m: beam, beam: true, t: 0, life: 1.6 }); sndPlay('ft_zap', .35); }
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame); if (!host.isConnected) return api.stop();
      const n = now(), dt = Math.min(.1, n - last); last = n; tNow += dt; if (document.hidden) return;
      // bus
      if (bus.position.x < 80) { bus.position.x += dt * 24; bus.position.z = -8 + bus.position.x * .1; bus.rotation.z = Math.sin(tNow * 2) * .04; } else bus.visible = false;
      // storm
      stormR += (stormT - stormR) * Math.min(1, dt * .6); storm.scale.set(stormR, 1, stormR); stormEdge.scale.set(stormR, stormR, 1); stormM.opacity = .18 + Math.sin(tNow * 2) * .04;
      seaT.offset.x += dt * .01; seaT.offset.y += dt * .006;
      // queue
      if (!G.play && G.q.length && G.phase === 'play') { if (startPlay(G.q[0])) G.q.shift(); }
      const p = G.play;
      if (p) {
        const a = p.a, el = tNow - p.t0;
        if (p.ph === 'build' && el > 1.25) { p.ph = 'climb'; p.t1 = tNow; }
        if (p.ph === 'climb') { const u = Math.min(1, (tNow - p.t1) / .7); a.x = p.ox + p.dx * p.geo.hz * .85 * u; a.z = p.oz + p.dz * p.geo.hz * .85 * u; a.y = p.geo.Hh * .85 * u + .1; a.walk += dt * 14; if (u >= 1) { p.ph = 'shoot'; p.t2 = tNow; } }
        if (p.ph === 'shoot') { const k = Math.floor((tNow - p.t2) / .55); if (k >= p.fired && p.fired < p.tg.length) { fire(p, p.tg[p.fired]); p.fired++; } if (p.fired >= p.tg.length && !shots.length && tNow - p.t2 > .55 * p.fired + .5) { p.ph = 'down'; p.t3 = tNow; p.sx = a.x; p.sz = a.z; p.sy = a.y; } }
        if (p.ph === 'down') { const u = Math.min(1, (tNow - p.t3) / .6); a.x = p.sx + (p.ox - p.sx) * u; a.z = p.sz + (p.oz - p.sz) * u; a.y = p.sy * (1 - u) + 2 * 4 * u * (1 - u); if (u >= 1) { a.y = 0; a.st = 'idle'; G.play = null; } }
        focus.set((a.x + p.tg[0].x) / 2, 1, (a.z + p.tg[0].z) / 2);
      } else { let cx = 0, cz = 0, k = 0; H.forEach(h => { if (h.st !== 'out') { cx += h.x; cz += h.z; k++; } }); if (k) focus.set(cx / k, 1, cz / k); }
      // shots
      for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], u = (tNow - s.t0) / s.d; if (u >= 1) { S.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); shots.splice(i, 1); tagOut(s.target, s.t); continue; } s.m.position.lerpVectors(s.s, s.e, u); if (Math.random() < .7) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: s.m.material.color, transparent: true, depthWrite: false })); m.scale.setScalar(.4); m.position.copy(s.m.position); S.add(m); parts.push({ m, v: new T.Vector3(), t: 0, life: .3, g: 0, fade: true }); } }
      // builds anim
      builds.forEach(b => b.pieces.forEach(pc => { const u = (tNow - pc.t0) / .22; if (!pc.done && u >= 0) { pc.gr.scale.setScalar(clamp(u, .01, 1)); if (u >= 1) { pc.done = true; pc.m.material = woodM; sBuild(); } } }));
      for (let i = builds.length - 1; i >= 0; i--) { const b = builds[i]; if (tNow - b.t0 > 14) b.pieces.forEach(pc => pc.kill = pc.kill || tNow); }
      builds.forEach(b => b.pieces.forEach(pc => { if (pc.kill) { const u = 1 - (tNow - pc.kill) / .4; pc.gr.scale.setScalar(Math.max(.01, u)); if (u <= 0 && pc.gr.parent) S.remove(pc.gr); } }));
      // heroes
      H.forEach(h => {
        let moving = false;
        if (h.st === 'glide') { if (h.wait > 0) { h.wait -= dt; h.g.visible = h.wait <= 0; return; } h.glider.visible = true; h.y -= dt * 7; h.x += (h.tx - h.x) * Math.min(1, dt * .8); h.z += (h.tz - h.z) * Math.min(1, dt * .8); h.g.rotation.z = Math.sin(tNow * 2 + h.i) * .08; if (h.y <= 0) { h.y = 0; h.st = 'idle'; h.glider.visible = false; h.g.rotation.z = 0; poof(h.x, .2, h.z, '#ffffff'); } }
        else if (h.st === 'out') { const u = tNow - h.outT; h.y += dt * 10; h.g.scale.setScalar(Math.max(.01, 1 - u * .7)); if (u > 1.4) h.g.visible = false; if (u > 2.4 && G.phase === 'play') drop(h, 0); }
        else if (h.st === 'idle') {
          if (G.phase === 'end') { const won = G.win === 'd' || G.win === h.t; if (won) { h.y = Math.abs(Math.sin(tNow * 5 + h.i)) * .8; h.arms[0].rotation.x = h.arms[1].rotation.x = Math.PI; } else { h.arms[0].rotation.x = h.arms[1].rotation.x = 0; h.g.rotation.x = .2; } }
          else {
            if (tNow > h.next || Math.hypot(h.tx - h.x, h.tz - h.z) < .5) { const [x, z] = freeSpot(h.t); h.tx = x; h.tz = z; h.next = tNow + rnd(3, 7); }
            const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz); if (d > .4) { const sp = 2.6; h.x += dx / d * sp * dt; h.z += dz / d * sp * dt; const want = Math.atan2(dx, dz); let df = want - h.h; df = Math.atan2(Math.sin(df), Math.cos(df)); h.h += df * Math.min(1, dt * 6); moving = true; }
            if (Math.hypot(h.x, h.z) > stormR - 2) { const k = (stormR - 2) / Math.hypot(h.x, h.z); h.x *= k; h.z *= k; }
          }
        }
        if (moving || (h.st === 'act' && G.play && G.play.ph === 'climb')) h.walk += dt * 10; const sw = moving || h.st === 'act' ? Math.sin(h.walk) * .6 : 0;
        h.legs[0].rotation.x = sw; h.legs[1].rotation.x = -sw; if (G.phase !== 'end') { h.arms[0].rotation.x = -sw * .6; h.arms[1].rotation.x = h.st === 'act' ? -1.4 : sw * .6; }
        h.g.position.set(h.x, h.y, h.z); h.g.rotation.y = h.h;
      });
      // particles
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.beam) { q.m.material.opacity = Math.max(0, .5 * (1 - q.t / q.life)); } else { if (q.g) q.v.y -= q.g * dt; q.m.position.addScaledVector(q.v, dt); if (q.grow) q.m.scale.setScalar(1 + q.t * 2); if (q.m.material.transparent) q.m.material.opacity = Math.max(0, 1 - q.t / q.life); } if (q.t > q.life) { S.remove(q.m); q.m.material.dispose(); if (q.beam) q.m.geometry.dispose(); parts.splice(i, 1); } }
      // camera orbits the action
      camF.lerp(focus, Math.min(1, dt * 2)); camA += dt * (G.play ? .05 : .08); const port = cam.aspect < 1, D = port ? 21 : 23, Y = port ? 15 : 15;
      const tx = camF.x + Math.sin(camA) * D, tz = camF.z + Math.cos(camA) * D; cam.position.x += (tx - cam.position.x) * Math.min(1, dt * 2); cam.position.z += (tz - cam.position.z) * Math.min(1, dt * 2); cam.position.y += (Y - cam.position.y) * Math.min(1, dt * 2);
      cam.lookAt(camF.x, 1.5, camF.z);
      R.render(S, cam);
    }
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(25 * Math.PI / 180) * 1.6 / cam.aspect) * 180 / Math.PI, 42, 80); cam.updateProjectionMatrix(); };
    size(); cam.position.set(10, 14, 22); const ro = new ResizeObserver(size); ro.observe(host);
    raf = requestAnimationFrame(frame);
    const api = {
      event(t, pts, name) { if (G.phase !== 'play') return; G.q.push({ t, pts: Math.max(1, pts | 0), name }); },
      setScore() { }, clock(k) { stormT = 46 - clamp(k, 0, 1) * 28; },
      final(w) { if (G.phase === 'end') return; if (G.q.length || G.play || shots.length) return; G.phase = 'end'; G.win = w; G.endAt = tNow; H.forEach(h => { if (h.st !== 'out' && h.st !== 'glide') h.st = 'idle'; }); banner(w === 'd' ? '#fbbf24' : TEAMS[w].c, w === 'd' ? TR('🤝 تعادل!', '🤝 Draw!') : w === 'r' ? TR('🏆 النصر لفريقك!', '🏆 Your squad wins!') : TR('انتهت المعركة', 'Battle over'), w === 'd' ? '' : TEAMS[w].n); if (w === 'r') { if (!sndPlay('ft_win', .6)) FX.fanfare(); for (let k = 0; k < 5; k++) setTimeout(() => alive && poof(rnd(-8, 8) + camF.x, rnd(5, 9), rnd(-8, 8) + camF.z, ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'][k]), k * 350); } else FX.aww && FX.aww(); },
      done: () => G.phase === 'end' && tNow - G.endAt > 3,
      stop() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { music && music.stop(); wind && wind.stop(); } catch (e) { } css.remove(); S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); },
      _dbg: { G, H }
    };
    return api;
  }

  /* 🏊 BoardPlus swimming race, copied with small shims */
  function swimEngine(host, sq, opt = {}) {
    const T3 = THREE, lite = !!opt.lite, L = 50, X0 = -25, X1 = 25, WY = -.12, DEEP = -2.2, MAXSW = 24;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
    let NL = 8; const LW = 2.5;
    const R = new T3.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap; host.prepend(R.domElement);
    const scene = new T3.Scene(); scene.background = new T3.Color(0x0b1220); scene.fog = new T3.Fog(0x0b1220, 70, 160);
    const cam = new T3.PerspectiveCamera(36, 16 / 9, .1, 300);
    const col = h => new T3.Color(h).convertSRGBToLinear(), mat = (c, r = .6, m = 0) => new T3.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m });
    const box = (w, h, d, m) => new T3.Mesh(new T3.BoxGeometry(w, h, d), m);
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t };
    const world = new T3.Group(); scene.add(world);
    let laneZ = i => (i - (NL - 1) / 2) * LW, PW = NL * LW + 1;

    /* ---------- the natatorium (rebuilt when the number of lanes changes) ---------- */
    const U = { t: { value: 0 }, sw: { value: Array.from({ length: MAXSW }, () => new T3.Vector4()) }, nsw: { value: 0 }, cam: { value: new T3.Vector3() } };
    const HGL = `
      uniform float t; uniform vec4 sw[${MAXSW}]; uniform int nsw;
      float H(vec2 p){
        float h = .016*sin(p.x*1.6+t*1.25)+.012*sin(p.y*2.2-t*1.05)+.007*sin((p.x+p.y)*4.3+t*2.1)+.004*sin((p.x*.7-p.y)*9.0-t*3.1);
        for(int i=0;i<${MAXSW};i++){ if(i>=nsw) break; vec4 s=sw[i]; vec2 d=p-s.xy; float r=length(d);
          if(r>6.0) continue; float bh=smoothstep(.6,-.4,d.x);
          h += s.z*.055*exp(-r*.75)*sin(r*7.5-t*9.0)*mix(.25,1.0,bh)*smoothstep(0.0,.6,abs(d.y)+.2);
          h += s.w*.16*exp(-r*r*2.5); }
        return h; }`;
    const waterM = new T3.ShaderMaterial({
      uniforms: Object.assign(U, { deep: { value: col(0x02456b) }, shal: { value: col(0x1aa7c4) }, sky: { value: col(0xdde9f5) }, hor: { value: col(0x2c4a66) } }),
      transparent: true, depthWrite: false,
      vertexShader: HGL + `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); w.y += H(w.xz); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: HGL + `uniform vec3 cam, deep, shal, sky, hor; varying vec3 vW;
        void main(){
          vec2 p = vW.xz; float e = .05, h = H(p);
          vec3 n = normalize(vec3(H(p-vec2(e,0.))-H(p+vec2(e,0.)), 2.*e, H(p-vec2(0.,e))-H(p+vec2(0.,e))));
          n = normalize(n + vec3(.035*sin(p.x*13.+t*3.)*cos(p.y*11.-t*2.6), 0., .035*cos(p.x*9.-t*2.2)*sin(p.y*15.+t*3.3)));
          vec3 v = normalize(cam-vW); float fr = .02+.98*pow(1.-max(dot(n,v),0.),5.);
          vec3 r = reflect(-v,n); vec3 refl = mix(hor, sky, clamp(r.y*1.3,0.,1.));
          float lamp = smoothstep(.985,1.,abs(sin(r.x/max(r.y,.08)*2.2)))*smoothstep(.25,.7,r.y)*smoothstep(.6,.3,abs(r.z/max(r.y,.08))*.06);
          refl += lamp*1.3;
          float spec = pow(max(dot(r,normalize(vec3(.25,1.,.15))),0.),420.)*2.2 + pow(max(dot(r,normalize(vec3(-.5,1.,-.2))),0.),420.)*1.6;
          float foam = smoothstep(.05,.13,h-.015);
          vec3 c = mix(mix(shal,deep,.4), refl, fr) + spec + foam*.85;
          gl_FragColor = vec4(c, clamp(mix(.38,.95,fr)+foam*.6,0.,1.));
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`,
    });
    const causM = new T3.ShaderMaterial({ uniforms: { t: U.t }, transparent: true, depthWrite: false, blending: T3.AdditiveBlending,
      vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float t; varying vec2 vP;
        float c(vec2 p){ p *= 1.15; float v = 0.; for(int i=0;i<3;i++){ float fi = float(i); p += vec2(sin(p.y*1.6+t*.65+fi), cos(p.x*1.25-t*.55+fi*1.7)); v += 1./(1.+22.*abs(sin(p.x)*sin(p.y))); } return v; }
        void main(){ float k = pow(c(vP)*.36, 3.); gl_FragColor = vec4(vec3(.55,.9,1.)*k*.5, 1.); }` });
    let pool = null, ropes = null, water = null, leadLine = null, blocks = [], pads = [], board = null, boardTex = null;
    function buildPool(n) {
      NL = n; PW = NL * LW + 1; laneZ = i => (i - (NL - 1) / 2) * LW;
      if (pool) { world.remove(pool); pool.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== waterM && o.material !== causM) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }) }
      pool = new T3.Group(); world.add(pool); blocks = []; pads = [];
      const PX = 40;
      const floorTex = canvasTex(Math.round(L * PX), Math.round(PW * PX), (x, w, h) => {
        x.fillStyle = '#cfeef8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,140,170,.28)'; x.lineWidth = 1;
        for (let i = 0; i < w; i += PX / 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke() } for (let j = 0; j < h; j += PX / 4) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke() }
        x.fillStyle = '#123a7a'; for (let i = 0; i < NL; i++) { const zc = (laneZ(i) + PW / 2) * PX; x.fillRect(2 * PX, zc - .13 * PX, (L - 4) * PX, .26 * PX); [2, L - 2].forEach(xx => x.fillRect(xx * PX - .13 * PX, zc - .5 * PX, .26 * PX, PX)) }
      });
      const floor = new T3.Mesh(new T3.PlaneGeometry(L, PW), new T3.MeshStandardMaterial({ map: floorTex, roughness: .5 })); floor.rotation.x = -Math.PI / 2; floor.position.y = DEEP; floor.receiveShadow = !lite; pool.add(floor);
      const caus = new T3.Mesh(new T3.PlaneGeometry(L, PW), causM); caus.rotation.x = -Math.PI / 2; caus.position.y = DEEP + .02; pool.add(caus);
      const wallTex = canvasTex(512, 64, (x, w, h) => { for (let i = 0; i < 64; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 7 ? '#d9f1f8' : '#9fd6e6'; x.fillRect(i * 8, j * 8, 7, 7) } });
      wallTex.wrapS = wallTex.wrapT = T3.RepeatWrapping;
      const wallM = new T3.MeshStandardMaterial({ map: wallTex, roughness: .4 });
      [[L, PW / 2, Math.PI], [L, -PW / 2, 0], [PW, X1, -Math.PI / 2], [PW, X0, Math.PI / 2]].forEach(([len, p, ry], k) => { const m = wallM.clone(); m.map = wallTex.clone(); m.map.needsUpdate = true; m.map.repeat.set(len / 2, 1); const wv = new T3.Mesh(new T3.PlaneGeometry(len, -DEEP), m); wv.position.y = DEEP / 2; if (k < 2) wv.position.z = p; else wv.position.x = p; wv.rotation.y = ry; pool.add(wv) });
      // deck with the gutter and coping
      const deckTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e9ecef'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8ced6'; x.lineWidth = 2; for (let i = 0; i <= w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke() } });
      deckTex.wrapS = deckTex.wrapT = T3.RepeatWrapping; deckTex.repeat.set(40, 24);
      const deckM = new T3.MeshStandardMaterial({ map: deckTex, roughness: .55 }), dW = L + 30, dD = PW + 30;
      const deckShape = new T3.Shape([new T3.Vector2(-dW / 2, -dD / 2), new T3.Vector2(dW / 2, -dD / 2), new T3.Vector2(dW / 2, dD / 2), new T3.Vector2(-dW / 2, dD / 2)]);
      deckShape.holes.push(new T3.Path([new T3.Vector2(X0, -PW / 2), new T3.Vector2(X0, PW / 2), new T3.Vector2(X1, PW / 2), new T3.Vector2(X1, -PW / 2)]));
      const deck = new T3.Mesh(new T3.ShapeGeometry(deckShape), deckM); deck.rotation.x = -Math.PI / 2; deck.receiveShadow = !lite; pool.add(deck);
      const cop = mat(0xf4f6f8, .35); [[L + .8, .1, .4, 0, PW / 2 + .2], [L + .8, .1, .4, 0, -PW / 2 - .2], [.4, .1, PW, X1 + .2, 0], [.4, .1, PW, X0 - .2, 0]].forEach(([w, h, d, x, z]) => { const c = box(w, h, d, cop); c.position.set(x, .02, z); pool.add(c) });
      water = new T3.Mesh(new T3.PlaneGeometry(L, PW, lite ? 120 : 260, Math.round(PW * (lite ? 3 : 6))), waterM); water.rotation.x = -Math.PI / 2; water.position.y = WY; water.renderOrder = 2; pool.add(water);
      // lane ropes: red near the walls, blue and white in the middle, a band every 25 m
      const per = Math.round(L / .14), cnt = per * (NL + 1), disc = new T3.CylinderGeometry(.065, .065, .1, 10); disc.rotateZ(Math.PI / 2);
      ropes = new T3.InstancedMesh(disc, new T3.MeshStandardMaterial({ roughness: .35, metalness: .05 }), cnt); const M = new T3.Matrix4(), C = new T3.Color(); let k = 0;
      for (let r = 0; r <= NL; r++) { const z = (r - NL / 2) * LW; for (let i = 0; i < per; i++) { const x = X0 + (i + .5) * L / per, d = Math.min(x - X0, X1 - x); M.makeTranslation(x, WY + .02, z); ropes.setMatrixAt(k, M); C.set(d < 5 ? '#e11d2a' : Math.abs(x) < .6 ? '#ffd400' : Math.floor(i / 4) % 2 ? '#f5f7fa' : '#1d4fd8').convertSRGBToLinear(); ropes.setColorAt(k, C); k++ } }
      ropes.instanceMatrix.needsUpdate = true; ropes.instanceColor.needsUpdate = true; pool.add(ropes);
      // backstroke flags at 5 m
      [X0 + 5, X1 - 5].forEach(fx => { const line = box(.02, .02, PW + 2, mat(0x222222)); line.position.set(fx, 1.8, 0); pool.add(line); [-1, 1].forEach(s => { const pole = box(.06, 1.9, .06, mat(0xbfc6cf, .3, .6)); pole.position.set(fx, .95, s * (PW / 2 + 1)); pool.add(pole) }); const fm = [new T3.MeshBasicMaterial({ color: 0xe11d2a, side: T3.DoubleSide }), new T3.MeshBasicMaterial({ color: 0xf5f7fa, side: T3.DoubleSide }), new T3.MeshBasicMaterial({ color: 0x1d4fd8, side: T3.DoubleSide })]; for (let z = -PW / 2; z < PW / 2; z += .45) { const g = new T3.BufferGeometry().setFromPoints([new T3.Vector3(0, 0, -.18), new T3.Vector3(0, 0, .18), new T3.Vector3(0, -.32, 0)]); const f = new T3.Mesh(g, fm[Math.round(z / .45 + 50) % 3]); f.position.set(fx, 1.79, z + .22); pool.add(f) } });
      // starting blocks with lane numbers, touch pads at the finish
      for (let i = 0; i < NL; i++) {
        const z = laneZ(i), g = new T3.Group(); g.position.set(X0 - .55, 0, z); pool.add(g);
        const base = box(.8, .7, .55, mat(0xdfe5ec, .4, .2)); base.position.y = .35; base.castShadow = !lite; g.add(base);
        const top = box(.82, .05, .6, mat(0x1d4fd8, .5)); top.position.set(.02, .72, 0); top.rotation.z = -.16; g.add(top);
        const nt = canvasTex(128, 128, (x) => { x.fillStyle = '#0d1b3f'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = '900 96px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 70) });
        const np = new T3.Mesh(new T3.PlaneGeometry(.42, .42), new T3.MeshBasicMaterial({ map: nt, toneMapped: false })); np.position.set(-.41, .4, 0); np.rotation.y = -Math.PI / 2; g.add(np);
        const hb = box(.04, .04, .4, mat(0xbfc6cf, .25, .8)); hb.position.set(.25, .8, 0); g.add(hb); blocks.push(g);
        const pad = box(.03, .9, LW - .3, new T3.MeshStandardMaterial({ color: col(0x111111), emissive: col(0xffd400), emissiveIntensity: 0, roughness: .4 })); pad.position.set(X1 - .02, WY - .1, z); pool.add(pad); pads.push(pad);
      }
      leadLine = new T3.Mesh(new T3.PlaneGeometry(.18, PW), new T3.MeshBasicMaterial({ color: 0xffd400, transparent: true, opacity: .0, toneMapped: false, depthWrite: false })); leadLine.rotation.x = -Math.PI / 2; leadLine.position.y = WY + .06; leadLine.renderOrder = 3; pool.add(leadLine);
      arena();
    }

    /* ---------- the hall: stands of fans, a giant video board, the roof ---------- */
    let hall = null;
    function arena() {
      if (hall) world.remove(hall); hall = new T3.Group(); world.add(hall);
      const crowdTex = canvasTex(1024, 256, (x, w, h) => {
        x.fillStyle = '#1b2232'; x.fillRect(0, 0, w, h); const shirts = ['#ffffff', '#1d4fd8', '#e11d2a', '#ffd400', '#16a34a', '#0ea5e9', '#f97316', '#111827', '#ec4899', '#a3e635'];
        for (let r = 0; r < 4; r++) for (let i = 0; i < 30; i++) { const cx = i * 34 + (r % 2) * 17 + Math.random() * 6, cy = 54 + r * 62; x.fillStyle = '#273047'; x.fillRect(cx - 15, cy + 8, 30, 22); x.fillStyle = shirts[(Math.random() * shirts.length) | 0]; x.beginPath(); x.ellipse(cx, cy + 22, 13, 16, 0, Math.PI, 0); x.fill(); x.fillStyle = ['#f1c9a2', '#d8a477', '#a8703f', '#6e4426', '#f6d7b8'][(Math.random() * 5) | 0]; x.beginPath(); x.arc(cx, cy, 8.5, 0, 7); x.fill(); x.fillStyle = '#1b120b'; x.beginPath(); x.arc(cx, cy - 3, 8.5, Math.PI, 0); x.fill(); if (Math.random() < .12) { x.fillStyle = shirts[(Math.random() * 4) | 0]; x.fillRect(cx - 14, cy - 26, 28, 14) } }
      });
      crowdTex.wrapS = T3.RepeatWrapping; crowdTex.repeat.set(10, 1);
      const crowdM = new T3.MeshStandardMaterial({ map: crowdTex, roughness: .95, emissive: col(0xffffff), emissiveMap: crowdTex, emissiveIntensity: .22 });
      const stand = (len, rows, x, z, ry) => { const g = new T3.Group(); for (let i = 0; i < rows; i++) { const p = new T3.Mesh(new T3.PlaneGeometry(len, 1.6), crowdM); p.position.set(0, 1.1 + i * 1.1, -i * 1.3); p.rotation.x = -.55; g.add(p); const st = box(len, .3, 1.35, mat(0x2a3346, .8)); st.position.set(0, .3 + i * 1.1, -i * 1.3 + .35); g.add(st) } g.position.set(x, 0, z); g.rotation.y = ry; hall.add(g) };
      const rows = lite ? 6 : 11; stand(L + 16, rows, 0, PW / 2 + 9, Math.PI); stand(PW + 10, rows, X1 + 13, 0, -Math.PI / 2);
      // giant video board above the finish end
      boardTex = canvasTex(1280, 560, () => {}); board = new T3.Mesh(new T3.PlaneGeometry(18, 7.9), new T3.MeshBasicMaterial({ map: boardTex, toneMapped: false })); board.position.set(X1 + 8, 15, 0); board.rotation.y = -Math.PI / 2; hall.add(board);
      const frame = box(.5, 8.5, 18.6, mat(0x0d1117, .4, .4)); frame.position.set(X1 + 8.3, 15, 0); hall.add(frame);
      // roof: trusses with light panels and a strip of daylight
      const lm = new T3.MeshBasicMaterial({ color: 0xfff8ea, toneMapped: false }), tm = mat(0x9aa4b2, .5, .6);
      for (let i = -6; i <= 6; i++) { const tr = box(.35, .5, PW + 26, tm); tr.position.set(i * 5, 22, 0); hall.add(tr); for (let j = -2; j <= 2; j++) { const l = box(1.2, .15, .6, lm); l.position.set(i * 5, 21.6, j * PW / 5); hall.add(l) } }
      const sky = new T3.Mesh(new T3.PlaneGeometry(L + 20, 5), new T3.MeshBasicMaterial({ color: 0xbfe4ff, toneMapped: false })); sky.rotation.x = Math.PI / 2; sky.position.set(0, 23.5, -PW / 2 - 6); hall.add(sky);
      const back = new T3.Mesh(new T3.PlaneGeometry(L + 60, 30), mat(0x1a2333, .9)); back.position.set(0, 13, -PW / 2 - 22); hall.add(back);
      const banner = canvasTex(2048, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0a3d91'); g.addColorStop(.5, '#0ea5e9'); g.addColorStop(1, '#0a3d91'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 60px sans-serif'; x.textBaseline = 'middle'; x.direction = 'ltr'; let px = 40; for (let i = 0; px < w; i++) { const tx = i % 2 ? 'MAWHIBA Aquatics' : 'بطولة السباحة  ٥٠ م حرة'; x.fillText(tx, px, 66); px += x.measureText(tx).width + 90 } });
      const bn = new T3.Mesh(new T3.PlaneGeometry(L + 10, 1.3), new T3.MeshBasicMaterial({ map: banner, toneMapped: false })); bn.position.set(0, .9, PW / 2 + 4.1); bn.rotation.y = Math.PI; hall.add(bn);
    }

    /* ---------- light ---------- */
    scene.add(new T3.HemisphereLight(0xdcecff, 0x30404f, .75));
    const sun = new T3.DirectionalLight(0xfff6e8, 1.15); sun.position.set(-12, 30, -14); sun.castShadow = !lite; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 22, bottom: -22, near: 5, far: 80 }); scene.add(sun);
    if (!lite) [-15, 0, 15].forEach(x => { const p = new T3.PointLight(0xfff1d6, .5, 50, 1.6); p.position.set(x, 18, 0); scene.add(p) });

    /* ---------- swimmers ---------- */
    const SKIN = ['#f1c9a2', '#d8a477', '#a8703f', '#6e4426', '#f6d7b8', '#8a5a34'];
    function mkSwimmer(c, k) {
      const skin = mat(SKIN[k % SKIN.length], .5), suit = mat(['#0f172a', '#111827', '#1e293b'][k % 3], .45), cap = mat(c, .3), gog = mat(0x0b0b0b, .2, .5), lens = new T3.MeshStandardMaterial({ color: col(['#7dd3fc', '#fbbf24', '#f0abfc', '#a7f3d0'][k % 4]), roughness: .05, metalness: .9 });
      const P = (geo, m, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !lite; return o };
      const root = new T3.Group(), body = new T3.Group(); root.add(body);
      const tor = P(new T3.CylinderGeometry(.19, .14, .62, 14), skin, .02, 0, 0); tor.rotation.z = Math.PI / 2; tor.scale.z = .72; body.add(tor);
      const hips = P(new T3.CylinderGeometry(.145, .13, .3, 12), suit, -.42, 0, 0); hips.rotation.z = Math.PI / 2; hips.scale.z = .8; body.add(hips);
      const head = new T3.Group(); head.position.set(.47, .02, 0); body.add(head);
      head.add(P(new T3.SphereGeometry(.105, 16, 12), skin)); const cp = P(new T3.SphereGeometry(.112, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), cap); cp.rotation.z = -Math.PI / 2 + .25; head.add(cp);
      if (!lite) { const band = P(new T3.TorusGeometry(.104, .01, 6, 22), gog); band.rotation.y = Math.PI / 2; band.rotation.x = .15; band.position.x = .01; head.add(band); [-1, 1].forEach(s => { const l = P(new T3.SphereGeometry(.024, 10, 8), lens, .085, .025, s * .04); l.scale.x = .6; head.add(l) }) }
      const arms = [-1, 1].map(s => {
        const sh = new T3.Group(); sh.position.set(.26, .03, s * .2); body.add(sh);
        { const ua = P(new T3.CylinderGeometry(.05, .045, .32, 10), skin, .16, 0, 0); ua.rotation.z = Math.PI / 2; sh.add(ua) }
        const el = new T3.Group(); el.position.x = .32; sh.add(el); const fa = P(new T3.CylinderGeometry(.042, .034, .3, 10), skin, .15, 0, 0); fa.rotation.z = Math.PI / 2; el.add(fa);
        const hand = P(new T3.SphereGeometry(.05, 10, 8), skin, .33, 0, 0); hand.scale.set(1.3, .45, 1); el.add(hand); return { sh, el, s };
      });
      const legs = [-1, 1].map(s => {
        const th = new T3.Group(); th.position.set(-.55, -.01, s * .085); body.add(th);
        { const tg = P(new T3.CylinderGeometry(.075, .06, .44, 10), skin, -.22, 0, 0); tg.rotation.z = Math.PI / 2; th.add(tg); const js = P(new T3.CylinderGeometry(.082, .078, .2, 10), suit, -.1, 0, 0); js.rotation.z = Math.PI / 2; th.add(js) }
        const kn = new T3.Group(); kn.position.x = -.44; th.add(kn); const sh = P(new T3.CylinderGeometry(.055, .04, .42, 10), skin, -.21, 0, 0); sh.rotation.z = Math.PI / 2; kn.add(sh);
        const ft = P(new T3.BoxGeometry(.24, .04, .09), skin, -.47, 0, 0); kn.add(ft); return { th, kn };
      });
      root.scale.setScalar(1.05); world.add(root);
      const foamTex = foamTx, foam = new T3.Mesh(new T3.PlaneGeometry(3.4, 1.1), new T3.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.renderOrder = 4; world.add(foam);
      return { root, body, head, arms, legs, foam };
    }
    const foamTx = canvasTex(256, 96, (x, w, h) => { for (let i = 0; i < 900; i++) { const u = Math.random(), r = Math.random() * 3 + .5, y = h / 2 + (Math.random() - .5) * h * (.25 + u * .7); x.fillStyle = `rgba(255,255,255,${(u * .85) * Math.random()})`; x.beginPath(); x.arc(u * w, y, r, 0, 7); x.fill() } });

    /* splashes: a pool of droplets */
    const NP = lite ? 260 : 900, pPos = new Float32Array(NP * 3), pVel = new Float32Array(NP * 3), pLife = new Float32Array(NP); let pNext = 0;
    const pGeo = new T3.BufferGeometry(); pGeo.setAttribute('position', new T3.BufferAttribute(pPos, 3));
    const dropTex = canvasTex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32) });
    const drops = new T3.Points(pGeo, new T3.PointsMaterial({ size: lite ? .14 : .1, map: dropTex, transparent: true, depthWrite: false, color: 0xe8fbff })); drops.renderOrder = 5; drops.frustumCulled = false; scene.add(drops);
    for (let i = 0; i < NP; i++) pPos[i * 3 + 1] = -99;
    function splash(x, z, n, power = 1) { for (let i = 0; i < n; i++) { const k = pNext; pNext = (pNext + 1) % NP; pPos[k * 3] = x + rnd(-.15, .15); pPos[k * 3 + 1] = WY + .02; pPos[k * 3 + 2] = z + rnd(-.15, .15); pVel[k * 3] = rnd(-1.2, 1.2) * power; pVel[k * 3 + 1] = rnd(1.2, 3.4) * power; pVel[k * 3 + 2] = rnd(-1.2, 1.2) * power; pLife[k] = rnd(.5, 1.1) } }
    function drops_(dt) { for (let i = 0; i < NP; i++) { if (pLife[i] <= 0) continue; pLife[i] -= dt; pVel[i * 3 + 1] -= 9.8 * dt; pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt; if (pPos[i * 3 + 1] < WY || pLife[i] <= 0) { pLife[i] = 0; pPos[i * 3 + 1] = -99 } } pGeo.attributes.position.needsUpdate = true }

    /* ---------- sound ---------- */
    let snd = null; try { const bed = sndBed('sw_arena', 0), st = sndBed('sw_stroke', 0); if (bed) bed.set(lite ? .25 : .5, 2.5); snd = { bed, st }; ['sw_beep', 'sw_dive', 'sw_cheer', 'sw_finish', 'sw_applause'].forEach(sndLoad) } catch (e) {}
    const play = (n, v = 1, o) => { try { return sndPlay(n, v * (lite ? .6 : 1), o) } catch (e) { return null } };
    const swell = (v, s) => { if (snd && snd.bed) { snd.bed.set(Math.min(.95, v), .3); setTimeout(() => snd && snd.bed && snd.bed.set(lite ? .25 : .5, 2.5), s * 1000) } };

    /* ---------- race state ---------- */
    const S = new Map(); let order = [], finOrder = [], leaderX = X0, tNow = 0, started = false, party = false, lastLead = null, shot = { k: 'start', t: 0 };
    const $h = s => host.querySelector(s);
    function ensureLanes(n) { const want = clamp(Math.max(8, n), 8, MAXSW); if (want !== NL || !pool) { buildPool(want); S.forEach(s => { s.lane = Math.min(s.lane, NL - 1) }) } }
    function swimmer(it) {
      let s = S.get(it.sid); if (s) return s;
      const lane = it.idx % MAXSW; ensureLanes(lane + 1);
      s = { sid: it.sid, name: it.name, col: it.col, lane, m: mkSwimmer(it.col, it.idx), x: X0 - .3, tx: X0, st: 'block', at: 0, ph: Math.random() * 6, sp: 0, boost: 0, slip: 0, fin: false, place: 0, me: it.me, splashW: 0 };
      S.set(it.sid, s); return s;
    }
    function tags() {
      const box = $h('#swTags'); if (!box) return; const v = new T3.Vector3(), w = host.clientWidth, h = host.clientHeight;
      const show = new Set(party ? [] : order.slice(0, lite ? 4 : 10)); S.forEach(s => { if (s.me && !party || s.pod) show.add(s.sid) });
      for (const s of S.values()) {
        let el = s.tag; if (!el) { el = s.tag = document.createElement('div'); el.className = 'sw-tag'; box.appendChild(el) }
        if (!show.has(s.sid) || !s.name && !s.me) { el.style.display = 'none'; continue }
        v.set(s.m.root.position.x, s.pod ? s.m.root.position.y + 1.25 : .9, s.m.root.position.z).project(cam); if (v.z > 1) { el.style.display = 'none'; continue }
        const rk = order.indexOf(s.sid) + 1; el.style.display = ''; el.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h}px) translate(-50%,-100%)`;
        const html = `<i style="background:${s.col}"></i><b>${s.pod ? ['🥇', '🥈', '🥉'][s.pod.i] : rk || ''}</b>${s.me ? TR('أنت', 'You') : esc(s.name || '')}`; if (el._h !== html) { el.innerHTML = html; el._h = html } el.classList.toggle('me', !!s.me);
      }
    }
    function drawBoard() {
      if (!boardTex) return; const c = boardTex.image, x = c.getContext('2d'), w = c.width, h = c.height;
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04122b'); g.addColorStop(1, '#0a2b5c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#0ea5e9'; x.fillRect(0, 0, w, 78); x.fillStyle = '#fff'; x.font = '900 46px sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'right'; x.fillText('٥٠ م حرة · النتائج المباشرة', w - 30, 40); x.textAlign = 'left'; x.fillText('🏊 MAWHIBA', 30, 40);
      const rows = order.slice(0, 8); x.font = '800 40px sans-serif';
      rows.forEach((sid, i) => { const s = S.get(sid); if (!s) return; const y = 118 + i * 56; x.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.09)'; x.fillRect(20, y - 26, w - 40, 52);
        x.textAlign = 'right'; x.fillStyle = i < 3 ? ['#ffd54a', '#e5e7eb', '#f59e0b'][i] : '#fff'; x.fillText(String(i + 1), w - 40, y); x.fillStyle = s.col; x.fillRect(w - 120, y - 18, 36, 36); x.fillStyle = '#fff'; x.fillText(s.me ? 'أنت' : (s.name || '—'), w - 150, y);
        x.textAlign = 'left'; x.fillStyle = '#7dd3fc'; x.fillText(`المسار ${s.lane + 1}`, 40, y); x.fillStyle = s.fin ? '#4ade80' : '#cbd5e1'; x.fillText(s.fin ? '🏁 وصل' : `${Math.round((s.tx - X0) / L * 50)} م`, 300, y) });
      boardTex.needsUpdate = true;
    }

    /* ---------- motion ---------- */
    function poseSwim(s, dt) {
      const m = s.m, rate = s.st === 'swim' ? (1.25 + s.sp * .55 + s.boost * 1.2) : s.st === 'tread' ? .55 : 0;
      s.ph += dt * rate * Math.PI * 2 * .55; const ph = s.ph;
      if (s.st === 'swim' || s.st === 'tread') {
        const tread = s.st === 'tread';
        m.arms.forEach((A, i) => {
          const a = ph + i * Math.PI, wrap = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          if (tread) { A.sh.rotation.set(0, A.s * (.9 + Math.sin(ph * 2 + i) * .35), -.35); A.el.rotation.z = -.4 }
          else { A.sh.rotation.set(0, 0, -wrap); A.el.rotation.z = wrap > Math.PI ? -Math.sin(wrap - Math.PI) * 1.2 : -.25 }
          const prev = A.prevW || 0; if (!tread && prev > 5.9 && wrap < .5 && s.sp > .15) { const hx = s.m.root.position.x + .9, hz = s.m.root.position.z + A.s * .22; splash(hx, hz, s.boost > .2 ? 9 : 4, s.boost > .2 ? 1.25 : .8) } A.prevW = wrap;
        });
        m.legs.forEach((Lg, i) => { const k = Math.sin(ph * 3 + i * Math.PI) * (tread ? .5 : .32); Lg.th.rotation.z = k; Lg.kn.rotation.z = Math.max(0, -k) * .7 });
        m.body.rotation.x = tread ? 0 : Math.sin(ph) * .55; const breathe = !tread && Math.floor(ph / (2 * Math.PI)) % 3 === 0 && Math.sin(ph) > .2;
        m.head.rotation.x = breathe ? .9 * Math.sin(ph) : 0; m.body.rotation.z = tread ? .9 : 0;
        m.root.position.y = tread ? WY - .35 + Math.sin(ph * 2) * .03 : WY + .03 + Math.sin(ph * 2) * .015;
        if (s.slip > 0) { s.slip -= dt; m.body.rotation.z = .9; m.head.rotation.x = Math.sin(tNow * 18) * .25; m.root.position.y = WY - .3 }
      }
    }
    function moveSwimmer(s, dt) {
      const m = s.m, z = laneZ(s.lane);
      if (s.st === 'podium') {
        const P0 = s.pod, k = Math.min(1, (tNow - P0.t0) / 1.2); m.root.position.set(P0.x, P0.y + 1.47, P0.z); m.root.rotation.y = Math.PI; m.body.rotation.set(0, 0, Math.PI / 2); m.head.rotation.set(0, 0, 0);
        m.legs.forEach(Lg => { Lg.th.rotation.z = 0; Lg.kn.rotation.z = 0 });
        m.arms.forEach((A, i) => { const up = P0.i === 0 ? -.15 + Math.sin(tNow * 3 + i) * .12 : i ? -.5 + Math.sin(tNow * 2.4) * .25 : Math.PI; A.sh.rotation.set(0, 0, up * k + Math.PI * (1 - k)); A.el.rotation.z = 0 });
        m.foam.material.opacity = 0; return;
      }
      if (s.st === 'block') {
        m.root.position.set(X0 - .35, .78, z); m.body.rotation.set(0, 0, -1.05); m.arms.forEach(A => { A.sh.rotation.set(0, 0, -1.4); A.el.rotation.z = 0 }); m.legs.forEach(Lg => { Lg.th.rotation.z = .6; Lg.kn.rotation.z = -1.3 }); m.head.rotation.x = 0;
        if (s.go) { s.st = 'dive'; s.at = tNow; play('sw_dive', .55, { rate: .95 + Math.random() * .1 }) }
      } else if (s.st === 'dive') {
        const k = Math.min(1, (tNow - s.at) / 1.05), x = X0 - .35 + k * 4.8, y = .78 + Math.sin(k * Math.PI) * .9 - k * 1.35;
        m.root.position.set(x, y, z); m.body.rotation.set(0, 0, -1.05 + k * .9 - Math.sin(k * Math.PI) * .2); m.arms.forEach(A => { A.sh.rotation.set(0, 0, 0); A.el.rotation.z = 0 }); m.legs.forEach(Lg => { Lg.th.rotation.z = 0; Lg.kn.rotation.z = 0 });
        if (k >= 1) { s.st = 'glide'; s.at = tNow; s.x = x; splash(x + .3, z, 34, 1.4); s.splashW = 1 }
      } else if (s.st === 'glide') {
        const k = Math.min(1, (tNow - s.at) / 1.1); s.x += dt * (2.4 - k * 1.2); m.root.position.set(s.x, WY - .55 + k * .5, z); m.body.rotation.set(0, 0, .1 - k * .1);
        if (k >= 1) s.st = 'swim';
      } else {
        const gap = s.tx - s.x, want = s.fin && gap < .05 ? 0 : clamp(gap * .9, 0, 2.1 + s.boost * 1.6);
        s.sp += (want - s.sp) * Math.min(1, dt * 2.2); s.x = Math.min(X1 - .95, s.x + s.sp * dt);
        if (s.st === 'swim' && s.sp < .08 && gap < .12 && !s.fin) s.st = 'tread'; else if (s.st === 'tread' && gap > .35) s.st = 'swim';
        m.root.position.x = s.x; m.root.position.z = z; m.body.rotation.y = 0;
        if (s.fin && !s.touched && s.x >= X1 - 1) { s.touched = true; s.st = 'tread'; pads[s.lane] && (pads[s.lane].material.emissiveIntensity = 1.6); splash(X1 - .6, z, 26, 1.2); play('sw_finish', s.place <= 3 ? .9 : .45); swell(.9, 3); if (opt.onTouch) opt.onTouch(s.sid, s.place) }
        poseSwim(s, dt);
      }
      s.boost = Math.max(0, s.boost - dt * .6);
      const f = m.foam; f.position.set(m.root.position.x - 1.5, WY + .03, z); f.material.opacity = clamp(s.st === 'swim' ? s.sp * .35 + s.boost * .5 : s.st === 'glide' ? .4 : 0, 0, .8); f.scale.x = .6 + Math.min(1, s.sp / 2) * .7;
    }
    function water_(dt) {
      U.t.value = tNow; U.cam.value.copy(cam.position); let i = 0;
      for (const s of S.values()) { if (i >= MAXSW) break; const p = s.m.root.position, a = s.st === 'swim' || s.st === 'glide' ? Math.min(1.4, s.sp * .6 + s.boost + (s.st === 'glide' ? .6 : 0)) : 0; s.splashW = Math.max(0, s.splashW - dt * 1.4); U.sw.value[i].set(p.x + .5, p.z, a, s.splashW); i++ }
      U.nsw.value = i;
    }

    /* ---------- the victory podium beside the finish ---------- */
    let podG = null; const PODX = X1 + 6;
    function podium(ids) {
      if (podG) return; podG = new T3.Group(); world.add(podG);
      const spec = [[0, 1.05, '#ffd54a'], [-1.75, .72, '#d9dee7'], [1.75, .48, '#e08a3c']], white = mat(0xf8fafc, .35);
      spec.forEach(([z, h, c], i) => {
        const b = box(1.6, h, 1.5, white); b.position.set(PODX, h / 2, z); b.castShadow = b.receiveShadow = !lite; podG.add(b);
        const top = box(1.62, .06, 1.52, mat(c, .3, .4)); top.position.set(PODX, h + .03, z); podG.add(top);
        const nt = canvasTex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = '#0b1220'; x.font = '900 92px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 70) });
        const np = new T3.Mesh(new T3.PlaneGeometry(.7, .7), new T3.MeshBasicMaterial({ map: nt, toneMapped: false })); np.position.set(PODX - .81, Math.max(.4, h / 2), z); np.rotation.y = -Math.PI / 2; podG.add(np);
      });
      const back = canvasTex(1024, 256, x => { const g = x.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, '#0a3d91'); g.addColorStop(1, '#0ea5e9'); x.fillStyle = g; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#fff'; x.font = '900 92px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🏆 منصة التتويج', 512, 128) });
      const bp = new T3.Mesh(new T3.PlaneGeometry(6.4, 1.6), new T3.MeshBasicMaterial({ map: back, toneMapped: false })); bp.position.set(PODX + 1.4, 3.7, 0); bp.rotation.y = -Math.PI / 2; podG.add(bp);
      const medalM = [0xffd54a, 0xd9dee7, 0xe08a3c].map(c => new T3.MeshStandardMaterial({ color: col(c), metalness: .9, roughness: .25, emissive: col(c), emissiveIntensity: .15 }));
      ids.slice(0, 3).forEach((sid, i) => {
        const s = S.get(sid); if (!s) return; s.st = 'podium'; s.pod = { x: PODX, y: spec[i][1], z: spec[i][0], i, t0: tNow };
        const md = new T3.Mesh(new T3.CylinderGeometry(.075, .075, .02, 20), medalM[i]); md.position.set(.12, -.2, 0); s.m.body.add(md);
        const rb = box(.28, .005, .03, mat(0x1d4ed8, .6)); rb.position.set(.28, -.18, 0); rb.rotation.z = .3; s.m.body.add(rb);
        splash(X1 - .6, laneZ(s.lane), 30, 1.3);
      });
      play('sw_applause', 1); setTimeout(() => play('sw_cheer', .8), 900); swell(.95, 7);
    }

    /* ---------- cameras: blocks, side tracking, overhead, finish ---------- */
    const camPos = new T3.Vector3(X0 - 12, 7, -PW / 2 - 9), camLook = new T3.Vector3(0, 0, 0);
    function camera(dt) {
      if (window.__SWCAM) { const c = window.__SWCAM; cam.position.set(...c.p); cam.lookAt(...c.l); return }
      const list = [...S.values()], me = list.find(s => s.me), lead = order.length ? S.get(order[0]) : null;
      const lx = me ? me.m.root.position.x : lead ? lead.m.root.position.x : X0, mx = list.length ? list.reduce((a, s) => a + s.m.root.position.x, 0) / list.length : X0;
      if (!started && !lite) shot = { k: 'start', t: tNow };
      else if (!party && tNow - shot.t > (shot.k === 'side' ? 13 : 6)) shot = { k: lead && lead.x > X1 - 9 ? 'finish' : shot.k === 'side' ? (Math.random() < .5 ? 'over' : 'chase') : 'side', t: tNow };
      if (party) shot.k = 'party';
      const tp = new T3.Vector3(), tl = new T3.Vector3(), fx = clamp(me ? lx : (lx * .65 + mx * .35), X0 + 4, X1 - 4);
      if (podG) { const an = Math.sin(tNow * .25) * .7; tp.set(PODX - 8.5 * Math.cos(an), 3.4, -8.5 * Math.sin(an)); tl.set(PODX, 1.9, 0) }
      else if (lite) { const z = me ? laneZ(me.lane) : 0; tp.set(fx - 6.5, 3.4, z - 5.2); tl.set(fx + 2.5, WY, z) }
      else if (shot.k === 'start') { tp.set(X0 - 9, 4.2, -PW / 2 - 4); tl.set(X0 + 6, .2, 0) }
      else if (shot.k === 'side') { tp.set(fx - 3, 7.5 + PW * .06, -PW / 2 - 10 - PW * .3); tl.set(fx + 3, WY, 0) }
      else if (shot.k === 'over') { tp.set(fx - 5, 13 + PW * .35, -2); tl.set(fx + 4, WY, 0) }
      else if (shot.k === 'chase') { const z = lead ? laneZ(lead.lane) : 0; tp.set(fx - 7, 3.2, z - 3); tl.set(fx + 3, WY, z) }
      else if (shot.k === 'finish') { tp.set(X1 + 3, 6.5, -PW / 2 - 5); tl.set(X1 - 7, WY, 0) }
      else if (podG) { const an = Math.sin(tNow * .25) * .7; tp.set(PODX - 8.5 * Math.cos(an), lite ? 3.2 : 3.4, -8.5 * Math.sin(an)); tl.set(PODX, 1.9, 0) }
      else { tp.set(Math.sin(tNow * .12) * 20, 14, -Math.cos(tNow * .12) * (PW / 2 + 16)); tl.set(X1 - 10, 0, 0) }
      const k = shot.k === 'side' || shot.k === 'over' || lite ? 1.8 : podG ? 2.2 : 1.2;
      camPos.lerp(tp, Math.min(1, dt * k)); camLook.lerp(tl, Math.min(1, dt * k * 1.4)); cam.position.copy(camPos); cam.lookAt(camLook);
    }

    /* ---------- loop ---------- */
    buildPool(8);
    let alive = true, raf = 0, last = performance.now(), slow = 0;
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() };
    const ro = new ResizeObserver(size); ro.observe(host); size();
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000); last = t; if (document.hidden) return; tNow += dt;
      let moving = 0; for (const s of S.values()) { moveSwimmer(s, dt); if (s.st === 'swim') moving++ }
      if (snd && snd.st) snd.st.set(Math.min(.55, moving * .07), .5);
      // leader line
      const lead = order.length ? S.get(order[0]) : null; if (leadLine) { const on = lead && lead.st !== 'block' && !party; leadLine.material.opacity += ((on ? .75 : 0) - leadLine.material.opacity) * Math.min(1, dt * 3); if (lead) leadLine.position.x += (lead.m.root.position.x + .6 - leadLine.position.x) * Math.min(1, dt * 4) }
      pads.forEach(p => { if (p.material.emissiveIntensity > .2) p.material.emissiveIntensity = .2 + Math.abs(Math.sin(tNow * 3)) * .8 });
      drops_(dt); water_(dt); camera(dt); tags();
      if ((slow += dt) > 1) { slow = 0; drawBoard(); const tm = $h('#swClock'); if (tm && started) { const e = (performance.now() - started) / 1000; tm.textContent = `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, '0')}` } }
      R.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);

    return {
      sync(list) {
        for (const it of list) {
          const s = swimmer(it); s.name = it.name; s.me = !!it.me; if (it.col !== s.col) { s.col = it.col }
          s.go = true; if (!started) { started = performance.now(); if (!lite) { play('sw_beep', .8); swell(.8, 2) } }
          s.tx = X0 + clamp(it.prog / Math.max(1, sq.n || 1), 0, 1) * (L - .95); if (it.fin && !s.fin) { s.fin = true; finOrder.push(s.sid); s.place = finOrder.length } if (s.fin) s.tx = X1 - .95;   // once finished he stays at the wall (later updates used to pull him back by his mistakes)
        }
      },
      ranks(ids) {
        order = ids.filter(id => S.has(id)); const lead = order[0];
        if (lead && lastLead && lead !== lastLead && !party) { const s = S.get(lead); if (s && s.st !== 'block') { swell(.85, 2.2); play('sw_cheer', .55); if (opt.onLead) opt.onLead(lead) } }
        lastLead = lead;
      },
      boost(sid) { const s = S.get(sid); if (s) { s.boost = 1; s.splashW = .6 } },
      slip(sid) { const s = S.get(sid); if (s && s.st !== 'block') { s.slip = 1.1; splash(s.m.root.position.x + .5, laneZ(s.lane), 14, .9) } },
      party(ids) { party = true; shot = { k: 'party', t: tNow }; podium(ids || order) },
      stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { snd && snd.bed && snd.bed.stop(); snd && snd.st && snd.st.stop() } catch (e) {} const tg = $h('#swTags'); if (tg) tg.innerHTML = ''; scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); R.dispose(); R.domElement.remove() },
      _dbg: { S, cam, scene, R, U },
    };
  }

  /* 🍄‍🟫 Star Runner (Mawhiba Test original side-scroller): a kid explorer runs through a grassy block world.
     Each question waits at one obstacle (slime, cactus ball, star crate, river gap, rock step):
     a right answer jumps it the right way (stomp, bump the crate for coins, leap the river), a wrong one costs a heart. */
  function platEngine(host, opt) {
    const T = THREE, lite = !!opt.lite, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
    const NQ = Math.max(3, opt.n || 10), SP = 13, X0 = 0, FIN = (NQ + 1) * SP + 6;
    const R = new T.WebGLRenderer({ antialias: !lite, powerPreference: 'high-performance' });
    R.setPixelRatio(lite ? 1 : Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !lite; R.shadowMap.type = T.PCFSoftShadowMap; host.prepend(R.domElement);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 16 / 9, .1, 500);
    const col = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: r, metalness: m }, o));
    const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    // sky + parallax
    const sky = ctex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4fb3ff'); g.addColorStop(.7, '#b9e6ff'); g.addColorStop(1, '#fff4d6'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    S.add(new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false, fog: false })));
    S.fog = new T.Fog(0xd6efff, 60, 180);
    S.add(new T.HemisphereLight(0xeaf6ff, 0x6b8f3a, .85));
    const sun = new T.DirectionalLight(0xfff1d6, 1.15); sun.castShadow = !lite; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 14, bottom: -8, near: 1, far: 70 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; S.add(sun); S.add(sun.target);
    const cloudT = ctex(256, 128, (x) => { for (let i = 0; i < 14; i++) { const cx = rnd(50, 206), cy = rnd(55, 85), r = rnd(20, 38), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
    const clouds = []; for (let i = 0; i < (lite ? 10 : 20); i++) { const c = new T.Sprite(new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false })); c.scale.set(rnd(10, 18), rnd(5, 8), 1); c.position.set(rnd(-20, FIN + 40), rnd(9, 16), rnd(-30, -18)); S.add(c); clouds.push(c); }
    const hillM = [mat('#7ccf5a', .9), mat('#5cb848', .9), mat('#8fd96b', .9)];
    for (let x = -30; x < FIN + 60; x += rnd(9, 15)) { const r = rnd(5, 10), h = new T.Mesh(new T.SphereGeometry(r, 20, 12, 0, 6.29, 0, Math.PI / 2), hillM[(Math.random() * 3) | 0]); h.scale.y = rnd(.5, .9); h.position.set(x, -1, rnd(-26, -14)); S.add(h); }
    for (let x = -20; x < FIN + 40; x += rnd(6, 11)) { const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.18, .25, 1.6, 8), mat('#8b5a2b')); tr.position.y = .8; g.add(tr); const f = new T.Mesh(new T.SphereGeometry(1.1, 14, 10), mat(['#2f9e44', '#37b24d', '#40c057'][(Math.random() * 3) | 0], .8)); f.position.y = 2.1; f.scale.y = 1.1; g.add(f); g.position.set(x, 0, rnd(-9, -5)); g.traverse(o => { if (o.isMesh) o.castShadow = !lite; }); S.add(g); }
    // ground blocks
    const topT = ctex(128, 128, (x, w, h) => { x.fillStyle = '#5dbb3f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,120,30' : '160,230,120'},.35)`; x.fillRect(rnd(0, w), rnd(0, h), 2, 5); } x.strokeStyle = 'rgba(0,60,0,.25)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); });
    const sideT = ctex(128, 128, (x, w, h) => { x.fillStyle = '#b5773d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '120,70,30' : '210,150,90'},.5)`; x.beginPath(); x.arc(rnd(0, w), rnd(30, h), rnd(3, 8), 0, 7); x.fill(); } x.fillStyle = '#5dbb3f'; x.fillRect(0, 0, w, 26); for (let i = 0; i < w; i += 10) { x.beginPath(); x.moveTo(i, 26); x.lineTo(i + 5, 26 + rnd(6, 14)); x.lineTo(i + 10, 26); x.fill(); } x.strokeStyle = 'rgba(60,30,10,.35)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); });
    const gTop = new T.MeshStandardMaterial({ map: topT, roughness: .9 }), gSide = new T.MeshStandardMaterial({ map: sideT, roughness: .9 });
    const blkG = new T.BoxGeometry(1, 1, 1), groundMats = [gSide, gSide, gTop, gSide, gSide, gSide];
    const water = [];
    function groundRun(x0, x1, y = 0) { for (let x = x0; x < x1; x++) for (let z = -1; z <= 1; z++) { const m = new T.Mesh(blkG, groundMats); m.position.set(x + .5, y - .5, z); m.receiveShadow = !lite; S.add(m); if (z === 1 || !lite) { const d = new T.Mesh(blkG, gSide); d.position.set(x + .5, y - 1.5, z); S.add(d); } } }
    // stations
    const kinds = ['slime', 'crate', 'gap', 'cactus', 'step'], st = [];
    let gx = -12;
    for (let i = 0; i < NQ; i++) {
      const x = (i + 1) * SP, k = kinds[i % kinds.length];
      if (k === 'gap') { groundRun(gx, x - 1.5); const wm = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshStandardMaterial({ color: col('#38bdf8'), roughness: .2, metalness: .1, transparent: true, opacity: .85 })); wm.rotation.x = -Math.PI / 2; wm.position.set(x, -.7, 0); S.add(wm); water.push(wm); gx = x + 1.5; }
      st.push({ x, k, i, obj: null });
    }
    groundRun(gx, FIN + 14);
    // star crates, coins, slime, cactus, step
    const crateT = ctex(128, 128, (x, w, h) => { x.fillStyle = '#2563eb'; x.fillRect(0, 0, w, h); x.strokeStyle = '#93c5fd'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#fde047'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 18 : 40; x.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } x.closePath(); x.fill(); x.fillStyle = '#1e3a8a'; [[14, 14], [w - 22, 14], [14, h - 22], [w - 22, h - 22]].forEach(([a, b]) => x.fillRect(a, b, 8, 8)); });
    const usedT = ctex(64, 64, (x, w, h) => { x.fillStyle = '#7c5a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a3220'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); });
    const coinT = ctex(128, 128, (x, w, h) => { const g = x.createRadialGradient(54, 50, 6, 64, 64, 62); g.addColorStop(0, '#fff7b0'); g.addColorStop(.5, '#facc15'); g.addColorStop(1, '#b7791f'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#a16207'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 46, 0, 7); x.stroke(); x.fillStyle = '#a16207'; x.font = '900 54px Tahoma'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('★', 64, 68); });
    const coinM = new T.MeshStandardMaterial({ map: coinT, metalness: .6, roughness: .3, emissive: col('#a16207'), emissiveIntensity: .25 }), coinG = new T.CylinderGeometry(.38, .38, .08, 24);
    const coins = [];
    function mkCoin(x, y, z = 0) { const g = new T.Group(); const c = new T.Mesh(coinG, [mat('#d97706', .3, .7), coinM, coinM]); c.rotation.x = Math.PI / 2; g.add(c); g.position.set(x, y, z); S.add(g); coins.push({ g, base: y, got: false }); return g; }
    for (let i = 0; i < NQ; i++) { const x = st[i].x; [-6, -5, -4].forEach(d => mkCoin(x + d, 1.4 + (d === -5 ? .4 : 0))); }
    const eyes = (g, y, z, s = 1) => { [-.14, .14].forEach(dx => { const w = new T.Mesh(new T.SphereGeometry(.11 * s, 10, 8), mat('#ffffff', .3)); w.position.set(dx * s, y, z); g.add(w); const p = new T.Mesh(new T.SphereGeometry(.055 * s, 8, 6), mat('#111827', .3)); p.position.set(dx * s - .01, y, z + .08 * s); g.add(p); }); };
    st.forEach(s => {
      const g = new T.Group(); g.position.set(s.x, 0, 0); S.add(g); s.obj = g;
      if (s.k === 'slime') { const b = new T.Mesh(new T.SphereGeometry(.55, 24, 16), new T.MeshStandardMaterial({ color: col('#a855f7'), roughness: .25, transparent: true, opacity: .92 })); b.scale.set(1, .8, 1); b.position.y = .44; g.add(b); b.castShadow = !lite; eyes(g, .6, .42); s.body = b; }
      if (s.k === 'cactus') { const p = new T.Mesh(new T.CylinderGeometry(.22, .28, .8, 10), mat('#4d7c0f')); p.position.y = .4; g.add(p); const ball = new T.Mesh(new T.IcosahedronGeometry(.55, 1), mat('#ef4444', .5)); ball.position.y = 1.15; g.add(ball); const spG = new T.ConeGeometry(.08, .3, 6); ball.geometry.attributes.position && [...Array(14)].forEach((_, k) => { const a = k / 14 * 6.28, e = (k % 3 - 1) * .7, sp = new T.Mesh(spG, mat('#fde68a', .5)); sp.position.set(Math.cos(a) * Math.cos(e) * .58, Math.sin(e) * .58, Math.sin(a) * Math.cos(e) * .58); sp.lookAt(sp.position.clone().multiplyScalar(2)); sp.rotateX(Math.PI / 2); ball.add(sp); }); eyes(g, 1.2, .48); s.body = ball; g.traverse(o => { if (o.isMesh) o.castShadow = !lite; }); }
      if (s.k === 'crate') { const c = new T.Mesh(blkG, new T.MeshStandardMaterial({ map: crateT, roughness: .5, emissive: col('#1e40af'), emissiveIntensity: .2 })); c.scale.setScalar(1.05); c.position.set(0, 3.2, 0); c.castShadow = !lite; g.add(c); s.body = c; }
      if (s.k === 'step') { for (let y = 0; y < 2; y++) for (let x = 0; x < 3 - y; x++) for (let z = -1; z <= 1; z++) { const m = new T.Mesh(blkG, new T.MeshStandardMaterial({ color: col(y ? '#9ca3af' : '#a8a29e'), roughness: .8 })); m.position.set(x - .5 + y * .5 + .5, y + .5, z); m.castShadow = m.receiveShadow = !lite; g.add(m); } }
    });
    // finish tower with trophy flag
    const fin = new T.Group(); fin.position.set(FIN, 0, 0); S.add(fin);
    const tw = new T.Mesh(new T.CylinderGeometry(1.6, 1.9, 5, 12), mat('#f5ecd7', .8)); tw.position.y = 2.5; fin.add(tw);
    const tr = new T.Mesh(new T.ConeGeometry(2.1, 2, 12), mat('#7c3aed', .6)); tr.position.y = 6; fin.add(tr);
    const door = new T.Mesh(new T.BoxGeometry(1, 1.6, .1), mat('#7c4a1e')); door.position.set(0, .8, 1.75); fin.add(door);
    const pole = new T.Mesh(new T.CylinderGeometry(.06, .06, 6, 8), mat('#e5e7eb', .3, .7)); pole.position.set(-3, 3, 0); fin.add(pole);
    const flag = new T.Mesh(new T.PlaneGeometry(1.3, .8), new T.MeshStandardMaterial({ color: col('#22c55e'), side: T.DoubleSide })); flag.position.set(-2.35, 5.4, 0); fin.add(flag);
    const ballTop = new T.Mesh(new T.SphereGeometry(.18, 12, 10), mat('#facc15', .3, .7)); ballTop.position.set(-3, 6.1, 0); fin.add(ballTop);
    fin.traverse(o => { if (o.isMesh) o.castShadow = !lite; });
    // hero (kid explorer: orange cap, teal hoodie, backpack)
    const hero = new T.Group(), body = new T.Group(); hero.add(body); S.add(hero);
    const skin = mat('#f1c27d', .6), hood = mat('#14b8a6', .55), pant = mat('#1e3a8a', .6), shoe = mat('#f97316', .5);
    const torso = new T.Mesh(new T.CylinderGeometry(.3, .34, .62, 14), hood); torso.position.y = .95; body.add(torso);
    const head = new T.Mesh(new T.SphereGeometry(.34, 18, 14), skin); head.position.y = 1.55; body.add(head);
    const cap = new T.Mesh(new T.SphereGeometry(.36, 18, 10, 0, 6.29, 0, Math.PI / 2), mat('#f97316', .5)); cap.position.y = 1.6; body.add(cap);
    const bill = new T.Mesh(new T.BoxGeometry(.38, .05, .3), mat('#f97316', .5)); bill.position.set(.3, 1.62, 0); body.add(bill);
    [[.27, 1.58, .12], [.27, 1.58, -.12]].forEach(([x, y, z]) => { const e = new T.Mesh(new T.SphereGeometry(.05, 8, 6), mat('#111827')); e.position.set(x, y, z); body.add(e); });
    const smile = new T.Mesh(new T.TorusGeometry(.08, .015, 6, 12, Math.PI), mat('#7c2d12')); smile.position.set(.32, 1.45, 0); smile.rotation.set(0, Math.PI / 2, Math.PI); body.add(smile);
    const pack = new T.Mesh(new T.BoxGeometry(.24, .4, .42), mat('#facc15', .6)); pack.position.set(-.3, 1, 0); body.add(pack);
    const limb = (w, h, m, x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); const l = new T.Mesh(new T.CylinderGeometry(w, w, h, 8), m); l.position.y = -h / 2; p.add(l); body.add(p); return p; };
    const armF = limb(.09, .5, hood, 0, 1.2, .36), armB = limb(.09, .5, hood, 0, 1.2, -.36), legF = limb(.11, .62, pant, 0, .66, .14), legB = limb(.11, .62, pant, 0, .66, -.14);
    [legF, legB].forEach(l => { const sh = new T.Mesh(new T.BoxGeometry(.3, .14, .18), shoe); sh.position.set(.06, -.64, 0); l.add(sh); });
    body.traverse(o => { if (o.isMesh) o.castShadow = !lite; });
    const glow = new T.Mesh(new T.SphereGeometry(1.1, 16, 12), new T.MeshBasicMaterial({ color: col('#fde047'), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); glow.position.y = 1; hero.add(glow);
    hero.position.set(-8, 0, 0);
    // particles & sounds
    const parts = [], pG = new T.SphereGeometry(.12, 8, 6);
    function burst(x, y, z, c, n = 14, sp = 3) { for (let i = 0; i < n; i++) { const m = new T.Mesh(pG, new T.MeshBasicMaterial({ color: col(Array.isArray(c) ? c[i % c.length] : c), transparent: true })); m.position.set(x, y, z); S.add(m); parts.push({ m, v: new T.Vector3(rnd(-sp, sp), rnd(1, sp * 1.4), rnd(-sp, sp) * .5), t: 0, life: rnd(.5, 1) }); } }
    const tone = (f, a, d, v, w) => { try { SFX.tone(f, a, d, v, w) } catch (e) { } };
    const sJump = () => { tone(380, 0, .08, .08, 'square'); tone(620, .05, .1, .07, 'square'); }, sCoin = () => { tone(988, 0, .07, .08, 'square'); tone(1319, .07, .22, .08, 'square'); }, sStomp = () => { tone(160, 0, .1, .2, 'sine'); tone(90, .03, .12, .18, 'triangle'); }, sHit = () => { tone(440, 0, .12, .1, 'sawtooth'); tone(300, .1, .14, .1, 'sawtooth'); tone(200, .22, .2, .1, 'sawtooth'); }, sPow = () => { [523, 659, 784, 1046, 1318].forEach((f, k) => tone(f, k * .07, .1, .07, 'square')); }, sSplash = () => { try { FX.noise(.4, 1200, .7, .25) } catch (e) { } };
    const music = (() => { try { return sndBed('ft_music', lite ? .07 : .11) } catch (e) { return null } })(); ['cheer', 'applause'].forEach(n => { try { sndLoad(n) } catch (e) { } });
    const css = document.createElement('style'); css.textContent = '.pl-ban{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;white-space:nowrap;font:900 clamp(26px,7vw,70px)/1 Tahoma,Arial,sans-serif;color:#fff;text-shadow:0 0 14px var(--c),0 5px 0 rgba(0,0,0,.35);animation:plBan 1.8s cubic-bezier(.2,1.4,.4,1) forwards}@keyframes plBan{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.15)}}'; document.head.appendChild(css);
    const banner = (c, txt) => { const d = document.createElement('div'); d.className = 'pl-ban'; d.style.setProperty('--c', c); d.textContent = txt; host.appendChild(d); setTimeout(() => d.remove(), 1900); };
    // hero state machine
    const H = { x: -8, y: 0, vy: 0, st: 'run', tx: st[0].x - 2.4, busy: false, run: 0, power: 0, blink: 0, q: [], done: 0, at: -1, face: 1 };
    const G = { phase: 'play', win: null, endAt: 0, stage: 0 };
    let tNow = 0, alive = true, raf = 0, last = now(), act = null;
    function goTo(i) { H.tx = i < NQ ? st[i].x - 2.4 : FIN - 3.2; if (H.st !== 'act') H.st = 'run'; }
    function arc(x0, y0, x1, y1, h, d, then) { act = { x0, y0, x1, y1, h, d, t0: tNow, then }; H.st = 'act'; sJump(); }
    function perform(ok, pts) {
      const s = st[H.done], x = s.x; if (!s) return;
      const next = () => { H.done++; act = null; H.st = 'run'; goTo(H.done); };
      const hit = () => { H.blink = 1.4; sHit(); burst(H.x, 1.2, 0, '#ef4444', 10, 2); };
      if (pts > 1) { H.power = 6; sPow(); burst(H.x, 1.4, 0, ['#fde047', '#fff'], 20, 3); }
      if (s.k === 'slime') {
        if (ok) arc(H.x, 0, x, .7, 2.6, .55, () => { sStomp(); s.body.scale.set(1.4, .2, 1.4); s.body.position.y = .1; burst(x, .4, 0, '#a855f7', 14, 2.5); setTimeout(() => { if (s.obj) s.obj.visible = false }, 350); arc(x, .7, x + 2.6, 0, 1.6, .45, next); });
        else { hit(); s.body.position.y = .44; arc(H.x, 0, H.x - 1.2, 0, .8, .4, () => { s.hop = 1; setTimeout(() => arc(H.x, 0, x + 2.6, 0, 3, .7, next), 500); }); }
      } else if (s.k === 'crate') {
        if (ok) arc(H.x, 0, x - .1, 2.2, 2.4, .42, () => { s.bump = 1; s.body.material.map = usedT; s.body.material.emissiveIntensity = 0; s.body.material.needsUpdate = true; for (let k = 0; k < pts + 1; k++) setTimeout(() => { const c = mkCoin(x, 4.2, 0); const cc = coins[coins.length - 1]; cc.pop = tNow; cc.got = true; sCoin(); }, k * 180); arc(x - .1, 2.2, x + 2.6, 0, .5, .45, next); });
        else { hit(); arc(H.x, 0, x - .4, 1.4, 1.2, .4, () => { s.bump = .5; tone(150, 0, .15, .15, 'square'); arc(x - .4, 1.4, x + 2.6, 0, .4, .5, next); }); }
      } else if (s.k === 'gap') {
        if (ok) arc(H.x, 0, x + 2.6, 0, 3, .75, next);
        else arc(H.x, 0, x, -1.4, 1.2, .55, () => { sSplash(); burst(x, -.6, 0, ['#38bdf8', '#e0f2fe'], 18, 2.5); hit(); H.y = -3; setTimeout(() => { H.x = x + 2.6; H.y = 0; H.blink = 1.4; next(); }, 700); });
      } else if (s.k === 'cactus') {
        if (ok) arc(H.x, 0, x + 2.6, 0, 3.4, .7, next);
        else { arc(H.x, 0, x - .6, .6, .8, .35, () => { hit(); s.hop = 1; arc(x - .6, .6, x + 2.6, 0, 3.2, .7, next); }); }
      } else {
        if (ok) arc(H.x, 0, x + .5, 2, 3, .55, () => arc(x + .5, 2, x + 3, 0, 1.4, .5, next));
        else { arc(H.x, 0, x - 1.1, .5, 1, .35, () => { hit(); arc(x - 1.1, .5, x - 1.6, 0, .4, .3, () => arc(x - 1.6, 0, x + .5, 2, 3.4, .6, () => arc(x + .5, 2, x + 3, 0, 1.4, .5, next))); }); }
      }
    }
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame); if (!host.isConnected) return api.stop();
      const n = now(), dt = Math.min(.1, n - last); last = n; tNow += dt; if (document.hidden) return;
      if (H.st === 'run') { const d = H.tx - H.x; if (Math.abs(d) > .05) { H.x += Math.sign(d) * Math.min(Math.abs(d), (H.power > 0 ? 7.5 : 5.5) * dt); H.run += dt * 15; } else { H.st = 'wait'; } }
      if (H.st === 'wait') { H.run *= .9; if (H.q.length && H.done < NQ) { const e = H.q.shift(); perform(e.ok, e.pts); } else if (G.phase === 'end' && G.win && H.x < FIN - 3.3) { H.tx = FIN - 3.2; H.st = 'run'; } }
      if (H.st === 'act' && act) { const u = Math.min(1, (tNow - act.t0) / act.d); H.x = act.x0 + (act.x1 - act.x0) * u; H.y = act.y0 + (act.y1 - act.y0) * u + act.h * 4 * u * (1 - u); H.run += dt * 6; if (u >= 1) { const f = act.then; act = null; H.st = 'mid'; f && f(); } }
      // coins: collect when the hero passes through them
      coins.forEach(c => { if (c.got && !c.pop) return; if (c.pop) { const u = tNow - c.pop; c.g.position.y = 4.2 + Math.sin(Math.min(1, u * 2) * Math.PI) * 1.4; c.g.rotation.y += dt * 14; if (u > .6) { S.remove(c.g); c.pop = 0; c.dead = true; burst(c.g.position.x, c.g.position.y, 0, '#facc15', 6, 1.5); } return; } c.g.rotation.y += dt * 3; if (Math.abs(c.g.position.x - H.x) < .5 && Math.abs(c.g.position.y - (H.y + 1)) < 1.1) { c.got = true; S.remove(c.g); sCoin(); burst(c.g.position.x, c.g.position.y, 0, '#facc15', 6, 1.5); } });
      st.forEach(s => { if (s.bump) { s.bump = Math.max(0, s.bump - dt * 4); s.body.position.y = 3.2 + Math.sin(s.bump * Math.PI) * .35; } if (s.k === 'slime' && s.obj.visible && s.body.scale.y > .3) { s.body.scale.y = .8 + Math.sin(tNow * 5 + s.i) * .06; s.body.scale.x = s.body.scale.z = 1 - Math.sin(tNow * 5 + s.i) * .05; } if (s.hop) { s.hop = Math.max(0, s.hop - dt); s.obj.position.y = Math.sin((1 - s.hop) * Math.PI) * .6; } if (s.k === 'cactus') s.body.rotation.y += dt * .8; });
      water.forEach(w => { w.position.y = -.7 + Math.sin(tNow * 2 + w.position.x) * .04; });
      // hero pose
      const sw = Math.sin(H.run) * (H.st === 'run' ? .8 : H.st === 'act' ? .3 : 0); legF.rotation.z = sw; legB.rotation.z = -sw; armF.rotation.z = -sw; armB.rotation.z = sw;
      if (H.st === 'act') { armF.rotation.z = -2.4; armB.rotation.z = .6; legF.rotation.z = .5; legB.rotation.z = -.3; }
      if (G.phase === 'end' && G.win && H.st === 'wait' && H.x >= FIN - 3.3) { H.y = Math.abs(Math.sin(tNow * 5)) * .8; armF.rotation.z = armB.rotation.z = -2.8; }
      H.blink = Math.max(0, H.blink - dt); body.visible = H.blink > 0 ? Math.sin(tNow * 40) > 0 : true; H.power = Math.max(0, H.power - dt); glow.material.opacity = H.power > 0 ? .25 + Math.sin(tNow * 12) * .1 : 0; hero.scale.setScalar(H.power > 0 ? 1.18 : 1);
      hero.position.set(H.x, H.y, 0); body.rotation.y = 0; hero.rotation.y = 0;
      flag.rotation.y = Math.sin(tNow * 3) * .2;
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.v.y -= 9 * dt; q.m.position.addScaledVector(q.v, dt); q.m.material.opacity = Math.max(0, 1 - q.t / q.life); if (q.t > q.life) { S.remove(q.m); q.m.material.dispose(); parts.splice(i, 1); } }
      // camera: side view following the hero
      const port = cam.aspect < 1, cx = H.x + (port ? 1.5 : 3.5), D = port ? 15 : 13;
      cam.position.x += (cx - cam.position.x) * Math.min(1, dt * 3); cam.position.y += ((port ? 3.6 : 3.2) + Math.max(0, H.y) * .3 - cam.position.y) * Math.min(1, dt * 2); cam.position.z = D;
      cam.lookAt(cam.position.x, 1.8, 0);
      sun.position.set(cam.position.x - 6, 18, 10); sun.target.position.set(cam.position.x, 0, 0);
      clouds.forEach((c, i) => { c.position.x -= dt * (.3 + (i % 3) * .15); if (c.position.x < cam.position.x - 40) c.position.x += 80; });
      R.render(S, cam);
    }
    const size = () => { const w = host.clientWidth || 640, h = host.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(20 * Math.PI / 180) * 1.6 / Math.max(cam.aspect, .9)) * 180 / Math.PI, 36, 62); cam.updateProjectionMatrix(); };
    size(); cam.position.set(-5, 3.2, 13); const ro = new ResizeObserver(size); ro.observe(host);
    raf = requestAnimationFrame(frame);
    const api = {
      event(ok, pts) { H.q.push({ ok: !!ok, pts: Math.max(1, pts | 0) }); if (ok) banner(pts > 1 ? '#facc15' : '#22c55e', pts > 1 ? TR('⭐ قوة النجمة!', '⭐ Star power!') : TR('🦘 قفزة رائعة!', '🦘 Nice jump!')); },
      busy: () => H.st !== 'wait' || H.q.length > 0,
      final(win) { if (G.phase === 'end') return; G.phase = 'end'; G.win = !!win; G.endAt = tNow; if (win) { H.tx = FIN - 3.2; H.st = H.st === 'act' ? 'act' : 'run'; setTimeout(() => { if (!alive) return; banner('#22c55e', TR('🏁 وصلت للبرج!', '🏁 You made it!')); for (let k = 0; k < 6; k++) setTimeout(() => alive && burst(FIN + rnd(-3, 3), rnd(5, 8), 0, ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'], 24, 4), k * 250); if (!sndPlay('applause', .6)) FX.fanfare(); }, 1500); } else { try { FX.aww() } catch (e) { } } },
      done: () => G.phase === 'end' && tNow - G.endAt > 3,
      stop() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { music && music.stop(); } catch (e) { } css.remove(); S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); try { R.dispose(); R.forceContextLoss(); } catch (e) { } R.domElement.remove(); },
      _dbg: { H, G, st }
    };
    return api;
  }

  /* 🚀 BoardPlus turbo ball (football engine in rocket-car mode) + its synthesized sounds, copied with small shims */
  const TBS = { last: 0, live: 0, nz: null };
  function tbOn() { return TBS.live > 0 }
  function tbNoiseBuf(a) { if (TBS.nz && TBS.nz.sampleRate === a.sampleRate) return TBS.nz; const n = a.sampleRate, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (TBS.nz = b) }
  function tbTone(a, out, f, t, dur, vol, type = 'square', f2 = 0, cut = 0) {
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let n = o; if (cut) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl } n.connect(g).connect(out); o.start(t); o.stop(t + dur + .03);
  }
  function tbHit(a, out, t, dur, vol, type, f, q = 1) {
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = tbNoiseBuf(a); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(out); s.start(t, Math.random() * .5, dur + .02);
  }
  function tbSparkle(d = 1.4, v = 1) {                                            // firework crackles and pops
    const a = audio(); if (!a) return; const out = sndOut(a), t0 = a.currentTime;
    for (let k = 0; k < 3; k++) { const t = t0 + k * d / 3 + Math.random() * .1; tbTone(a, out, 160, t, .25, .16 * v, 'sine', 50); tbHit(a, out, t, .18, .12 * v, 'lowpass', 900) }
    for (let t = .05; t < d; t += .03 + Math.random() * .07) tbHit(a, out, t0 + t, .035, (.05 + Math.random() * .07) * v, 'highpass', 4000 + Math.random() * 3000, 2);
  }
  function tbCheer(d = 1.3, v = .3) {                                              // a right answer: rising chime arpeggio with a shimmer
    const a = audio(); if (!a) return; const now = performance.now(); if (now - TBS.last < 350) return; TBS.last = now;
    const out = sndOut(a), t = a.currentTime, k = Math.min(1.4, .6 + v * 2), big = d > 1.5;
    const notes = big ? [659, 784, 988, 1319, 1568] : [784, 988, 1319];
    notes.forEach((f, i) => { tbTone(a, out, f, t + i * .06, .35, .07 * k, 'triangle'); tbTone(a, out, f * 2, t + i * .06, .18, .02 * k, 'sine') });
    for (let i = 0; i < (big ? 10 : 5); i++) tbTone(a, out, 2400 + Math.random() * 2600, t + .05 + Math.random() * (big ? .7 : .4), .12, .02 * k, 'sine');
  }
  function tbAww() {                                                               // a goal against: a falling synth «womp»
    const a = audio(); if (!a) return; const out = sndOut(a), t = a.currentTime;
    tbTone(a, out, 330, t, .32, .08, 'sawtooth', 220, 1400); tbTone(a, out, 247, t + .3, .55, .08, 'sawtooth', 110, 900);
  }
  function tbGoal() {                                                              // goal: siren sweep, synth fanfare, fireworks
    const a = audio(); if (!a) return; const out = sndOut(a), t = a.currentTime;
    tbTone(a, out, 220, t, .7, .09, 'sawtooth', 1320, 2600); tbTone(a, out, 330, t + .05, .65, .05, 'square', 1760, 2200);
    [[523, .62], [659, .74], [784, .86], [1047, .98], [784, 1.16], [1047, 1.28]].forEach(([f, d]) => { tbTone(a, out, f, t + d, .16, .07, 'square', 0, 3200); tbTone(a, out, f / 2, t + d, .16, .05, 'sawtooth', 0, 1800) });
    [523, 659, 784, 1047].forEach(f => tbTone(a, out, f, t + 1.42, 1.3, .045, 'sawtooth', 0, 2400));
    setTimeout(() => tbSparkle(2.2, 1.1), 700);
  }
  function tbEnd() {                                                               // final horn: a short synth fanfare
    const a = audio(); if (!a) return; const out = sndOut(a), t = a.currentTime + .2;
    [[392, 0, .18], [523, .18, .18], [659, .36, .18], [784, .54, .5], [659, 1.04, .16], [784, 1.2, 1.1]].forEach(([f, d, l]) => { tbTone(a, out, f, t + d, l, .07, 'square', 0, 3000); tbTone(a, out, f / 2, t + d, l, .05, 'sawtooth', 0, 1600) });
    setTimeout(() => tbSparkle(1.8, .9), 1300);
  }
  function tbSkid(dur = 3) {                                                       // tyre screech: narrow noise that wavers
    const a = audio(); if (!a) return; const out = sndOut(a), t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
    s.buffer = tbNoiseBuf(a); s.loop = true; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 9; l.frequency.value = 7; lg.gain.value = 420; l.connect(lg).connect(f.frequency);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .15); g.gain.setValueAtTime(.07, t + dur - .5); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t); l.start(t); s.stop(t + dur + .05); l.stop(t + dur + .05);
  }
  function tbBed() {                                                               // the arena bed: an electronic beat; set() = intensity
    const a = audio(); if (!a) return null; const out = a.createGain(), fl = a.createBiquadFilter(); out.gain.value = 0; fl.type = 'lowpass'; fl.frequency.value = 900; fl.connect(out).connect(sndOut(a));
    const BPM = 124, st = 60 / BPM / 4, prog = [55, 43.65, 65.41, 49]; let step = 0, next = a.currentTime + .1, lv = .45, alive = true;
    const pad = [0, 1, 2].map(i => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.detune.value = (i - 1) * 9; g.gain.value = .018; o.connect(g).connect(fl); o.start(); return o });
    const tick = () => {
      if (!alive) return; const now = a.currentTime; if (next < now - .5) next = now + .05;
      while (next < now + .2) {
        const s16 = step % 16, bar = Math.floor(step / 16) % 4, root = prog[bar], t = next;
        if (s16 === 0) pad.forEach((o, i) => o.frequency.setTargetAtTime(root * [4, 6, 8][i], t, .08));
        if (!window.ARENA_MUTE) {
          if (s16 % 4 === 0) tbTone(a, fl, 150, t, .22, .5, 'sine', 42);                                   // kick
          if (s16 % 4 === 2) tbHit(a, fl, t, .045, .1 + lv * .08, 'highpass', 7000);                        // hat
          if (s16 % 2 === 0) tbTone(a, fl, root * (s16 % 8 === 6 ? 3 : 2), t, st * 1.7, .1, 'sawtooth', 0, 500 + lv * 900);  // bass
          if (lv > .7 && (s16 === 4 || s16 === 12)) tbHit(a, fl, t, .12, .12, 'bandpass', 1500, .8);       // clap-like snare when it is loud
          if (lv > .8 && s16 % 2 === 1) tbHit(a, fl, t, .03, .05, 'highpass', 9000);
        }
        next += st; step++;
      }
    };
    const iv = setInterval(tick, 50); tick();
    return {
      set(v, r = .5) { lv = Math.max(0, Math.min(1, v)); const t = a.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(.05 + lv * .17, t, r / 3); fl.frequency.setTargetAtTime(700 + lv * 3800, t, r / 3) },
      stop() { alive = false; clearInterval(iv); const t = a.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, .15); setTimeout(() => { pad.forEach(o => { try { o.stop() } catch (e) {} }); try { out.disconnect() } catch (e) {} }, 800) }
    };
  }
  // while turbo ball is on, the shared crowd cheers / «aww» / applause become the synthesized sounds above
    (() => { const c0 = FX.cheer, w0 = FX.aww, a0 = SFX.applause;
      FX.cheer = function (d, v) { if (tbOn()) return tbCheer(d, v); return c0.apply(this, arguments) };
      FX.aww = function () { if (tbOn()) return tbAww(); return w0.apply(this, arguments) };
      SFX.applause = function () { if (tbOn()) return tbSparkle(1.2, .8); return a0.apply(this, arguments) }; })();
  function turboEngine(host, sq, opt = {}) {
    const T3 = THREE, X = 52.5, Z = 34, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const R = new T3.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(opt.lite ? Math.min(devicePixelRatio || 1, 1.25) : Math.min(devicePixelRatio || 1, 1.75)); R.shadowMap.enabled = !opt.lite; R.shadowMap.type = T3.PCFSoftShadowMap;
    R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    host.prepend(R.domElement);
    const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(27, 1, .5, 700);
    const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t };
    scene.background = cnv(4, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#060b1f'); g.addColorStop(.55, '#15244d'); g.addColorStop(.8, '#3a3b6e'); g.addColorStop(1, '#6b5a7a'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
    scene.fog = new T3.Fog(0x15244d, 170, 420);
    scene.add(new T3.HemisphereLight(0xdbe8ff, 0x23401c, .62));
    const sun = new T3.DirectionalLight(0xfff6e8, 1.25); sun.position.set(-35, 95, 45); sun.castShadow = !opt.lite; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 48, bottom: -48, near: 20, far: 260 }); sun.shadow.bias = -.0005; scene.add(sun);
    const fill = new T3.DirectionalLight(0xbcd2ff, .35); fill.position.set(50, 60, -60); scene.add(fill);
    // pitch: mown stripes, grain and real markings
    const PX = 2048 / 105;
    const pitchTex = cnv(2048, 1326, (x, w, h) => {
      for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? '#2f7a2b' : '#388a33'; x.fillRect(i * w / 18, 0, w / 18 + 1, h) }
      for (let i = 0; i < 26000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.035)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
      x.strokeStyle = 'rgba(245,250,245,.85)'; x.lineWidth = 3; const m = v => v * PX, cx = w / 2, cy = h / 2;
      x.strokeRect(2, 2, w - 4, h - 4); x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, h); x.stroke();
      x.beginPath(); x.arc(cx, cy, m(9.15), 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill();
      [0, 1].forEach(s => { const gx = s ? w - 2 : 2, d = s ? -1 : 1;
        x.strokeRect(s ? gx - m(16.5) : gx, cy - m(20.16), m(16.5), m(40.32)); x.strokeRect(s ? gx - m(5.5) : gx, cy - m(9.16), m(5.5), m(18.32));
        x.beginPath(); x.arc(gx + d * m(11), cy, 4, 0, 7); x.fill();
        x.beginPath(); const a = Math.acos(5.5 / 9.15); x.arc(gx + d * m(11), cy, m(9.15), s ? Math.PI - a : -a, s ? Math.PI + a : a); x.stroke();
        [0, h].forEach(yy => { x.beginPath(); x.arc(gx, yy, m(1), 0, 7); x.stroke() }) });
    });
    const pitch = new T3.Mesh(new T3.PlaneGeometry(105, 68), new T3.MeshStandardMaterial({ map: pitchTex, roughness: .95 })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene.add(pitch);
    const apron = new T3.Mesh(new T3.PlaneGeometry(150, 110), new T3.MeshStandardMaterial({ color: 0x2f6f2b, roughness: 1 })); apron.rotation.x = -Math.PI / 2; apron.position.y = -.02; apron.receiveShadow = true; scene.add(apron);
    // goals with nets
    const white = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .2 });
    const netTex = cnv(256, 256, (x, w, h) => { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke() } });
    netTex.wrapS = netTex.wrapT = T3.RepeatWrapping;
    const netMat = new T3.MeshBasicMaterial({ map: netTex, transparent: true, opacity: .75, side: T3.DoubleSide, depthWrite: false });
    const nets = [];
    [-1, 1].forEach(s => {
      const g = new T3.Group(), post = (l, r = .07) => new T3.Mesh(new T3.CylinderGeometry(r, r, l, 12), white);
      const p1 = post(2.44); p1.position.set(0, 1.22, -3.66); const p2 = p1.clone(); p2.position.z = 3.66; const bar = post(7.32); bar.rotation.x = Math.PI / 2; bar.position.set(0, 2.44, 0);
      [p1, p2, bar].forEach(m => { m.castShadow = true; g.add(m) });
      const tex = (w, h) => { const t = netTex.clone(); t.needsUpdate = true; t.repeat.set(w * 2, h * 2); return t };
      const plane = (w, h, tw, th) => new T3.Mesh(new T3.PlaneGeometry(w, h), Object.assign(netMat.clone(), { map: tex(tw, th) }));
      const back = plane(7.32, 2.44, 7.32, 2.44); back.rotation.y = Math.PI / 2; back.position.set(s * 2, 1.22, 0); g.add(back);
      const top = plane(2, 7.32, 2, 7.32); top.rotation.x = Math.PI / 2; top.position.set(s * 1, 2.44, 0); g.add(top);
      [-3.66, 3.66].forEach(zz => { const sd = plane(2, 2.44, 2, 2.44); sd.position.set(s * 1, 1.22, zz); g.add(sd) });
      g.position.x = s * X; scene.add(g); nets.push({ s, back });
    });
    // LED boards
    const adTex = cnv(1024, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#6c4ce6'); g.addColorStop(.5, '#2f6fe0'); g.addColorStop(1, '#6c4ce6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.font = "800 40px 'Baloo Bhaijaan 2', sans-serif"; x.textBaseline = 'middle'; x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.fillText(i % 2 ? '🚀 MAWHIBA' : 'MAWHIBA ★', 20 + i * 256, h / 2 + 2) } });
    adTex.wrapS = T3.RepeatWrapping;
    const board = (len, x0, z0, ry) => { const t = adTex.clone(); t.needsUpdate = true; t.repeat.set(len / 32, 1); const m = new T3.Mesh(new T3.BoxGeometry(len, .9, .15), [0, 0, 0, 0, new T3.MeshBasicMaterial({ map: t }), new T3.MeshBasicMaterial({ map: t })].map(v => v || new T3.MeshStandardMaterial({ color: 0x111827 }))); m.position.set(x0, .45, z0); m.rotation.y = ry; scene.add(m) };
    board(110, 0, -37.5, 0); board(110, 0, 37.5, Math.PI); board(60, -57, 0, Math.PI / 2); board(60, 57, 0, -Math.PI / 2);
    // stands and crowd
    const standMat = new T3.MeshStandardMaterial({ color: 0x2a2f45, roughness: .9 }), seats = [];
    const stand = (len, cx, cz, ry) => {
      const g = new T3.Group();
      for (let k = 0; k < (opt.lite ? 6 : 9); k++) { const s = new T3.Mesh(new T3.BoxGeometry(len, 1.2, 2.4), standMat); s.position.set(0, .6 + k * 1.2, -k * 2.4); s.receiveShadow = true; g.add(s); for (let i = -len / 2 + .6; i < len / 2 - .4; i += opt.lite ? 1.3 : .75) seats.push({ g, x: i + rnd(-.1, .1), y: 1.2 + k * 1.2, z: -k * 2.4 + .3 }) }
      const roof = new T3.Mesh(new T3.BoxGeometry(len + 2, .5, 26), new T3.MeshStandardMaterial({ color: 0x1b1f30 })); roof.position.set(0, 21, -11); g.add(roof);
      g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g); g.updateMatrixWorld(); return g;
    };
    stand(124, 0, -42, 0); stand(80, -63, 0, Math.PI / 2); stand(80, 63, 0, -Math.PI / 2);
    const NC = seats.length, body = new T3.InstancedMesh(new T3.BoxGeometry(.46, .75, .34), new T3.MeshLambertMaterial(), NC), head = new T3.InstancedMesh(new T3.SphereGeometry(.15, 6, 5), new T3.MeshLambertMaterial(), NC);
    const pal = [0xe63946, 0xe63946, 0x2f6fe0, 0x2f6fe0, 0xffffff, 0x1c1c28, 0xffd23f, 0x6bbf59, 0xf2f2f2], skins = [0xf1c9a5, 0xd9a77a, 0xb57a4e, 0x8d5a37, 0xf6d5b5];
    const M4 = new T3.Matrix4(), V3 = new T3.Vector3(), C = new T3.Color(), base = [];
    seats.forEach((s, i) => { V3.set(s.x, s.y + .4, s.z).applyMatrix4(s.g.matrixWorld); base.push(V3.clone()); M4.makeTranslation(V3.x, V3.y, V3.z); body.setMatrixAt(i, M4); M4.makeTranslation(V3.x, V3.y + .55, V3.z); head.setMatrixAt(i, M4); body.setColorAt(i, C.setHex(pal[(Math.random() * pal.length) | 0]).convertSRGBToLinear()); head.setColorAt(i, C.setHex(skins[(Math.random() * skins.length) | 0]).convertSRGBToLinear()) });
    scene.add(body, head);
    // floodlights
    const glow = cnv(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.25, 'rgba(255,250,220,.6)'); g.addColorStop(1, 'rgba(255,250,220,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
    [[-70, -50], [70, -50], [-70, 50], [70, 50]].forEach(([x0, z0]) => {
      const pole = new T3.Mesh(new T3.CylinderGeometry(.5, .8, 46, 8), new T3.MeshStandardMaterial({ color: 0x3a3f55 })); pole.position.set(x0, 23, z0); scene.add(pole);
      const lamp = new T3.Mesh(new T3.BoxGeometry(7, 4, 1), new T3.MeshBasicMaterial({ color: 0xfffbe6 })); lamp.position.set(x0, 46, z0); lamp.lookAt(0, 0, 0); scene.add(lamp);
      const sp = new T3.Sprite(new T3.SpriteMaterial({ map: glow, color: 0xfff6d8, blending: T3.AdditiveBlending, depthWrite: false })); sp.scale.set(26, 26, 1); sp.position.set(x0, 46, z0); scene.add(sp);
    });
    // players
    const kit = { r: { shirt: 0xe63946, shorts: 0xffffff, socks: 0xe63946, gk: 0xffd23f, trim: 0xfdfdfd }, b: { shirt: 0x2f6fe0, shorts: 0x13204a, socks: 0x2f6fe0, gk: 0x22c55e, trim: 0xfdfdfd } };
    const skinC = [0xe9b48a, 0xc98a5e, 0x9b6540, 0xf3c9a3, 0x70452a], hairC = [0x20140e, 0x3b2416, 0x111111, 0x5a3418];
    const mat = c => new T3.MeshStandardMaterial({ color: new T3.Color(c).convertSRGBToLinear(), roughness: .72 }), cyl = (rt, rb, h, m) => { const g = new T3.CylinderGeometry(rt, rb, h, 10); g.translate(0, -h / 2, 0); const o = new T3.Mesh(g, m); o.castShadow = true; return o };
    // faces and kit details, painted on canvases
    const FSKIN = [0xf3bf94, 0xdc9f70, 0xc27e50, 0xa0663d, 0x80502e, 0x603a20, 0xf6c9a2, 0xcf9061, 0xe8ad80];
    const FHAIR = [0x18100b, 0x2a1910, 0x0d0d0d, 0x3f2716, 0x5c3c22, 0x1d1510, 0x8a6236, 0x0f0b09];
    const FSTYLE = ['short', 'fade', 'curly', 'quiff', 'buzz', 'short', 'fade', 'long'];
    const FBOOT = [0x1f8fff, 0xff5a1f, 0x151515, 0xf2f2f2, 0x9be15d, 0xff2d7a, 0xffd23f];
    const FIRIS = ['#4a2c17', '#3b2414', '#5a3a1e', '#2d1a0e', '#6b4a2b', '#3f6e8c', '#5c7a3a', '#3a2516'];
    const FNUM = [1, 2, 5, 4, 3, 6, 8, 10, 7, 9, 11];
    const css = h => '#' + new T3.Color(h).getHexString(), tint = (h, f, a) => { const c = new T3.Color(h); return `rgba(${Math.round(Math.min(255, c.r * 255 * f))},${Math.round(Math.min(255, c.g * 255 * f))},${Math.round(Math.min(255, c.b * 255 * f))},${a == null ? 1 : a})` };
    const faceMemo = new Map(), numMemo = new Map(), soleM = new T3.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .5 });
    let kitMemo = null, shortMemo = null, badgeMemo = null;
    function kitTex(shorts) {                                         // fabric: soft folds, darker side panels, a fine weave (multiplied by the kit colour)
      if (shorts ? shortMemo : kitMemo) return shorts ? shortMemo : kitMemo;
      const tx = cnv(256, 256, (x, w, h) => {
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        if (!shorts) [.25, .75].forEach(u => { const g = x.createLinearGradient(w * (u - .09), 0, w * (u + .09), 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(w * (u - .09), 0, w * .18, h) });
        x.strokeStyle = 'rgba(0,0,0,.06)'; x.lineWidth = 6; for (let i = 0; i < 9; i++) { x.beginPath(); const y0 = 30 + i * 26; x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + 10, w * .6, y0 - 12, w, y0 + 4); x.stroke() }
        x.fillStyle = 'rgba(0,0,0,.045)'; for (let y = 0; y < h; y += 3) x.fillRect(0, y, w, 1);
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      });
      if (shorts) shortMemo = tx; else kitMemo = tx; return tx;
    }
    function refBadge() { if (badgeMemo) return badgeMemo; badgeMemo = cnv(64, 72, (x, w, h) => { x.fillStyle = '#111'; x.beginPath(); x.moveTo(4, 4); x.lineTo(w - 4, 4); x.lineTo(w - 4, h * .6); x.lineTo(w / 2, h - 4); x.lineTo(4, h * .6); x.closePath(); x.fill(); x.strokeStyle = '#f5d50c'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#f5d50c'; x.font = "900 22px Arial"; x.textAlign = 'center'; x.fillText('REF', w / 2, 38) }); return badgeMemo }
    function faceTex(skin, hair, o) {
      const key = [skin, hair, o.beard, o.iris, o.bald].join('|'); if (faceMemo.has(key)) return faceMemo.get(key);
      const tx = cnv(512, 256, (x, w, h) => {
        const cx = 128, ey = 126, blob = (X, Y, rx, ry, col, blur) => { x.save(); x.filter = blur ? `blur(${blur}px)` : 'none'; x.fillStyle = col; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.restore() };
        x.fillStyle = css(skin); x.fillRect(0, 0, w, h);
        let g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, tint(skin, .7)); g.addColorStop(.28, tint(skin, .95)); g.addColorStop(.5, tint(skin, 1.05)); g.addColorStop(.72, tint(skin, .95)); g.addColorStop(1, tint(skin, .7)); x.fillStyle = g; x.fillRect(0, 0, 256, h);
        x.fillStyle = tint(skin, .72); x.fillRect(256, 0, 256, h);
        g = x.createLinearGradient(0, 180, 0, 256); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.6, tint(skin, .55, .45)); g.addColorStop(1, tint(skin, .45, .8)); x.fillStyle = g; x.fillRect(0, 180, 512, 76);
        // forehead light, brow shadow, eye sockets, cheeks
        blob(cx, 96, 52, 22, 'rgba(255,255,255,.08)', 10); blob(cx, 116, 58, 9, tint(skin, .7, .35), 5);
        [-1, 1].forEach(s => { blob(cx + s * 34, ey, 22, 11, tint(skin, .72, .35), 4); blob(cx + s * 44, 155, 20, 14, 'rgba(205,90,70,.13)', 8) });
        // hairline
        if (!o.bald) { x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 92); x.lineTo(cx + 70, 92); x.quadraticCurveTo(cx + 55, 70, cx, 76); x.quadraticCurveTo(cx - 55, 70, cx - 70, 92); x.lineTo(0, 92); x.fill(); x.save(); x.filter = 'blur(3px)'; x.strokeStyle = css(hair); x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 70, 92); x.quadraticCurveTo(cx - 55, 70, cx, 76); x.quadraticCurveTo(cx + 55, 70, cx + 70, 92); x.stroke(); x.restore() }
        else { x.save(); x.globalAlpha = .55; x.fillStyle = css(hair); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 96); x.lineTo(cx + 66, 96); x.quadraticCurveTo(cx, 70, cx - 66, 96); x.lineTo(0, 96); x.fill(); x.restore(); x.fillStyle = tint(hair, 1, .35); for (let j = 0; j < 900; j++) { const px = Math.random() * 512, py = Math.random() * 95; if (Math.abs(px - cx) < 60 && py > 72) continue; x.fillRect(px, py, 1.4, 1.4) } }
        // eyebrows
        x.strokeStyle = css(hair); x.lineCap = 'round';
        [-1, 1].forEach(s => { x.lineWidth = 6; x.beginPath(); x.moveTo(cx + s * 15, 113); x.quadraticCurveTo(cx + s * 34, 104, cx + s * 52, 110); x.stroke(); x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx + s * 13, 115); x.lineTo(cx + s * 20, 112); x.stroke() });
        // eyes: almond, iris, pupil, catch-light, lids
        [-1, 1].forEach(s => {
          const X = cx + s * 34; x.save(); x.beginPath(); x.moveTo(X - 16, ey); x.quadraticCurveTo(X, ey - 10, X + 16, ey); x.quadraticCurveTo(X, ey + 8, X - 16, ey); x.closePath(); x.fillStyle = '#f3ede4'; x.fill(); x.clip();
          blob(X - s * 1, ey + .5, 7, 7, o.iris); blob(X - s * 1, ey + .5, 3, 3, '#0b0807'); blob(X - s * 1 + 2.5, ey - 2, 1.6, 1.6, 'rgba(255,255,255,.95)'); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 17, ey - 10, 34, 5); x.restore();
          x.strokeStyle = 'rgba(25,15,10,.9)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 17, ey + 1); x.quadraticCurveTo(X, ey - 11, X + 17, ey); x.stroke();
          x.strokeStyle = tint(skin, .6, .6); x.lineWidth = 1.4; x.beginPath(); x.moveTo(X - 14, ey + 3); x.quadraticCurveTo(X, ey + 9, X + 14, ey + 2); x.stroke();
          x.strokeStyle = tint(skin, .75, .5); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X - 13, ey - 9); x.quadraticCurveTo(X, ey - 15, X + 14, ey - 8); x.stroke();
        });
        // nose: bridge light, side shade, tip and nostrils
        blob(cx, 138, 5, 16, 'rgba(255,255,255,.12)', 3); blob(cx - 9, 142, 4, 14, tint(skin, .75, .35), 3); blob(cx, 158, 15, 6, tint(skin, .62, .45), 3);
        [-1, 1].forEach(s => blob(cx + s * 7, 157, 4, 2.5, 'rgba(40,20,15,.6)'));
        // mouth: lips and a calm smile
        x.fillStyle = tint(skin, .68, 1); x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx - 6, 171, cx, 174); x.quadraticCurveTo(cx + 6, 171, cx + 17, 178); x.quadraticCurveTo(cx, 180, cx - 17, 178); x.fill();
        x.fillStyle = 'rgba(190,95,85,.55)'; x.beginPath(); x.moveTo(cx - 15, 179); x.quadraticCurveTo(cx, 190, cx + 15, 179); x.quadraticCurveTo(cx, 181, cx - 15, 179); x.fill();
        x.strokeStyle = 'rgba(45,20,15,.75)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(cx - 17, 178); x.quadraticCurveTo(cx, 182, cx + 17, 177); x.stroke();
        blob(cx, 196, 16, 7, tint(skin, .7, .3), 4); blob(cx, 188, 10, 3, 'rgba(255,255,255,.1)', 2);
        // stubble or a beard
        x.save(); x.fillStyle = tint(hair, 1, o.beard ? .5 : .1); for (let j = 0; j < (o.beard ? 2600 : 900); j++) { const a = Math.random() * Math.PI, r = 30 + Math.random() * 42, px = cx + Math.cos(a) * r * 1.15, py = 168 + Math.sin(a) * r * .9; if (py > 166 && !(Math.abs(px - cx) < 15 && py > 171 && py < 186)) x.fillRect(px, py, 1.5, 1.5) } x.restore();
        if (o.beard) { x.strokeStyle = tint(hair, 1, .75); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 16, 170); x.quadraticCurveTo(cx, 164, cx + 16, 170); x.stroke() }
      });
      faceMemo.set(key, tx); return tx;
    }
    function numTex(n, col) {
      const key = n + '|' + col; if (numMemo.has(key)) return numMemo.get(key);
      const tx = cnv(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = "900 92px 'Arial Black', Arial, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeText(String(n), w / 2, h / 2 + 4); x.fillStyle = css(col); x.fillText(String(n), w / 2, h / 2 + 4) });
      numMemo.set(key, tx); return tx;
    }
    function makePlayer(t, gk, i, noNum) {
      const ref = noNum === true, k = ref ? { shirt: 0xf5d50c, shorts: 0x111111, socks: 0x111111, trim: 0x111111 } : kit[t], hi = !opt.lite, seed = i * 7 + (t === 'b' ? 3 : t === 'r' ? 0 : 5);
      const shirt = mat(gk ? k.gk : k.shirt), shorts = mat(gk ? 0x1c1c28 : k.shorts), socks = mat(gk ? 0x1c1c28 : k.socks), trim = mat(gk ? 0x101010 : k.trim); if (hi) { shirt.map = kitTex(); shirt.roughness = .78; shorts.map = kitTex(true) }
      const skinHex = FSKIN[seed % FSKIN.length], hairHex = FHAIR[(seed * 3 + 1) % FHAIR.length], style = FSTYLE[(seed * 5 + 2) % FSTYLE.length];
      const skin = mat(skinHex); skin.emissive = new T3.Color(skinHex).convertSRGBToLinear().multiplyScalar(.08); const _u = 0, hairM = new T3.MeshStandardMaterial({ color: new T3.Color(hairHex).convertSRGBToLinear(), roughness: .9 }), boot = new T3.MeshStandardMaterial({ color: new T3.Color(ref ? 0x111111 : FBOOT[(seed + 2) % FBOOT.length]).convertSRGBToLinear(), roughness: .35, metalness: .15 });
      const glove = mat(t === 'r' ? 0xf5f5f5 : 0xb7f34a), part = (geo, m, x, y, z, sh) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (sh !== false) o.castShadow = true; return o };
      const root = new T3.Group(); root.rotation.order = 'YXZ';
      // hips, shorts and legs
      const pel = new T3.Group(); pel.position.y = .98; root.add(pel);
      const shG = new T3.CylinderGeometry(.185, .2, .27, 14); const shM = part(shG, shorts, 0, -.07, 0); shM.scale.z = .74; pel.add(shM);
      const leg = side => {
        const hip = new T3.Group(); hip.position.set(.1 * side, -.04, 0); pel.add(hip);
        hip.add(cyl(.1, .094, .2, shorts)); const th = cyl(.088, .072, .29, skin); th.position.y = -.17; hip.add(th);
        const kn = new T3.Group(); kn.position.y = -.46; hip.add(kn);
        if (hi) kn.add(part(new T3.SphereGeometry(.068, 10, 8), skin, 0, .01, .012, false));
        const sh = cyl(.072, .05, .42, socks); sh.position.y = -.02; kn.add(sh); if (hi) { const band = part(new T3.TorusGeometry(.071, .011, 5, 14), trim, 0, -.05, 0, false); band.rotation.x = Math.PI / 2; kn.add(band); const sole = part(new T3.BoxGeometry(.1, .018, .25), soleM, 0, -.488, .045, false); kn.add(sole) }
        if (hi) { const cf = part(new T3.SphereGeometry(.07, 10, 8), socks, 0, -.14, -.02); cf.scale.set(1, 1.7, 1.05); kn.add(cf) }
        const bt = part(new T3.SphereGeometry(.07, 12, 8), boot, 0, -.455, .045); bt.scale.set(.95, .62, 1.9); kn.add(bt);
        return { hip, kn };
      };
      const L = leg(1), Rr = leg(-1);
      // upper body: twists against the hips while running
      const up = new T3.Group(); up.position.y = 1.0; root.add(up);
      const torsoG = new T3.LatheGeometry([[.001, -.02], [.165, -.02], [.172, .1], [.2, .28], [.214, .4], [.2, .5], [.13, .57], [.07, .6], [.001, .6]].map(([r, y]) => new T3.Vector2(r, y)), 18);
      const torso = part(torsoG, shirt); torso.scale.z = .64; up.add(torso); torso.scale.x = .94;
      if (hi) { const col = part(new T3.TorusGeometry(.068, .016, 6, 18), trim, 0, .585, 0, false); col.rotation.x = Math.PI / 2; col.scale.y = .8; up.add(col) }
      if (!noNum && hi) { const nm = new T3.Mesh(new T3.PlaneGeometry(.2, .2), new T3.MeshStandardMaterial({ map: numTex(FNUM[i % FNUM.length], k.trim || 0xffffff), transparent: true, roughness: .8, color: 0xfefefe })); nm.position.set(0, .34, -.142); nm.rotation.y = Math.PI; up.add(nm) }
      const arm = side => {
        const s = new T3.Group(); s.position.set(.215 * side, .49, 0); up.add(s);
        if (hi) { const dl = part(new T3.SphereGeometry(.062, 10, 8), shirt, -.012 * side, -.02, 0); dl.scale.set(.9, 1, .85); s.add(dl) }
        const sl = cyl(.07, .064, gk ? .3 : .15, shirt); s.add(sl);
        if (!gk && hi) { const cu = part(new T3.TorusGeometry(.063, .012, 5, 14), trim, 0, -.15, 0, false); cu.rotation.x = Math.PI / 2; s.add(cu) }
        if (!gk) { const ua = cyl(.054, .047, .17, skin); ua.position.y = -.13; s.add(ua) }
        const el = new T3.Group(); el.position.y = -.29; s.add(el);
        el.add(cyl(.047, .038, .25, gk ? shirt : skin));
        const hn = part(new T3.SphereGeometry(.045, 10, 8), gk ? glove : skin, 0, -.29, .005); hn.scale.set(.85, 1.25, .62); el.add(hn);
        return { s, el };
      };
      const AL = arm(1), AR = arm(-1);
      // neck and head
      up.add(cyl(.064, .072, .13, skin).translateY(.69));
      const hd = new T3.Group(); hd.position.y = .68; up.add(hd);
      const look = { beard: (seed % 5) === 1 || (seed % 7) === 3, iris: FIRIS[(seed * 11) % FIRIS.length], bald: style === 'buzz' };
      const head = part(new T3.SphereGeometry(.118, hi ? 30 : 18, hi ? 22 : 14), new T3.MeshStandardMaterial({ map: faceTex(skinHex, hairHex, look), roughness: .62, color: 0xfefefe, emissive: 0xffffff, emissiveMap: faceTex(skinHex, hairHex, look), emissiveIntensity: .08 }), 0, .1, 0); head.scale.set(.9, 1.1, .98); hd.add(head);
      if (hi) {
        [1, -1].forEach(sd => { const e = part(new T3.SphereGeometry(.03, 8, 6), skin, .104 * sd, .095, -.005, false); e.scale.set(.55, 1, .8); hd.add(e) });
        const ns = part(new T3.SphereGeometry(.015, 8, 6), skin, 0, .086, .107, false); ns.scale.set(.75, 1.5, .8); hd.add(ns);
      }
      if (ref && hi) {                                                    // referee: earpiece, badge, watch
        const blk = mat(0x0c0c0c); const ep = part(new T3.SphereGeometry(.022, 8, 6), blk, -.112, .095, .01, false); hd.add(ep);
        const wire = part(new T3.CylinderGeometry(.004, .004, .16, 4), blk, -.1, .0, -.01, false); wire.rotation.z = .3; hd.add(wire);
        const bd = part(new T3.PlaneGeometry(.075, .085), new T3.MeshStandardMaterial({ map: refBadge(), transparent: true, roughness: .6, color: 0xfefefe }), .085, .43, .128, false); bd.rotation.y = .3; up.add(bd);
        const wt = part(new T3.TorusGeometry(.04, .012, 6, 12), blk, 0, -.22, 0, false); wt.rotation.x = Math.PI / 2; AL.el.add(wt);
      }
      // hair
      const cap = (th, sx, y, z, rx) => { const h = part(new T3.SphereGeometry(.124, hi ? 22 : 14, 10, 0, Math.PI * 2, 0, Math.PI * th), hairM, 0, y, z || 0, false); h.scale.set(.92 * sx, 1.1, 1.02 * sx); h.rotation.x = rx || 0; hd.add(h); return h };
      if (style === 'short') cap(.5, 1, .112, -.006, -.32);
      else if (style === 'fade') cap(.36, .98, .118, -.004, -.25);
      else if (style === 'quiff') { cap(.44, .99, .112, -.006, -.3); const q = part(new T3.SphereGeometry(.07, 10, 8), hairM, 0, .215, .045, false); q.scale.set(1.25, .55, 1); hd.add(q) }
      else if (style === 'curly') { cap(.5, 1.03, .114, -.008, -.3); if (hi) for (let j = 0; j < 16; j++) { const a = j / 16 * Math.PI * 2, rr = .065 + (j % 3) * .022; hd.add(part(new T3.SphereGeometry(.034, 7, 5), hairM, Math.cos(a) * rr, .205 + (j % 2) * .015, Math.sin(a) * rr - .01, false)) } }
      else if (style === 'long') { cap(.52, 1.02, .112, -.008, -.34); const bk = part(new T3.SphereGeometry(.11, 12, 8, Math.PI * .6, Math.PI * 1.8), hairM, 0, .06, -.035, false); bk.scale.set(.95, 1.15, .9); hd.add(bk) }
      scene.add(root); return { root, L, R: Rr, AL, AR, up, hd, pel, ph: Math.random() * 6 };
    }
    /* ---------- photo puppets: the teacher's real players, cut into parts that follow the skeleton ---------- */
    const PUPM = {"r1":[166,512,606,315,{"body":[0,0,166,315,0,0,83.0,300],"armL":[168,0,53,256,0,74,33.3,99],"armR":[223,0,39,256,127,74,142.2,99],"thL":[264,0,84,139,0,274,53.0,289],"thR":[350,0,83,139,83,274,113.0,289],"shL":[435,0,84,111,0,401,53.0,406],"shR":[521,0,83,111,83,401,113.0,406]}],"r2":[158,512,573,323,{"body":[0,0,158,323,0,0,79.0,308],"armL":[160,0,45,264,0,74,28.0,99],"armR":[207,0,38,264,120,74,133.8,99],"thL":[247,0,79,135,0,282,49.0,297],"thR":[328,0,80,135,78,282,107.5,297],"shL":[410,0,79,107,0,405,49.0,410],"shR":[491,0,80,107,78,405,107.5,410]}],"r3":[164,512,596,319,{"body":[0,0,164,319,0,0,82.0,304],"armL":[166,0,50,260,0,74,34.2,99],"armR":[218,0,38,260,126,74,139.4,99],"thL":[258,0,85,137,0,278,53.2,293],"thR":[345,0,80,137,84,278,116.2,293],"shL":[427,0,85,109,0,403,53.2,408],"shR":[514,0,80,109,84,403,116.2,408]}],"r4":[156,512,565,318,{"body":[0,0,156,318,0,0,78.0,303],"armL":[158,0,44,259,0,74,27.0,99],"armR":[204,0,37,259,119,74,132.4,99],"thL":[243,0,78,138,0,277,47.5,292],"thR":[323,0,79,138,77,277,107.0,292],"shL":[404,0,78,109,0,403,47.5,408],"shR":[484,0,79,109,77,403,107.0,408]}],"r5":[175,512,641,313,{"body":[0,0,175,313,0,0,87.5,298],"armL":[177,0,54,254,0,74,33.0,99],"armR":[233,0,46,254,129,74,145.0,99],"thL":[281,0,89,140,0,272,55.8,287],"thR":[372,0,87,140,88,272,121.2,287],"shL":[461,0,89,112,0,400,55.8,405],"shR":[552,0,87,112,88,400,121.2,405]}],"r6":[177,512,659,328,{"body":[0,0,177,328,0,0,88.5,313],"armL":[179,0,73,269,0,74,50.2,99],"armR":[254,0,39,269,138,74,150.0,99],"thL":[295,0,89,133,0,287,57.2,302],"thR":[386,0,89,133,88,287,120.2,302],"shL":[477,0,89,104,0,408,57.2,413],"shR":[568,0,89,104,88,408,120.2,413]}],"r7":[185,512,679,318,{"body":[0,0,185,318,0,0,92.5,303],"armL":[187,0,61,259,0,74,38.2,99],"armR":[250,0,47,259,138,74,154.0,99],"thL":[299,0,90,138,0,277,57.2,292],"thR":[391,0,96,138,89,277,122.2,292],"shL":[489,0,90,109,0,403,57.2,408],"shR":[581,0,96,109,89,403,122.2,408]}],"r8":[161,512,593,339,{"body":[0,0,161,339,0,0,80.5,324],"armL":[163,0,54,280,0,74,37.0,99],"armR":[219,0,40,280,121,74,135.7,99],"thL":[261,0,91,128,0,298,62.0,313],"thR":[354,0,71,128,90,298,117.5,313],"shL":[427,0,91,98,0,414,62.0,419],"shR":[520,0,71,98,90,414,117.5,419]}],"r9":[169,512,625,325,{"body":[0,0,169,325,0,0,84.5,310],"armL":[171,0,64,266,0,74,46.2,99],"armR":[237,0,38,266,131,74,145.1,99],"thL":[277,0,93,134,0,284,62.8,299],"thR":[372,0,77,134,92,284,122.8,299],"shL":[451,0,93,106,0,406,62.8,411],"shR":[546,0,77,106,92,406,122.8,411]}],"r10":[176,512,653,330,{"body":[0,0,176,330,0,0,88.0,315],"armL":[178,0,66,271,0,74,46.8,99],"armR":[246,0,43,271,133,74,147.7,99],"thL":[291,0,98,132,0,289,65.2,304],"thR":[391,0,79,132,97,289,130.2,304],"shL":[472,0,98,103,0,409,65.2,414],"shR":[572,0,79,103,97,409,130.2,414]}],"b1":[170,512,631,316,{"body":[0,0,170,316,0,0,85.0,301],"armL":[172,0,65,257,0,74,42.6,99],"armR":[239,0,40,257,130,74,144.2,99],"thL":[281,0,84,139,0,275,52.0,290],"thR":[367,0,87,139,83,275,114.5,290],"shL":[456,0,84,110,0,402,52.0,407],"shR":[542,0,87,110,83,402,114.5,407]}],"b2":[165,512,608,316,{"body":[0,0,165,316,0,0,82.5,301],"armL":[167,0,58,257,0,74,34.8,99],"armR":[227,0,39,257,126,74,143.0,99],"thL":[268,0,83,139,0,275,51.2,290],"thR":[353,0,83,139,82,275,113.8,290],"shL":[438,0,83,110,0,402,51.2,407],"shR":[523,0,83,110,82,402,113.8,407]}],"b3":[163,512,602,313,{"body":[0,0,163,313,0,0,81.5,298],"armL":[165,0,60,254,0,74,39.4,99],"armR":[227,0,37,254,126,74,139.4,99],"thL":[266,0,85,140,0,272,53.0,287],"thR":[353,0,79,140,84,272,115.5,287],"shL":[434,0,85,112,0,400,53.0,405],"shR":[521,0,79,112,84,400,115.5,405]}],"b4":[161,512,597,319,{"body":[0,0,161,319,0,0,80.5,304],"armL":[163,0,59,260,0,74,38.0,99],"armR":[224,0,39,260,122,74,135.4,99],"thL":[265,0,82,137,0,278,50.8,293],"thR":[349,0,80,137,81,278,112.2,293],"shL":[431,0,82,109,0,403,50.8,408],"shR":[515,0,80,109,81,403,112.2,408]}],"b5":[190,512,708,312,{"body":[0,0,190,312,0,0,95.0,297],"armL":[192,0,71,253,0,74,43.2,99],"armR":[265,0,51,253,139,74,156.4,99],"thL":[318,0,96,141,0,271,60.8,286],"thR":[416,0,95,141,95,271,130.8,286],"shL":[513,0,96,112,0,400,60.8,405],"shR":[611,0,95,112,95,400,130.8,405]}],"b6":[183,512,681,344,{"body":[0,0,183,344,0,0,91.5,329],"armL":[185,0,73,285,0,74,52.3,99],"armR":[260,0,43,285,140,74,150.5,99],"thL":[305,0,91,125,0,303,59.5,318],"thR":[398,0,93,125,90,303,121.0,318],"shL":[493,0,91,96,0,416,59.5,421],"shR":[586,0,93,96,90,416,121.0,421]}],"b7":[172,512,639,271,{"body":[0,0,172,271,0,0,86.0,256],"armL":[174,0,65,212,0,74,52.6,99],"armR":[241,0,42,212,130,74,144.2,99],"thL":[285,0,87,160,0,230,61.5,245],"thR":[374,0,86,160,86,230,118.5,245],"shL":[462,0,87,134,0,378,61.5,383],"shR":[551,0,86,134,86,378,118.5,383]}],"b8":[202,512,755,318,{"body":[0,0,202,318,0,0,101.0,303],"armL":[204,0,91,259,0,74,70.3,99],"armR":[297,0,42,259,160,74,174.2,99],"thL":[341,0,116,138,0,277,80.0,292],"thR":[459,0,87,138,115,277,150.0,292],"shL":[548,0,116,109,0,403,80.0,408],"shR":[666,0,87,109,115,403,150.0,408]}],"b9":[186,512,698,306,{"body":[0,0,186,306,0,0,93.0,291],"armL":[188,0,85,247,0,74,66.2,99],"armR":[275,0,39,247,147,74,160.4,99],"thL":[316,0,109,144,0,265,77.8,280],"thR":[427,0,78,144,108,265,139.8,280],"shL":[507,0,109,115,0,397,77.8,402],"shR":[618,0,78,115,108,397,139.8,402]}],"b10":[216,512,806,322,{"body":[0,0,216,322,0,0,108.0,307],"armL":[218,0,94,263,0,74,71.5,99],"armR":[314,0,48,263,168,74,183.6,99],"thL":[364,0,125,136,0,281,89.2,296],"thR":[491,0,92,136,124,281,160.2,296],"shL":[585,0,125,107,0,405,89.2,410],"shR":[712,0,92,107,124,405,160.2,410]}]}, PUP = { on: false, list: [] }, PTL = new T3.TextureLoader(), PSHG = new T3.CircleGeometry(.42, 18);
    const PSHM = new T3.MeshBasicMaterial({ color: 0x0a1a0a, transparent: true, opacity: .32, depthWrite: false });
    function mkPup(p, key) {
      const M = PUPM[key]; if (!M) return null; const [W, H, AW, AH, parts] = M, k = 1.86 / H;
      const tx = PTL.load(`fb/${key}.webp`, () => { pu.ready = true }); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 4;
      const mat = new T3.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .35, side: T3.DoubleSide });
      const root = new T3.Group(), flip = new T3.Group(), lean = new T3.Group(); root.add(flip); flip.add(lean);
      // a part: a quad cut from the atlas, hung from its pivot
      const piece = (n, z) => { const [ax, ay, aw, ah, ox, oy, px, py] = parts[n], g = new T3.PlaneGeometry(aw * k, ah * k), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, (ax + u * aw) / AW, 1 - (ay + (1 - v) * ah) / AH) }
        const m = new T3.Mesh(g, mat); m.position.set((ox + aw / 2 - px) * k, -(oy + ah / 2 - py) * k, 0); const pv = new T3.Group(); pv.position.set((px - W / 2) * k, (H - py) * k, z); pv.add(m); pv.userData.p = [px, py]; return pv };
      const rel = (child, parent) => { const [cx, cy] = child.userData.p, [qx, qy] = parent.userData.p; child.position.set((cx - qx) * k, -(cy - qy) * k, child.position.z - parent.position.z) };
      // the near arm and leg in front of the body, the far ones behind (from the photo: the image-right side is the player's left)
      const body = piece('body', 0), aF = piece('armL', .02), aB = piece('armR', -.02), tF = piece('thL', .015), tB = piece('thR', -.015), sF = piece('shL', .015), sB = piece('shR', -.015);
      rel(sF, tF); rel(sB, tB); tF.add(sF); tB.add(sB);
      rel(aF, body); rel(aB, body); body.add(aF); body.add(aB);
      lean.add(body); lean.add(tF); lean.add(tB);
      const sh = new T3.Mesh(PSHG, PSHM); sh.rotation.x = -Math.PI / 2; sh.scale.set(1, .55, 1); sh.position.y = .02;
      scene.add(root); scene.add(sh);
      const pu = { p, root, flip, lean, body, aF, aB, tF, tB, sF, sB, sh, mat, ready: false, side: 1 }; return pu;
    }
    function pupSync() {
      if (!PUP.on) { PUP.on = true; P.forEach(p => { if ((p.t === 'r' || p.t === 'b') && p.role !== 'gk' && p.role !== 'ref' && p.i >= 1 && p.i <= 10) { const u = mkPup(p, p.t + p.i); if (u) PUP.list.push(u) } }) }
      const cr = cam.matrixWorld.elements;   // the camera's right vector is (cr[0], cr[2])
      for (const u of PUP.list) {
        const p = u.p, m = p.m; if (!u.ready) continue; if (m.root.visible) m.root.visible = false;
        u.root.visible = true; u.root.position.copy(m.root.position); u.root.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
        u.sh.position.set(p.x, .02, p.z);
        // which way he faces on screen: mirror the puppet (with a little hysteresis so it doesn't flicker)
        const fx = Math.sin(p.face), fz = Math.cos(p.face), d = fx * cr[0] + fz * cr[2]; if (d > .15) u.side = 1; else if (d < -.15) u.side = -1; u.flip.scale.x = u.side;
        // the skeleton's angles, turned into the cut-out's swings
        const L = m.L, R = m.R, swF = -(R.hip.rotation.x), swB = -(L.hip.rotation.x);
        u.tF.rotation.z = swF; u.tB.rotation.z = swB; u.sF.rotation.z = -R.kn.rotation.x; u.sB.rotation.z = -L.kn.rotation.x;
        const up = (a) => Math.abs(a.s.rotation.z) > .5 ? Math.abs(a.s.rotation.z) - .14 : 0;   // arms up only when celebrating
        u.aF.rotation.z = -m.AR.s.rotation.x * .55 + up(m.AR) * 1.05; u.aB.rotation.z = -m.AL.s.rotation.x * .55 - up(m.AL) * 1.05;
        const ln = m.root.rotation.x, bank = m.root.rotation.z || 0; u.lean.rotation.z = -ln * (ln > .6 ? 1 : .8); u.root.rotation.z = 0; u.lean.position.y = 0;
        u.body.rotation.z = (m.up ? -m.up.rotation.y * .25 : 0);
        if (ln > .6) { u.lean.position.y = -Math.min(.25, (ln - .6) * .3) }
      }
    }

    /* ---------- rocket-league skin: every player becomes a car, the ball grows ---------- */
    const RLS = { on: false, list: [], big: null, pads: [] };
    // car + ball copied from Mawhiba Test's rocket football (kid/arena.js): same shape and same size
    const rlCol = h => new T3.Color(h).convertSRGBToLinear();
    const rlMat = (c, r = .6, m = 0, o = {}) => new T3.MeshStandardMaterial(Object.assign({ color: rlCol(c), roughness: r, metalness: m }, o));
    const rlTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t };
    const RLW = { wheelG: new T3.CylinderGeometry(.42, .42, .34, 18), wheelM: rlMat('#111318', .8), rimM: rlMat('#d1d5db', .3, .8), glassM2: rlMat('#0b1220', .15, .6), flameG: new T3.ConeGeometry(.28, 1.4, 12) };
    function rlCar(p) {
      const T = T3, c = TEAMS[p.t].c, root = new T.Group(), g = new T.Group(); g.rotation.y = -Math.PI / 2; root.add(g); const body = new T.Group(); g.add(body);
      const bm = rlMat(c, .3, .5), dk = rlMat('#1f2937', .5, .4);
      const ch = new T.Mesh(new T.BoxGeometry(2.4, .5, 1.35), bm); ch.position.y = .62; body.add(ch);
      const nose = new T.Mesh(new T.BoxGeometry(.7, .32, 1.3), bm); nose.position.set(1.25, .52, 0); nose.rotation.z = -.25; body.add(nose);
      const cab = new T.Mesh(new T.BoxGeometry(1.05, .42, 1.1), RLW.glassM2); cab.position.set(-.15, 1.05, 0); body.add(cab);
      const roof = new T.Mesh(new T.BoxGeometry(.9, .08, 1.12), bm); roof.position.set(-.2, 1.28, 0); body.add(roof);
      const sp = new T.Mesh(new T.BoxGeometry(.3, .07, 1.5), dk); sp.position.set(-1.2, 1.18, 0); body.add(sp);
      [-.5, .5].forEach(z => { const st = new T.Mesh(new T.BoxGeometry(.08, .32, .08), dk); st.position.set(-1.15, 1, z); body.add(st) });
      [-.45, .45].forEach(z => { const hl = new T.Mesh(new T.BoxGeometry(.06, .12, .28), new T.MeshBasicMaterial({ color: '#fff8d0' })); hl.position.set(1.52, .6, z); body.add(hl); const tl = new T.Mesh(new T.BoxGeometry(.06, .1, .3), new T.MeshBasicMaterial({ color: '#ff2d2d' })); tl.position.set(-1.21, .7, z); body.add(tl) });
      const n = p.role === 'gk' ? 1 : (p.i % 11) + 1;
      const num = rlTex(128, 128, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.fillStyle = c; x.font = '900 76px Tahoma'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 70) });
      const nm = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: num, transparent: true })); nm.rotation.x = -Math.PI / 2; nm.position.set(-.2, 1.33, 0); body.add(nm);
      const wheels = []; [[.85, .7], [.85, -.7], [-.8, .7], [-.8, -.7]].forEach(([x, z]) => { const w = new T.Group(); w.position.set(x, .42, z); const ty = new T.Mesh(RLW.wheelG, RLW.wheelM); ty.rotation.x = Math.PI / 2; w.add(ty); const rm = new T.Mesh(new T.CylinderGeometry(.22, .22, .36, 10), RLW.rimM); rm.rotation.x = Math.PI / 2; w.add(rm); body.add(w); wheels.push(w) });
      const flame = new T.Mesh(RLW.flameG, new T.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); flame.rotation.z = Math.PI / 2; flame.position.set(-1.9, .7, 0); flame.visible = false; body.add(flame);
      const fl2 = new T.Mesh(RLW.flameG, new T.MeshBasicMaterial({ color: '#4cc9f0', transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false })); fl2.scale.set(.6, .7, .6); fl2.rotation.z = Math.PI / 2; fl2.position.set(-1.7, .7, 0); fl2.visible = false; body.add(fl2);
      if (!opt.lite) root.traverse(o => { if (o.isMesh) o.castShadow = true });
      scene.add(root);
      return { p, root, body, wheels, flame, fl2, kick: -9, lx: p.x, lz: p.z };
    }
    function rlSync(dt) {
      if (!RLS.on) {
        RLS.on = true;
        P.forEach(p => { if (p.role === 'ref') { p.m.root.visible = false; return } if (p.t === 'r' || p.t === 'b') RLS.list.push(rlCar(p)) });
        // the big ball
        const ballTex = rlTex(1024, 512, (x, w, h) => { x.fillStyle = '#c9ced6'; x.fillRect(0, 0, w, h); const r = 34; x.strokeStyle = '#6b7280'; x.lineWidth = 5; for (let row = -1; row < h / (r * 1.5) + 1; row++) for (let c = -1; c < w / (r * 1.73) + 1; c++) { const cx = c * r * 1.732 + (row % 2) * r * .866, cy = row * r * 1.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) } x.closePath(); x.stroke() } x.fillStyle = '#ff8a1f'; x.fillRect(0, h / 2 - 14, w, 28); x.fillStyle = '#ffd08a'; x.fillRect(0, h / 2 - 4, w, 8) });
        RLS.big = new T3.Mesh(new T3.SphereGeometry(1.25, 40, 28), new T3.MeshStandardMaterial({ map: ballTex, roughness: .45, metalness: .35, emissive: rlCol('#ff8a1f'), emissiveIntensity: .08 })); RLS.big.castShadow = !opt.lite; scene.add(RLS.big);
        // boost pads
        [[-40, -27], [40, -27], [-40, 27], [40, 27], [0, -29], [0, 29], [-20, 0], [20, 0]].forEach(([x, z], i) => {
          const pad = new T3.Mesh(new T3.CylinderGeometry(i < 4 ? 1.5 : .9, i < 4 ? 1.7 : 1.05, .12, 24), new T3.MeshBasicMaterial({ color: 0xff7a00, toneMapped: false }));
          pad.position.set(x, .06, z); scene.add(pad);
          const orb = new T3.Mesh(new T3.SphereGeometry(i < 4 ? .55 : .32, 16, 12), new T3.MeshBasicMaterial({ color: 0xffb020, toneMapped: false, transparent: true, opacity: .95, blending: T3.AdditiveBlending, depthWrite: false })); orb.position.set(x, .9, z); scene.add(orb); RLS.pads.push(orb) });
      }
      const t = performance.now() / 1000;
      ball.visible = false;
      if (RLS.big) { RLS.big.position.set(B.x, Math.max(B.y, .22) + 1.03, B.z); RLS.big.quaternion.copy(ball.quaternion) }
      RLS.pads.forEach((o, i) => { o.position.y = .9 + Math.sin(t * 2.4 + i) * .18; o.rotation.y = t })
      for (const u of RLS.list) {
        const p = u.p, m = p.m; if (m.root.visible) m.root.visible = false;
        const fx = Math.sin(p.face), fz = Math.cos(p.face), sp = Math.hypot(p.vx || 0, p.vz || 0);
        // the car's nose sits just behind the ball the player dribbles
        u.root.position.set(p.x - fx * 2.45, 0, p.z - fz * 2.45); u.root.rotation.y = p.face;
        u.wheels.forEach(w => { w.rotation.z -= sp * dt / .42 });
        const boost = sp > 5.2 || (G.phase === 'goal' && sp > 2);
        u.flame.visible = u.fl2.visible = boost; if (boost) { u.flame.scale.set(1, .7 + Math.random() * .9, 1); u.fl2.scale.set(.6, .5 + Math.random() * .5, .6) }
        // kick = a jump with a front flip into the ball
        if (m.R.hip.rotation.x < -.9 && t - u.kick > .9) u.kick = t;
        const ln = m.root.rotation.x, cel = Math.abs(m.AL.s.rotation.z) > .5 || Math.abs(m.AR.s.rotation.z) > .5;
        let y = 0, fl = 0, roll = 0;
        const kk = (t - u.kick) / .75; if (kk >= 0 && kk < 1) { y = Math.sin(kk * Math.PI) * 1.3; fl = -kk * Math.PI * 2 * (sp > 3 ? 1 : .25) }
        if (!(kk >= 0 && kk < 1) && cel) { const c = (t * 1.6 + p.i * .37) % 1; y = Math.max(0, Math.sin(c * Math.PI)) * 1.6; u.body.rotation.y = c * Math.PI * 2 } else u.body.rotation.y = 0;
        if (ln > .6) roll = Math.min(2.6, (ln - .6) * 3.2);            // knocked down = rolled on its side
        else roll = Math.max(-.12, Math.min(.12, ((u.lx - p.x) * fz - (u.lz - p.z) * fx) * 2));
        u.body.position.y = y; u.body.rotation.z = fl; u.body.rotation.x = roll;
        u.lx = p.x; u.lz = p.z;
      }
    }

    /* ---------- turbo ball: arena, cars, effects, sounds ---------- */
    const RL2 = { on: false, cars: [], parts: [], free: [], blast: [], ring: null, ph: 'play', shake: 0, flash: 0, hum: null, sticks: null, sb: [], wh: 0, k: 0 };
    const rlc = h => new T3.Color(h).convertSRGBToLinear();
    const rlTeam = t => (TEAMS[t] || {}).c || '#7c5cff';
    // --- sounds (synthesized, original) ---
    function rlNoise(a, dur) { const n = Math.max(1, Math.round(a.sampleRate * dur)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; return s }
    function rlBonk() {
      const a = audio(); if (!a) return; const t = a.currentTime, out = sndOut(a);
      const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(380 + Math.random() * 90, t); o.frequency.exponentialRampToValueAtTime(120, t + .2);
      g.gain.setValueAtTime(.34, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(out); o.start(t); o.stop(t + .32);
      const n = rlNoise(a, .14), f = a.createBiquadFilter(), g2 = a.createGain(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 1.4;
      g2.gain.setValueAtTime(.22, t); g2.gain.exponentialRampToValueAtTime(.001, t + .14); n.connect(f).connect(g2).connect(out); n.start(t);
    }
    function rlWhoosh(v = .16) {
      const a = audio(); if (!a) return; const t = a.currentTime, n = rlNoise(a, .7), f = a.createBiquadFilter(), g = a.createGain();
      f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2600, t + .45);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + .65);
      n.connect(f).connect(g).connect(sndOut(a)); n.start(t);
    }
    function rlBoom() {
      const a = audio(); if (!a) return; const t = a.currentTime, out = sndOut(a);
      const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(32, t + .9);
      g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(g).connect(out); o.start(t); o.stop(t + 1.2);
      const n = rlNoise(a, 1.4), f = a.createBiquadFilter(), g2 = a.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(160, t + 1.2);
      g2.gain.setValueAtTime(.4, t); g2.gain.exponentialRampToValueAtTime(.001, t + 1.35); n.connect(f).connect(g2).connect(out); n.start(t);
    }
    function rlHorn(v = .5) {
      const a = audio(); if (!a) return; const t = a.currentTime, f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = 1500;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09 * (.5 + v), t + .05); g.gain.setValueAtTime(.09 * (.5 + v), t + .55); g.gain.exponentialRampToValueAtTime(.0001, t + .9);
      [233, 294, 349].forEach(fr => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + .95) });
      f.connect(g).connect(sndOut(a));
    }
    function rlBeeps() {
      const a = audio(); if (!a) return; const t0 = a.currentTime, out = sndOut(a);
      [[0, 620, .16], [.5, 620, .16], [1, 620, .16], [1.5, 930, .5]].forEach(([d, fr, len]) => { const o = a.createOscillator(), g = a.createGain(), t = t0 + d; o.type = 'square'; o.frequency.value = fr;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .01); g.gain.setValueAtTime(.07, t + len - .04); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02) });
    }
    const rlWh = v => sq.rl ? rlHorn(v) : FX.whistle(v);
    function rlHumStart() {
      const a = audio(); if (!a) return null; const f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0;
      const o1 = a.createOscillator(), o2 = a.createOscillator(); o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = 52; o2.frequency.value = 78.5;
      o1.connect(f); o2.connect(f); f.connect(g).connect(sndOut(a)); o1.start(); o2.start();
      return { a, f, g, o1, o2, stop() { try { o1.stop(); o2.stop(); g.disconnect() } catch (e) {} } };
    }
    // --- textures ---
    const rlGlow = cnv(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
    // --- the car (original design) ---
    function rlCar2(p) {
      const T = T3, c = rlTeam(p.t), root = new T.Group(), g = new T.Group(); g.rotation.y = -Math.PI / 2; root.add(g); const body = new T.Group(); g.add(body);
      const paint = new T.MeshStandardMaterial({ color: rlc(c), roughness: .28, metalness: .55 }), dark = new T.MeshStandardMaterial({ color: rlc('#151a2e'), roughness: .5, metalness: .4 });
      const glass = new T.MeshStandardMaterial({ color: rlc('#0d1530'), roughness: .08, metalness: .8, emissive: rlc(c), emissiveIntensity: .12 });
      const shp = new T.Shape(); shp.moveTo(-1.42, .36); shp.lineTo(1.38, .36); shp.quadraticCurveTo(1.66, .4, 1.6, .62); shp.quadraticCurveTo(1.2, .82, .5, .9); shp.quadraticCurveTo(.1, 1.3, -.55, 1.3); shp.quadraticCurveTo(-1.2, 1.26, -1.36, 1.0); shp.quadraticCurveTo(-1.5, .7, -1.42, .36);
      const eg = new T.ExtrudeGeometry(shp, { depth: 1.36, bevelEnabled: true, bevelThickness: .16, bevelSize: .13, bevelSegments: 4, curveSegments: 10 }); eg.translate(0, 0, -.68);
      const ch = new T.Mesh(eg, paint); body.add(ch);
      const win = new T.Mesh(new T.SphereGeometry(.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); win.scale.set(1.25, .62, 1.18); win.position.set(-.3, 1.14, 0); body.add(win); const sideP = new T.Mesh(new T.BoxGeometry(2.3, .16, 1.78), dark); sideP.position.set(0, .4, 0); body.add(sideP);
      const ws = new T.Mesh(new T.BoxGeometry(.5, .05, 1.2), glass); ws.position.set(.38, 1.08, 0); ws.rotation.z = -.7; body.add(ws);
      [-.82, .82].forEach(z => { const st = new T.Mesh(new T.BoxGeometry(2.2, .09, .02), new T.MeshBasicMaterial({ color: 0xffffff })); st.position.set(.05, .56, z); st.rotation.z = .02; body.add(st) });
      const fin = new T.Mesh(new T.BoxGeometry(.42, .06, 1.86), paint); fin.position.set(-1.38, 1.6, 0); fin.rotation.z = .12; body.add(fin); [-.93, .93].forEach(z => { const ep = new T.Mesh(new T.BoxGeometry(.48, .28, .05), dark); ep.position.set(-1.38, 1.5, z); body.add(ep) });
      [-.55, .55].forEach(z => { const s = new T.Mesh(new T.BoxGeometry(.08, .42, .08), dark); s.position.set(-1.25, 1.38, z); body.add(s) });
      const scoop = new T.Mesh(new T.BoxGeometry(.5, .08, .5), dark); scoop.position.set(.75, .82, 0); scoop.rotation.z = -.25; body.add(scoop);
      [-.48, .48].forEach(z => { const hl = new T.Mesh(new T.BoxGeometry(.06, .09, .34), new T.MeshBasicMaterial({ color: 0xf2fbff, toneMapped: false })); hl.position.set(1.52, .52, z); body.add(hl);
        const tl = new T.Mesh(new T.BoxGeometry(.05, .08, .38), new T.MeshBasicMaterial({ color: 0xff2d55, toneMapped: false })); tl.position.set(-1.47, .86, z); body.add(tl) });
      const noz = new T.Mesh(new T.CylinderGeometry(.2, .26, .22, 14), dark); noz.rotation.z = Math.PI / 2; noz.position.set(-1.5, .66, 0); body.add(noz);
      const n = p.role === 'gk' ? 1 : (p.i % 11) + 1;
      const num = cnv(128, 128, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = c; x.font = "900 78px 'Baloo Bhaijaan 2', Tahoma"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 70) });
      const nm = new T.Mesh(new T.PlaneGeometry(.52, .52), new T.MeshBasicMaterial({ map: num, transparent: true })); nm.rotation.x = -Math.PI / 2; nm.position.set(-.38, 1.255, 0); body.add(nm);
      const tyre = new T.MeshStandardMaterial({ color: rlc('#111318'), roughness: .85 }), rim = new T.MeshStandardMaterial({ color: rlc(c), roughness: .3, metalness: .7, emissive: rlc(c), emissiveIntensity: .25 });
      const wheels = []; [[1.0, .82, .44], [1.0, -.82, .44], [-.9, .84, .54], [-.9, -.84, .54]].forEach(([x, z, r]) => { const w = new T.Group(); w.position.set(x, r, z);
        const ty = new T.Mesh(new T.CylinderGeometry(r, r, .46, 22), tyre); ty.rotation.x = Math.PI / 2; w.add(ty); const tr = new T.Mesh(new T.TorusGeometry(r - .02, .05, 6, 22), tyre); tr.position.z = Math.sign(z) * .2; w.add(tr);
        const rm = new T.Mesh(new T.CylinderGeometry(r * .55, r * .55, .48, 5), rim); rm.rotation.x = Math.PI / 2; w.add(rm); body.add(w); wheels.push(w) });
      const ug = new T.Mesh(new T.PlaneGeometry(3.4, 2.1), new T.MeshBasicMaterial({ map: rlGlow, color: rlc(c), transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); ug.rotation.x = -Math.PI / 2; ug.position.y = .04; body.add(ug);
      const flameG = new T.ConeGeometry(.24, 1.5, 12);
      const flame = new T.Mesh(flameG, new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); flame.rotation.z = Math.PI / 2; flame.position.set(-2.25, .66, 0); flame.visible = false; body.add(flame);
      const fl2 = new T.Mesh(flameG, new T.MeshBasicMaterial({ color: rlc(c), transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); fl2.scale.set(1.7, 1.2, 1.7); fl2.rotation.z = Math.PI / 2; fl2.position.set(-2.3, .66, 0); fl2.visible = false; body.add(fl2);
      if (!opt.lite) root.traverse(o => { if (o.isMesh && o !== ug && o !== flame && o !== fl2) o.castShadow = true });
      root.scale.setScalar(1.35); scene.add(root);
      return { p, root, body, wheels, flame, fl2, kick: -9, lx: p.x, lz: p.z, boost: false, air: 0 };
    }
    // --- the arena ---
    function rlArena() {
      const T = T3, lite = !!opt.lite, cr = rlTeam('r'), cb = rlTeam('b');
      scene.background = cnv(4, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05030f'); g.addColorStop(.5, '#1a1240'); g.addColorStop(.85, '#3b1f5e'); g.addColorStop(1, '#5a2a6e'); x.fillStyle = g; x.fillRect(0, 0, w, h) });
      scene.fog.color.set(0x140f2e);
      const mix = (h, a) => { const c = new T.Color(h); return `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${a})` };
      pitch.material.map = cnv(2048, 1326, (x, w, h) => {
        x.fillStyle = '#16193a'; x.fillRect(0, 0, w, h);
        let g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, mix(cr, .34)); g.addColorStop(.48, mix(cr, .06)); g.addColorStop(.52, mix(cb, .06)); g.addColorStop(1, mix(cb, .34)); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; const r = 30;
        for (let row = -1; row < h / (r * 1.5) + 1; row++) for (let c = -1; c < w / (r * 1.73) + 1; c++) { const cx = c * r * 1.732 + (row % 2) * r * .866, cy = row * r * 1.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) } x.closePath(); x.stroke() }
        const neon = (col, lw, f) => { x.save(); x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 18; x.lineWidth = lw; f(); x.restore() };
        neon('rgba(255,255,255,.85)', 6, () => { x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 190, 0, 7); x.stroke() });
        neon(cr, 8, () => { x.strokeRect(6, 6, w / 2 - 6, h - 12); x.beginPath(); x.roundRect ? x.roundRect(-40, h / 2 - 230, 300, 460, 60) : x.rect(-40, h / 2 - 230, 300, 460); x.stroke() });
        neon(cb, 8, () => { x.strokeRect(w / 2, 6, w / 2 - 6, h - 12); x.beginPath(); x.roundRect ? x.roundRect(w - 260, h / 2 - 230, 300, 460, 60) : x.rect(w - 260, h / 2 - 230, 300, 460); x.stroke() });
        x.fillStyle = 'rgba(255,255,255,.10)'; x.font = "800 110px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MAWHIBA', w / 2, h / 2 + 6);
      });
      pitch.material.roughness = .5; pitch.material.metalness = .2; pitch.material.needsUpdate = true;
      apron.material.color.set(0x0b0c1e);
      standMat.color.set(0x1b1736);
      // glass walls with neon tops, and curved ramps along the long sides
      const glassM = new T.MeshStandardMaterial({ color: 0xa9b8ff, transparent: true, opacity: .1, roughness: .05, metalness: .2, depthWrite: false, side: T.DoubleSide });
      const neonM = c => new T.MeshBasicMaterial({ color: rlc(c), toneMapped: false });
      const box = (sx, sy, sz, m, x0, y0, z0) => { const o = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); o.position.set(x0, y0, z0); scene.add(o); return o };
      const W = 37, L = X + 1.8, HW = 6.2;
      [-1, 1].forEach(s => {
        box(2 * L, 6, .2, glassM, 0, 3, s * W);
        box(L, .22, .3, neonM(cr), -L / 2, 6, s * W); box(L, .22, .3, neonM(cb), L / 2, 6, s * W);
        const rg = new T.CylinderGeometry(3, 3, 2 * L, 18, 1, true, Math.PI * 1.5, Math.PI / 2); rg.rotateZ(Math.PI / 2);
        const ramp = new T.Mesh(rg, new T.MeshStandardMaterial({ color: 0x1e2148, roughness: .45, metalness: .25, side: T.DoubleSide })); ramp.position.set(0, 3, s * (W - 3)); if (s < 0) ramp.rotation.y = Math.PI; ramp.receiveShadow = !lite; scene.add(ramp);
        box(2 * L, .08, .12, neonM('#ffffff'), 0, .05, s * (W - 3.05)).material.color.multiplyScalar(.6);
      });
      [-1, 1].forEach(s => { const col = s < 0 ? cr : cb, len = W - HW;
        [-1, 1].forEach(k => { box(.2, 6, len, glassM, s * L, 3, k * (HW + len / 2)); box(.3, .22, len, neonM(col), s * L, 6, k * (HW + len / 2)) });
        box(.2, 2, 2 * HW, glassM, s * L, 5, 0); box(.3, .22, 2 * HW, neonM(col), s * L, 6, 0);
      });
      // goals: bigger for the big ball, glowing frames, team-coloured nets
      nets.forEach(nt => { const g = nt.back.parent, t = nt.s < 0 ? 'r' : 'b', c = rlc(rlTeam(t)); g.scale.setScalar(1.6);
        const m = new T.MeshBasicMaterial({ color: c, toneMapped: false }), tube = (l, r) => new T.Mesh(new T.CylinderGeometry(r, r, l, 10), m);
        [-3.66, 3.66].forEach(z => { const p1 = tube(2.5, .11); p1.position.set(0, 1.25, z); g.add(p1) }); const bar = tube(7.5, .11); bar.rotation.x = Math.PI / 2; bar.position.set(0, 2.47, 0); g.add(bar);
        g.traverse(o => { if (o.material && o.material.map && o.material.transparent && o.material !== m) { o.material.color = c.clone(); o.material.opacity = .55 } });
        const fl = new T.Mesh(new T.PlaneGeometry(2, 7.32), new T.MeshBasicMaterial({ map: rlGlow, color: c, transparent: true, opacity: .6, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); fl.rotation.x = -Math.PI / 2; fl.position.set(nt.s * 1, .03, 0); g.add(fl);
      });
      // crowd: team colours by side, and glow sticks
      const C2 = new T.Color(), pr = [0xff4d5e, 0xe63946, 0xff7a85, 0xffffff, 0x241c3d], pb = [0x3d8bff, 0x2f6fe0, 0x7fb2ff, 0xffffff, 0x1c2440];
      for (let i = 0; i < NC; i++) { const side = base[i].x < 0 ? pr : pb; body.setColorAt(i, C2.setHex(side[(Math.random() * side.length) | 0]).convertSRGBToLinear()) }
      if (body.instanceColor) body.instanceColor.needsUpdate = true;
      const every = lite ? 4 : 2; for (let i = 0; i < NC; i += every) RL2.sb.push(i);
      const st = new T.InstancedMesh(new T.CylinderGeometry(.045, .045, .75, 5), new T.MeshBasicMaterial({ toneMapped: false }), RL2.sb.length);
      RL2.sb.forEach((i, k) => st.setColorAt(k, C2.set(k % 5 === 0 ? '#ffe14d' : base[i].x < 0 ? cr : cb).convertSRGBToLinear()));
      st.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(st); RL2.sticks = st;
      // particles (boost trails and goal blasts)
      for (let i = 0; i < (lite ? 50 : 120); i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: rlGlow, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.visible = false; scene.add(sp); RL2.free.push(sp) }
      const ring = new T.Mesh(new T.RingGeometry(.8, 1, 64), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); ring.visible = false; scene.add(ring); RL2.ring = { m: ring, t: 9 };
    }
    function rlPart(x, y, z, vx, vy, vz, col, life, size, grav) {
      const sp = RL2.free.pop(); if (!sp) return; sp.visible = true; sp.position.set(x, y, z); sp.material.color.copy(col); sp.material.opacity = 1; sp.scale.setScalar(size);
      RL2.parts.push({ sp, vx, vy, vz, life, max: life, size, grav });
    }
    function rlBlast(t) {
      const gx = oppGoalX(t), c = rlc(rlTeam(t)), w = new T3.Color(0xffffff), y = Math.max(B.y, .4) + 1.2;
      for (let i = 0; i < (opt.lite ? 34 : 80); i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2, s = rnd(9, 26); rlPart(gx, y, B.z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + 3, Math.sin(a) * Math.cos(e) * s, i % 4 ? c : w, rnd(.9, 1.6), rnd(1.2, 2.6), 14) }
      const r = RL2.ring; r.m.visible = true; r.t = 0; r.m.position.set(gx, .2, B.z); r.m.rotation.set(-Math.PI / 2, 0, 0); r.m.material.color.copy(c);
      RL2.shake = 1.3; RL2.flash = .9; rlBoom();
      /* Rocket-League style goal explosion: a dome of light, the ball blown to pieces, cars thrown away from the goal, a moment of slow motion */
      if (!RL2.shock) { const mk = (o, add) => { const m = new T3.Mesh(new T3.SphereGeometry(1, 40, 24), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: add ? T3.AdditiveBlending : T3.NormalBlending, depthWrite: false, toneMapped: false, side: T3.DoubleSide })); m.visible = false; scene.add(m); return m }; RL2.shock = { a: mk(0, 1), b: mk(0, 1), t: 9 } }
      const sh = RL2.shock; sh.t = 0; [sh.a, sh.b].forEach(m => { m.visible = true; m.position.set(gx, .5, B.z) }); sh.a.material.color.copy(c); sh.b.material.color.set(0xffffff);
      for (let i = 0; i < (opt.lite ? 6 : 14); i++) rlPart(gx + rnd(-1, 1), y + rnd(-1, 1), B.z + rnd(-1, 1), rnd(-2, 2), rnd(0, 3), rnd(-2, 2), i % 2 ? w : c, rnd(.35, .6), rnd(9, 16), 0);
      for (let i = 0; i < (opt.lite ? 10 : 24); i++) { const a = Math.random() * Math.PI * 2, s = rnd(6, 16); rlPart(gx, y, B.z, Math.cos(a) * s, rnd(4, 14), Math.sin(a) * s, TBF.smoke, rnd(1.2, 2), rnd(2.5, 4.5), 4) }
      if (RLS.big) { RLS.big.visible = false; RL2.ballGone = true }
      const now0 = performance.now() / 1000;
      RL2.cars.forEach(u => { const p = u.p, dx = p.x - gx, dz = p.z - B.z, d = Math.hypot(dx, dz) || 1; if (d > 30) return; const k = 1 - d / 30; u.blow = { vx: dx / d * (10 + 22 * k), vz: dz / d * (10 + 22 * k), vy: 7 + 15 * k, ox: 0, oz: 0, y: 0, a: 0, ax: rnd(-1, 1) * (5 + 6 * k), az: rnd(-1, 1) * (5 + 6 * k), rx: 0, rz: 0, t0: now0 } });
      G.ts = .28; setTimeout(() => { if (G.phase === 'goal') G.ts = 1 }, 1100);
    }
    const TBF = { D: 1.0, T: Math.PI * 2, ax: new T3.Vector3(), q: new T3.Quaternion(), e: new T3.Euler(), v: new T3.Vector3(), c: new T3.Vector3(0, .72, 0), Y: new T3.Vector3(0, 1, 0), pv: new T3.Vector3(.98, 0, 0), w: new T3.Vector3(), smoke: new T3.Color(0x9aa1b2) };
    function rlSync2(dt) {
      const t = performance.now() / 1000;
      if (!RL2.on) {
        RL2.on = true; RLS.on = true;
        P.forEach(p => { if (p.role === 'ref') { p.m.root.visible = false; return } if (p.t === 'r' || p.t === 'b') RL2.cars.push(rlCar2(p)) });
        const ballTex = cnv(1024, 512, (x, w, h) => { x.fillStyle = '#d7dce6'; x.fillRect(0, 0, w, h); const r = 36; x.strokeStyle = '#5b6478'; x.lineWidth = 6; for (let row = -1; row < h / (r * 1.5) + 1; row++) for (let c = -1; c < w / (r * 1.73) + 1; c++) { const cx = c * r * 1.732 + (row % 2) * r * .866, cy = row * r * 1.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) } x.closePath(); x.stroke() } x.fillStyle = '#20e3ff'; x.fillRect(0, h / 2 - 12, w, 24); x.fillStyle = '#e8fdff'; x.fillRect(0, h / 2 - 3, w, 6) });
        RLS.big = new T3.Mesh(new T3.SphereGeometry(1.25, 40, 28), new T3.MeshStandardMaterial({ map: ballTex, roughness: .35, metalness: .45, emissive: rlc('#20e3ff'), emissiveIntensity: .1 })); RLS.big.castShadow = !opt.lite; scene.add(RLS.big);
        [[-40, -27], [40, -27], [-40, 27], [40, 27], [0, -29], [0, 29], [-20, 0], [20, 0]].forEach(([x, z], i) => {
          const pad = new T3.Mesh(new T3.CylinderGeometry(i < 4 ? 1.5 : .9, i < 4 ? 1.7 : 1.05, .12, 24), new T3.MeshBasicMaterial({ color: 0xff9a1f, toneMapped: false })); pad.position.set(x, .06, z); scene.add(pad);
          const orb = new T3.Mesh(new T3.SphereGeometry(i < 4 ? .55 : .32, 16, 12), new T3.MeshBasicMaterial({ color: 0xffc040, toneMapped: false, transparent: true, opacity: .95, blending: T3.AdditiveBlending, depthWrite: false })); orb.position.set(x, .9, z); scene.add(orb); RLS.pads.push(orb) });
        rlArena(); RL2.hum = rlHumStart();
      }
      ball.visible = false;
      if (RLS.big) { RLS.big.position.set(B.x, Math.max(B.y, .22) + 1.03, B.z); RLS.big.quaternion.copy(ball.quaternion) }
      RLS.pads.forEach((o, i) => { o.position.y = .9 + Math.sin(t * 2.4 + i) * .18; o.rotation.y = t });
      const ph = G.phase; if (ph === 'goal' && RL2.ph !== 'goal') rlBlast(G.cel ? G.cel.t : G.lastGoal || 'r');
      if (RL2.shock && RL2.shock.t < 2) { const sh = RL2.shock; sh.t += dt; const u = Math.min(1, sh.t / 1.1), e = 1 - Math.pow(1 - u, 3); sh.a.scale.setScalar(1 + e * 19); sh.a.material.opacity = .55 * (1 - u); sh.b.scale.setScalar(1 + Math.min(1, sh.t / .35) * 7); sh.b.material.opacity = Math.max(0, .9 * (1 - sh.t / .35)); if (u >= 1) { sh.a.visible = sh.b.visible = false; sh.t = 9 } }
      if (RL2.ballGone && ph !== 'goal' && RLS.big) { RL2.ballGone = false; RLS.big.visible = true }
      if (ph === 'shot' && RL2.ph !== 'shot' && G.attack && G.attack.p) { const sc = RL2.cars.find(c => c.p === G.attack.p); if (sc) { RL2.sc = sc; RL2.d0 = t; RL2.cut = true; sc.kick = t; sc.big = 1; sc.ft = 's'; sc.fs = Math.random() < .5 ? -1 : 1; rlWhoosh(.14) } }
      if (ph === 'goal' && RL2.ph !== 'goal') RL2.gT = t; if (ph !== 'shot' && ph !== 'goal') RL2.sc = null; RL2.ph = ph;
      let spSum = 0, nb = 0;
      for (const u of RL2.cars) {
        const p = u.p, m = p.m; if (m.root.visible) m.root.visible = false;
        const fx = Math.sin(p.face), fz = Math.cos(p.face), sp = Math.hypot(p.vx || 0, p.vz || 0); spSum += sp;
        const cx = p.x - fx * 2.95, cz = p.z - fz * 2.95; u.root.position.set(cx, 0, cz); u.root.rotation.y = p.face;
        if (u.blow) { const b = u.blow, bd = dt * (G.ts || 1); b.vy -= 24 * bd; b.ox += b.vx * bd; b.oz += b.vz * bd; b.y += b.vy * bd; b.vx *= 1 - bd * .9; b.vz *= 1 - bd * .9;
          if (b.y <= 0) { b.y = 0; if (b.vy < -4) { b.vy = -b.vy * .35; b.vx *= .6; b.vz *= .6 } else b.vy = 0 }
          if (b.y > 0) { b.rx += b.ax * bd; b.rz += b.az * bd } else { const T2 = Math.PI * 2; b.rx += (Math.round(b.rx / T2) * T2 - b.rx) * Math.min(1, bd * 8); b.rz += (Math.round(b.rz / T2) * T2 - b.rz) * Math.min(1, bd * 8) }
          u.root.position.x = clamp(cx + b.ox, -X + 1, X - 1); u.root.position.z = clamp(cz + b.oz, -33, 33); u.root.position.y = b.y; u.root.rotation.x = b.rx; u.root.rotation.z = b.rz;
          if (ph !== 'goal') { u.blow = null; u.root.position.y = 0; u.root.rotation.x = u.root.rotation.z = 0 } }
        u.wheels.forEach(w => { w.rotation.z -= sp * dt / .46 });
        const boost = sp > 5.2 || (ph === 'goal' && sp > 2) || (ph === 'shot' && G.attack && G.attack.p === p); if (boost) nb++;
        if (boost && !u.boost && t - RL2.wh > .7) { RL2.wh = t; rlWhoosh(.12) } u.boost = boost;
        u.flame.visible = u.fl2.visible = boost; if (boost) { u.flame.scale.set(1, .7 + Math.random() * .9, 1); u.fl2.scale.set(1.7, .9 + Math.random() * .7, 1.7) }
        if ((boost || u.air > 1) && Math.random() < (opt.lite ? .35 : .9)) { u.root.updateMatrixWorld(true); TBF.w.set(-2.2, .7, 0); u.body.localToWorld(TBF.w); u.tc = u.tc || rlc(rlTeam(p.t)); rlPart(TBF.w.x, TBF.w.y, TBF.w.z, rnd(-.3, .3), rnd(-.1, .3), rnd(-.3, .3), Math.random() < .3 ? TBF.trail || (TBF.trail = new T3.Color(0xffffff)) : u.tc, rnd(.35, .6), rnd(.5, .9), 0) }
        // a kick = a jump, then a dodge flip toward the ball (front, diagonal or side): one turn round the car's middle, back on the wheels
        if (m.R.hip.rotation.x < -.9 && t - u.kick > (u.big ? 2.4 : 1.1) && !(u === RL2.sc && ph === 'goal')) { u.kick = t; u.big = 0; const r = Math.random(); u.ft = sp < 1 || r < .5 ? 'f' : r < .8 ? 'd' : 's'; u.fs = Math.random() < .5 ? -1 : 1; if (t - (RL2.fw || 0) > .25) { RL2.fw = t; rlWhoosh(.07) } }
        const ln = m.root.rotation.x, cel = Math.abs(m.AL.s.rotation.z) > .5 || Math.abs(m.AR.s.rotation.z) > .5;
        let y = 0, pit = 0, roll = 0, ang = 0, dx = 0, dz = 0, sq2 = 0; TBF.ax.set(0, 0, -1);
        const kk = (t - u.kick) / (u.big ? 2 : TBF.D), fly = kk >= 0 && kk < 1;
        if (fly) {
          y = 4 * (u.big ? 3.6 : 1.6) * kk * (1 - kk);                                                     // one jump arc
          if (kk < .2) pit = kk / .2 * .16;                                                // first jump: the nose lifts a little
          else { const a = Math.min(1, (kk - .2) / .58), e = a < .5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2; ang = e * TBF.T; pit = .16 * (1 - a);
            if (u.ft === 's') TBF.ax.set(u.fs, 0, 0); else if (u.ft === 'd') TBF.ax.set(u.fs * .72, 0, -.7).normalize();
            const push = Math.sin(Math.min(1, (kk - .2) / .75) * Math.PI) * 1.4; dx = push * -TBF.ax.z; dz = push * TBF.ax.x }
        } else if (kk >= 1 && kk < 1.3) sq2 = Math.sin((kk - 1) / .3 * Math.PI) * .09;      // landing: the suspension squashes
        // aerial: jump with the nose up to meet a high ball, boost, maybe an air roll, then wheels down before landing
        const bh = Math.max(B.y, .22) + 1.03, nx = cx + fx * 2.1, nz = cz + fz * 2.1, near = Math.hypot(B.x - nx, B.z - nz);
        const wantAir = B.fl && bh > 2.4 && near < 8.5 && !fly ? Math.min(bh - 1.4, 9) : 0;
        u.air += (wantAir - u.air) * Math.min(1, dt * (wantAir > u.air ? 5 : 3)); u.ar = u.ar || 0;
        if (u.air > .3) { y = Math.max(y, u.air); pit = Math.max(pit, Math.min(.85, .2 + u.air * .12) * Math.min(1, wantAir ? 1 : u.air / 2)); u.flame.visible = u.fl2.visible = !!wantAir || u.air > 1.2 }
        if (wantAir && u.air > 1.6 && p.i % 2) u.ar += dt * 2.6; else { const k = Math.round(u.ar / TBF.T) * TBF.T; u.ar += (k - u.ar) * Math.min(1, dt * 5); if (Math.abs(k - u.ar) < .01) u.ar = 0 }
        // goal party: jumps with backflips and barrel rolls
        if (!fly && cel && u.air < .3 && u !== RL2.sc) { const cc = t * .8 + p.i * .37, c = cc % 1, n = Math.floor(cc) + p.i, e = Math.max(0, Math.min(1, (c - .12) / .7)), ee = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
          y = 4 * 1.9 * c * (1 - c); ang = ee * TBF.T; if (n % 3 === 0) TBF.ax.set(0, 0, 1); else TBF.ax.set(n % 3 === 1 ? 1 : -1, 0, 0); if (c > .92) sq2 = Math.sin((c - .92) / .08 * Math.PI) * .07 }
        if (ln > .6) roll = Math.min(2.6, (ln - .6) * 3.2);
        else roll = Math.max(-.12, Math.min(.12, ((u.lx - p.x) * fz - (u.lz - p.z) * fx) * 2));
        if (p.trk) { const q = p.trk; y = q.y / 1.35; pit = q.pit; roll = q.roll; ang = q.ang; TBF.ax.set(0, 0, -1); u.ar = 0; dx = dz = 0; sq2 = 0; u.kick = -9; u.air = 0; u.flame.visible = u.fl2.visible = !!q.boost; if (q.boost) { u.flame.scale.set(1, .8 + Math.random() * .9, 1); u.fl2.scale.set(1.7, 1 + Math.random() * .7, 1.7) } }
        TBF.e.set(roll + u.ar, 0, pit, 'ZYX'); u.body.quaternion.setFromEuler(TBF.e); if (ang) { TBF.q.setFromAxisAngle(TBF.ax, ang); u.body.quaternion.multiply(TBF.q) }
        TBF.v.copy(TBF.c).applyQuaternion(u.body.quaternion);                             // spin round the car's middle, not its wheels
        u.body.position.set(TBF.c.x - TBF.v.x + dx, TBF.c.y - TBF.v.y + y - sq2 * .5, TBF.c.z - TBF.v.z + dz); u.body.scale.set(1 + sq2 * .4, 1 - sq2, 1 + sq2 * .4);
        // donuts: spin round the front axle, rear sliding out, tyre smoke and a screech
        if (u === RL2.sc && ph === 'goal' && !fly && RL2.gT && t - RL2.gT > .45) { const k = t - RL2.gT - .45, w = Math.min(1, k / .6) * 6.2;
          u.dn = (u.dn || 0) + w * Math.min(.05, Math.max(.001, t - (u.dt0 || t))); TBF.e.set(.07, 0, 0, 'ZYX'); u.body.quaternion.setFromAxisAngle(TBF.Y, u.dn).multiply(TBF.q.setFromEuler(TBF.e));
          TBF.v.copy(TBF.pv).applyQuaternion(u.body.quaternion); u.body.position.set(TBF.pv.x - TBF.v.x, TBF.pv.y - TBF.v.y, TBF.pv.z - TBF.v.z); u.body.scale.set(1, 1, 1);
          if (!u.skid) { u.skid = 1; try { tbSkid(3.2) } catch (e) {} }
          u.root.updateMatrixWorld(true); for (const zz of [.8, -.8]) if (Math.random() < (opt.lite ? .3 : .75)) { TBF.w.set(-.92, .2, zz); u.body.localToWorld(TBF.w); rlPart(TBF.w.x, TBF.w.y + .3, TBF.w.z, rnd(-.7, .7), rnd(.6, 1.5), rnd(-.7, .7), TBF.smoke, rnd(.8, 1.4), rnd(1.6, 2.8), -1.1) } }
        else { u.dn = 0; u.skid = 0 } u.dt0 = t;
        u.lx = p.x; u.lz = p.z;
        // boost trail
        if (u.flame.visible && Math.random() < (opt.lite ? .35 : .8)) { const c = rlc(rlTeam(p.t)); rlPart(cx - fx * 2.9 + rnd(-.2, .2), y * 1.35 + .9, cz - fz * 2.9 + rnd(-.2, .2), -fx * 2 + rnd(-.6, .6), rnd(0, .8), -fz * 2 + rnd(-.6, .6), Math.random() < .5 ? c : new T3.Color(0xffc060), rnd(.35, .6), rnd(.9, 1.5), 0) }
      }
      if (RL2.sc && (ph === 'shot' || ph === 'goal')) { const s0 = RL2.sc.root.position; for (const u of RL2.cars) { if (u === RL2.sc) continue; const q = u.root.position, dx = q.x - s0.x, dz = q.z - s0.z, d = Math.hypot(dx, dz) || .01; if (d < 7.5) { const k = (7.5 - d) / d; q.x += dx * k; q.z += dz * k } } }
      // particles and the shock ring
      for (let i = RL2.parts.length - 1; i >= 0; i--) { const q = RL2.parts[i]; q.life -= dt; if (q.life <= 0) { q.sp.visible = false; RL2.free.push(q.sp); RL2.parts.splice(i, 1); continue }
        q.vy -= q.grav * dt; q.sp.position.x += q.vx * dt; q.sp.position.y = Math.max(.1, q.sp.position.y + q.vy * dt); q.sp.position.z += q.vz * dt; const k = q.life / q.max; q.sp.material.opacity = k; q.sp.scale.setScalar(q.size * (.4 + k * .6)) }
      const r = RL2.ring; if (r && r.t < 1.2) { r.t += dt; const k = r.t / 1.2; r.m.scale.setScalar(2 + k * 34); r.m.material.opacity = (1 - k) * .9; if (k >= 1) r.m.visible = false }
      if (RL2.flash > 0) { RL2.flash = Math.max(0, RL2.flash - dt * 1.6); R.toneMappingExposure = .92 + RL2.flash * .9 }
      // crowd glow sticks
      const st = RL2.sticks; if (st && (!opt.lite || (RL2.k = (RL2.k + 1) % 3) === 0)) { const loud = ph === 'goal' || ph === 'end' ? 1 : ph === 'shot' ? .7 : .25, O = RL2.o || (RL2.o = new T3.Object3D());
        RL2.sb.forEach((i, k) => { const b0 = base[i], j = Math.max(0, Math.sin(t * (6 + (i % 7)) + i)) * .35 * loud; O.position.set(b0.x, b0.y + 1.25 + j, b0.z); O.rotation.set(0, 0, Math.sin(t * (2.5 + loud * 4) + i * .7) * (.25 + loud * .5)); O.updateMatrix(); st.setMatrixAt(k, O.matrix) }); st.instanceMatrix.needsUpdate = true }
      // engine hum follows the action
      const h = RL2.hum; if (h) { const tt = h.a.currentTime, v = window.KMUTE || G.phase === 'end' ? 0 : .012 + Math.min(.03, nb * .008), f0 = 46 + spSum / Math.max(1, RL2.cars.length) * 4 + nb * 3; h.g.gain.setTargetAtTime(v, tt, .25); h.o1.frequency.setTargetAtTime(f0, tt, .3); h.o2.frequency.setTargetAtTime(f0 * 1.51, tt, .3); h.f.frequency.setTargetAtTime(260 + nb * 60, tt, .3) }
    }
    const FORM = sq.rl ? [['df', .16, -6], ['fw', .42, 6]] : [['gk', .015, 0], ['df', .2, -22], ['df', .18, -8], ['df', .18, 8], ['df', .2, 22], ['md', .44, -21], ['md', .42, -7], ['md', .42, 7], ['md', .44, 21], ['fw', .66, -7], ['fw', .66, 7]];
    const P = [];
    ['r', 'b'].forEach(t => FORM.forEach(([role, u, z], i) => { const dir = t === 'r' ? 1 : -1, hx = -dir * X + dir * u * 105; const m = makePlayer(t, role === 'gk', i); const p = { t, role, dir, hx, hz: z * (t === 'r' ? 1 : -1), x: hx, z: z, vx: 0, vz: 0, m, face: dir > 0 ? Math.PI / 2 : -Math.PI / 2, i, ph: Math.random() * 6 }; P.push(p) }));
    // the referee (yellow shirt, black shorts) and the pitch-side VAR monitor
    const REF = (() => { const m = makePlayer('r', false, 3, true), shirtC = new T3.Color(kit.r.shirt).convertSRGBToLinear().getHex(), shortC = new T3.Color(kit.r.shorts).convertSRGBToLinear().getHex();
      m.root.traverse(o => { if (!o.material || !o.material.color) return; const h = o.material.color.getHex(); if (h === shirtC) o.material.color.set(0xf2d40a).convertSRGBToLinear(); else if (h === shortC) o.material.color.set(0x111111) });
      const p = { t: 'x', role: 'ref', dir: 1, hx: 0, hz: 0, x: -6, z: 10, vx: 0, vz: 0, m, face: Math.PI, i: 99, ph: 0 }; P.push(p); return p })();
    const VARM = { x: -7, z: Z + 3.2 };
    const VS = (() => {                                                          // the pitch-side VAR monitor
      const g = new T3.Group(), dark = new T3.MeshStandardMaterial({ color: 0x15181f, roughness: .45, metalness: .5 }), steel = new T3.MeshStandardMaterial({ color: 0x8a919c, roughness: .35, metalness: .8 });
      [0, 1].forEach(k => { const f = new T3.Mesh(new T3.BoxGeometry(1.1, .06, .12), dark); f.rotation.y = k * Math.PI / 2; f.position.y = .03; g.add(f) });
      const pole = new T3.Mesh(new T3.CylinderGeometry(.045, .055, 1.3, 10), steel); pole.position.y = .68; g.add(pole);
      const bez = new T3.Mesh(new T3.BoxGeometry(1.62, .98, .1), dark); bez.position.y = 1.72; g.add(bez);
      const hood = new T3.Mesh(new T3.BoxGeometry(1.7, .05, .34), dark); hood.position.set(0, 2.23, -.15); hood.rotation.x = -.12; g.add(hood);
      [-1, 1].forEach(k => { const s = new T3.Mesh(new T3.BoxGeometry(.04, .5, .32), dark); s.position.set(k * .83, 1.98, -.14); g.add(s) });
      const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.anisotropy = R.capabilities.getMaxAnisotropy();
      const scr = new T3.Mesh(new T3.PlaneGeometry(1.5, .844), new T3.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, 1.72, -.056); scr.rotation.y = Math.PI; g.add(scr);
      const sc = cnv(256, 80, (x, w, h) => { x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h); x.fillStyle = '#22d3ee'; x.font = "900 58px Arial Black, Arial"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VAR', w / 2, h / 2 + 3) });
      const sign = new T3.Mesh(new T3.BoxGeometry(.62, .2, .06), [dark, dark, dark, dark, new T3.MeshBasicMaterial({ map: sc, toneMapped: false }), new T3.MeshBasicMaterial({ map: sc, toneMapped: false })]); sign.position.y = 2.42; g.add(sign);
      g.position.set(VARM.x, 0, VARM.z); g.traverse(o => { if (o.isMesh) o.castShadow = true }); scene.add(g);
      const x = c.getContext('2d'), W = 1024, H = 576, F = (wt, s) => `${wt} ${s}px 'Baloo Bhaijaan 2', Arial, sans-serif`;
      let last = -1;
      function draw(t, mode, team) {                                            // mode: idle | check | goal
        if (Math.abs(t - last) < .08 && mode !== 'force') return; last = t;
        const k = mode === 'idle' ? 0 : (t % 4) / 4, gk = TEAMS[team] || TEAMS.r;
        x.fillStyle = '#070b16'; x.fillRect(0, 0, W, H);
        // replay viewport: broadcast angle of the box, players, the ball
        const vx = 18, vy = 64, vw = W - 36, vh = 400; x.save(); x.beginPath(); x.rect(vx, vy, vw, vh); x.clip();
        x.fillStyle = '#1d3b24'; x.fillRect(vx, vy, vw, vh); const hw = a => .36 + .34 * a;
        for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#2f8f3c' : '#37a046'; x.beginPath(); const a = i / 12, b = (i + 1) / 12; x.moveTo(vx + vw * (.5 - hw(a)), vy + vh * a); x.lineTo(vx + vw * (.5 + hw(a)), vy + vh * a); x.lineTo(vx + vw * (.5 + hw(b)), vy + vh * b); x.lineTo(vx + vw * (.5 - hw(b)), vy + vh * b); x.fill() }
        x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4; x.strokeRect(vx + vw * .22, vy + 30, vw * .56, vh * .42); x.strokeRect(vx + vw * .38, vy + 30, vw * .24, vh * .16);
        x.fillStyle = '#e8e8e8'; x.fillRect(vx + vw * .42, vy + 4, vw * .16, 26); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) x.fillRect(vx + vw * .42 + i * vw * .0135, vy + 4, 2, 26);
        const pl = (px, py, col, sz) => { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(px, py + sz * .9, sz * .7, sz * .25, 0, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(px - sz * .45, py - sz * 1.2, sz * .9, sz * 1.6, sz * .3) : x.rect(px - sz * .45, py - sz * 1.2, sz * .9, sz * 1.6); x.fill(); x.fillStyle = '#e9b48a'; x.beginPath(); x.arc(px, py - sz * 1.5, sz * .35, 0, 7); x.fill() };
        const opp = team === 'r' ? TEAMS.b.c : TEAMS.r.c, run = Math.min(1, k * 1.6);
        pl(vx + vw * (.62 - run * .06), vy + vh * (.62 - run * .2), opp, 26); pl(vx + vw * .36, vy + vh * .55, opp, 24); pl(vx + vw * .5, vy + 52, '#ffd23f', 18);
        pl(vx + vw * (.44 + run * .04), vy + vh * (.8 - run * .3), gk.c, 30); pl(vx + vw * .7, vy + vh * .78, gk.c, 30);
        const bt = Math.max(0, (k - .45) / .4), bx = vx + vw * (.47 + (.5 - .47) * Math.min(1, bt)), by = vy + vh * (.52 - .43 * Math.min(1, bt));
        x.fillStyle = '#fff'; x.beginPath(); x.arc(bt > 0 ? bx : vx + vw * (.45 + run * .04), bt > 0 ? by : vy + vh * (.83 - run * .3), 8, 0, 7); x.fill();
        if (mode !== 'idle') { x.strokeStyle = 'rgba(34,211,238,.9)'; x.lineWidth = 3; x.setLineDash([12, 8]); x.beginPath(); x.moveTo(vx + vw * .3, vy + vh * (.62 - run * .2)); x.lineTo(vx + vw * .72, vy + vh * (.62 - run * .2)); x.stroke(); x.setLineDash([]) }
        const vg = x.createRadialGradient(W / 2, vy + vh / 2, vh * .3, W / 2, vy + vh / 2, vw * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vg; x.fillRect(vx, vy, vw, vh);
        x.restore();
        // top bar: VAR badge, REVIEW, time code, REC
        x.fillStyle = '#22d3ee'; x.fillRect(18, 12, 112, 42); x.fillStyle = '#04121a'; x.font = F(900, 32); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VAR', 74, 34);
        x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = F(800, 28); x.fillText('REVIEW · GOAL', 146, 34);
        const tc = 12 + k * 4; x.textAlign = 'right'; x.font = '700 26px monospace'; x.fillText(`00:${String(Math.floor(tc)).padStart(2, '0')}:${String(Math.floor((tc % 1) * 25)).padStart(2, '0')}`, W - 70, 34);
        if (Math.floor(t * 2) % 2 || mode === 'goal') { x.fillStyle = '#ff2d3d'; x.beginPath(); x.arc(W - 40, 33, 10, 0, 7); x.fill() }
        // timeline
        x.fillStyle = '#2a3142'; x.fillRect(18, 478, W - 36, 10); x.fillStyle = '#22d3ee'; x.fillRect(18, 478, (W - 36) * k, 10); x.fillStyle = '#ff2d3d'; x.fillRect(18 + (W - 36) * k - 3, 470, 6, 26);
        // status
        x.textAlign = 'center';
        if (mode === 'goal' || mode === 'pen') { x.fillStyle = '#16a34a'; x.fillRect(0, 506, W, 70); x.fillStyle = '#fff'; x.font = F(900, 44); x.fillText(mode === 'pen' ? `PENALTY ✓  ضربة جزاء لـ${gk.n}` : `GOAL ✓  هدف لـ${gk.n}`, W / 2, 543) }
        else if (mode === 'check') { x.fillStyle = Math.floor(t * 2.5) % 2 ? '#f59e0b' : '#b45309'; x.fillRect(0, 506, W, 70); x.fillStyle = '#111'; x.font = F(900, 40); x.fillText(`مراجعة لعبة سابقة لـ${gk.n}`, W / 2, 543) }
        else { x.fillStyle = '#111827'; x.fillRect(0, 506, W, 70); x.fillStyle = 'rgba(255,255,255,.7)'; x.font = F(800, 34); x.fillText('VIDEO ASSISTANT REFEREE', W / 2, 543) }
        tex.needsUpdate = true;
      }
      draw(0, 'force'); last = -1; draw(0, 'idle');
      return { draw };
    })();
    function refTarget(p) {
      if (G.var) { const at = G.var.step === 'go' ? { x: VARM.x + .2, z: VARM.z - 1.1 } : { x: p.x, z: p.z }; return { x: at.x, z: at.z, sp: G.var.step === 'go' ? 7.5 : 0 } }
      if (G.phase === 'end') return { x: p.x, z: p.z, sp: 0 };
      const side = B.z > 0 ? -1 : 1; return { x: clamp(B.x * .82 - Math.sign(B.x || 1) * 6, -X + 8, X - 8), z: clamp(B.z * .55 + side * 9, -Z + 3, Z - 3), sp: 5.6 };
    }
    function refPose(p, m, t) {
      if (G.var && G.var.step === 'look') { p.face = Math.atan2(VARM.x - p.x, VARM.z - p.z); m.AL.s.rotation.set(-.3, 0, .3); m.AR.s.rotation.set(-.9, 0, -.2); m.AR.el.rotation.x = -1.2; return }
      if (G.var && G.var.step === 'sign') {                                   // the VAR sign: both hands draw a TV screen in the air
        p.face = Math.atan2(-p.x, -p.z) + Math.PI * 0; const k = ((t - G.var.st) / 1.6) % 1, q = k * 4, seg = Math.floor(q), f = q - seg;
        const pts = [[.25, -1.75], [1.0, -1.75], [1.0, -1.0], [.25, -1.0], [.25, -1.75]], a = pts[seg], b = pts[seg + 1], z = a[0] + (b[0] - a[0]) * f, x = a[1] + (b[1] - a[1]) * f;
        m.AL.s.rotation.set(x, 0, z); m.AR.s.rotation.set(x, 0, -z); m.AL.el.rotation.x = m.AR.el.rotation.x = -.15; return }
      if (G.refSig && t - G.refSig < 2.4) { m.AR.s.rotation.set(-1.45, 0, -.1); m.AR.el.rotation.x = 0; p.face = Math.atan2(-p.x, -p.z) }
    }
    function penVar(p) {                                                       // the attacker goes down in the box: VAR check
      G.phase = 'var'; G.ts = 1; G.var = { t: p.t, tz: 0, step: 'sign', st: now(), pen: true, p }; B.owner = null; B.fl = null; B.x = p.x + p.dir * .8; B.z = p.z; B.y = .22; p.down = now();
      rlWh(.7); roar(.16, 3); footCom(`ضربة جزاء لـ${TEAMS[p.t].n}! ⚽`);
      const d = document.createElement('div'); d.className = 'fb-var'; d.innerHTML = `⚽ ضربة جزاء لـ${TEAMS[p.t].n}`; host.appendChild(d); G.var.el = d;
    }
    function penStep(t) {                                                      // set up, run up, kick
      const pn = G.pen; if (!pn) return; const gx = oppGoalX(pn.t), d = Math.sign(gx), spot = gx - d * 11;
      if (pn.step === 'setup') { B.owner = null; B.fl = null; B.x = spot; B.z = 0; B.y = .22; if (t - pn.st > 3.4) { pn.step = 'run'; pn.rs = t; footCom(`${pn.name} يستعد لتنفيذ ضربة الجزاء…`); roar(.08, 2) } }
      else if (pn.step === 'run') { B.x = spot; B.z = 0; const k = pn.p;
        if (Math.hypot(k.x - spot, k.z) < .75 || t - pn.rs > 5) {
          pn.step = 'kick'; const side = Math.random() < .5 ? -1 : 1, tz = side * rnd(1.7, 2.9); G.varOK = true; G.phase = 'shot'; G.ts = .45; G.attack = { t: pn.t, p: k, until: now() + 1.2 };
          B.owner = k; kick({ x: gx + d * .9, z: tz }, .62, 1.05, () => { G.pen = null; goal(pn.t, tz) });
          const kp = P.find(q => q.t !== pn.t && q.role === 'gk'); if (kp) kp.dive = { side: -side, t: now() + .12 }; footCom(`${pn.name} يسدد ضربة الجزاء…`) } }
    }
    function startVar(t, tz) {
      G.phase = 'var'; G.ts = 1; G.var = { t, tz, step: 'go', st: now() }; B.owner = null; B.fl = null; B.y = .5; B.x = oppGoalX(t) + (t === 'r' ? 1.4 : -1.4); B.z = tz;
      rlWh(.5); roar(.11, 3); footCom(`🖥️ مراجعة لعبة سابقة لـ${TEAMS[t].n}`);
      const d = document.createElement('div'); d.className = 'fb-var'; d.innerHTML = `🖥️ مراجعة لعبة سابقة لـ${TEAMS[t].n}`; host.appendChild(d); G.var.el = d;
    }
    function varStep(t) {
      const v = G.var; if (v) VS.draw(t, v.step === 'sign' ? (v.pen ? 'pen' : 'goal') : 'check', v.t); if (!v || G.phase !== 'var') { if (v && v.el) v.el.remove(); if (G.phase !== 'var') G.var = null; return }
      if (v.step === 'go' && (Math.hypot(REF.x - VARM.x - .2, REF.z - VARM.z + 1.1) < .8 || t - v.st > 6)) { v.step = 'look'; v.st = t; footCom(`🖥️ مراجعة لعبة سابقة لـ${TEAMS[v.t].n}`) }
      else if (v.step === 'look' && t - v.st > 2.8 && v.pen) { v.step = 'sign'; v.st = t; footCom(`ضربة جزاء لـ${TEAMS[v.t].n}`); if (v.el) v.el.innerHTML = `✅ ضربة جزاء لـ${TEAMS[v.t].n}` }
      else if (v.step === 'look' && t - v.st > 2.8) { v.step = 'sign'; v.st = t; rlWh(.4); footCom(`هدف لـ${TEAMS[v.t].n}`); if (v.el) v.el.innerHTML = `✅ هدف لـ${TEAMS[v.t].n}` }
      else if (v.step === 'sign' && t - v.st > 2.2 && v.pen) { if (v.el) setTimeout(() => v.el.remove(), 1500); G.var = null; G.phase = 'pen'; G.pen = { t: v.t, p: v.p, name: G.scorer[v.t] || TEAMS[v.t].n, st: t, step: 'setup' }; banner(v.t, 'ضربة جزاء! 🎯', TEAMS[v.t].n) }
      else if (v.step === 'sign' && t - v.st > 2.2) { if (v.el) setTimeout(() => v.el.remove(), 1500); G.var = null; G.phase = 'play'; G.varOK = true; goal(v.t, v.tz) }
    }
    // ball
    const ballTex = cnv(256, 128, (x, w, h) => { x.fillStyle = '#fafafa'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b1b'; for (let i = 0; i < 12; i++) { const cx = (i % 6) * w / 6 + (i < 6 ? 0 : w / 12), cy = i < 6 ? h * .3 : h * .72; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12) } x.fill() } });
    const ball = new T3.Mesh(new T3.SphereGeometry(.22, 24, 16), new T3.MeshStandardMaterial({ map: ballTex, roughness: .45 })); ball.castShadow = true; scene.add(ball);
    const B = { x: 0, z: 0, y: .22, owner: null, fl: null };
    // match state
    const G = { shown: { r: 0, b: 0 }, want: { r: 0, b: 0 }, scorer: { r: '', b: '' }, last: { r: '', b: '' }, push: { r: 0, b: 0 }, phase: 'play', until: 0, ts: 1, cel: null, end: null, minute: 0, next: 0, attack: null };
    const ownGoalX = t => t === 'r' ? -X : X, oppGoalX = t => t === 'r' ? X : -X;
    const near = (t, x, z, ex) => { let best = null, bd = 1e9; for (const p of P) if (p.t === t && p !== ex && p.role !== 'gk') { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = p } } return best };
    function kick(to, dur, h, after) { if (B.owner) B.owner.kickT = now(); B.fl = { x0: B.x, z0: B.z, x1: to.x, z1: to.z, t: 0, dur, h, after }; B.owner = null; sfxKick() }
    function giveTo(p) { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz); if (d < 1.2) { B.owner = p; B.fl = null; return } kick({ x: p.x, z: p.z }, clamp(d / 22, .35, 1.4), d > 25 ? 3 : .3, () => { B.owner = p }) }
    function kickoff(t) {
      if (G.trick) { G.trick.p.trk = null; G.trick = null }
      P.forEach(p => { p.x = p.hx * .92; p.z = p.hz; if (p.role !== 'gk') p.x = clamp(p.x, p.t === 'r' ? -X : 1.5, p.t === 'r' ? -1.5 : X) });
      B.x = 0; B.z = 0; B.y = .22; B.fl = null; const f = P.find(p => p.t === t && p.role === 'fw'); f.x = -f.dir * .6; f.z = 0; B.owner = f; G.phase = 'play'; G.next = now() + 1.2; if (sq.rl) rlBeeps(); else FX.whistle(.45);
    }
    // sounds: a low crowd bed, kicks
    let crowd = null;
    (() => { const bed = sq.rl ? tbBed() : sndBed('stadium', 0); if (!bed) return; bed.set(.45, 2); crowd = { bed, tm: 0 }; (sq.rl ? [] : ['goal', 'kick']).forEach(sndLoad) })();
    const roar = (v, d) => { if (!crowd) return; crowd.bed.set(Math.min(1, .45 + v * 4), .3); clearTimeout(crowd.tm); crowd.tm = setTimeout(() => crowd && crowd.bed.set(.45, 2), d * 600) };
    function sfxKick() { if (sq.rl) return rlBonk(); try { if (!sndPlay('kick', .55, { rate: .9 + Math.random() * .2 })) { SFX.tone(95, 0, .09, .22, 'sine'); SFX.tone(180, 0, .04, .06, 'square') } } catch (e) {} }
    let T0 = performance.now(), simT = 0; const now = () => simT;
    // camera
    const camPos = new T3.Vector3(0, 24, 54), camLook = new T3.Vector3();
    function resize() { const w = host.clientWidth || 800, h = host.clientHeight || 450; R.setSize(w, h, false); cam.aspect = w / h; if (sq.rl) cam.fov = Math.max(48, Math.min(78, 2 * Math.atan(Math.tan(28 * Math.PI / 180) / Math.min(1, cam.aspect)) * 180 / Math.PI)); cam.updateProjectionMatrix() }
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    function banner(t, big, small) { const fx = host.querySelector('#tgFx') || host; const d = document.createElement('div'); d.className = 'fb-ban'; d.style.setProperty('--c', TEAMS[t] ? TEAMS[t].c : '#6c4ce6'); d.innerHTML = `<b>${big}</b>${small ? `<small>${esc(small)}</small>` : ''}`; host.appendChild(d); setTimeout(() => d.remove(), 3300) }
    function scoreBug(pop) { const s = host.querySelector('#fbSc'); if (s) { const sh = t => G.shown[t]; s.innerHTML = `<b>${sh('r')}</b><i>-</i><b>${sh('b')}</b>`; if (pop) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop') } } }
    // decisions of the player on the ball
    function decide(p) {
      const gx = oppGoalX(p.t), dist = Math.abs(gx - p.x), mine = G.want[p.t] > G.shown[p.t];
      if (p === ME && !mine && now() - meT < 3.2) { G.next = now() + .5; return }
      if (mine && G.varQ && G.varQ[p.t] > 0 && !G.varOK && dist < 30 && p.role !== 'gk') { if (dist < 19) { G.varQ[p.t]--; G.varT = 0; return penVar(p) } G.next = now() + .25; return }
      if (mine && dist < 30 && !(G.varQ && G.varQ[p.t] > 0 && !G.varOK)) return shoot(p, true);
      const mates = P.filter(q => q.t === p.t && q !== p && q.role !== 'gk'), ahead = mates.filter(q => (q.x - p.x) * p.dir > 3);
      if (mine) { if (ahead.length && Math.random() < .75) { const q = ahead.sort((a, b) => Math.abs(gx - a.x) - Math.abs(gx - b.x))[0]; footCom(`${TEAMS[p.t].n} يبني هجمة خطيرة…`); return giveTo(q) } G.next = now() + rnd(.4, .8); return }
      if (dist < 22 && Math.random() < .4) return shoot(p, false);
      const pool = ahead.length && Math.random() < .6 ? ahead : mates, q = pool[(Math.random() * pool.length) | 0];
      if (q && Math.hypot(q.x - p.x, q.z - p.z) < 38) giveTo(q); G.next = now() + rnd(1.2, 2.4);
    }
    // Rocket-League mechanics: scripted aerial plays (car keys: [t, along, height, pitch, roll, flip]; ball keys: [t, mode, a, b])
    const keeperOf = t => P.find(q => q.t === t && q.role === 'gk') || P.filter(q => q.t === t && q.role !== 'ref').sort((a, b) => Math.abs(a.x - ownGoalX(t)) - Math.abs(b.x - ownGoalX(t)))[0];
    const TAU = Math.PI * 2;
    const TRK = [
      { id: 'air', en: 'AIR DRIBBLE', ar: 'مراوغة هوائية', L: 26, kc: 2.7, end: 3.9, boost: [[.55, 2.75]], tch: [1.05, 1.6, 2.15],
        car: [[0, 0, 0, 0, 0, 0], [.4, 4, 0, .05, 0, 0], [.7, 6.5, .9, .35, 0, 0], [1.2, 9.5, 2.6, .55, 0, 0], [1.8, 13, 3.8, .5, .3, 0], [2.3, 16.5, 4.4, .45, -.2, 0], [2.7, 19, 4.6, .3, 0, .9], [2.95, 20.5, 4.2, 0, 0, 3.6], [3.2, 21.5, 3, 0, 0, TAU], [3.8, 23, 0, 0, 0, TAU], [3.9, 23.3, 0, 0, 0, TAU]],
        ball: [[0, 'g'], [.4, 'g'], [.75, 'n'], [2.7, 'n']] },
      { id: 'musty', en: 'MUSTY FLICK', ar: 'موستي فليك', L: 18, kc: 1.5, end: 2.5, boost: [[.15, 1.1]], tch: [.15],
        car: [[0, 0, 0, 0, 0, 0], [.45, 4.5, 0, 0, 0, 0], [1.1, 11, 0, 0, 0, 0], [1.3, 12.6, 1.4, .4, 0, 0], [1.5, 13.6, 2.3, .3, 0, -1.9], [1.75, 14.2, 2.4, 0, 0, -4.4], [2, 14.8, 1.6, 0, 0, -TAU], [2.4, 15.6, 0, 0, 0, -TAU], [2.5, 15.8, 0, 0, 0, -TAU]],
        ball: [[0, 'g'], [.12, 'g'], [.5, 'r', 0, 0], [1.15, 'r', 0, 0], [1.5, 'r', .5, -.4]], arc: 3, fly: .8 },
      { id: 'dbl', en: 'DOUBLE TOUCH', ar: 'لمسة مزدوجة', L: 26, kc: 2.15, end: 3.4, boost: [[.1, .45], [1.3, 2.2]], tch: [.45, 1.25],
        car: [[0, 0, 0, 0, 0, 0], [.45, 4.5, 0, .05, 0, 0], [.7, 6.2, 1.2, 0, 0, 2.4], [.95, 7.4, 1, 0, 0, TAU], [1.15, 8.4, 0, 0, 0, TAU], [1.35, 9.6, .6, .45, 0, TAU], [1.8, 13.5, 3.6, .6, 0, TAU], [2.15, 16.5, 5.4, .45, 0, TAU + .4], [2.4, 18, 5.2, 0, 0, TAU + 2.6], [2.65, 18.8, 4.2, 0, 0, 2 * TAU], [3.3, 20, 0, 0, 0, 2 * TAU], [3.4, 20.2, 0, 0, 0, 2 * TAU]],
        ball: [[0, 'g'], [.45, 'g'], [1.25, 'w', 1.4, 9.5], [2.15, 'n']] },
      { id: 'reset', en: 'JUMP RESET', ar: 'جمب ريسِت', L: 26, kc: 2.55, end: 3.7, boost: [[.5, 1.6], [2.05, 2.5]], tch: [.45], rs: 1.65,
        car: [[0, 0, 0, 0, 0, 0], [.45, 4.5, 0, .05, 0, 0], [.8, 6.5, 1.5, .9, 0, 0], [1.3, 9.5, 4.5, 1.1, 1.6, 0], [1.65, 11.8, 6.4, .2, Math.PI, 0], [2, 13.2, 6, .1, 4.8, 0], [2.3, 14.5, 5.4, .25, TAU, 0], [2.55, 15.6, 5, .1, TAU, 1.6], [2.8, 16.6, 4.6, 0, TAU, 4.4], [3, 17.2, 3.8, 0, TAU, TAU], [3.6, 18.4, 0, 0, TAU, TAU], [3.7, 18.6, 0, 0, TAU, TAU]],
        ball: [[0, 'g'], [.45, 'g'], [1.15, 'p', 11, 9], [1.65, 'u'], [2.55, 'n']] },
      { id: 'pump', en: 'AIR PUMP', ar: 'إير بامب', L: 24, kc: 1.75, end: 2.95, boost: [[.45, 1.75]], pump: 1, tch: [.4],
        car: [[0, 0, 0, 0, 0, 0], [.4, 4, 0, .05, 0, 0], [.6, 5.4, .6, .5, 0, 0], [1, 8.5, 2.6, .7, 3.5, 0], [1.4, 11.5, 4.4, .65, 7.5, 0], [1.75, 14, 5.6, .5, 4 * Math.PI, .4], [2, 15.4, 5.4, 0, 4 * Math.PI, 3.4], [2.25, 16.3, 4.6, 0, 4 * Math.PI, TAU], [2.85, 17.6, 0, 0, 4 * Math.PI, TAU], [2.95, 17.8, 0, 0, 4 * Math.PI, TAU]],
        ball: [[0, 'g'], [.4, 'g'], [1.1, 'p', 13, 8.2], [1.75, 'n']] }];
    function trkHerm(keys, k, c) {                                            // smooth curve through the keys (channel c)
      const n = keys.length; if (k <= keys[0][0]) return keys[0][c]; if (k >= keys[n - 1][0]) return keys[n - 1][c];
      let i = 0; while (keys[i + 1][0] < k) i++; const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (k - a[0]) / h;
      const tg = j => { const p0 = keys[Math.max(0, j - 1)], p1 = keys[Math.min(n - 1, j + 1)]; return (p1[c] - p0[c]) / (p1[0] - p0[0]) };
      const m0 = tg(i), m1 = tg(i + 1), u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * h * m1;
    }
    function trkCar(T, k) { const K = T.tr.car, cs = trkHerm(K, k, 1) * T.sc, cy = Math.max(0, trkHerm(K, k, 2));
      return { x: T.S.x + T.hx * cs, z: T.S.z + T.hz * cs, y: .97 + cy, cy, pit: trkHerm(K, k, 3), roll: trkHerm(K, k, 4), ang: trkHerm(K, k, 5) } }
    function trkBallAt(T, key, c) { const m = key[1];
      if (m === 'g') return { x: c.x + T.hx * 3.3, y: 1.25, z: c.z + T.hz * 3.3 };
      if (m === 'n') { const cp = Math.cos(c.pit), sp = Math.sin(c.pit), f = 3.3 * cp - .25 * sp; return { x: c.x + T.hx * f, y: c.y + 3.3 * sp + .25 * cp, z: c.z + T.hz * f } }
      if (m === 'r') return { x: c.x + T.hx * (key[3] || 0), y: c.y + 2 + (key[2] || 0), z: c.z + T.hz * (key[3] || 0) };
      if (m === 'u') return { x: c.x, y: c.y + 2.25, z: c.z };
      if (m === 'p') return { x: T.S.x + T.hx * key[2] * T.sc, y: key[3], z: T.S.z + T.hz * key[2] * T.sc };
      const s0 = T.L + 1.5 - key[2]; return { x: T.S.x + T.hx * s0, y: key[3], z: T.S.z + T.hz * s0 };      // 'w': the back wall above the goal
    }
    function trkLabel(T) {
      const col = TEAMS[T.p.t] ? TEAMS[T.p.t].c : '#20e3ff', d = document.createElement('div');
      d.style.cssText = `position:absolute;left:50%;top:13%;transform:translateX(-50%) scale(.6);opacity:0;transition:transform .25s cubic-bezier(.3,1.6,.5,1),opacity .25s;padding:8px 22px;border-radius:14px;background:rgba(8,12,28,.78);color:#fff;font:900 clamp(16px,3.2vw,26px)/1.15 system-ui,sans-serif;letter-spacing:2px;border:2px solid ${col};box-shadow:0 0 22px ${col};z-index:40;pointer-events:none;text-align:center;font-style:italic`;
      d.innerHTML = `<span dir="ltr" style="unicode-bidi:isolate">${T.tr.en}!</span>` + (LANG === 'en' ? '' : `<small style="display:block;font-size:.55em;letter-spacing:0;font-style:normal;opacity:.9">${T.tr.ar}</small>`);
      host.appendChild(d); requestAnimationFrame(() => { d.style.opacity = 1; d.style.transform = 'translateX(-50%) scale(1)' }); setTimeout(() => { d.style.opacity = 0 }, 2300); setTimeout(() => d.remove(), 2700);
    }
    function trkStart(p, scores) {
      const d = p.dir, gx = oppGoalX(p.t), side = Math.random() < .5 ? -1 : 1, tz = side * rnd(.6, 2.6), ty = rnd(.7, 2.1);
      const S = { x: p.x - Math.sin(p.face) * 2.95, z: p.z - Math.cos(p.face) * 2.95 }, gpx = gx - d * 1.5, gpz = tz * .5;
      let hx = gpx - S.x, hz = gpz - S.z; const L = Math.hypot(hx, hz) || 1; hx /= L; hz /= L;
      const pool = TRK.filter(x => x.id !== G.lastTrk), tr = (G.forceTrk && TRK.find(x => x.id === G.forceTrk)) || pool[(Math.random() * pool.length) | 0]; G.lastTrk = tr.id;
      const T = { tr, p, S, hx, hz, L, sc: clamp(L / tr.L, .55, 1.25), k: 0, scores, tz, ty, gx, d, keeper: keeperOf(p.t === 'r' ? 'b' : 'r'), tch: 0, lc: null };
      G.trick = T; G.phase = 'shot'; G.ts = 1; G.attack = { t: p.t, p, until: now() + 99 }; B.owner = null; B.fl = null; p.trk = { y: 0, pit: 0, roll: 0, ang: 0, boost: false };
      trkLabel(T); footCom(`${G.scorer[p.t] || TEAMS[p.t].n}: ${tr.ar}!`); roar(.12, 2.5);
    }
    function trkStep(dt) {
      const T = G.trick, tr = T.tr, p = T.p; T.k += dt; const k = T.k, c = trkCar(T, Math.min(k, tr.end));
      // the car
      p.face = Math.atan2(T.hx, T.hz); const nx = c.x + T.hx * 2.95, nz = c.z + T.hz * 2.95; if (T.lc && dt > 0) { p.vx = (nx - p.x) / dt; p.vz = (nz - p.z) / dt } p.x = nx; p.z = nz; T.lc = 1;
      let bo = tr.boost.some(([a, b]) => k >= a && k < b); if (bo && tr.pump) bo = Math.floor(k / .14) % 2 === 0;
      p.trk = { y: c.cy, pit: c.pit, roll: c.roll, ang: c.ang, boost: bo };
      if (tr.pump && bo !== T.pb) { T.pb = bo; if (bo) rlWhoosh(.05) }
      while (T.tch < tr.tch.length && k >= tr.tch[T.tch]) { T.tch++; sfxKick() }
      if (tr.rs && !T.rsd && k >= tr.rs) { T.rsd = 1; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; rlPart(c.x + Math.cos(a) * 2.4, c.y + 1.2, c.z + Math.sin(a) * 2.4, Math.cos(a) * 3, rnd(-.5, 1.5), Math.sin(a) * 3, TBF.trail || (TBF.trail = new T3.Color(0xffffff)), rnd(.5, .8), rnd(.5, .9), 0) } try { SFX.tone(1568, 0, .16, .12, 'triangle'); SFX.tone(2093, .07, .25, .1, 'triangle') } catch (e) {} }
      // the ball: carried / bounced along the keys, then the shot
      let w;
      if (k < tr.kc) { const K = tr.ball; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= k) i++; const a = K[i], b = K[i + 1], u = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), e = u * u * (3 - 2 * u);
        const pa = trkBallAt(T, a, c), pb = trkBallAt(T, b, c), lift = (a[1] === 'p' || a[1] === 'w' || b[1] === 'p' || b[1] === 'w') ? Math.sin(u * Math.PI) * 1.2 : 0;
        w = { x: pa.x + (pb.x - pa.x) * e, y: pa.y + (pb.y - pa.y) * e + lift, z: pa.z + (pb.z - pa.z) * e } }
      else { if (!T.shot) { const c0 = trkCar(T, tr.kc), b0 = trkBallAt(T, tr.ball[tr.ball.length - 1], c0), kp = T.keeper;
          const to = T.scores ? { x: T.gx + T.d * .9, y: T.ty + 1.03, z: T.tz } : { x: kp.x, y: 1.9, z: kp.z };
          T.shot = { b0, to, t: 0, dur: tr.fly || (T.scores ? .6 : .7), arc: tr.arc || .8 }; sfxKick(); rlWhoosh(.16); RL2.shake = Math.max(RL2.shake || 0, .5);
          for (let i = 0; i < 16; i++) rlPart(b0.x, b0.y, b0.z, rnd(-4, 4), rnd(-2, 4), rnd(-4, 4), i % 2 ? (TBF.trail || (TBF.trail = new T3.Color(0xffffff))) : rlc(rlTeam(p.t)), rnd(.3, .5), rnd(.6, 1.1), 0);
          G.ts = .4; setTimeout(() => { if (G.trick === T && G.phase === 'shot') G.ts = 1 }, 650); if (!T.scores && kp) kp.kickT = now() + .25 }
        const sh = T.shot; if (!sh.done) { sh.t += dt; const u = Math.min(1, sh.t / sh.dur);
          w = { x: sh.b0.x + (sh.to.x - sh.b0.x) * u, y: sh.b0.y + (sh.to.y - sh.b0.y) * u + Math.sin(u * Math.PI) * sh.arc, z: sh.b0.z + (sh.to.z - sh.b0.z) * u };
          if (u >= 1) { sh.done = 1; if (T.scores) goal(p.t, T.tz); else { const kp = T.keeper; B.owner = kp; B.y = .22; G.phase = 'play'; G.ts = 1; G.next = now() + 1.2; G.attack.until = now() - 2; footCom(`تصدٍّ رائع من ${TEAMS[kp.t].n}!`); roar(.1, 1.5); sfxKick() } } } }
      if (w) { B.x = w.x; B.z = w.z; B.y = w.y - 1.03; ball.rotation.x += dt * 7; ball.rotation.z += dt * 3 }
      if (k >= tr.end && (!T.shot || T.shot.done)) { p.trk = null; G.trick = null; if (G.phase === 'shot') G.attack.until = now() - 1.5 }
    }
    function shoot(p, scores) {
      if (sq.rl && (scores || Math.random() < .55)) return trkStart(p, scores);
      const gx = oppGoalX(p.t), side = Math.random() < .5 ? -1 : 1, keeper = keeperOf(p.t === 'r' ? 'b' : 'r');
      if (scores) {
        G.phase = 'shot'; G.ts = .32; G.attack = { t: p.t, p, until: now() + 1.4 }; footCom(`${G.scorer[p.t] || TEAMS[p.t].n} يسدد…`);
        const tz = side * rnd(1.8, 3.2), ty = rnd(.6, 2);
        kick({ x: gx + p.dir * .9, z: tz }, .95, ty + .8, () => goal(p.t, tz)); keeper.dive = { side: -side, t: now() };
      } else {
        const wide = Math.random() < .5, tz = wide ? side * rnd(4.5, 7) : side * rnd(.2, 1.5);
        footCom(wide ? `تسديدة من ${TEAMS[p.t].n}… خارج المرمى!` : `تسديدة قوية… والحارس يمسكها!`); roar(.09, 1.4);
        kick({ x: gx + (wide ? p.dir * 6 : -p.dir * .8), z: tz }, .9, wide ? 2.6 : 1.2, () => { if (wide) { const gk = keeperOf(p.t === 'r' ? 'b' : 'r'); B.x = gx - p.dir * 5; B.z = 0; B.owner = gk; G.next = now() + 1.6 } else { B.owner = keeper; G.next = now() + 1.4 } });
      }
    }
    function goal(t, tz) {
      if (G.varQ && G.varQ[t] > 0 && !G.varOK && G.phase !== 'end') { G.varQ[t]--; return startVar(t, tz) } G.varOK = false;
      G.shown[t]++; G.lastGoal = t; scoreBug(true); G.phase = 'goal'; G.ts = 1; G.until = now() + 4.2; B.owner = null; B.fl = null; B.y = .6; B.x = oppGoalX(t) + (t === 'r' ? 1.4 : -1.4); B.z = tz;
      const net = nets.find(n => n.s === (t === 'r' ? 1 : -1)); if (net) { net.back.position.x = net.s * 2.5; setTimeout(() => net.back.position.x = net.s * 2, 500) }
      banner(t, sq.rl ? 'هـــدف! 💥' : 'هـــدف! ⚽', `${G.scorer[t] || TEAMS[t].n} · ${TEAMS[t].n} ${TEAMS[t].e}`); footCom(`هدف! ${TEAMS[t].n} يسجّل — النتيجة ${G.shown.r} - ${G.shown.b}`);
      rlWh(.6); G.refSig = now(); try { if (sq.rl) tbGoal(); else if (!sndPlay('goal', .95, { fin: .1 })) { FX.cheer(3.2, .42); SFX.applause() } } catch (e) {} roar(.16, 4.5); G.cel = { t, until: now() + 4.2 };
    }
    // per-frame movement
    let step = function (dt) {
      const t = now();
      if (G.var) varStep(t);
      if (G.pen) penStep(t);
      if (G.phase === 'play' && G.varQ && !G.varOK && (G.varQ.r > 0 || G.varQ.b > 0)) { G.varT = G.varT || t; if (t - G.varT > 14) { const tm = G.varQ.r > 0 ? 'r' : 'b', q = P.find(x => x.t === tm && x.role === 'fw') || P.find(x => x.t === tm && x.role !== 'gk'); if (q) { G.varQ[tm]--; G.varT = 0; penVar(q) } } } else if (G.phase === 'play') G.varT = 0;
      if (G.phase === 'goal' && t > G.until) { G.cel = null; kickoff(G.shown.r + G.shown.b ? (G.lastGoal === 'r' ? 'b' : 'r') : 'r') }
      if (G.phase === 'end') { }
      // ball flight / dribble
      if (B.fl) { const f = B.fl; f.t += dt / f.dur; const k0 = Math.min(1, f.t), k = 1 - Math.pow(1 - k0, 1.45); B.x = f.x0 + (f.x1 - f.x0) * k; B.z = f.z0 + (f.z1 - f.z0) * k; B.y = .22 + Math.sin(k0 * Math.PI) * f.h; if (k0 >= 1) f.t = 1; if (k >= 1) { B.fl = null; B.y = .22; const a = f.after; f.after = null; a && a() } }
      else if (B.owner) { const o = B.owner, r = .5 + Math.max(0, Math.sin(o.m.ph)) * .35 * Math.min(1, Math.hypot(o.vx, o.vz) / 5), tx = o.x + Math.sin(o.face) * r, tz = o.z + Math.cos(o.face) * r, d = Math.hypot(tx - B.x, tz - B.z), k = d > 2 ? Math.min(1, dt * 7) : Math.min(1, dt * 18); B.x += (tx - B.x) * k; B.z += (tz - B.z) * k; B.y = .22 }
      if (G.trick) trkStep(dt);
      if (G.phase === 'shot' && G.attack && t > G.attack.until + 1.5) { G.phase = 'play'; G.ts = 1 }
      // owner logic and tackles
      if (G.phase === 'play' && B.owner && t > G.next) decide(B.owner);
      if (G.phase === 'play' && B.owner && B.owner.role !== 'gk') {
        const o = B.owner, mine = G.want[o.t] > G.shown[o.t] || (o === ME && now() - meT < 3.2);
        for (const p of P) if (p.t !== o.t && p.role !== 'gk' && p.role !== 'ref' && Math.hypot(p.x - o.x, p.z - o.z) < 1.25 && !mine && Math.random() < dt * (G.want[p.t] > G.shown[p.t] ? 4 : G.push[p.t] > 0 ? 3 : .55)) { B.owner = p; G.next = t + rnd(.5, 1.2); footCom(`${TEAMS[p.t].n} يقطع الكرة!`); sfxKick(); break }
      }
      // players
      const bx = B.x, bz = B.z, own = B.owner ? B.owner.t : G.trick ? G.trick.p.t : null;
      const presser = {}; ['r', 'b'].forEach(tt => { if (own && own !== tt) { const c = P.filter(p => p.t === tt && p.role !== 'gk').sort((a, b) => ((a.x - bx) ** 2 + (a.z - bz) ** 2) - ((b.x - bx) ** 2 + (b.z - bz) ** 2)); presser[tt] = c.slice(0, 2) } });
      for (const p of P) {
        if (p.trk) continue;
        let tx, tz, sp = 5.2;
        if (p.role === 'ref') { const r = refTarget(p); tx = r.x; tz = r.z; sp = r.sp }
        else if (p.champ) { tx = p.x; tz = p.z; sp = 0 }
        else if (G.phase === 'pen' && G.pen) { const pn = G.pen, gx = oppGoalX(pn.t), d = Math.sign(gx), spot = gx - d * 11;
          if (p === pn.p) { if (pn.step === 'setup') { tx = spot - d * 2.8; tz = -1.3; sp = 3 } else { tx = spot - d * .25; tz = 0; sp = 4.4 } }
          else if (p.role === 'gk' && p.t !== pn.t) { tx = gx - d * .35; tz = 0; sp = 3 }
          else if (p.role === 'gk') { tx = p.hx; tz = 0; sp = 3 }
          else { const sl = ((p.i * 7 + (p.t === pn.t ? 3 : 0)) % 11) - 5; tx = gx - d * (19 + (p.i % 3) * 1.7); tz = sl * 2.4; sp = 4.6 } }
        else if (G.phase === 'goal' && G.cel) { if (p.t === G.cel.t) { tx = oppGoalX(p.t) - p.dir * 8; tz = (p.z > 0 ? 1 : -1) * 28; sp = 7.5 } else { tx = p.x; tz = p.z; sp = 0 } }
        else if (G.phase === 'end' || G.phase === 'var') { tx = p.x; tz = p.z; sp = 0 }
        else if (p.role === 'gk') { tx = ownGoalX(p.t) + p.dir * (1 + Math.max(0, 6 - Math.abs(bx - ownGoalX(p.t)) * .1)); tz = clamp(bz * .12, -3, 3); sp = 4 }
        else if (B.owner === p) { const gx = oppGoalX(p.t); tx = gx - p.dir * 6; tz = clamp(p.z * .9 + Math.sin(t * .9 + p.i) * 1.6, -20, 20); sp = G.want[p.t] > G.shown[p.t] ? 8.4 : 6.2 + (G.push[p.t] > 0 ? 1.4 : 0) }
        else if (B.fl && B.fl.after && Math.hypot(B.fl.x1 - p.x, B.fl.z1 - p.z) < 3 && p.t === (B.fl.team || p.t)) { tx = B.fl.x1; tz = B.fl.z1; sp = 6.5 }
        else if (sq.rl && p.role === 'df' && own && own !== p.t) { tx = ownGoalX(p.t) + p.dir * 3; tz = clamp(bz * .25, -4, 4); sp = 7.5 }
        else if (presser[p.t] && presser[p.t].includes(p)) { tx = bx - p.dir * .8; tz = bz; sp = 6 }
        else { const att = own === p.t ? 8 : own ? -4 : 0; tx = clamp(p.hx + (bx - 0) * .5 + p.dir * att, -X + 2, X - 2); tz = clamp(p.hz * .85 + bz * .22, -Z + 2, Z - 2); sp = 4.6 }
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), v = d > .3 ? Math.min(sp, d * 2.2) : 0;
        const ac = Math.min(1, dt * (v > Math.hypot(p.vx, p.vz) ? 2.6 : 3.4)); p.vx += ((d ? dx / d * v : 0) - p.vx) * ac; p.vz += ((d ? dz / d * v : 0) - p.vz) * ac;
        p.x += p.vx * dt; p.z += p.vz * dt; const s = Math.hypot(p.vx, p.vz);
        if (s > .4) { const df = ((Math.atan2(p.vx, p.vz) - p.face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; p.face += clamp(df, -dt * 7, dt * 7) } else if (B.owner !== p) { const df = ((Math.atan2(bx - p.x, bz - p.z) - p.face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; p.face += clamp(df, -dt * 3, dt * 3) }
        // pose: a real running cycle
        const m = p.m, a = Math.min(1, s / 6.5), run = s > .18, stride = .75 + a * 1.25;
        p.ph += dt * (run ? s / stride * Math.PI : 0);
        const sn = Math.sin(p.ph), cs = Math.cos(p.ph), th = .2 + .75 * a;
        const legP = (Lg, sgn) => { const S = sn * sgn, C = cs * sgn; Lg.hip.rotation.x = run ? -S * th : 0; Lg.kn.rotation.x = run ? Math.max(0, C) * (.4 + 1.25 * a) + .1 + Math.max(0, -S) * .15 * a : .06 };
        legP(m.L, 1); legP(m.R, -1);
        const armA = run ? .25 + .7 * a : .05; m.AL.s.rotation.x = sn * armA; m.AR.s.rotation.x = -sn * armA; m.AL.el.rotation.x = m.AR.el.rotation.x = -(run ? .55 + .85 * a : .2);
        if (m.up) { m.up.rotation.y = sn * .16 * a; m.pel.rotation.y = -sn * .1 * a }
        if (p.kickT && t - p.kickT < .42) { const kk = (t - p.kickT) / .42, sw = Math.sin(kk * Math.PI); m.R.hip.rotation.x = .5 - kk * 2.1; m.R.kn.rotation.x = Math.max(0, 1.4 - kk * 2.6); m.AL.s.rotation.x = -.6 * sw; m.AR.s.rotation.x = .3 * sw }
        if (m.hd) { const want = clamp((((Math.atan2(bx - p.x, bz - p.z) - p.face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI), -1, 1) - (m.up ? m.up.rotation.y : 0); m.hd.rotation.y += (want - m.hd.rotation.y) * Math.min(1, dt * 5) }
        const acc = (s - (p.ls || 0)) / Math.max(dt, .001); p.ls = s; p.acc = (p.acc || 0) + (clamp(acc, -8, 8) - (p.acc || 0)) * Math.min(1, dt * 4);
        const tr = p.fp == null ? 0 : ((((p.face - p.fp) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) / Math.max(dt, .001); p.fp = p.face; p.bank = (p.bank || 0) + (clamp(-tr * .05 * a, -.22, .22) - (p.bank || 0)) * Math.min(1, dt * 5);
        let y = run ? Math.abs(sn) * .055 * a : 0, lean = .06 + .14 * a + clamp(p.acc * .025, -.1, .12);
        if (p.role === 'gk' && p.dive && t - p.dive.t < 1.4) { const k = Math.min(1, (t - p.dive.t) / .45); m.root.rotation.z = p.dive.side * k * 1.25 * p.dir; y = Math.sin(k * Math.PI) * .5 } else { m.root.rotation.z = 0; if (p.dive && t - p.dive.t >= 1.4) p.dive = null }
        if (G.phase === 'goal' && G.cel && p.t === G.cel.t) { y += Math.abs(Math.sin(t * 7 + p.i)) * .35; m.AL.s.rotation.z = 2.6; m.AR.s.rotation.z = -2.6 } else { m.AL.s.rotation.z = .12; m.AR.s.rotation.z = -.12 }
        if (G.phase === 'end') { if (p.t === G.end) { y = Math.abs(Math.sin(t * 6 + p.i)) * .45; m.AL.s.rotation.z = 2.7; m.AR.s.rotation.z = -2.7 } else if (G.end !== 'd') { m.root.rotation.x = 0; lean = .5 } }
        if (p.role === 'ref') { refPose(p, m, t); lean = Math.min(lean, .08); if (G.phase === 'end') y = 0 }
        if (p.champ) { m.AL.s.rotation.set(-2.9, 0, .25); m.AR.s.rotation.set(-2.9, 0, -.25); m.AL.el.rotation.x = m.AR.el.rotation.x = 0; y = Math.abs(Math.sin(t * 4)) * .25; lean = 0; p.face = 0 }
        m.root.position.set(p.x, y, p.z); m.root.rotation.y = p.face; m.root.rotation.x = lean; if (!(p.role === 'gk' && p.dive) && G.phase === 'play') m.root.rotation.z = p.bank || 0; if (p.down && t - p.down < 3) { m.root.rotation.x = Math.min(1.4, (t - p.down) * 5); m.root.position.y = .12 } else if (p.down) p.down = 0;
      }
      try { if (!sq.rl) pupSync() } catch (e) {}
      ball.position.set(B.x, B.y, B.z); const bs = B.owner ? Math.hypot(B.owner.vx, B.owner.vz) : B.fl ? 18 : 0; ball.rotation.x += bs * dt / .22 * .6; ball.rotation.z += bs * dt * .3; if (sq.rl) try { rlSync2(dt) } catch (e) { console.error(e) }
      // crowd
      const loud = G.phase === 'goal' || G.phase === 'end' ? 1 : G.phase === 'shot' ? .5 : .12;
      if (!opt.lite || (CR = (CR + 1) % 3) === 0) { for (let i = 0; i < NC; i += (loud > .4 ? 1 : 3)) { const b0 = base[i], j = Math.max(0, Math.sin(t * (6 + (i % 7)) + i)) * .35 * loud * ((i % 5) / 4 + .2); M4.makeTranslation(b0.x, b0.y + j, b0.z); body.setMatrixAt(i, M4); M4.makeTranslation(b0.x, b0.y + .55 + j, b0.z); head.setMatrixAt(i, M4) }
      body.instanceMatrix.needsUpdate = true; head.instanceMatrix.needsUpdate = true; }
      // camera: broadcast view; behind the goal for shots and goals
      if (G.cer && G.cer.p) { const c = G.cer.p; camPos.lerp(V3.set(c.x + Math.sin(t * .25) * 3, 2.6, c.z + 9), Math.min(1, dt * 1.5)); camLook.lerp(V3.set(0, 2.3, -5), Math.min(1, dt * 2)) }
      else if (G.phase === 'pen' && G.pen) { const gx = oppGoalX(G.pen.t), d = Math.sign(gx); camPos.lerp(V3.set(gx - d * 23, 3.4, 3.5), Math.min(1, dt * 1.6)); camLook.lerp(V3.set(gx, 1.1, 0), Math.min(1, dt * 2.5)) }
      else if (G.phase === 'var') { camPos.lerp(V3.set(REF.x + 3.5, 2.5, REF.z - 5.5), Math.min(1, dt * 2)); camLook.lerp(V3.set((REF.x + VARM.x) / 2, 1.5, (REF.z + VARM.z) / 2), Math.min(1, dt * 3)) }
      else if (sq.rl && G.phase === 'goal' && RL2.gT && performance.now() / 1000 - RL2.gT < 1.9) { const gx = oppGoalX(G.cel ? G.cel.t : G.lastGoal || 'r'), sg = Math.sign(gx); camPos.lerp(V3.set(gx - sg * 24, 10, B.z * .5 + 20), Math.min(1, dt * 3)); camLook.lerp(V3.set(gx - sg * 2, 3, B.z * .6), Math.min(1, dt * 4)) }
      else if (sq.rl && RL2.sc && (G.phase === 'shot' || G.phase === 'goal')) { const f = RL2.sc.root.position, tt = performance.now() / 1000 - (RL2.d0 || 0), gl = G.phase === 'goal', k = Math.min(1, dt / Math.max(G.ts, .3) * 2.8);
        const cy = RL2.sc.body.position.y * 1.35, an = RL2.sc.p.face + Math.PI * (gl ? .8 : 1.12) + tt * (gl ? .5 : .18), r = gl ? 10 : 9, h = gl ? 6 + Math.sin(tt * .9) * .8 : 6.6 + cy * .6;
        V3.set(clamp(f.x + Math.sin(an) * r, -X + 1, X - 1), h, clamp(f.z + Math.cos(an) * r, -34, 34)); if (RL2.cut) camPos.copy(V3); else camPos.lerp(V3, k);
        const bdx = B.x - f.x, bdz = B.z - f.z, bd = Math.hypot(bdx, bdz) || 1, lk = gl ? 0 : Math.min(3, bd) / bd; V3.set(f.x + bdx * lk, 1 + cy * .85, f.z + bdz * lk); if (RL2.cut) { camLook.copy(V3); RL2.cut = false } else camLook.lerp(V3, Math.min(1, k * 4)) }
      else if (G.phase === 'shot' && G.attack || (G.phase === 'goal' && t < G.until - 2.6)) { const gx = oppGoalX(G.attack ? G.attack.t : G.cel.t), s = Math.sign(gx); camPos.lerp(V3.set(gx + s * 14, 7.5, bz * .3 + 13 * -s), Math.min(1, dt * 2.5)); camLook.lerp(V3.set(B.x, 1, B.z), Math.min(1, dt * 5)) }
      else if (sq.rl && ME && G.phase === 'play' && RL2.cars.length) { const u = RL2.cars.find(c => c.p === ME) || RL2.cars[0], f = u.root.position, dx0 = B.x - f.x, dz0 = B.z - f.z, dl = Math.hypot(dx0, dz0) || 1, ux = dx0 / dl, uz = dz0 / dl, cy = u.body.position.y * 1.35;
        camPos.lerp(V3.set(clamp(f.x - ux * 11, -X + 2, X - 2), 4.6 + cy * .5, clamp(f.z - uz * 11, -33, 33)), Math.min(1, dt * 2.2)); camLook.lerp(V3.set(B.x, Math.max(B.y, .2) + 1.6, B.z), Math.min(1, dt * 4)) }
      else if (ME) { const fx = B.owner === ME || G.phase !== 'play' ? bx : (ME.x * .6 + bx * .4), fz = B.owner === ME || G.phase !== 'play' ? bz : (ME.z * .6 + bz * .4); camPos.lerp(V3.set(fx - ME.dir * 4, 13, fz + 24), Math.min(1, dt * 2)); camLook.lerp(V3.set(fx + ME.dir * 3, 0, fz - 1), Math.min(1, dt * 3)) }
      else { camPos.lerp(V3.set(clamp(bx * .8, -40, 40), 24, 54 + Math.abs(bz) * .1), Math.min(1, dt * 1.6)); camLook.lerp(V3.set(clamp(bx * .9, -45, 45), 0, bz * .35 - 1), Math.min(1, dt * 2.2)) }
      cam.position.copy(camPos); if (RL2.shake > 0) { cam.position.x += (Math.random() - .5) * RL2.shake; cam.position.y += (Math.random() - .5) * RL2.shake; RL2.shake = Math.max(0, RL2.shake - dt * 1.6) } cam.lookAt(camLook); if (window.__FBDBG) window.__FBDBG(cam, P, T3, typeof VS !== 'undefined' ? VS : null);
    }
    let raf = 0, alive = true, FR = { k: 0, ema: 8, slow: false }, CR = 0;
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (opt.lite && FR.slow && (FR.k = (FR.k + 1) % 2)) return;                 // slow phones only: half rate
      if (document.hidden) { T0 = performance.now(); return }
      const n = performance.now(), dt = Math.min(.1, (n - T0) / 1000); T0 = n; const sdt = dt * G.ts; simT += sdt;
      const r0 = performance.now(); step(sdt); R.render(scene, cam); if (opt.lite) { FR.ema = FR.ema * .95 + (performance.now() - r0) * .05; if (!FR.slow && FR.ema > 13) FR.slow = true; else if (FR.slow && FR.ema < 6) FR.slow = false }
    }
    // the student's own player: a ring under the feet and his name above
    let ME = null, meRing = null, meTag = null, meT = -99;
    if (opt.me) {
      ME = P.find(p => p.t === opt.me.t && p.role === 'fw');
      meRing = new T3.Mesh(new T3.RingGeometry(.75, 1, 32), new T3.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .95, side: T3.DoubleSide, depthWrite: false })); meRing.rotation.x = -Math.PI / 2; scene.add(meRing);
      const tg = cnv(512, 128, (x, w, h) => { x.fillStyle = 'rgba(20,26,51,.85)'; x.beginPath(); x.roundRect ? x.roundRect(8, 18, w - 16, h - 36, 40) : x.rect(8, 18, w - 16, h - 36); x.fill(); x.fillStyle = '#ffd23f'; x.font = "800 58px 'Baloo Bhaijaan 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⭐ ' + (opt.me.name || 'أنت'), w / 2, h / 2 + 4) });
      meTag = new T3.Sprite(new T3.SpriteMaterial({ map: tg, depthTest: false })); meTag.scale.set(4.2, 1.05, 1); scene.add(meTag);
    }
    const stepBase = step;
    step = dt => { stepBase(dt); if (ME) { meRing.position.set(ME.x, .03, ME.z); meRing.scale.setScalar(1 + Math.sin(simT * 5) * .08); meTag.position.set(ME.x, 2.9, ME.z) } };
    TBS.live++;
    kickoff('r'); frame();
    return {
      answer(t, name, mine) { if (mine && ME) { meT = now(); G.last[t] = name; G.push[t] = 2; setTimeout(() => G.push[t] = 0, 4000); if (G.phase === 'play' && B.owner !== ME) { B.fl = null; giveTo(ME); G.next = now() + 1.1 } return }
        G.last[t] = name; G.push[t] = 2; setTimeout(() => G.push[t] = Math.max(0, G.push[t] - 1), 2500); setTimeout(() => G.push[t] = 0, 5000);
        if (G.phase === 'play' && (!B.owner || B.owner.t !== t) && !B.fl) { const p = near(t, B.x, B.z); if (p && Math.hypot(p.x - B.x, p.z - B.z) < 14) { giveTo(p); G.next = now() + .9; footCom(`${name} يفتك الكرة لـ${TEAMS[t].n}!`) } else footCom(`${TEAMS[t].n} يضغط بقوة…`) } },
      lose() { if (ME && B.owner === ME && G.phase === 'play') { const p = near(ME.t === 'r' ? 'b' : 'r', ME.x, ME.z); if (p) { B.owner = p; G.next = now() + 1; sfxKick() } } },
      setGoals(gl) { setTimeout(() => scoreBug(false), 0);
        // count a backlog straight away (all but the newest goal), so the score matches every other screen
        ['r', 'b'].forEach(t => { const tie = (gl.tie || {})[t] || [], busy = (G.var && G.var.t === t) || (G.pen && G.pen.t === t); let n = 0; while (!busy && gl[t] - G.shown[t] > 1 && !tie.includes(G.shown[t]) && G.phase !== 'end') { G.shown[t]++; n++ } if (n) { if (G.want[t] < G.shown[t]) G.want[t] = G.shown[t]; footCom(`⚽ هدف لـ${TEAMS[t].n} — النتيجة ${G.shown.r} - ${G.shown.b}`); setTimeout(() => scoreBug(true), 0) } });
   ['r', 'b'].forEach(t => { const tie = (gl.tie || {})[t] || []; if (!sq.rl && gl[t] > G.want[t] && tie.includes(gl[t] - 1)) { G.varQ = G.varQ || { r: 0, b: 0 }; G.varQ[t] = 1 } }); ['r', 'b'].forEach(t => { if (gl[t] > G.want[t]) { G.want[t] = gl[t]; G.scorer[t] = (gl.nm && gl.nm[t]) || G.last[t]; if (ME && ME.t === t && (gl.me ? gl.me[t] : now() - meT < 6) && G.phase === 'play') { if (B.owner !== ME) { B.fl = null; giveTo(ME) } G.next = now() + .5 } else if (G.phase === 'play' && (!B.owner || B.owner.t !== t)) { const p = P.filter(q => q.t === t && q.role === 'fw').sort((a, b) => Math.abs(oppGoalX(t) - a.x) - Math.abs(oppGoalX(t) - b.x))[0]; if (p) { B.fl = null; giveTo(p); G.next = now() + .8 } } } }) },
      clock(m) { G.minute = m; const c = host.querySelector('#fbCk'); if (c) c.textContent = m + "'" },
      motm(name, t) {                                                            // the award ceremony in the stadium
        if (G.motm) return; G.motm = true;
        if (G.var) { if (G.var.el) G.var.el.remove(); G.var = null } host.querySelectorAll('.fb-var').forEach(e => e.remove()); G.phase = 'end';
        const tx = cnv(1024, 576, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h) });
        const draw = img => { const c = tx.image, x = c.getContext('2d'), w = c.width, h = c.height; const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#fff4cc'); x.fillStyle = g; x.fillRect(0, 0, w, h);
          if (img) { x.globalAlpha = .16; const s = Math.min(w / img.width, h / img.height) * .95; x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); x.globalAlpha = 1 }
          x.fillStyle = '#b8860b'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14);
          x.textAlign = 'center'; x.fillStyle = '#1b1f45'; x.font = "900 86px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('MAN OF THE MATCH', w / 2, 150);
          x.fillStyle = '#b8860b'; x.font = "800 44px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('أفضل لاعب في المباراة', w / 2, 225);
          x.fillStyle = TEAMS[t] ? TEAMS[t].c : '#1b1f45'; x.font = "900 96px 'Baloo Bhaijaan 2', sans-serif"; x.fillText(String(name).slice(0, 18), w / 2, 380);
          x.fillStyle = '#1b1f45'; x.font = "800 40px 'Baloo Bhaijaan 2', sans-serif"; x.fillText('🏆 ' + (TEAMS[t] ? TEAMS[t].n : ''), w / 2, 470); tx.needsUpdate = true };
        draw(null);
        const board = new T3.Group(), post = new T3.MeshStandardMaterial({ color: 0x2b2f38, metalness: .6, roughness: .4 });
        const pl = new T3.Mesh(new T3.PlaneGeometry(8, 4.5), new T3.MeshBasicMaterial({ map: tx })); pl.position.y = 3.4; board.add(pl);
        const fr = new T3.Mesh(new T3.BoxGeometry(8.3, 4.8, .15), post); fr.position.set(0, 3.4, -.1); board.add(fr);
        [-1, 1].forEach(k => { const p = new T3.Mesh(new T3.BoxGeometry(.18, 1.2, .18), post); p.position.set(k * 3.6, .6, -.1); board.add(p) });
        board.position.set(0, 0, -7); scene.add(board);
        const pl2 = P.find(p => p.t === t && p.role === 'fw') || P.find(p => p.t === t);
        if (pl2) { pl2.x = 0; pl2.z = -3.2; pl2.vx = pl2.vz = 0; pl2.face = 0; pl2.champ = true;
          const cup = new T3.Group(), gold = new T3.MeshStandardMaterial({ color: 0xffc83d, metalness: .55, roughness: .22, emissive: 0x6b4a00, emissiveIntensity: .55 });
          const bowl = new T3.Mesh(new T3.LatheGeometry([[0, 0], [.13, 0], [.13, .04], [.08, .06], [.05, .12], [.04, .24], [.07, .28], [.15, .34], [.21, .48], [.22, .6], [.2, .64], [.18, .62], [0, .58]].map(([a, b]) => new T3.Vector2(a, b)), 28), gold); bowl.castShadow = true; cup.add(bowl);
          const base = new T3.Mesh(new T3.CylinderGeometry(.15, .17, .09, 20), new T3.MeshStandardMaterial({ color: 0x2b1d0e, roughness: .5 })); base.position.y = -.04; cup.add(base);
          [-1, 1].forEach(k => { const h = new T3.Mesh(new T3.TorusGeometry(.09, .018, 8, 16, Math.PI * 1.25), gold); h.position.set(k * .22, .47, 0); h.rotation.z = k > 0 ? -Math.PI * .62 : Math.PI * 1.62; cup.add(h) });
          cup.scale.setScalar(1.3); cup.position.set(0, 2.02, .06); pl2.m.root.add(cup); pl2.cup = cup }
        G.cer = { p: pl2, t0: now(), board }; banner(t, '🏅 MAN OF THE MATCH', name); try { FX.fanfare(); FX.cheer(3, .4) } catch (e) {} roar(.18, 5);
      },
      snap(name, t) {                                                            // the man of the match lifting the cup, 1080×1350
        if (!G.motm) this.motm(name, t);
        return new Promise(ok => setTimeout(() => {
          try {
            const W = 1080, H = 1350, pr = R.getPixelRatio(), sz = R.getSize(new T3.Vector2()), c2 = cam.clone(), p = G.cer && G.cer.p;
            if (p) { p.x = 0; p.z = -3.2; p.face = 0; p.m.root.position.set(0, .1, -3.2); p.m.root.rotation.set(0, 0, 0); if (p.m.hd) p.m.hd.rotation.y = 0; if (p.m.up) p.m.up.rotation.y = 0 }
            const bd = G.cer && G.cer.board; if (bd) bd.visible = false;
            const hid = P.filter(q => q !== p && q.m.root.visible && q.z > -6 && Math.abs(q.x) < 9); hid.forEach(q => q.m.root.visible = false);    // nobody in front of him
            const tagV = typeof meTag !== 'undefined' && meTag ? meTag.visible : null; if (tagV != null) meTag.visible = false;
            c2.aspect = W / H; c2.fov = 46; c2.position.set(1.0, 1.0, 1.7); c2.lookAt(0, 1.78, -3.2); c2.updateProjectionMatrix();
            R.setPixelRatio(1); R.setSize(W, H, false); R.render(scene, c2); const url = R.domElement.toDataURL('image/jpeg', .93); if (bd) bd.visible = true; hid.forEach(q => q.m.root.visible = true); if (tagV != null) meTag.visible = tagV;
            R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); R.render(scene, cam); ok(url);
          } catch (e) { ok(null) }
        }, G.cer && now() - G.cer.t0 > 1.2 ? 60 : 1600));
      },
      shown: () => G.shown, trick: id => { G.forceTrk = id },
    done: () => G.phase === 'end',
      final(w, gl) { if (G.phase === 'end') return; if ((G.want.r > G.shown.r || G.want.b > G.shown.b) && !G.hold) { G.hold = performance.now(); } if (G.hold && performance.now() - G.hold < (G.var || G.pen ? 24000 : 8000) && (G.want.r > G.shown.r || G.want.b > G.shown.b)) return; G.shown = { ...gl }; scoreBug(true); G.phase = 'end'; G.end = w; G.ts = 1; B.owner = null; B.fl = null; rlWh(.6); setTimeout(() => rlWh(.6), 700); setTimeout(() => rlWh(1), 1400);
        banner(w === 'd' ? 'x' : w, 'نهاية المباراة', w === 'd' ? 'تعادل!' : `فاز ${TEAMS[w].n} ${gl.r} - ${gl.b}`); roar(.15, 5); if (sq.rl) try { tbEnd() } catch (e) {} const c = host.querySelector('#fbCk'); if (c) c.textContent = '90\'' },
      stop() { if (alive) TBS.live = Math.max(0, TBS.live - 1); alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { RL2.hum && RL2.hum.stop(); RL2.hum = null } catch (e) {} try { crowd && crowd.bed.stop(); crowd && clearTimeout(crowd.tm); crowd = null } catch (e) {} scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); R.dispose(); R.domElement.remove() },
    };
  }

  window.ARENA = {
    load, webgl,
    lang(l) { LANG = l === 'en' ? 'en' : 'ar'; TEAMS.r.n = TR('فريقك', 'Your team'); TEAMS.b.n = TR('الخصم', 'Rivals'); },
    com(el) { COM = el; },
    mute(m) { window.ARENA_MUTE = !!m; BEDS.forEach(b => b.re()); },
    sfx: FX,
    foot(host, opt) { return footEngine(host, {}, opt || {}); },
    car(host, sq, opt) { return carEngine(host, sq, opt || {}); },
    castle(host, opt) { return castleEngine(host, opt || {}); },
    hoops(host, opt) { return hoopsEngine(host, opt || {}); },
    maze(opt) { return mazeEngine(opt || {}); },
    bask(host, opt) { return bbEngine(host, {}, opt || {}); },
    fort(host, opt) { return ftEngine(host, {}, opt || {}); },
    rocket(host, opt) { return rocketEngine(host, opt || {}); },
    obby(host, opt) { return obbyEngine(host, opt || {}); },
    build(host, opt) { return brEngine(host, opt || {}); },
    swim(host, n, opt) { return swimEngine(host, { n }, opt || {}); },
    plat(host, opt) { return platEngine(host, opt || {}); },
    turbo(host, opt) { return turboEngine(host, { rl: true }, opt || {}); }
  };
})();
