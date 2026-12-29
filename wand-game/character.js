// The player: a skinned human with IK arms and legs, posed fingers, facial expressions and lip sync.
const unb64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const texOf = (src, srgb, rep) => { const t = new T.Texture(), i = new Image(); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } t.ready = new Promise(r => { i.onload = () => { t.image = i; t.needsUpdate = true; r(); }; i.onerror = r; }); i.src = src; texOf.all.push(t.ready); return t; };
texOf.all = [];
// one PBR set: albedo, normal, and a packed map (R = ambient occlusion, G = roughness, B = height)
const pbr = (name, rep = 1, o = {}) => { const t = MATS.tex, n = texOf(t[name + 'N'], false, rep), m = texOf(t[name + 'M'], false, rep); return { ...(t[name] ? { map: texOf(t[name], true, rep) } : {}), normalMap: n, roughnessMap: m, aoMap: m, roughness: 1, ...o }; };

function unpack(meta, name) {                 // binary mesh to geometry
  const m = meta.meshes[name], B = meta.buf, g = new T.BufferGeometry(), U16 = ([o, n]) => new Uint16Array(B, o, n), U8 = ([o, n]) => new Uint8Array(B, o, n), I8 = ([o, n]) => new Int8Array(B, o, n);
  const q = U16(m.p), p = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p[i] = q[i] / 65535 * m.s + m.lo[i % 3];
  const w = U16(m.u), uv = new Float32Array(w.length); for (let i = 0; i < w.length; i++) uv[i] = w[i] / 65535 * m.us + m.ul[i % 2];
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(I8(m.n)).map(v => v / 127), 3));
  g.setIndex(new T.BufferAttribute(m.big ? new Uint32Array(B, ...m.i) : U16(m.i), 1));
  if (m.j) { g.setAttribute('skinIndex', new T.BufferAttribute(U8(m.j), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(U8(m.w), 4, true)); }
  if (m.c) { const c = U8(m.c), a = new Float32Array(c.length * 3); for (let i = 0; i < c.length; i++) a[i * 3] = a[i * 3 + 1] = a[i * 3 + 2] = c[i] / 255; g.setAttribute('color', new T.BufferAttribute(a, 3)); }
  if (m.m) { g.morphAttributes.position = []; g.morphTargetsRelative = true; g.userData.morphs = Object.keys(m.m); for (const k of g.userData.morphs) { const [s, ii, dd] = m.m[k], I = U16(ii), D = new Int16Array(B, ...dd), a = new Float32Array(p.length); for (let i = 0; i < I.length; i++) for (let c = 0; c < 3; c++) a[I[i] * 3 + c] = D[i * 3 + c] / 32767 * s; g.morphAttributes.position.push(new T.BufferAttribute(a, 3)); } }
  return g;
}

/* ---- subsurface scattering for skin: light wraps past the edge, red travels furthest, and thin parts glow when lit from behind ---- */
function skinShader(m, glow = 1) {
  m.onBeforeCompile = s => {
    s.uniforms.uGlow = { value: glow };
    s.fragmentShader = 'uniform float uGlow;\n' + s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `
      float ndl = dot( geometryNormal, directLight.direction );
      vec3 wrapK = vec3( .46, .17, .10 );
      vec3 soft = clamp( ( ndl + wrapK ) / ( ( 1. + wrapK ) * ( 1. + wrapK ) ), 0., 1. );
      vec3 thr = vec3( 1., .22, .10 ) * pow( clamp( dot( geometryViewDir, -normalize( directLight.direction + geometryNormal * .35 ) ), 0., 1. ), 3. ) * .55 * uGlow;
      reflectedLight.directDiffuse += ( soft + thr ) * directLight.color * BRDF_Lambert( material.diffuseColor );`));
  };
  return m;
}
/* ---- fabric: soft fuzzy rim ---- */
function clothShader(m, fuzz) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * pow( 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. ), 3. ) * ${fuzz.toFixed(2)};\n#include <opaque_fragment>`); }; return m;
}

/* ---- hair: strands thin out into the skin at the hairline ---- */
function hairShader(m) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'float strand = texture2D( map, vMapUv * vec2( 3.1, .4 ) ).g * 5. + .35 * sin( vMapUv.x * 900. ); if ( vColor.r < .2 + .22 * clamp( strand, 0., 1. ) ) discard;'); }; return m;
}
const Q = () => new T.Quaternion(), QI = Q();
const qAxis = (x, y, z, a) => Q().setFromAxisAngle(V(x, y, z), a);
const frameQ = (y, zHint) => { const Y = y.clone().normalize(), X = Y.clone().cross(zHint).normalize(); return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-dt * k));

function makePlayer(scene) {
  const meta = HUMAN; meta.buf = unb64(meta.bin); meta.bin = null;
  const g = new T.Group(); scene.add(g);
  const p = { g, pos: V(0, 0, 1.5), yaw: 0, lean: 0, hip: .87, speed: 0, phase: 0, R: V(), L: V(), Rq: null, Lq: null, wR: 0, wL: 0, look: null, poseR: 'grip', poseL: 'grip', mood: 'calm', talk: null, height: meta.height };
  // rest pose has every bone unrotated, so a bone's world rotation is simply how far it turned
  const B = {}, bones = meta.bones.map(b => { const o = new T.Bone(); o.name = b.n; o.userData = { h: V(...b.h), t: V(...b.t) }; B[b.n] = o; return o; });
  meta.bones.forEach((b, i) => { const o = bones[i]; if (b.p >= 0) { bones[b.p].add(o); o.position.copy(o.userData.h).sub(bones[b.p].userData.h); } else { g.add(o); o.position.copy(o.userData.h); } });
  g.updateMatrixWorld(true); const skel = new T.Skeleton(bones);

  const tx = k => texOf(meta.tex[k], k === 'skin' || k === 'eye'), hairM = pbr('hair', 1, { side: T.DoubleSide, normalScale: new T.Vector2(1.1, 1.1) }), tint = (c, o) => ({ color: c, ...o });
  const eyeM = new T.MeshPhysicalMaterial({ map: tx('eye'), color: 0xd9d2cd, roughness: .3, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .55, alphaTest: .02 });
  const MT = {
    skin: skinShader(new T.MeshStandardMaterial({ map: tx('skin'), normalMap: tx('skinN'), roughnessMap: tx('skinR'), roughness: 1, normalScale: new T.Vector2(.75, .75), envMapIntensity: .8 })),
    eyes: eyeM, lashes: new T.MeshStandardMaterial({ color: 0x120c0a, roughness: .7, side: T.DoubleSide, alphaMap: canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; for (let i = 0; i < 90; i++) { const X = i / 90 * w; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, h); x.quadraticCurveTo(X + 2, h * .5, X + rndA(5), rndA(8) + 10); x.stroke(); } }), transparent: true, depthWrite: false }),
    teeth: new T.MeshStandardMaterial({ color: 0xf3ece0, roughness: .22 }), tongue: skinShader(new T.MeshStandardMaterial({ color: 0xb4565a, roughness: .4 }), .4),
    sweater: clothShader(new T.MeshStandardMaterial(pbr('knit', 4.2, tint(0x2a55c8, { normalScale: new T.Vector2(1.25, 1.25), envMapIntensity: .55 }))), .55),
    trousers: clothShader(new T.MeshStandardMaterial(pbr('twill', 5, tint(0x4a5160, { envMapIntensity: .5 }))), .22),
    hair: hairShader(new T.MeshStandardMaterial({ ...hairM, vertexColors: true, envMapIntensity: .75 })), bun: new T.MeshStandardMaterial({ ...hairM, envMapIntensity: .75 }), sole: new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .75 }), strap: new T.MeshStandardMaterial({ color: 0xd3131b, roughness: .42 })
  };
  MT.strands = new T.MeshStandardMaterial({ color: 0x1d1512, roughness: .5, side: T.DoubleSide }); for (const s of 'LR') { MT['sole' + s] = MT.sole; MT['strap' + s] = MT.strap; }
  const face = [];
  for (const k in meta.meshes) {
    const geo = unpack(meta, k); if (k === 'eyes') geo.deleteAttribute('color');
    const m = new T.SkinnedMesh(geo, MT[k]); m.name = k; m.frustumCulled = false; g.add(m); m.bind(skel, new T.Matrix4()); m.castShadow = !/lash|strand|eyes|teeth|tongue/.test(k); m.receiveShadow = !/lash|eyes/.test(k);
    if (geo.userData.morphs) face.push(m); if (k === 'lashes') m.renderOrder = 2;
  }
  const morph = {}; const setMorph = () => { for (const m of face) geoM(m).forEach((n, i) => m.morphTargetInfluences[i] = clamp(morph[n] || 0, 0, 1.1)); }, geoM = m => m.geometry.userData.morphs;

  /* ---- posing helpers (model space: she faces +Z, the group turns her) ---- */
  const wq = {}, setW = (n, q) => { const o = B[n], par = o.parent.isBone ? wq[o.parent.name] || QI : QI; o.quaternion.copy(par).invert().multiply(q); wq[n] = q.clone(); };
  const inherit = n => { const o = B[n]; wq[n] = (o.parent.isBone ? wq[o.parent.name] || QI : QI).clone().multiply(o.quaternion); };
  const headOf = {}, at = n => { const o = B[n]; if (headOf[n]) return headOf[n]; const q = o.parent; const r = q.isBone ? o.position.clone().applyQuaternion(wq[q.name] || QI).add(at(q.name)) : o.position.clone(); return headOf[n] = r; };
  const rest = n => B[n].userData.h, seg = (a, b) => rest(b).clone().sub(rest(a));
  const inv = Q(), toModel = v => v.clone().sub(g.position).applyQuaternion(inv);
  const H = meta.hand, side = s => { const m = s === 'R' ? 1 : -1, mir = a => V(a[0] * m, a[1], a[2]), mq = a => new T.Quaternion(a[0], a[1] * m, a[2] * m, a[3]), poses = {}; for (const k of ['grip', 'relax', 'open', 'point']) { poses[k] = {}; for (const b in H[k]) poses[k][b] = mq(H[k][b]); }
    const c = mir(H.c), y = mir(H.y).normalize(), x = mir(H.x), F = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))).invert(), ua = seg('upperarm01.' + s, 'lowerarm01.' + s), fa = seg('lowerarm01.' + s, 'wrist.' + s), n = ua.clone().cross(fa).normalize(), th = seg('upperleg01.' + s, 'lowerleg01.' + s), sn = seg('lowerleg01.' + s, 'foot.' + s), k0 = V(1, 0, 0);
    return { s, m, poses, c, F, ua, fa, th, sn, l1: ua.length(), l2: fa.length(), l3: th.length(), l4: sn.length(), fu: frameQ(ua, n).invert(), ff: frameQ(fa, n).invert(), ft: frameQ(th, k0).invert(), fs: frameQ(sn, k0).invert(), cur: Object.fromEntries(Object.keys(H.grip).map(b => [b, Q()])), handQ: Q(), foot: V() }; };
  const sides = [side('R'), side('L')], bodyQ = Q(), spineN = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'];
  const S0 = {}; for (const s of 'RL') S0[s] = rest('upperarm01.' + s).clone();
  // shoulder position in the world for the current lean; the wand uses it to aim
  p.shoulder = s => at('upperarm01.' + (s > 0 ? 'R' : 'L')).clone().applyQuaternion(g.quaternion).add(g.position);
  let blinkT = 1.5, eyeT = 0, ex = 0, ey = 0, hy = 0, hx = 0, hr = 0, mo = 0, mw = 0, swayT = 0; const mood = { smile: .1, brow: 0, frown: 0, yuck: 0 };
  const MOODS = { calm: { smile: .22 }, smile: { smile: .62, brow: .18 }, happy: { smile: .95, brow: .4 }, shock: { brow: 1, open: .16 }, yuck: { yuck: 1, frown: .5 }, focus: { frown: .28, smile: .06 } };
  const hipR = rest('upperleg01.R').y, ankR = rest('foot.R').y;

  p.update = (dt, t) => {
    for (const k in headOf) delete headOf[k];
    const walk = clamp(p.speed / 1.1, 0, 1), pace = .36 + .25 * walk; if (walk > .02) p.phase += dt * p.speed / pace * Math.PI; swayT += dt;
    const ph = p.phase * 1, breath = Math.sin(t * 1.55), bob = -Math.abs(Math.cos(ph)) * .02 * walk, shift = Math.sin(t * .42) * .012 * (1 - walk);
    g.position.set(p.pos.x, 0, p.pos.z); g.quaternion.setFromAxisAngle(UP, p.yaw + Math.PI); inv.copy(g.quaternion).invert();
    // hips: lower and push back as she bends
    const drop = p.hip - .87, lean = p.lean;
    B.root.position.copy(B.root.userData.h).add(V(shift * .6 + Math.sin(ph) * .014 * walk, drop + bob + breath * .001, -lean * .13));
    bodyQ.setFromEuler(new T.Euler(lean * .42 + walk * .035, Math.sin(ph) * .07 * walk + shift * .8, shift * -.6 - Math.sin(ph) * .02 * walk, 'YXZ')); setW('root', bodyQ); p.bodyY = hipR + drop + bob;
    // look at things: eyes first, then head, then chest
    let ty = 0, txx = .06; if (p.look) { const e = V(0, 1.45 + drop, .1 + lean * .35), d = toModel(p.look).sub(e); ty = clamp(Math.atan2(d.x, d.z), -1.15, 1.15); txx = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.5, 1.15); }
    hy = damp(hy, ty, 5, dt); hx = damp(hx, txx, 5, dt); hr = damp(hr, (p.talk ? Math.sin(t * 2.3) * .05 : 0) + shift * 2, 4, dt);
    const reach = (p.wR - p.wL) * .05, twist = -Math.sin(ph) * .10 * walk + hy * .16;
    spineN.forEach((n, i) => { const k = (i + 1) / 5; setW(n, Q().setFromEuler(new T.Euler(lean * (.42 + .62 * k) + walk * .035 + breath * .006 * k, (twist + reach) * k, bodyQ.z * 2 * (1 - k), 'YXZ'))); });
    const base = lean * 1.04; ['neck01', 'neck02', 'neck03', 'head'].forEach((n, i) => { const k = (i + 1) / 4; setW(n, Q().setFromEuler(new T.Euler(lerp(base, clamp(hx * .82, base - 1.05, base + .7), k), lerp(twist, clamp(hy * .86, -1, 1), k), hr * k + (p.talk ? Math.sin(t * 3.7) * .012 : 0), 'YXZ'))); });
    // eyes with small darts
    eyeT -= dt; if (eyeT < 0) { eyeT = .5 + Math.random() * 2; ex = rndA(.05); ey = rndA(.03); }
    const headW = wq.head; for (const s of 'LR') setW('eye.' + s, headW.clone().multiply(Q().setFromEuler(new T.Euler(clamp(hx * .18 + ey, -.3, .3), clamp((ty - hy) * .8 + hy * .14 + ex, -.45, .45), 0, 'YXZ'))));

    for (const o of sides) {
      const { s, m } = o, w = s === 'R' ? p.wR : p.wL, q = s === 'R' ? p.Rq : p.Lq, dirR = -m;       // her right is -X in model space
      for (const n of ['clavicle.', 'shoulder01.']) { setW(n + s, wq.spine01.clone().multiply(qAxis(0, 0, 1, dirR * (-.02 - breath * .006))).multiply(qAxis(0, 1, 0, dirR * -.10 * w * clamp(1 + lean, 1, 1.5)))); }
      const S = at('upperarm01.' + s), sw = Math.sin(ph + (s === 'R' ? 0 : Math.PI)) * .19 * walk;
      const idle = V(dirR * (.255 + lean * .03), hipR + drop - .045 + Math.abs(sw) * .12, .035 + sw + lean * .3), T0 = toModel(s === 'R' ? p.R : p.L), tgt = idle.lerp(T0, w);
      const gy = V(0, .22, 1).normalize().lerp(q ? V(0, 1, 0).applyQuaternion(q).applyQuaternion(inv) : V(0, .9, .3), w).normalize();
      // hand: Y along the handle, X from wrist to handle, chosen so the wrist stays relaxed
      const arm = tgt.clone().sub(S).normalize(), fw = arm.clone().lerp(V(-dirR * .45, -.05, .75), .32 * w).normalize(), X = fw.addScaledVector(gy, -fw.dot(gy)); if (X.lengthSq() < .01) X.set(0, 0, 1).addScaledVector(gy, -gy.z); X.normalize();
      const hq = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(X, gy, X.clone().cross(gy))).multiply(o.F), wrist = tgt.clone().sub(o.c.clone().applyQuaternion(hq));
      const pole = V(dirR * lerp(.35, .55, w), lerp(-.1, -1, w), lerp(-1, -.45, w)), [E, Wr] = ik(S, wrist, o.l1, o.l2, pole), a = E.clone().sub(S), b = Wr.clone().sub(E); let n = a.clone().cross(b); if (n.lengthSq() < 1e-5) n = a.clone().cross(V(0, 0, 1)); n.normalize();
      const uq = frameQ(a, n).multiply(o.fu), fq = frameQ(b, n).multiply(o.ff); setW('upperarm01.' + s, wq['shoulder01.' + s].clone().slerp(uq, 1)); setW('upperarm02.' + s, uq); setW('lowerarm01.' + s, fq);
      // spread the forearm twist so the wrist does not pinch
      const rel = fq.clone().invert().multiply(hq), ax = o.fa.clone().normalize(), d = rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, tw = new T.Quaternion(ax.x * d, ax.y * d, ax.z * d, rel.w).normalize(); setW('lowerarm02.' + s, fq.clone().multiply(Q().slerp(tw, .62)));
      const over = fq.clone().multiply(tw).angleTo(hq), lim = 1.05; setW('wrist.' + s, over > lim ? fq.clone().multiply(tw).slerp(hq, lim / over) : hq);
      for (let i = 1; i < 5; i++) inherit(`metacarpal${i}.${s}`);
      const pn = w > .45 ? (s === 'R' ? p.poseR : p.poseL) : 'relax', P = o.poses[pn], fk = 1 - Math.exp(-dt * 13);
      for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) { const f = `finger${i}-${j}`; o.cur[f].slerp(P[f], fk); const b = B[f + '.' + s]; b.quaternion.copy(o.cur[f]); if (pn === 'relax' && i > 1 && j === 1) b.quaternion.multiply(qAxis(0, 0, 1, Math.sin(t * .8 + i) * .015)); }
      // legs: planted feet that roll from heel to toe
      const c = ((ph + (s === 'R' ? 0 : Math.PI)) / (Math.PI * 2) % 1 + 1) % 1, st = pace * 1.12; if (walk > .15 && o.c0 !== undefined && c < o.c0 - .5) p.onStep?.(); o.c0 = c; let fz, fy = 0, roll = 0; if (c < .56) { const k = c / .56; fz = lerp(.5, -.5, k) * st; roll = k < .15 ? -.28 * (1 - k / .15) : k > .62 ? .75 * ((k - .62) / .38) ** 1.5 : 0; } else { const k = (c - .56) / .44, e = k * k * (3 - 2 * k); fz = lerp(-.5, .5, e) * st; fy = Math.sin(k * Math.PI) * .085; roll = lerp(.75, -.28, Math.min(1, k * 1.25)); }
      fz *= clamp(walk * 1.6, 0, 1); fy *= walk; roll *= walk; const hipP = at('upperleg01.' + s), bend = clamp(-drop / .2, 0, 1), ank = V(dirR * (.092 + bend * .035), ankR + fy + Math.max(0, roll) * .085, fz - .012 + (s === 'R' ? -.02 : .03) * (1 - walk) - lean * .02);
      const [K, A] = ik(hipP, ank, o.l3, o.l4, V(dirR * (.12 + bend * .25), .1, 1)), lx = V(1, 0, 0).applyQuaternion(qAxis(0, 1, 0, dirR * .1)); const tq = frameQ(K.clone().sub(hipP), lx).multiply(o.ft), sq = frameQ(A.clone().sub(K), lx).multiply(o.fs);
      setW('pelvis.' + s, wq.root.clone().slerp(tq, .18)); setW('upperleg01.' + s, wq.root.clone().slerp(tq, .86)); setW('upperleg02.' + s, tq); setW('lowerleg01.' + s, sq); setW('lowerleg02.' + s, sq); setW('foot.' + s, qAxis(0, 1, 0, dirR * (.12 + bend * .1)).multiply(qAxis(1, 0, 0, roll))); o.foot.copy(A);
    }
    // face
    blinkT -= dt; if (blinkT < -.17) blinkT = 1.6 + Math.random() * 3.2; const bl = blinkT < 0 ? Math.sin(Math.min(1, -blinkT / .17) * Math.PI) : 0, M0 = MOODS[p.mood] || MOODS.calm;
    for (const k in mood) mood[k] = damp(mood[k], M0[k] || 0, 6, dt);
    let o = M0.open || 0, wd = 0; if (p.talk) { const v = p.talk(); if (v) { o = v[0]; wd = v[1]; } } mo = damp(mo, o, 26, dt); mw = damp(mw, wd, 18, dt); const speak = clamp(mo * 2, 0, 1);
    morph.blink = clamp(Math.max(bl, clamp((hx - .25) * .42, 0, .34)), 0, 1); morph.smile = mood.smile * (1 - speak * .35); morph.brow = mood.brow + speak * .18 * (Math.sin(t * 2.9) > .3 ? 1 : 0); morph.frown = mood.frown; morph.yuck = mood.yuck; morph.open = mo * .85; morph.wide = speak * mw * .7; morph.round = speak * (1 - mw) * .55; setMorph();
    B.jaw.quaternion.setFromAxisAngle(V(1, 0, 0), 0);
  };
  p.B = B; p.at = at; p.MT = MT; p.H = H;
  return p;
}
const rndA = (a = 1) => (Math.random() - .5) * 2 * a;
