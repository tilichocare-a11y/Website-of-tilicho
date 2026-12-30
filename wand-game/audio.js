// Sound: recorded-style effects, music, room tone and voices. Everything is embedded, nothing is fetched.
const Sound = (() => {
  const A = { on: true, ctx: null, buf: {}, voice: {}, ready: false };
  let master, music, sfx, vox, scrubG, scrubS, analyser, silent;
  const decode = b64 => new Promise(res => { try { const p = A.ctx.decodeAudioData(unb64(b64), res, () => res(null)); p?.catch?.(() => res(null)); } catch { res(null); } });
  // Phones only let a page make sound after a tap, and an iPhone's silent switch mutes web audio unless the page says it is media.
  function make() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C || A.ctx) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    const c = A.ctx = new C({ latencyHint: 'interactive' }), comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3.2; comp.attack.value = .004; comp.release.value = .2;
    master = c.createGain(); master.gain.value = A.on ? 1.25 : 0; analyser = A.analyser = c.createAnalyser(); analyser.fftSize = 1024; master.connect(comp); comp.connect(analyser); analyser.connect(c.destination);
    const bus = v => { const g = c.createGain(); g.gain.value = v; g.connect(master); return g; }; music = bus(.5); sfx = bus(1); vox = bus(1.35); scrubG = bus(0);
    (async () => { const first = ['tap', 'click', 'phone', 'chime', 'step1', 'step2', 'whoosh']; for (const k of [...first, ...Object.keys(SOUNDS).filter(k => !first.includes(k))]) { A.buf[k] = await decode(SOUNDS[k][0]); if (k === 'whoosh') A.ready = true; if (k === 'music') loops(); if (k === 'scrub') scrubLoop(); } })();
  }
  const loop = (k, out, v) => { const b = A.buf[k]; if (!b) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = b; s.loop = true; const len = SOUNDS[k][1], pad = Math.max(0, b.duration - len) / 2; s.loopStart = pad; s.loopEnd = Math.min(b.duration, pad + len); g.gain.value = v; s.connect(g).connect(out); s.start(0, pad); return s; };
  const loops = () => { loop('music', music, 1); if (A.buf.ambience) loop('ambience', music, 1.6); else decode(SOUNDS.ambience[0]).then(b => { A.buf.ambience = b; loop('ambience', music, 1.6); }); };
  const scrubLoop = () => { scrubS = loop('scrub', scrubG, 1); };
  A.unlock = () => {
    make(); const c = A.ctx; if (!c) return; if (c.state !== 'running') c.resume().catch(() => {});
    if (!silent && /iP(hone|ad|od)/.test(navigator.userAgent) && !navigator.audioSession) { silent = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); silent.loop = true; silent.play().catch(() => {}); }
  };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, A.unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!A.ctx) return; document.hidden ? A.ctx.suspend() : A.ctx.resume(); });
  A.set = on => { A.on = on; if (A.ctx) master.gain.setTargetAtTime(on ? 1.25 : 0, A.ctx.currentTime, .03); };
  A.play = (k, { v = 1, rate = 1, jitter = 0, at = 0, pan = 0 } = {}) => {
    const c = A.ctx, b = A.buf[k]; if (!c || !b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() - .5) * 2 * jitter); g.gain.value = v;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(sfx); } else s.connect(g).connect(sfx); s.start(c.currentTime + at);
  };
  A.scrub = (speed, on) => { if (!A.ctx || !scrubG) return; const t = A.ctx.currentTime; scrubG.gain.setTargetAtTime(on ? Math.min(1.5, speed * 2.6) : 0, t, .05); if (scrubS) scrubS.playbackRate.setTargetAtTime(.8 + Math.min(.7, speed * .8), t, .08); };
  let cur = null;
  A.stopVoice = () => { try { cur?.stop(); } catch {} cur = null; };
  A.speak = async (lang, id, still = () => true) => {             // plays a line and lowers the music under it
    const c = A.ctx, d = window.VOICE?.[lang]?.[id]; if (!c || !d) return; const key = lang + id; A.voice[key] ??= decode(d[0]); const b = await A.voice[key]; if (!b || !still()) return; A.stopVoice();
    const s = cur = c.createBufferSource(); s.buffer = b; s.connect(vox); s.start(); const t = c.currentTime; music.gain.setTargetAtTime(.12, t, .08); music.gain.setTargetAtTime(.5, t + b.duration, .4); return b.duration;
  };
  A.preload = (lang, ids) => { if (A.ctx) ids.forEach(id => { const d = window.VOICE?.[lang]?.[id]; if (d) A.voice[lang + id] ??= decode(d[0]); }); };
  A.level = () => { if (!analyser) return 0; const d = new Float32Array(1024); analyser.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, x) => a + x * x, 0) / 1024); };
  return A;
})();
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
const sfx = {
  click() { Sound.play('click', { v: 1.25 }); buzz([12, 30, 28]); }, slide() { Sound.play('slide', { v: .7, jitter: .12 }); }, tap() { Sound.play('tap'); }, release() { Sound.play('release'); buzz(18); },
  step() { Sound.play(Math.random() < .5 ? 'step1' : 'step2', { v: .9, jitter: .06 }); }, pop(n) { Sound.play('pop', { rate: 1 + Math.min(n, 12) * .05 }); buzz(14); }, spray() { Sound.play('spray', { v: .5 }); },
  flush() { Sound.play('flush'); }, pour() { Sound.play('pour'); }, gurgle() { Sound.play('gurgle', { v: .9 }); }, drip() { Sound.play('drip', { v: .5, jitter: .1 }); }, whoosh() { Sound.play('whoosh', { v: .8, jitter: .08 }); },
  thud() { Sound.play('thud', { v: .9 }); buzz(20); }, plop() { Sound.play('plop'); buzz(24); }, chime() { Sound.play('chime', { v: .8 }); }, sparkle() { Sound.play('sparkle', { v: .8 }); }, win() { Sound.play('cheer'); }, bad() { Sound.play('bad', { v: .7 }); }, bell() { Sound.play('bell'); }, phone() { Sound.play('phone', { v: .9 }); buzz([200, 120, 200]); }, card(i = 0) { Sound.play(i % 2 ? 'card2' : 'card1', { jitter: .1 }); }
};
