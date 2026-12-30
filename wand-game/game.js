(async () => {
const $ = id => document.getElementById(id), stage = $('stage'), dock = $('dock');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tilicho-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tilicho-' + k, JSON.stringify(v)); } catch {} } };
let lang = store.get('lang', 'en'), L = TEXT[lang], best = store.get('best3', []), level = 0, scent = 'blue';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

Sound.on = store.get('sound', true);
const progress = k => { $('loadBar').style.width = Math.round(k * 100) + '%'; }, breathe = () => new Promise(r => setTimeout(r, 16));

/* ================= renderer and world ================= */
const scene = new T.Scene(); scene.background = new T.Color(0xcfe0ec);
const cam = new T.PerspectiveCamera(46, 1, .03, 30), GFX = makeRenderer($('view'), scene, cam, stage), rdr = GFX.rdr;
progress(.1); await breathe(); await loadHDR(rdr, scene); progress(.25); makeMaterials();
const sun = new T.DirectionalLight(0xffe9cf, 2.6); sun.position.set(-1.5, 3.7, 2.5); sun.target.position.set(0, .3, -.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(TOUCH ? 1536 : 2048); Object.assign(sun.shadow.camera, { left: -2.3, right: 2.3, top: 2.2, bottom: -2, near: .5, far: 8 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .009; scene.add(sun, sun.target);
const sky = new T.DirectionalLight(0xbfe0ff, .55); sky.position.set(-1.3, 2.2, -1.5); sky.target.position.set(.3, .4, .4); scene.add(sky, sky.target);
const hemi = new T.HemisphereLight(0xe6f2ff, 0xc9b9a0, .35); scene.add(hemi);
const ROOM = makeRoom(scene), phone = ROOM.phone; progress(.45); await breathe();

const POS = { toilet: V(.35, 0, -1.2), caddy: V(-.36, 0, -1.3), bin: V(1.12, 0, -1.12), old: V(.73, 0, -1.26), counter: V(-1.15, .863, -1.4) };
const western = Object.assign(makeToilet(), { squat: false, top: .42, stand: V(-.03, 0, -.78), hip: .77, lean: .42, reach: .98, near: [[.45, 1.14, -.78], [.35, .28, -1.13]], far: [[.78, 1.3, -.5], [.27, .43, -1.12]] });
const squat = Object.assign(makeSquat(), { squat: true, top: .2, stand: V(.06, 0, -.7), hip: .68, lean: .8, reach: .72, near: [[.48, .95, -.82], [.34, .08, -1.2]], far: [[.86, 1.22, -.52], [.25, .3, -1.14]] });
let toilet = western; for (const t of [western, squat]) { t.g.position.copy(POS.toilet); scene.add(t.g); } squat.g.visible = false;
const fit = () => { toilet = LEVELS[level].squat ? squat : western; western.g.visible = toilet === western; squat.g.visible = toilet === squat; PAN = toilet.secs; STAND.toilet = toilet.stand; };
const bin = makeBin(); bin.position.copy(POS.bin); scene.add(bin);
const box = makeBox(); box.g.position.copy(POS.counter).add(V(-.12, 0, .02)); box.g.rotation.y = .12; scene.add(box.g);
const caddy = makeCaddy(16); caddy.g.scale.setScalar(.001); scene.add(caddy.g);
const tilicho = makeWand(), brush = makeBrush(), holder = makeHolder(); scene.add(tilicho.g, brush.g, holder); let wand = tilicho;     // wand: whatever is in the hand
const kitUpper = V(), kitQ = new T.Quaternion();
progress(.6); await breathe(); const me = makePlayer(scene); me.onStep = () => sfx.step(); progress(.8); await breathe();
const marker = new T.Group(); scene.add(marker);
{ const r = mesh(new T.RingGeometry(.15, .19, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xe11b22, transparent: true, depthWrite: false }), 0, .025, 0, marker), a = mesh(new T.ConeGeometry(.05, .085, 4).rotateX(Math.PI), new T.MeshStandardMaterial({ color: 0xe11b22, roughness: .4, emissive: 0x6a0008 }), 0, .5, 0, marker); marker.userData = { r, a }; }

/* particle pools */
function pool(n, geo, m) { const im = new T.InstancedMesh(geo, m, n), o = new T.Object3D(), P = Array.from({ length: n }, () => ({ l: 0 })); im.frustumCulled = false; scene.add(im); for (let i = 0; i < n; i++) im.setColorAt(i, new T.Color(1, 1, 1)); let k = 0; return { P, add(p, v, s, l, c, g = 0, spin = 0) { const q = P[k]; q.go = 0; Object.assign(q, { p: p.clone(), v: v.clone(), s, l, L: l, g, spin, a: Math.random() * 6 }); if (c) im.setColorAt(k, c); im.instanceColor.needsUpdate = true; k = (k + 1) % n; }, tick(dt) { for (let i = 0; i < n; i++) { const q = P[i]; if (q.l > 0) { q.l -= dt; q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < .02) { q.p.y = .02; q.v.multiplyScalar(.2); } o.position.copy(q.p); o.scale.setScalar(q.s * Math.max(0, Math.min(1, q.l / q.L * 3, (q.L - q.l) * 14))); q.spin ? o.rotation.set(q.a + q.l * q.spin, q.l * q.spin * 1.3, q.a) : o.quaternion.copy(cam.quaternion); } else o.scale.setScalar(0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; } }; }
const suds = pool(TOUCH ? 260 : 460, new T.SphereGeometry(1, 10, 7), skinShader(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .22, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: 1.1 }), 1.5));
const bubbles = pool(TOUCH ? 120 : 170, new T.SphereGeometry(1, 12, 9), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .08, transparent: true, opacity: .62, envMapIntensity: 1.6, clearcoat: 1, iridescence: TOUCH ? 0 : 1, iridescenceIOR: 1.35 }));
const starS = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, r = i % 2 ? .17 : 1; i ? starS.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starS.moveTo(r, 0); }
const sparks = pool(70, new T.ShapeGeometry(starS), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false, transparent: true, depthWrite: false }));
const paper = pool(140, new T.PlaneGeometry(1, .6), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6 }));
const col = h => new T.Color(h), rnd = (a = 1) => (Math.random() - .5) * 2 * a;
const spark = (p, n = 10, r = .1, s = .022) => { for (let i = 0; i < n; i++) sparks.add(p.clone().add(V(rnd(r), rnd(r), rnd(r * .6))), V(rnd(.08), .06 + Math.random() * .1, rnd(.05)), s * (.5 + Math.random()), .5 + Math.random() * .7, col([0xffffff, 0x9be7ff, 0xffffff][i % 3])); };
const confetti = p => { if (calm) return; for (let i = 0; i < 130; i++) paper.add(p.clone().add(V(rnd(.5), rnd(.15), rnd(.3))), V(rnd(.9), 1.2 + Math.random() * 1.6, rnd(.7)), .018 + Math.random() * .016, 2.4 + Math.random() * 1.6, col([0xe11b22, 0x1257d6, 0xffffff, 0x35c3f3, 0xffc91f][i % 5]), 2.3, 5); };
const pops = $('pops'), say = (txt, p, big) => { const e = document.createElement('b'), q = p.clone().project(cam); e.textContent = txt; e.style.left = clamp((q.x + 1) * 50, 14, 86) + '%'; e.style.top = clamp((1 - q.y) * 50, 14, 88) + '%'; if (big) e.className = 'big'; pops.append(e); { const half = e.offsetWidth / 2 + 14, w = pops.clientWidth; e.style.left = clamp(parseFloat(e.style.left) / 100 * w, Math.min(half, w / 2), Math.max(w - half, w / 2)) + 'px'; }     // keep long words on screen
  setTimeout(() => e.remove(), big ? 1500 : 900); };

/* ================= timing helpers ================= */
const jobs = new Set(); let now = 0;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const tw = (sec, fn, e = ease) => new Promise(done => { const t0 = now, j = () => { const k = clamp((now - t0) / sec, 0, 1); fn(e(k), k); if (k >= 1) { jobs.delete(j); done(); } }; jobs.add(j); });
const wait = s => tw(s, () => {});
let act = null, mode = null;                                   // act: resolver for the big button; mode: per-frame handler of the current mini-game
const pressed = () => new Promise(r => act = r);

/* ================= camera ================= */
const shot = { p: V(0, 1.5, 3), l: V(0, .8, -1), k: 5 }, cp = V(0, 1.6, 3.6), cl = V(0, .8, -1);
const view = (p, l, k = 4) => { shot.p.set(...p); shot.l.set(...l); shot.k = k; shot.follow = false; };
let camYaw = 0; const cpv = V(), clv = V();
function spring(x, to, v, time, dt) { const w = 2 / time, e = w * dt, k = 1 / (1 + e + .48 * e * e + .235 * e * e * e); for (const a of 'xyz') { const d = x[a] - to[a], t = (v[a] + w * d) * dt; v[a] = (v[a] - w * t) * k; x[a] = to[a] + (d + t) * k; } }
const follow = () => { shot.follow = true; shot.k = 5; };
function moveCam(dt) {
  if (shot.follow) { camYaw = lerp(camYaw, clamp(me.yaw, -.5, .5), 1 - Math.exp(-dt * 1.6)); shot.p.copy(V(.42, 1.95, 1.95).applyAxisAngle(UP, camYaw).add(me.pos)); shot.p.x = clamp(shot.p.x, -1.8, 1.8); shot.l.copy(V(.12, .95, -.85).applyAxisAngle(UP, camYaw).add(me.pos)); }
  spring(cp, shot.p, cpv, 1.75 / shot.k, dt); spring(cl, shot.l, clv, 1.6 / shot.k, dt); cam.position.copy(cp);
  if (!calm) { cam.position.x += Math.sin(now * .63) * .004 + Math.sin(now * 1.31) * .002; cam.position.y += Math.sin(now * .83 + 1) * .0035; }
  if (cam.aspect < .95) cam.position.lerp(cl, -clamp((.95 - cam.aspect) * .42, 0, .22));   // step back on tall phones
  cam.lookAt(cl);
}
function size() { if (!GFX.size()) return; cam.aspect = GFX.w / GFX.h; cam.fov = cam.aspect < .8 ? 56 : cam.aspect < 1.2 ? 50 : 42; cam.updateProjectionMatrix(); }
const resize = new ResizeObserver(size); resize.observe(stage);

/* ================= input ================= */
const ptr = { x: 0, y: 0, down: false, dx: 0, dy: 0, touch: false }, keys = {};
const setP = e => { const r = stage.getBoundingClientRect(); ptr.touch = e.pointerType !== 'mouse'; ptr.x = (e.clientX - r.left) / r.width * 2 - 1; ptr.y = 1 - (e.clientY - r.top) / r.height * 2; };
const cv = $('view');
cv.addEventListener('pointerdown', e => { setP(e); ptr.down = true; ptr.sx = e.clientX; ptr.sy = e.clientY; ptr.lx = e.clientX; ptr.ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch {}  mode?.down?.(); });
cv.addEventListener('pointermove', e => { setP(e); if (ptr.down) { ptr.dx += e.clientX - ptr.lx; ptr.dy += e.clientY - ptr.ly; ptr.lx = e.clientX; ptr.ly = e.clientY; } });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { ptr.down = false; mode?.up?.(); });
addEventListener('keydown', e => { if (/^(BUTTON|A|INPUT)$/.test(document.activeElement?.tagName) && (e.key === ' ' || e.key === 'Enter')) return; keys[e.key.toLowerCase()] = true; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(); } if (e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; ptr.down = false; });
const axis = () => V((keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), 0, (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0));
const press = () => { if (act && !$('go').hidden) { const a = act; act = null;  sfx.tap(); a(); } };
// After fast rubbing some phones drop the click that should follow a tap, so touch acts on finger-up.
let tapped = -1e9;
$('go').addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; const b = $('go').getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return; tapped = performance.now(); press(); });
$('go').onclick = e => { if (e.detail === 0 || performance.now() - tapped > 600) press(); };
const ray = new T.Raycaster(), hit = V();

/* ================= dock (instructions) ================= */
let card = null;
const show = (key, goText, extra = '') => { card = [key, goText, extra]; const t = L[key]; $('pill').textContent = t[0]; $('word').textContent = t[1]; $('hint').textContent = t[2]; const g = goText === undefined ? t[3] : goText ? L[goText] : ''; $('go').textContent = g; $('go').hidden = !g; $('go').className = extra; $('play').hidden = false; $('home').hidden = $('end').hidden = true; dock.className = ''; $('scents').hidden = key !== 'load'; };
const hint = t => { $('hint').textContent = t; };
const TOLD = () => LEVELS[level].versus;
const STEPS = ['call', 'box', 'lock', 'load', 'scrub', 'flush', 'toss'];
const step = k => { const b = stepsSkipped ? STEPS.slice(3) : STEPS, a = !TOLD() ? b.filter(s => s !== 'call') : stepsSkipped ? ['old', 'back', ...b] : ['call', 'old', 'back', ...b.slice(1)]; $('steps').innerHTML = a.map(s => `<i class="${a.indexOf(s) < a.indexOf(k) ? 'did' : s === k ? 'now' : ''}"></i>`).join(''); $('steps').hidden = false; };
let stepsSkipped = false;

/* ================= dialogue: voice, subtitles, lip sync, expression ================= */
let lineNo = 0, epoch = 0, waiting = 0, speaking = false, tail = Promise.resolve(); const spoken = new Set();
let resting = 'calm';
// A line that has started is always spoken to its end. The next one follows if it still fits what is on screen; a comment that would come late is left out.
const STORY = new Set(['call1', 'call2', 'start2', 'start4', 'start5', 'old1', 'old3', 'old4', 'sol1', 'sol2', 'end1', 'end2']), LATE = { box2: 1.2, lock1: 2, load1: 2, scrub1: 1.2, toss1: 1 };     // seconds a line may wait, .6 for the others
let asked = 0; const lateBy = {};
function talk(id) {
  const e = epoch, n = ++asked, t = performance.now(); waiting++; speaking = true; spoken.add(id);
  const p = tail.then(() => e === epoch && (STORY.has(id) || n === asked && performance.now() - t < (LATE[id] ?? .6) * 1e3) ? (lateBy[id] = Math.round(performance.now() - t), line(id, e)) : null).then(() => { if (e === epoch) speaking = --waiting > 0; }); tail = p; return p;
}
async function line(id, e) {
  const n = ++lineNo, l = LINES[id], d = window.VOICE?.[lang]?.[id]; spoken.add(id);
  const dur = await Sound.speak(lang, id, () => e === epoch) || (d ? d[1] : 1 + l[lang].length * .06); if (e !== epoch) return;       // timed from the moment the voice really starts
  const t0 = performance.now(); $('who').textContent = L.names[l.who]; $('sub').className = l.who; $('line').textContent = l[lang]; $('sub').hidden = false;
  if (l.who === 'asha') { me.mood = l.mood; me.talk = () => { const k = Math.floor((performance.now() - t0) / 40 + 1); return d && k < d[2].length ? [d[2][k] / 9, d[3][k] / 9] : null; }; } else me.talk = null;
  await wait(dur + .06); if (n !== lineNo || e !== epoch) return; me.talk = null; wait(.55).then(() => { if (n === lineNo) { $('sub').hidden = true; me.mood = resting; } });
}
const chat = id => { if (!speaking && !spoken.has(id)) talk(id); }, hush = () => { epoch++; lineNo++; waiting = 0; speaking = false; tail = Promise.resolve(); me.talk = null; $('sub').hidden = true; Sound.stopVoice(); };

/* ================= walking ================= */
const STAND = { old: V(.62, 0, -.74), phone: V(-.84, 0, -.76), box: V(-1.12, 0, -.74), caddy: V(-.46, 0, -.76), toilet: V(-.03, 0, -.78), bin: V(.74, 0, -.7) };
const turn = (d, dt, k = 9) => { let a = d - me.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); me.yaw += a * (1 - Math.exp(-dt * k)); return Math.abs(a); };
const BOUNDS = p => { p.x = clamp(p.x, -1.6, 1.55); p.z = clamp(p.z, -.8, 1.7); };
async function walkTo(spot, faceP) {
  ptr.down = false; follow();           // ignore a finger still held from the last mini-game
  marker.visible = true; marker.position.copy(spot); let auto = false; const j0 = pressed().then(() => auto = true);
  await new Promise(done => { mode = { tick(dt) {
    const d = spot.clone().sub(me.pos).setY(0), a = axis(); let m = V();
    if (a.lengthSq()) { auto = false; if (!act) pressed().then(() => auto = true); m = a.normalize(); }
    else if (ptr.down) { const x = ptr.lx - ptr.sx, y = ptr.ly - ptr.sy, l = Math.hypot(x, y); if (l > 10) { auto = false; if (!act) pressed().then(() => auto = true); m = V(x / l, 0, y / l).multiplyScalar(Math.min(1, l / 60)); } }
    if (!m.lengthSq() && auto) m = d.clone().normalize(); else m.applyAxisAngle(UP, camYaw);
    const sp = m.length() * 1.25; me.speed = lerp(me.speed, sp, 1 - Math.exp(-dt * 10));
    if (sp > .05) { me.pos.addScaledVector(m, Math.min(1.25 * dt, auto ? d.length() : 9)); BOUNDS(me.pos); turn(Math.atan2(-m.x, -m.z), dt); }
    if (d.length() < (auto ? .04 : .17)) { mode = null; done(); }
  } }; });
  act = null; marker.visible = false; $('go').hidden = true; const p0 = me.pos.clone(), y0 = me.yaw; let y1 = Math.atan2(-(faceP.x - spot.x), -(faceP.z - spot.z)); y1 = y0 + Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
  await tw(.35, k => { me.pos.lerpVectors(p0, spot, k); me.yaw = lerp(y0, y1, k); me.speed = (1 - k) * .5; }); me.speed = 0;
}

/* ================= holding the wand ================= */
const W = { p: V(), q: new T.Quaternion(), hold: false, grip: .455, tp: V(), tq: new T.Quaternion(), k: 0, carry: false };
const gripWorld = (g, y, bendIt) => V(0, y, bendIt ? -.62 * y * y : 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())).add(g.getWorldPosition(V()));
const place = (p, y, z = V(0, .2, 1)) => { W.tp.copy(p); W.tq.copy(basis(y, z)); };
function carryPose() { const f = V(0, 0, -1).applyAxisAngle(UP, me.yaw), r = V(1, 0, 0).applyAxisAngle(UP, me.yaw), up = f.clone().multiplyScalar(-.42).addScaledVector(r, -.05).add(V(0, .9, 0)).normalize(); const h = me.pos.clone().addScaledVector(r, .27).addScaledVector(f, .3).setY(.96 + Math.sin(me.phase * 2) * .008); place(h.addScaledVector(up, -.44), up, f); }
function updateWand(dt) {
  if (!W.hold) return; if (W.carry) carryPose();
  const f = W.k ? 1 - Math.exp(-dt * W.k) : 1; W.p.lerp(W.tp, f); W.q.slerp(W.tq, f); wand.g.position.copy(W.p); wand.g.quaternion.copy(W.q); wand.g.updateMatrixWorld(true);
  me.R.copy(gripWorld(wand.upper, W.grip - LOW, true)); me.Rq = wand.g.quaternion; 
}
const grab = async (R = 1, sec = .35) => { const a = me.wR; await tw(sec, k => me.wR = lerp(a, R, k)); };

/* ================= dirt ================= */
const DULL = 0x1f6fa6, CLEAR = 0x0878f0, DONE = .88, GU = 60, GV = 14, V0 = .1, V1 = .7, grid = new Float32Array(GU * GV); let gridMax = 1, cleaned = 0;
const secAt = v => sampleSec(PAN, v), circ = v => { const s = secAt(v); return Math.PI * (s[1] + (s[2] + s[3]) / 2); };
function soil(k) {
  const { x, c } = toilet.dirt, w = c.width, h = c.height; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h);
  const y = v => v * h, blob = (X, Y, r, col, sy = 1) => { for (const o of [-w, 0, w]) { x.save(); x.translate(X + o, Y); x.scale(1, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col + ')'); g.addColorStop(.6, col.replace(/[\d.]+$/, m => m * .6) + ')'); g.addColorStop(1, col.replace(/[\d.]+$/, '0') + ')'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); } };
  const g = x.createLinearGradient(0, y(.06), 0, y(.75)); g.addColorStop(0, `rgba(150,112,46,${Math.min(.8, .62 * k)})`); g.addColorStop(.35, `rgba(176,142,70,${Math.min(.7, .46 * k)})`); g.addColorStop(.85, `rgba(140,108,52,${Math.min(.85, .66 * k)})`); g.addColorStop(1, 'rgba(140,108,52,0)'); x.fillStyle = g; x.fillRect(0, y(.05), w, y(.72));
  for (let i = 0; i < 46 * k; i++) { const X = Math.random() * w, len = y(.18 + Math.random() * .42); blob(X, y(.09) + len * .5, 7 + Math.random() * 11, `rgba(${120 + rnd(20) | 0},${82 + rnd(14) | 0},34,${.46 + Math.random() * .34}`, len / 24); }
  for (let i = 0; i < 26 * k; i++) blob(Math.random() * w, y(.15 + Math.random() * .5), 16 + Math.random() * 26, `rgba(116,84,38,${.22 + Math.random() * .25}`, .8);
  for (let i = 0; i < 90; i++) blob(Math.random() * w, y(.63 + rnd(.025)), 12 + Math.random() * 14, `rgba(104,76,40,.34`, .5);
  toilet.dirt.tex.needsUpdate = true; toilet.dirt.m.material.opacity = 1; grid.fill(1); cleaned = 0; toilet.foam.x.clearRect(0, 0, w, h); toilet.foam.tex.needsUpdate = true; toilet.foam.m.material.opacity = .95;
  toilet.water.material.color.set(DULL); toilet.water.material.opacity = .92; toilet.water.userData.uStir.value = toilet.water.userData.uSpin.value = 0; for (const q of suds.P) q.l = 0;
}
function wipe(u, v, power) {
  const w = 1024, h = 256, rx = .05 / circ(v) * w, ry = 25, X = u * w, Y = v * h;
  for (const [L0, a] of [[toilet.dirt, power]]) { const x = L0.x; x.globalCompositeOperation = 'destination-out'; for (const o of [-w, 0, w]) { if (X + o < -rx || X + o > w + rx) continue; x.save(); x.translate(X + o, Y); x.scale(rx / ry, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, ry); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.65, `rgba(0,0,0,${a * .85})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, ry, 0, 7); x.fill(); x.restore(); } L0.tex.needsUpdate = true; }
  const F = toilet.foam.x, c = SCENTS[scent].foam, rgb = [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(); F.globalCompositeOperation = 'destination-out'; F.fillStyle = 'rgba(0,0,0,.012)'; F.fillRect(0, 0, w, h); F.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()), px = ((X + Math.cos(a) * rx * r) % w + w) % w, py = Y + Math.sin(a) * ry * r, s = 2 + Math.random() * 6; F.fillStyle = `rgba(${rgb},.4)`; F.beginPath(); F.ellipse(px, py, s * 1.7 * rx / ry * .7, s, 0, 0, 7); F.fill(); F.fillStyle = 'rgba(255,255,255,.75)'; F.beginPath(); F.ellipse(px - s * .3, py - s * .25, s * .7, s * .5, 0, 0, 7); F.fill(); } toilet.foam.tex.needsUpdate = true;
  let s = 0; const cu = .056 / circ(v) * GU, cv0 = .1 / (V1 - V0) * GV; for (let j = 0; j < GV; j++) for (let i = 0; i < GU; i++) { let du = Math.abs((i + .5) - u * GU); du = Math.min(du, GU - du) / cu; const dv = ((j + .5) - (v - V0) / (V1 - V0) * GV) / cv0, d = Math.hypot(du, dv), q = j * GU + i; if (d < 1) grid[q] = Math.max(0, grid[q] - power * (1 - d * .35)); s += grid[q] > .22 ? grid[q] : 0; }
  cleaned = 1 - s / (GU * GV);
}

/* ================= game ================= */
const S = { score: 0, germs: [], killed: 0, time: 0, perfect: false, heads: 16, combo: 0, comboT: 0 };
const add = (n, p, t) => { S.score += n; if (p) say(t || '+' + n, p, !!t); };
const hud = () => { $('cl').style.width = Math.min(100, cleaned / DONE * 100) + '%'; $('clT').textContent = Math.min(100, Math.floor(cleaned / DONE * 100)) + '%'; $('gm').textContent = S.killed + '/' + LEVELS[level].germs; const r = Math.max(0, Math.ceil(LEVELS[level].time - S.time)); $('tm').textContent = '0:' + String(r % 60).padStart(2, '0').replace(/^/, '') ; if (r >= 60) $('tm').textContent = '1:' + String(r - 60).padStart(2, '0'); $('tm').className = r < 11 ? 'low' : ''; };

function resetWorld(first) {
  setOld(false);
  W.grip = .455; me.Rq = me.Lq = null;
  jobs.clear(); mode = null; act = null; Object.assign(S, { score: 0, killed: 0, time: 0, perfect: false, combo: 0 }); S.germs.forEach(g => scene.remove(g.o)); S.germs = [];
  if (wand.head) { wand.lower.remove(wand.head); wand.head = null; } wand.slider.position.y = 0; W.carry = false; W.k = 0; me.wL = me.wR = 0; me.lean = 0; me.hip = .87; me.look = null; me.speed = 0; $('hud').hidden = true; pops.innerHTML = '';
  fit(); soil(LEVELS[level].dirt); seedGerms(); dimTo(0); toilet.water.position.y = toilet.wy; toilet.swirl.material.opacity = 0;
  box.g.visible = first; hush(); spoken.clear(); resting = me.mood = 'calm'; me.poseR = me.poseL = 'grip'; setPhone(false);
  if (first) { S.heads = 16; box.flaps.forEach(f => f.rotation.x = -Math.PI / 2); box.g.scale.setScalar(1); box.g.position.copy(POS.counter).add(V(-.12, 0, .02)); wand.g.visible = false; caddy.g.visible = false; W.hold = false; wand.upper.position.set(0, LOW, 0); wand.latch.position.z = .0095; wand.windowHole.visible = true; caddy.fill(16, scent); caddy.lid.rotation.x = 0; }
  else { wand.g.visible = caddy.g.visible = true; caddy.g.scale.setScalar(1); caddy.g.position.copy(POS.caddy); caddy.g.rotation.set(0, 0, 0); caddy.fill(S.heads, scent); caddy.lid.rotation.x = 0; wand.upper.position.set(0, LOW, 0); docked(); }
}
const DOCK = { p: () => POS.caddy.clone().add(V(0, .035, .092)), y: V(0, 1, -.035).normalize() };
function docked() { W.hold = false; const p = DOCK.p(); wand.g.position.copy(p); wand.g.quaternion.copy(basis(DOCK.y, V(0, 0, 1))); W.p.copy(p); W.q.copy(wand.g.quaternion); }
const U0 = .32, U1 = .98;          // the front rim hides the rest of the wall from the camera
function seedGerms() { const n = LEVELS[level].germs; for (let i = 0; i < n; i++) { const o = makeGerm([.27, .8, .08, .5][i % 4]), u = U0 + (U1 - U0) * (i + .5 + rnd(.25)) / n, v = i % 3 === 0 ? .15 : .24 + Math.random() * .3; o.scale.setScalar(1.05 + Math.random() * .35); scene.add(o); S.germs.push({ o, u, v, d: i % 2 ? 1 : -1, ph: i * 1.7 }); } }
let clean = 0; const dimTo = k => { clean = k; sun.intensity = lerp(3.0, 4.4, k); hemi.intensity = lerp(.2, .38, k); rdr.toneMappingExposure = lerp(.76, .92, k); };
const bowlW = (u, v) => bowlAt(u, v).add(POS.toilet);

/* ---- step: the phone rings ---- */
const PH = V(-.735, .869, -1.3);
function setPhone(ringing) {
  const c = ROOM.phoneCv, x = c.getContext('2d'), w = c.width, h = c.height, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ringing ? '#0b2a86' : '#0b1020'); g.addColorStop(1, ringing ? '#1257d6' : '#16213c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#fff';
  if (ringing) { x.beginPath(); x.arc(w / 2, 170, 58, 0, 7); x.fillStyle = '#ffd21f'; x.fill(); x.fillStyle = '#0b2a86'; x.font = '700 64px Montserrat, Mukta, sans-serif'; x.fillText(lang === 'ne' ? 'आ' : 'A', w / 2, 194); x.fillStyle = '#fff'; x.font = '700 40px Montserrat, Mukta, sans-serif'; x.fillText(L.names.aama, w / 2, 286); for (const [cx, col] of [[70, '#e11b22'], [186, '#27b35f']]) { x.fillStyle = col; x.beginPath(); x.arc(cx, 440, 36, 0, 7); x.fill(); } }
  else { x.font = '700 58px Montserrat, sans-serif'; x.fillText('9:50', w / 2, 180); }
  ROOM.phoneTex.needsUpdate = true; phone.position.copy(PH); phone.rotation.set(0, .22, 0);
}
async function stepCall() {
  step('call'); show('call'); hint(L.call[2] + ' ' + L.move + (matchMedia('(pointer:fine)').matches ? ' ' + L.keys : '')); setPhone(true); me.look = PH; resting = 'smile';
  let ring = 0, on = true; const shake1 = () => { if (!on) { jobs.delete(shake1); return; } if (now > ring) { ring = now + 2.1; sfx.phone(); } const b = (now + 2.1 - ring) % .62 < .42 && now + 2.1 - ring < 1.1; phone.rotation.y = .22 + (b ? Math.sin(now * 190) * .02 : 0); }; jobs.add(shake1);
  await walkTo(STAND.phone, PH); on = false; sfx.tap(); $('go').hidden = false; $('go').textContent = L.skip; $('go').className = 'quiet'; hint(''); let skip = false; const skipped = pressed().then(() => { skip = true; hush(); });
  me.poseL = 'open'; me.L.copy(PH).add(V(0, .03, .02)); me.Lq = basis(V(-.2, .25, -1), V(0, -1, 0)); await tw(.4, k => { me.wL = k; me.lean = .1 * k; });
  view([-.12, 1.5, .28], [-.72, 1.36, -.72], 3); me.look = V(-.1, 1.45, .4); const y0 = me.yaw, a = phone.position.clone(), qa = phone.quaternion.clone(), q0 = me.Lq.clone(), L0 = me.L.clone(); let hold = true;
  const ear = () => { const w = v => v.applyQuaternion(me.g.quaternion), h = me.at('head').clone().add(V(.088, .012, .035).applyQuaternion(me.B.head.getWorldQuaternion(Q()).premultiply(me.g.quaternion.clone().invert()))); return { p: w(h).add(me.g.position), q: Q().setFromRotationMatrix(new T.Matrix4().makeBasis(w(V(0, .62, .78)), w(V(-1, 0, 0)), w(V(0, -.78, .62)))), up: w(V(0, .86, -.5)), out: w(V(.022, -.012, -.01)) }; };
  const follow1 = k => { const e = ear(); phone.position.lerpVectors(a, e.p, k); phone.quaternion.slerpQuaternions(qa, e.q, k); me.L.copy(phone.position).add(e.out.multiplyScalar(k)).add(V(0, .03 * (1 - k), .02 * (1 - k))); me.Lq.slerpQuaternions(q0, basis(e.up, V(0, 0, 1)), k); };
  setPhoneScreenOff(); await tw(.75, k => { me.yaw = lerp(y0, y0 + 2.35, k); me.lean = .1 * (1 - k); follow1(k); }); const keep = () => { if (!hold) return jobs.delete(keep); follow1(1); }; jobs.add(keep);
  if (!skip) await Promise.race([talk('call1'), skipped]); if (!skip) { me.look = V(-.02, 1.42, .1); view([-.1, 1.46, .05], [-.8, 1.38, -.74], 3.2); await Promise.race([talk('call2'), skipped]); }
  act = null; hold = false; $('go').hidden = true; me.look = PH; const p1 = phone.position.clone(), q1 = phone.quaternion.clone(), y1 = me.yaw, l1 = me.L.clone(); follow();
  await tw(.6, k => { me.yaw = lerp(y1, y0, k); phone.position.lerpVectors(p1, PH, k); phone.position.y += Math.sin(k * 3.14) * .05; phone.quaternion.slerpQuaternions(q1, qa, k); me.L.lerpVectors(l1, L0, k); me.lean = .12 * k; }); Sound.play('tap', { rate: .6 }); await tw(.3, k => { me.wL = 1 - k; me.lean = .12 * (1 - k); }); me.poseL = 'grip';
}
const setPhoneScreenOff = () => { const x = ROOM.phoneCv.getContext('2d'); x.fillStyle = '#0d1222'; x.fillRect(0, 0, 256, 540); ROOM.phoneTex.needsUpdate = true; };
/* ---- step: unbox ---- */
const LOWP = V(), AX = V(-.84, .3, .02).normalize(), JOINT = V(-.98, 1.1, -1.1), ZF = V(.1, .55, .9);
async function stepBox() {
  step('box'); show('box'); me.look = box.g.position.clone().add(V(0, .3, 0)); await walkTo(STAND.box, POS.counter); view([-.3, 1.72, -.28], [-1.08, 1.13, -1.32]);
  const bp = box.g.position; chat('box1'); me.poseL = me.poseR = 'open'; me.Lq = me.Rq = null; me.L.copy(bp).add(V(-.12, .4, .06)); me.R.copy(bp).add(V(.12, .4, .06)); await tw(.4, k => { me.wL = me.wR = k; me.lean = .12 * k; });
  for (const i of [0, 1, 2, 3]) { sfx.card(i); const f = box.flaps[i]; await tw(.22, k => { f.rotation.x = lerp(-1.5708, .75, k); }); }
  tw(.4, k => { me.wL = me.wR = 1 - k; }); sfx.sparkle(); spark(bp.clone().add(V(0, .5, 0)), 14, .16); talk('box2');
  caddy.g.visible = true; caddy.g.rotation.set(0, -.2, 0); const c1 = POS.counter.clone().add(V(.2, 0, -.04)); sfx.whoosh();
  await tw(.75, k => { caddy.g.scale.setScalar(.35 + .65 * k); caddy.g.position.lerpVectors(bp.clone().add(V(0, .12, 0)), c1, k); caddy.g.position.y += Math.sin(k * Math.PI) * .42; }); sfx.thud(); add(50, c1.clone().add(V(0, .4, 0)));
  wand.g.visible = true; W.hold = false; const q1 = basis(AX, ZF), low0 = JOINT.clone().addScaledVector(AX, -LOW); wand.upper.position.set(0, LOW + .12, 0); sfx.whoosh();
  await tw(.85, k => { wand.g.position.lerpVectors(bp.clone().add(V(0, .15, 0)), low0, k); wand.g.position.y += Math.sin(k * Math.PI) * .22; wand.g.quaternion.slerpQuaternions(basis(UP, V(0, 0, 1)), q1, k); wand.g.scale.setScalar(.4 + .6 * k); }); add(50, JOINT);
}
/* ---- step: lock the two halves (drag) ---- */
async function stepLock() {
  step('lock'); show('lock'); act = null; me.poseL = me.poseR = 'grip'; resting = 'focus'; if (!speaking) talk('lock1'); else { const j = () => { if (!mode || spoken.has('lock2')) return jobs.delete(j); if (!speaking) { jobs.delete(j); chat('lock1'); } }; wait(.6).then(() => jobs.add(j)); } view([-.56, 1.47, -.62], [-1.0, 1.1, -1.12], 5); me.look = JOINT;
  let off = AX.clone().multiplyScalar(.115).add(V(.0, .05, .02)), done, auto = false, drag = null, tick = 0; const from = wand.upper.position.clone(), inv = wand.g.quaternion.clone().invert();
  const toLocal = o => o.clone().applyQuaternion(inv).add(V(0, LOW, 0)), hands = () => { wand.g.updateMatrixWorld(true); me.R.copy(gripWorld(wand.lower, .17)); me.L.copy(gripWorld(wand.upper, .115, true)); me.Rq = wand.g.quaternion; me.Lq = me.Lq || new T.Quaternion(); me.Lq.copy(wand.g.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI)); };
  wand.g.updateMatrixWorld(true); await tw(.5, k => { wand.upper.position.lerpVectors(from, toLocal(off), k); hands(); me.wL = me.wR = k; me.lean = .1; });
  const plane = new T.Plane(), pick = () => { ray.setFromCamera(ptr, cam); cam.getWorldDirection(hit); plane.setFromNormalAndCoplanarPoint(hit, JOINT); return ray.ray.intersectPlane(plane, V()); };
  $('drag').hidden = false; pressed().then(() => auto = true);
  await new Promise(r => { done = r; mode = { down() { const p = pick(); if (p) drag = { p, o: off.clone() }; auto = false; }, up() { drag = null; if (!act) pressed().then(() => auto = true); }, tick(dt) {
    let want = off.clone(); if (auto) want.multiplyScalar(Math.exp(-dt * 3.2)).addScaledVector(AX, -.02 * dt); else if (drag) { const p = pick(); if (p) want = drag.o.clone().add(p.sub(drag.p)); }
    let d = want.dot(AX), lat = want.clone().addScaledVector(AX, -d); const T0 = .05;
    if (d < T0 + .05) lat.multiplyScalar(lat.length() < .06 ? .35 : 1);                       // gentle guidance near the tongue
    if (d < T0) { if (lat.length() > .022) d = T0; else lat.multiplyScalar(.05); }
    d = clamp(d, -.02, .3); const vis = d < .014 && d > -.004 ? .009 + (d + .004) * .28 : d;     // latch resistance, then it gives
    if (off.dot(AX) < T0 && Math.abs(off.dot(AX) - d) > .006 && now - tick > .06) { tick = now; sfx.slide(); buzz(4); }
    off = AX.clone().multiplyScalar(d).add(lat); wand.upper.position.lerp(toLocal(AX.clone().multiplyScalar(vis).add(lat)), 1 - Math.exp(-dt * 22)); wand.latch.position.z = d < T0 && d > -.004 ? .0066 : .0095; hands();
    if (d < T0) $('drag').hidden = true; if (d <= -.004) { mode = null; done(); }
  } }; });
  act = null; $('go').hidden = true; $('drag').hidden = true; const u = wand.upper.position.clone(); await tw(.07, k => { wand.upper.position.lerpVectors(u, V(0, LOW, 0), k); hands(); }, t => t); wand.latch.position.z = .0128; wand.windowHole.visible = false; sfx.click(); shake = .012; spark(JOINT, 16, .07, .018); say(L.click, JOINT, true); add(200); await wait(.12); talk('lock2'); await wait(.9); resting = 'smile';
  W.p.copy(wand.g.position); W.q.copy(wand.g.quaternion); W.hold = true; W.k = 7; W.carry = true; tw(.4, k => { me.wL = 1 - k; me.lean = .1 * (1 - k); }); await wait(.55);
  // caddy hops down beside the toilet
  view([.35, 1.9, .9], [-.6, .6, -1.2]); me.look = POS.caddy.clone(); const a = caddy.g.position.clone(); sfx.whoosh(); await tw(.8, k => { caddy.g.position.lerpVectors(a, POS.caddy, k); caddy.g.position.y += Math.sin(k * Math.PI) * .25; caddy.g.rotation.y = -.2 * (1 - k); }); sfx.thud(); add(50, POS.caddy.clone().add(V(0, .45, 0)));
}
/* ---- step: click on a head ---- */
async function stepLoad(fromDock) {
  step('load'); show('load', 'loadGo'); $('scents').hidden = true; me.look = POS.caddy.clone().add(V(0, .3, 0)); await walkTo(STAND.caddy, POS.caddy);
  if (fromDock) { W.p.copy(wand.g.position); W.q.copy(wand.g.quaternion); W.grip = .455; me.Rq = wand.g.quaternion; wand.g.updateMatrixWorld(true); me.R.copy(gripWorld(wand.upper, W.grip - LOW, true)); await grab(1, .4); W.hold = true; }
  W.carry = false; W.k = 14; caddy.fill(S.heads, scent); view([.24, 1.12, -.5], [-.27, .43, -1.27], 4); Sound.play('slide', { rate: .7 }); tw(.45, k => { caddy.lid.rotation.x = -1.95 * out(k); me.lean = .3 * k; me.hip = .87 - .04 * k; });
  show('load'); chips(); talk('load1'); const top = POS.caddy.clone().add(V(0, CAD_H - .045, 0)); let h = .17, x = .035, auto = false, last = 0; $('drag').hidden = false; $('drag').className = 'down'; pressed().then(() => auto = true); ptr.dx = ptr.dy = 0;
  await new Promise(done => mode = { tick(dt) {
    const s = 1.1 / stage.clientHeight; if (keys.arrowdown || keys.s) h -= dt * .2; if (auto) { h -= dt * .24; x *= Math.exp(-dt * 6); } h = clamp(h - ptr.dy * s * .62, -.012, .24); x = clamp(x + ptr.dx * s * .4, -.05, .06); if (h < .09) x *= Math.exp(-dt * 9); ptr.dx = ptr.dy = 0;
    if (h < .03 && now - last > .08 && Math.abs(h) > .002) { last = now; }
    const vis = h < .012 ? .006 + (h + .012) * .25 : h; place(top.clone().add(V(x, vis + .012, 0)), V(-.12 + x, 1, .16), V(.3, 0, 1)); if (h < .1) $('drag').hidden = true;
    if (h <= -.011) { mode = null; done(); }
  } });
  act = null; $('go').hidden = $('scents').hidden = $('drag').hidden = true; $('drag').className = ''; W.k = 40; place(top.clone().add(V(0, .008, 0)), V(-.12, 1, .16), V(.3, 0, 1)); sfx.click(); shake = .01;
  const hd = wand.head = makeHead(scent); hd.position.y = -.013; hd.userData.stud.visible = false; wand.lower.add(hd); S.heads--; caddy.fill(S.heads, scent); say(L.click, top.clone().add(V(0, .1, 0)), true); spark(top.clone().add(V(0, .06, 0)), 14, .08); add(150); await wait(.12); talk('load2');
  W.k = 7; place(top.clone().add(V(.02, .3, .1)), V(-.1, 1, .25)); await wait(.45); tw(.4, k => { caddy.lid.rotation.x = -1.95 * (1 - k); me.lean = .3 * (1 - k); me.hip = .83 + .04 * k; }).then(() => Sound.play('thud', { v: .4, rate: 1.5 })); W.carry = true; await wait(.35);
}
const chips = () => { $('scents').hidden = false; $('scents').innerHTML = `<span>${L.scentNote}</span>` + Object.keys(SCENTS).map(k => `<button id="scent-${k}" aria-pressed="${k === scent}" style="--c:#${SCENTS[k].line.toString(16).padStart(6, '0')}">${L.scents[k]}</button>`).join(''); for (const k in SCENTS) $('scent-' + k).onclick = () => { scent = k; caddy.fill(S.heads, scent); sfx.tap(); chips(); if (k !== 'none') { spoken.delete('scent'); chat('scent'); } }; };

/* ---- step: scrub ---- */
let close = true;
const scrubView = () => close ? view(...toilet.near, 5) : view(...toilet.far, 4);
async function stepScrub(old) {
  const sk = old ? 'scrubO' : toilet.squat ? 'scrubS' : 'scrub', tip = L[sk][2]; step(old ? 'old' : 'scrub'); show(sk, 'scrubGo'); me.look = POS.toilet.clone().add(V(0, toilet.top, 0)); await walkTo(STAND.toilet, V(.3, 0, -1.3)); show(sk, undefined, 'quiet'); $('hud').hidden = false; resting = 'focus'; $('hud').className = old ? 'old' : ''; if (!old) talk('scrub1'); W.carry = false; W.k = 16; W.grip = .455; scrubView(); tw(.5, k => { me.lean = toilet.lean * k; me.hip = lerp(.87, toilet.hip, k); });
  let u = .6, v = .35, tu = u, tv = v, lastP = bowlW(u, v), speed = 0, warned = false, tipT = 0; const lv = LEVELS[level], n = V(), rep = () => { act = () => { close = !close; scrubView(); rep(); }; }; rep(); hud();
  await new Promise(done => mode = { tick(dt) {
    if (!old) S.time += dt; if (!warned && S.time > lv.time) { warned = true; sfx.bad(); }
    const a = axis(), using = ptr.down || a.lengthSq() > 0;
    if (a.lengthSq()) { tu += a.x * dt * .28 * (Math.sin(tu * 6.283) > 0 ? -1 : 1); tv = clamp(tv + a.z * dt * .5 * (Math.sin(tu * 6.283) > .2 ? -1 : 1), .13, .66); }
    else if (ptr.down || !ptr.touch) {
      ray.setFromCamera({ x: ptr.x, y: ptr.y + (ptr.touch ? .11 : 0) }, cam); const o = ray.intersectObject(toilet.bowl)[0]; let P = o && o.point.clone().sub(POS.toilet);
      if (!P) { const y = toilet.squat ? .16 : .3, t = (y - ray.ray.origin.y) / ray.ray.direction.y; P = ray.ray.at(t, V()).sub(POS.toilet); }
      const e = PAN[0]; let an = Math.atan2(P.z / (P.z > 0 ? e[2] : e[3]), P.x / e[1]) / 6.2832; if (o) an = o.uv.x; an = (an + 1) % 1; tu = u + ((an - u % 1 + 1.5) % 1 - .5);
      if (o) tv = clamp(o.uv.y, .13, .66); else tv = .14;
    }
    const f = 1 - Math.exp(-dt * 15); u += (tu - u) * f; v += (tv - v) * f; const p = bowlW(u, v); n.copy(bowlNormal(u, v)); if (n.dot(POS.toilet.clone().setY(.45).sub(p)) < 0) n.negate();
    const mv = p.distanceTo(lastP); lastP.copy(p); speed = lerp(speed, using ? mv / dt : 0, 1 - Math.exp(-dt * 12));
    const wob = using ? Math.sin(now * 42) * .0022 * clamp(speed * 3, 0, 1) : 0, base = p.clone().addScaledVector(n, using ? .024 : .05), hand = me.shoulder(1).clone().lerp(POS.toilet.clone().add(V(-.12, toilet.reach, .3)), .55), dir = hand.sub(base).normalize().lerp(UP, .25).addScaledVector(n, .12); place(base.add(V(wob, wob, 0)), dir, V(.3, .2, 1));
    Sound.scrub(speed, using && speed > .03);
    if (using && mv > .0006) {
      const was = cleaned; wipe(((u % 1) + 1) % 1, v, clamp(mv / .035, .03, .6)); if (!old) S.score += Math.round((cleaned - was) * 1000); else { brush.dirty(.35 + clamp(cleaned * 1.7, 0, .65)); if (Math.random() < clamp(speed, 0, .5)) bubbles.add(p, V(rnd(.35), .35 + Math.random() * .4, rnd(.3) + .1), .003 + Math.random() * .003, .7, col(0x7a5a28), 2.6); }
      if (Math.random() < clamp(speed * 1.6, 0, .9)) { const c = Math.random() < .5 ? 0xffffff : SCENTS[scent].foam; bubbles.add(p.clone().addScaledVector(n, .012).add(V(rnd(.045), rnd(.02), rnd(.045))), n.clone().multiplyScalar(.04 + Math.random() * .08).add(V(0, .05, 0)), .004 + Math.random() * .009, .5 + Math.random() * .8, col(c), .12); }
      if (Math.random() < .2) buzz(3);
      for (let i = 0; i < 5; i++) if (Math.random() < clamp(speed * 2, 0, .9)) { const du = rnd(.045) / circ(v), dv = rnd(.055), q = bowlW(u + du, clamp(v + dv, .08, .68)), r = .0018 + Math.random() ** 2 * .0058; suds.add(q.addScaledVector(n, r * .35), V(0, -.0012 - Math.random() * .002, 0), r, 7 + Math.random() * 9, col(Math.random() < .3 ? SCENTS[scent].foam : 0xffffff).lerp(col(0xffffff), .55)); }
      if (cleaned > .4 && !old) chat('scrub2'); if (old && cleaned > .18) chat('old2');
    }
    S.comboT -= dt; if (S.comboT < 0) S.combo = 0;
    for (const g of S.germs) if (!g.dead && using) { const q = bowlW(g.u, g.v); if (old) { if (q.distanceTo(p) < .06) stick(g, q); } else if (q.distanceTo(p) < .058) { g.dead = true; S.killed++; S.combo++; S.comboT = 2.2; sfx.pop(S.combo); if (S.combo === 3) chat('germ3'); else if (S.killed === 1) chat('germ1'); else if (S.killed === lv.germs) chat('germ2'); add(100 * S.combo, q, '+' + 100 * S.combo + (S.combo > 1 ? ' ×' + S.combo : '')); for (let i = 0; i < 9; i++) bubbles.add(q, V(rnd(.3), Math.random() * .35, rnd(.3)), .005 + Math.random() * .005, .5, g.o.userData.body.material.color, .9); const s0 = g.o.scale.x; tw(.16, k => g.o.scale.setScalar(s0 * (1 + k * .7) * (k < 1 ? 1 : 0)), t => t).then(() => scene.remove(g.o)); } }
    toilet.water.material.color.lerp(col(CLEAR), dt * .22 * clamp(speed, 0, 1)); { const st = toilet.water.userData.uStir; st.value = lerp(st.value, using ? clamp(speed * (.35 + v), 0, .8) : 0, 1 - Math.exp(-dt * 3)); } if (!old) dimTo(cleaned * .8); hud(); if (old && cleaned > .5) { mode = null; done(); }
    tipT += dt; if (cleaned > .72 && tipT > 1.2) { tipT = 0; let top = 0; for (let i = 0; i < GU * 4; i++) top += grid[i]; if (top > GU * .6) { hint(toilet.squat ? L.edge : L.rim); chat(toilet.squat ? 'edge' : 'rim'); } let m = 0, q = -1; for (let i = 0; i < grid.length; i++) { const z = grid[i] + Math.random() * .3; if (grid[i] > .3 && z > m) { m = z; q = i; } } if (q >= 0) spark(bowlW((q % GU + .5) / GU, V0 + ((q / GU | 0) + .5) / GV * (V1 - V0)), 3, .01, .02); }
    if (cleaned >= DONE && (S.killed === lv.germs || S.time > lv.time)) { mode = null; done(); } else if (cleaned >= DONE && tipT > .9) { tipT = 0; hint(`${L.germs}: ${lv.germs - S.killed}`); S.germs.filter(g => !g.dead).forEach(g => spark(bowlW(g.u, g.v), 2, .02)); }
  } });
  act = null; $('go').hidden = true; Sound.scrub(0, false);
  if (old) { $('hud').hidden = true; resting = 'yuck'; W.k = 7; place(V(.05, .62, -.84), V(-.2, 1, .25)); await tw(.5, k => { me.lean = toilet.lean * (1 - k); me.hip = lerp(toilet.hip, .87, k); }); W.carry = true; return; }
  resting = 'smile'; cleaned = 1; hud();
  const c = POS.toilet.clone().add(V(0, toilet.top, 0)); sfx.sparkle(); talk('shine'); say(L.sparkle, c, true); spark(c, 26, .2, .03); W.k = 7; place(V(-.1, .58, -.86), V(-.2, 1, .25)); await tw(.6, k => { toilet.dirt.m.material.opacity = 1 - k; }); S.germs.forEach(g => { if (!g.dead) scene.remove(g.o); });
}
/* ---- step: flush ---- */
const rinse = t => { for (const q of suds.P) if (q.l > 0 && !q.go && Math.random() < .05 + t * .3) { q.go = 1; q.v.set((POS.toilet.x - q.p.x) * 1.4, -.3, (POS.toilet.z - q.p.z) * 1.1); q.l = Math.min(q.l, .35 + Math.random() * .25); } };
async function stepPour() {                     // squat toilet: rinse with mugs of water
  step('flush'); show('flushS'); chat('pour1'); view([.98, 1.3, -.36], [.24, .3, -1.18], 3); const mug = toilet.mug, g0 = toilet.g.position; await pressed(); $('go').hidden = true; me.look = POS.toilet.clone();
  const c0 = toilet.water.material.color.clone(), rest = V(.2, .55, -1.02), S = () => me.shoulder(-1); let tilt = 0, inHand = 0;
  const held = () => { const s = S(), d = rest.clone().sub(s); return s.add(d.setLength(Math.min(d.length(), .5))); };
  me.Lq = new T.Quaternion(); mode = { tick() { me.L.copy(held()); if (inHand) { mug.position.copy(me.L).sub(g0).add(V(.055, 0, 0)); mug.rotation.set(0, 0, -tilt); } } };
  const hop = async back => { const a = mug.position.clone(); sfx.whoosh(); await tw(.45, k => { const b = held().sub(g0).add(V(.055, 0, 0)), e = back ? toilet.mugHome : b; mug.position.lerpVectors(a, e, k); mug.position.y += Math.sin(k * Math.PI) * .16; mug.rotation.set(0, 0, 0); }); };
  tw(.4, k => me.wL = k); toilet.fillW.visible = true; await hop(false); inHand = 1;
  for (let n = 0; n < 2; n++) {
    Sound.play('pour', { at: .12, jitter: .04 });
    await tw(1.4, (e, k) => {
      tilt = Math.sin(Math.min(1, k * 1.25) * Math.PI) * 1.9; if (k > .5) toilet.fillW.visible = false; const lipP = me.L.clone().add(V(.055 + .06 * Math.sin(tilt), .03 * Math.cos(tilt), 0));
      if (tilt > .9 && k < .72) for (let i = 0; i < 12; i++) { bubbles.add(lipP.clone().add(V(rnd(.012), rnd(.01), rnd(.02))), V(.3 + rnd(.05), -.3, -.2 + rnd(.05)), .009 + Math.random() * .007, .34, col(i % 3 ? 0xbfeaff : 0xffffff), 5); bubbles.add(bowlW(Math.random(), .1 + Math.random() * .5), V(rnd(.05), .05, -.2), .004 + Math.random() * .004, .35, col(0xdff5ff), .6); }
      const t = (n + k) / 2; toilet.foam.m.material.opacity = .95 * clamp(1 - t * 1.25, 0, 1); toilet.swirl.rotation.y = t * 22; toilet.swirl.material.opacity = Math.sin(t * Math.PI) * .2; toilet.water.position.y = toilet.wy + Math.sin(k * Math.PI) * .012; toilet.water.userData.uStir.value = Math.sin(k * Math.PI); toilet.water.material.color.copy(c0).lerp(col(CLEAR), t); rinse(t);
    }, t => t);
    tilt = 0; if (!n) { inHand = 0; await hop(true); sfx.thud(); toilet.fillW.visible = true; await hop(false); inHand = 1; }
  }
  inHand = 0; tw(.4, k => me.wL = 1 - k); await hop(true); mode = null; toilet.fillW.visible = true; sfx.gurgle(); toilet.water.userData.uStir.value = .1;
  dimTo(1); sfx.chime(); for (let i = 0; i < 9; i++) spark(bowlW(i / 9, .15), 2, .02, .034); add(150, POS.toilet.clone().add(V(0, .3, 0))); await wait(.6); tw(.4, k => { me.lean = toilet.lean * (1 - k); me.hip = lerp(toilet.hip, .87, k); }); W.carry = true; await wait(.3);
}
async function stepFlush() {
  if (toilet.squat) return stepPour();
  step('flush'); show('flush'); chat('flush1'); view([1.02, 1.62, -.28], [.32, .5, -1.25], 3); const btn = POS.toilet.clone().add(V(0, .835, -.38)); await pressed(); $('go').hidden = true; me.look = btn;
  me.poseL = 'point'; me.Lq = basis(V(-.15, 1, .1), V(0, 0, 1)); me.L.copy(btn).add(V(-.045, .035, .075)); const s0 = me.pos.clone(); await tw(.45, k => { me.wL = k; me.lean = lerp(.42, .55, k); me.pos.lerpVectors(s0, V(.02, 0, -.92), k); }); toilet.button.position.y -= .007; sfx.click(); await wait(.12); sfx.flush(); toilet.button.position.y += .007; tw(.5, k => { me.wL = 1 - k; }).then(() => { me.poseL = 'grip'; me.Lq = null; });
  view([.6, 1.3, -.68], [.35, .28, -1.15], 3); const c0 = toilet.water.material.color.clone(), wet = V();
  await tw(2.9, (e, k) => { const s = Math.sin(k * Math.PI); toilet.swirl.rotation.y = k * k * 26; toilet.swirl.material.opacity = s * .22; toilet.foam.m.material.opacity = .95 * clamp(1 - k * 1.7, 0, 1); toilet.water.position.y = WATER_Y + Math.sin(k * 6.2832) * .028; toilet.water.scale.set(.086 + Math.sin(k * 6.2832) * .014, 1, .11 + Math.sin(k * 6.2832) * .016); toilet.water.material.color.copy(c0).lerp(col(CLEAR), k); toilet.water.userData.uSpin.value = s * (1 + k * 3); toilet.water.userData.uStir.value = s; rinse(k); if (k < .7) for (let i = 0; i < 3; i++) { const u = Math.random(); wet.copy(bowlW(u, .06 + k * .7)); bubbles.add(wet, V(0, -.28, 0), .004 + Math.random() * .005, .45, col(0xdff5ff), .5); } }, t => t);
  toilet.water.userData.uSpin.value = 0; toilet.water.userData.uStir.value = .12; dimTo(1); sfx.sparkle(); for (let i = 0; i < 9; i++) spark(bowlW(i / 9, .2), 2, .02, .034); add(150, POS.toilet.clone().add(V(0, .45, 0))); await wait(.7); tw(.4, k => { me.lean = .55 * (1 - k); me.hip = .77 + .1 * k; }); W.carry = true; await wait(.3);
}
/* ---- "old brush vs ToiletWand": the old problem first ---- */
const puddles = new T.Group(), PUD = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), PUDM = new T.MeshPhysicalMaterial({ color: 0x4a3514, roughness: .05, clearcoat: 1, transparent: true, opacity: .8, depthWrite: false }); scene.add(puddles);
const OLDTOP = V(0, .05, 0), oldDock = () => { W.hold = false; const p = POS.old.clone().add(OLDTOP); brush.g.position.copy(p); brush.g.quaternion.copy(basis(V(-.05, 1, .06), V(0, 0, 1))); W.p.copy(p); W.q.copy(brush.g.quaternion); };
function setOld(on) {
  for (const g of [...brush.lower.children]) if (g.userData.germ) brush.lower.remove(g);
  puddles.clear(); PUDM.opacity = .8; brush.g.visible = holder.visible = on; brush.g.scale.setScalar(1); holder.scale.setScalar(1); holder.position.copy(POS.old); brush.dirty(.35); wand = on ? brush : tilicho; if (on) { oldDock(); tilicho.g.visible = caddy.g.visible = false; }
}
function stick(g, q) {                           // germs cling to the bristles and come along
  g.dead = true; sfx.drip(); Sound.play('plop', { v: .5, rate: 1.5 }); say(L.stuck, q); const o = g.o, a = Math.random() * 6.3; brush.lower.attach(o); o.userData.germ = true; const p0 = o.position.clone(), p1 = V(Math.cos(a) * .034, .004 + Math.random() * .06, Math.sin(a) * .034), s = o.scale.x; tw(.25, k => { o.position.lerpVectors(p0, p1, k); o.scale.setScalar(s * (1 - .25 * k)); }); chat('old2');
}
function puddle(p, r) { const m = mesh(PUD, PUDM, p.x, .0035 + puddles.children.length * .00002, p.z, puddles); m.receiveShadow = true; tw(.3, k => m.scale.set(r * k, 1, r * k * (.8 + (puddles.children.length % 3) * .15)), out); }
function dripping() {                            // drops fall from the brush while it is carried
  let t = .1, n = 0, on = true; const j = () => { if (!on) return jobs.delete(j); if (now < t) return; t = now + .09 + Math.random() * .1; const p = V(rnd(.02), -.01, rnd(.02)).applyQuaternion(brush.g.quaternion).add(brush.g.position), h = Math.max(.05, p.y), fall = Math.sqrt(2 * h / 6);
    bubbles.add(p, V(0, 0, 0), .0055, fall, col(0x7a5f2c), 6); const q = p.clone(); wait(fall).then(() => { puddle(q.clone().add(V(rnd(.05), 0, rnd(.05))), .014 + Math.random() ** 2 * .03); sfx.drip(); if (n++ % 6 === 1) say(L.drip, q.setY(.05)); }); }; jobs.add(j); return () => { on = false; };
}
async function stepOld() {
  const top = POS.old.clone().add(OLDTOP); step('old'); show('old', 'oldGo'); me.look = POS.old.clone().add(V(0, .3, 0)); wait(.9).then(() => say(L.problem, POS.old.clone().add(V(0, .75, 0)), true));
  await walkTo(STAND.old, POS.old); while (speaking) await wait(.1); view([1.34, 1.02, -.36], [.66, .33, -1.2], 4); talk('old1'); tw(.45, k => { me.lean = .26 * k; me.hip = .87 - .04 * k; });
  W.p.copy(brush.g.position); W.q.copy(brush.g.quaternion); W.grip = .455; me.Rq = brush.g.quaternion; brush.g.updateMatrixWorld(true); me.R.copy(gripWorld(brush.upper, W.grip - LOW, true)); await grab(1, .5); W.hold = true; W.k = 6;
  Sound.play('gurgle', { v: .5, rate: 1.3 }); place(top.clone().add(V(-.02, .27, .03)), V(-.1, 1, .16)); for (let i = 0; i < 14; i++) { await wait(.11); bubbles.add(brush.g.position.clone().add(V(rnd(.02), -.01, rnd(.02))), V(0, -.1, 0), .0055, .3, col(0x7a5f2c), 6); if (i % 3 === 0) sfx.drip(); }
  while (speaking) await wait(.1); tw(.4, k => { me.lean = .26 * (1 - k); me.hip = .83 + .04 * k; }); W.carry = true;
  await stepScrub(true);
  step('back'); show('back', 'oldBack'); const stop = dripping(); wait(.15).then(() => talk('old3')); me.look = POS.old.clone(); const way = walkTo(STAND.old, POS.old); view([1.3, 1.2, .62], [.32, .42, -.8], 4); await way; while (speaking) await wait(.1);
  view([1.34, 1.02, -.36], [.66, .33, -1.2], 4); W.carry = false; W.k = 8; tw(.45, k => { me.lean = .26 * k; me.hip = .87 - .04 * k; }); place(top.clone().add(V(-.01, .22, .02)), V(-.05, 1, .06), V(0, 0, 1)); await wait(.55); talk('old4'); place(top, V(-.05, 1, .06), V(0, 0, 1)); await wait(.35); stop(); sfx.plop(); for (let i = 0; i < 12; i++) bubbles.add(top.clone().add(V(rnd(.04), .09, rnd(.04))), V(rnd(.25), .4 + Math.random() * .3, rnd(.25)), .004 + Math.random() * .003, .6, col(0x7a5f2c), 3);
  for (let i = 0; i < 7; i++) puddle(POS.old.clone().add(V(Math.cos(i * .9) * .11, 0, Math.sin(i * .9) * .11)), .014 + Math.random() * .022); oldDock(); tw(.5, k => { me.wR = 1 - k; me.lean = .26 * (1 - k); me.hip = .83 + .04 * k; }); await wait(.6); while (speaking) await wait(.1);
}
async function stepSwap(first) {                 // same toilet, same stains, new tool
  show('swap', ''); follow(); resting = 'happy'; me.look = null; talk('sol1'); sfx.whoosh(); await tw(.55, k => { brush.g.scale.setScalar(1 - k * .999); holder.scale.setScalar(1 - k * .999); PUDM.opacity = .8 * (1 - k); }); spark(POS.old.clone().add(V(0, .2, 0)), 22, .16, .03); sfx.sparkle(); setOld(false); soilPreview();
  view([.5, 1.5, .75], [.05, .55, -1.2], 3); say(L.solution, V(.05, 1.15, -1), true); sfx.chime();
  if (!first) { docked(); const c = POS.caddy, d = DOCK.p(); caddy.g.visible = wand.g.visible = true; const lift = k => { const y = (1 - k) * .5; caddy.g.position.set(c.x, y, c.z); caddy.g.scale.setScalar(.2 + .8 * k); wand.g.position.copy(d).setY(d.y + y); wand.g.scale.setScalar(.2 + .8 * k); }; await tw(.6, lift, out); docked(); sfx.thud(); spark(c.clone().add(V(0, .4, .1)), 18, .16); }
  await wait(.7); while (speaking) await wait(.1);
}
/* ---- step: press the release over the bin ---- */
async function stepToss() {
  step('toss'); $('hud').hidden = true; show('toss', 'tossGo'); me.look = POS.bin.clone().add(V(0, .3, 0)); await walkTo(STAND.bin, POS.bin); W.carry = false; W.k = 12; view([1.62, 1.42, -.12], [1.0, .56, -1.1], 4); tw(.4, k => { me.lean = .16 * k; }); talk('toss1');
  const c = POS.bin.clone().add(V(0, .47, 0)); let ok = false;
  while (!ok) {
    show('toss', undefined, 'release'); let x = 0, t = 1.2; act = null; const sp = 1.7 + LEVELS[level].toss * .45;
    const rel = pressed(); mode = { tick(dt) { t += dt; x = Math.sin(t * sp) * .25; place(c.clone().add(V(x, .03 * Math.abs(x) * 4, 0)), V(-x * .5 - .1, 1, .32), V(.2, 0, 1)); $('go').classList.toggle('good', Math.abs(wand.g.position.x - POS.bin.x) < .1); }, down() { press(); } };
    await rel; mode = null; const X = wand.g.position.x - POS.bin.x; ok = Math.abs(X) < .115; $('go').hidden = true;
    const s0 = wand.slider.position.y; tw(.1, k => { wand.slider.position.y = lerp(s0, -.024, k); }); sfx.release(); const h = wand.head; scene.attach(h); wand.head = null; const p0 = h.position.clone(), r0 = h.rotation.clone(), y1 = ok ? .13 : .03, dur = .42;
    await tw(dur, k => { h.position.set(p0.x + X * k * .2, lerp(p0.y, y1, k * k), p0.z); h.rotation.set(r0.x * (1 - k) + k * .4, r0.y, r0.z * (1 - k) + (ok ? .3 : 0) * k); }, t => t); ok ? sfx.plop() : sfx.thud();
    if (ok) { talk('toss2'); S.perfect = Math.abs(X) < .05; const pt = POS.bin.clone().add(V(0, .5, 0)); say(S.perfect ? L.perfect : L.inbin, pt, true); add(S.perfect ? 300 : 150); spark(pt, 18, .16, .026); sfx.chime(); for (let i = 0; i < 12; i++) bubbles.add(POS.bin.clone().add(V(rnd(.08), .3, rnd(.08))), V(rnd(.1), .25 + Math.random() * .3, rnd(.1)), .006, .8, col(0xffffff), .5); }
    else { sfx.bad(); talk('miss'); hint(L.miss); await wait(1); wand.lower.attach(h); const a = h.position.clone(), q = h.quaternion.clone(); await tw(.35, k => { h.position.lerpVectors(a, V(0, -.013, 0), k); h.quaternion.slerpQuaternions(q, new T.Quaternion(), k); }); wand.head = h; sfx.click(); }
    if (ok) { trash.push(h); await wait(.2); } tw(.2, k => { wand.slider.position.y = -.024 * (1 - k); });
  }
  await wait(.75); me.lean = 0; W.carry = true;
}
const trash = [];
/* ---- finale ---- */
async function stepStore() {
  show('store', ''); $('steps').hidden = true; follow(); me.look = POS.caddy.clone().add(V(0, .3, 0)); const a = me.pos.clone(), b = V(-.4, 0, -.68); view([.55, 1.7, 1.1], [-.2, .6, -1.1], 3); let s = 0;
  const yw = Math.atan2(-(b.x - a.x), -(b.z - a.z)); await tw(1.15, (e, k) => { me.pos.lerpVectors(a, b, e); me.speed = k < .9 ? 1.15 : 0; turn(k < .8 ? yw : 0, 1 / 60, 9); }, t => t); me.speed = 0; me.yaw = 0;
  W.carry = false; W.k = 9; tw(.35, k => { me.lean = .24 * k; }); place(DOCK.p().add(V(0, .2, .04)), DOCK.y, V(0, 0, 1)); await wait(.4); place(DOCK.p(), DOCK.y, V(0, 0, 1)); await wait(.35); sfx.thud(); talk('store'); docked(); spark(DOCK.p().add(V(0, .35, 0)), 12, .12); me.look = null; await tw(.4, k => { me.wR = 1 - k; me.lean = .24 * (1 - k); });
  view([.12, 1.5, 1.6], [-.13, .95, -.9], 2.6); const y0 = me.yaw, p0 = me.pos.clone(); await tw(.7, k => { me.yaw = lerp(y0, Math.PI * 1.06, k); me.speed = Math.sin(k * Math.PI) * .7; me.pos.lerpVectors(p0, V(-.02, 0, -.42), k); }); me.speed = 0; me.look = shot.p.clone(); resting = me.mood = 'happy';
  while (speaking) await wait(.05); me.poseL = me.poseR = 'open'; me.Rq = new T.Quaternion(); me.Lq = new T.Quaternion(); mode = { tick() { const r = V(-1, 0, 0), b0 = Math.sin(now * 7) * .025; me.R.copy(me.pos).add(V(-.34, 1.62 + b0, .12)); me.L.copy(me.pos).add(V(.34, 1.62 - b0, .12)); } }; tw(.35, k => { me.wR = me.wL = k; }); sfx.win(); confetti(V(-.1, 1.2, .1)); buzz([30, 40, 30, 40, 60]); await wait(.35); resting = 'happy'; await talk(TOLD() ? 'sol2' : 'end1'); if (TOLD()) { sfx.bell(); wait(.5).then(() => talk('end2')); }
}
function finish() { document.body.classList.remove('playing');
  const lv = LEVELS[level], ok = [true, S.killed >= lv.germs, S.time <= lv.time], n = ok.filter(Boolean).length; S.score += Math.max(0, Math.round((lv.time - S.time) * 10)); const rec = S.score > (best[level] || 0); if (rec) { best[level] = S.score; store.set('best3', best); }
  endState = { ok, n, rec }; drawEnd();
}
let endState = null;
const STAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2c2 13 7 19 22 22-15 3-20 9-22 22C22 33 17 27 2 24 17 21 22 15 24 2z"/></svg>';
function drawEnd() {
  const { ok, n, rec } = endState; $('play').hidden = $('home').hidden = true; $('end').hidden = false; dock.className = 'tall'; $('rTitle').textContent = L.result[n - 1]; $('stars').innerHTML = [L.starDone, L.starGerm, L.starTime].map((t, i) => `<li class="${ok[i] ? 'on' : ''}">${STAR}<span>${t}</span></li>`).join('');
  $('end').classList.toggle('versus', !!TOLD()); $('vs').hidden = !TOLD(); $('vs').innerHTML = L.vs.map((r, i) => `<tr>${r.map((t, j) => i && j ? `<td>${t}</td>` : `<th scope="${i ? 'row' : 'col'}">${t}</th>`).join('')}</tr>`).join('');
  $('rScore').textContent = S.score.toLocaleString('en-US'); $('rScoreL').textContent = L.score + (rec ? ', ' + L.newbest.toLowerCase() : ''); $('rTouchL').textContent = L.touched; $('rHeads').textContent = S.heads; $('rHeadsL').textContent = L.left;
  $('oTitle').textContent = L.offer; $('oKit').textContent = L.kit; $('oNow').textContent = SHOP.price; $('oWas').textContent = SHOP.was; $('order').textContent = L.order; $('order').href = SHOP.order; $('oCall').textContent = L.orCall + ' ' + SHOP.phone; $('site').textContent = L.visit; $('site').href = SHOP.site; $('next').textContent = level < LEVELS.length - 1 ? L.next : L.again; $('back').textContent = L.home;
}
let running = false, played = false;
async function play(lv) {
  if (running) return; running = true; Sound.unlock(); sfx.chime(); Sound.preload(lang, Object.keys(LINES));  level = lv; const first = !played; stepsSkipped = !first; trash.splice(0).forEach(h => scene.remove(h)); if (S.heads < 1) S.heads = 16; resetWorld(first); me.pos.set(.1, 0, 1.35); me.yaw = 0; camYaw = 0; $('home').hidden = $('end').hidden = true; document.body.classList.add('playing');
  if (TOLD()) { setOld(true); if (first) await stepCall(); wait(.1).then(() => talk(LEVELS[lv].start)); await stepOld(); await stepSwap(first); if (first) { await stepBox(); await stepLock(); played = true; } await stepLoad(!first); }
  else if (first) { wait(.1).then(() => talk(LEVELS[lv].start)); await stepBox(); await stepLock(); played = true; await stepLoad(false); } else { wait(.1).then(() => talk(LEVELS[lv].start)); await stepLoad(true); }
  await stepScrub(); await stepFlush(); await stepToss(); await stepStore(); finish(); running = false;
}
function home() {
  resetWorld(!played); me.pos.set(-.28, 0, -.2); me.yaw = Math.PI * 1.03; camYaw = 0; me.look = null; resting = me.mood = 'smile'; document.body.classList.remove('playing'); cam.aspect < .95 ? view([-.1, 1.42, 1.6], [-.42, .86, -1.1], 2.5) : view([.3, 1.42, 1.5], [-.16, .86, -1.1], 2.5);
  wand.g.visible = true; wand.windowHole.visible = false; wand.latch.position.z = .0128; W.hold = true; W.k = 0; W.grip = .4; me.wR = 1; const hd = wand.head = makeHead('blue'); hd.position.y = -.013; hd.userData.stud.visible = false; wand.lower.add(hd);
  mode = { tick() { const s = Math.sin(now * 1.8); place(me.pos.clone().add(V(-.46 - s * .02, .92, .33)), V(.1 + s * .05, 1, -.22), V(-.35, 0, 1)); } }; $('steps').hidden = true; $('play').hidden = $('end').hidden = true; $('home').hidden = false; dock.className = 'tall'; drawHome();
}
function drawHome() { $('sndNote').textContent = L.sound; $('hTitle').textContent = L.title; $('hIntro').textContent = L.intro; $('start').textContent = L.play; $('levels').innerHTML = L.levels.map((t, i) => `<button id="level-${i}" aria-pressed="${i === level}">${t}<small>${best[i] ? L.best + ' ' + best[i].toLocaleString('en-US') : LEVELS[i].versus ? L.versus : LEVELS[i].germs + ' ' + L.germs.toLowerCase()}</small></button>`).join(''); L.levels.forEach((_, i) => $('level-' + i).onclick = () => { level = i; soilPreview(); drawHome(); $('level-' + i).focus();  sfx.tap(); }); }
const soilPreview = () => { fit(); S.germs.forEach(g => scene.remove(g.o)); S.germs = []; soil(LEVELS[level].dirt); seedGerms(); };
$('start').onclick = () => play(level); $('next').onclick = () => play(Math.min(LEVELS.length - 1, level + 1)); $('back').onclick = () => { mode = null; home(); };
const drawTop = () => { $('snd').setAttribute('aria-pressed', Sound.on); $('lang').textContent = lang === 'en' ? 'नेपाली' : 'English'; document.documentElement.lang = lang; $('lc').textContent = L.clean; $('lg').textContent = L.germs; $('lt').textContent = L.time; };
$('snd').onclick = () => { Sound.set(!Sound.on); store.set('sound', Sound.on); if (Sound.on) sfx.chime(); drawTop(); };
$('lang').onclick = () => { lang = lang === 'en' ? 'ne' : 'en'; L = TEXT[lang]; store.set('lang', lang); hush(); drawTop(); $('sndNote').textContent = L.sound; if (running) Sound.preload(lang, Object.keys(LINES)); if (!$('home').hidden) drawHome(); else if (!$('end').hidden) drawEnd(); else if (card) { const h = $('go').hidden, s = $('scents').hidden; show(...card); $('go').hidden = h; $('scents').hidden = s; if (!s) chips(); } };

/* ================= main loop ================= */
let shake = 0, last = performance.now();
function frame(ms) {
  requestAnimationFrame(frame); const ms0 = ms - last, dt = Math.min(.05, ms0 / 1000 || 0); last = ms; if (!dt) return; now += dt; GFX.watch(ms0); for (const t of [western, squat]) t.water.userData.uT.value = now;
  for (const j of [...jobs]) j(); mode?.tick?.(dt); updateWand(dt); me.update(dt, now); moveCam(dt);
  if (shake > .0003 && !calm) { cam.position.add(V(rnd(shake), rnd(shake), 0)); shake *= Math.exp(-dt * 14); }
  if (marker.visible) { marker.userData.a.position.y = .52 + Math.sin(now * 4) * .05; marker.userData.a.rotation.y = now * 1.6; const s = 1 + (now % 1.2) * .25; marker.userData.r.scale.set(s, 1, s); marker.userData.r.material.opacity = 1 - (now % 1.2) / 1.3; }
  for (const g of S.germs) if (!g.dead) { g.u += g.d * LEVELS[level].move * dt; if (Math.sin(now * .9 + g.ph) > .995) g.d *= -1; if (g.u < U0) g.d = 1; if (g.u > U1) g.d = -1; const p = bowlW(g.u, g.v), n = bowlNormal(g.u, g.v); if (n.dot(POS.toilet.clone().setY(.5).sub(p)) < 0) n.negate(); g.o.position.copy(p).addScaledVector(n, .012 + Math.abs(Math.sin(now * 5 + g.ph)) * .004); g.o.lookAt(cam.position); g.o.rotateZ(Math.sin(now * 4 + g.ph) * .2); }
  bubbles.tick(dt); suds.tick(dt); sparks.tick(dt); paper.tick(dt); GFX.render(dt);
}
marker.visible = false; $('logo').src = ART.logo; drawTop(); me.update(.016, 0); size(); home(); cp.copy(shot.p); cl.copy(shot.l);
await Promise.race([Promise.all([...texOf.all, document.fonts?.ready]), new Promise(r => setTimeout(r, 8000))]); progress(.9); await breathe(); const seen = new Set(); scene.traverse(o => { const m = o.material; if (m && !seen.has(m) && m.envMapIntensity !== undefined) { seen.add(m); m.envMapIntensity *= .7; } });
for (const t of [western, squat]) t.g.visible = true; rdr.compile(scene, cam); fit(); progress(1);
window.TILICHO = { S, me, cam, get wand() { return wand; }, caddy, POS, GFX, Sound, spoken, lateBy, talk, clean: () => cleaned, setPlayed: v => played = v, busy: () => !!mode };   // handy for debugging
last = performance.now(); requestAnimationFrame(frame); setTimeout(() => { $('load').classList.add('gone'); setTimeout(() => $('load').remove(), 700); }, 250);
})().catch(e => { console.error(e); const l = document.getElementById('load'); if (l) l.querySelector('p').textContent = 'This phone or browser cannot show 3D. Please try Chrome or Safari.'; });
