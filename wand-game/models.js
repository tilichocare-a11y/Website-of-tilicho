// 3D models for the Tilicho simulator. Units are metres.
const T = THREE;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mat = (color, roughness = .5, extra = {}) => new T.MeshStandardMaterial({ color, roughness, ...extra });
const shadow = o => (o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }), o);
const mesh = (g, m, x = 0, y = 0, z = 0, parent) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); parent && parent.add(o); return o; };

const M = {};
function makeMaterials() {
  const micro = texOf(MATS.tex.plasterN, false, 5), v2 = k => new T.Vector2(k, k), abs = (c, r, o) => new T.MeshPhysicalMaterial({ color: c, roughness: r, normalMap: micro, normalScale: v2(.07), clearcoat: .25, clearcoatRoughness: .35, envMapIntensity: .8, ...o });
  Object.assign(M, {
    cream: abs(0xe3cfae, .42), creamDark: abs(0xc4ae89, .6), white: abs(0xf2f3f5, .34),
    ceramic: new T.MeshPhysicalMaterial({ color: 0xf4f5f6, roughness: .16, clearcoat: 1, clearcoatRoughness: .04, normalMap: texOf(MATS.tex.waterN, false, 1), normalScale: v2(.035), envMapIntensity: .95 }),
    chrome: mat(0xe4e8ec, .13, { metalness: 1, envMapIntensity: 1.2 }), dark: mat(0x20242c, .8), shoe: mat(0xd3131b, .45),
    fibre: new T.MeshStandardMaterial(pbr('terry', 1, { displacementMap: texOf(MATS.tex.terryM, false, 1), displacementScale: .0032, displacementBias: -.0012, normalScale: v2(1.5), envMapIntensity: .7 }))
  });
}

/* ---- loft: stack egg-shaped cross-sections into a smooth solid ----
   section = [y, halfWidth, front(+z), back(-z), xOffset, zOffset, power] */
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function sampleSec(s, t) {
  const f = clamp(t, 0, 1) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(f)), k = f - i;
  const g = (j, n) => s[clamp(j, 0, s.length - 1)][n] ?? (n === 6 ? 2 : 0);
  return [0, 1, 2, 3, 4, 5, 6].map(n => cat(g(i - 1, n), g(i, n), g(i + 1, n), g(i + 2, n), k));
}
function ring(c, a) {
  const e = 2 / c[6], C = Math.cos(a), S = Math.sin(a);
  return V(c[4] + Math.sign(C) * Math.abs(C) ** e * c[1], c[0], c[5] + Math.sign(S) * Math.abs(S) ** e * (S > 0 ? c[2] : c[3]));
}
function loft(secs, { seg = 40, rows = 0, capA = true, capB = true } = {}) {
  const n = rows || secs.length, pos = [], uv = [], idx = [];
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1), c = rows ? sampleSec(secs, t) : sampleSec(secs, t);
    for (let i = 0; i <= seg; i++) { const p = ring(c, i / seg * Math.PI * 2); pos.push(p.x, p.y, p.z); uv.push(i / seg, t); }
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const cap = (row, flip) => {
    const c = sampleSec(secs, row ? 1 : 0), b = pos.length / 3; pos.push(c[4], c[0], c[5]); uv.push(.5, .5);
    for (let i = 0; i <= seg; i++) { const p = ring(c, i / seg * Math.PI * 2); pos.push(p.x, p.y, p.z); uv.push(.5, .5); }
    for (let i = 1; i <= seg; i++) flip ? idx.push(b, b + i + 1, b + i) : idx.push(b, b + i, b + i + 1);
  };
  if (capA) cap(0, false); if (capB) cap(1, true);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal;               // weld the seam so no line shows
  for (let j = 0; j < n; j++) { const a = j * (seg + 1), b = a + seg, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
function rbox(w, h, d, r = .02) {              // box with rounded vertical edges and softened top
  const s = new T.Shape(), x = w / 2 - r, z = d / 2 - r;
  s.absarc(x, z, r, 0, Math.PI / 2); s.absarc(-x, z, r, Math.PI / 2, Math.PI); s.absarc(-x, -z, r, Math.PI, Math.PI * 1.5); s.absarc(x, -z, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(r * .5, .012), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 });
  return g.rotateX(-Math.PI / 2).translate(0, -h / 2 + b, 0);
}
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
const art = src => { const t = new T.Texture(), i = new Image(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = src; return t; };

/* ---- the wand: two halves with a tongue-and-window latch, exactly as in the product video ---- */
const LOW = .335, PAD = .024;                  // length of lower half, thickness of one scrub head
function makeWand() {
  const lower = new T.Group(), upper = new T.Group();
  // cream flared foot, white body, cream spine with the release slider
  mesh(loft([[0, .034, .027, .027, 0, 0, 2.6], [.02, .033, .026, .026, 0, 0, 2.6], [.055, .027, .022, .022, 0, 0, 2.4], [.075, .022, .019, .019, 0, 0, 2.2]], { rows: 14 }), M.cream, 0, 0, 0, lower);
  mesh(loft([[.045, .02, .012, .024], [.07, .0235, .015, .0215], [.12, .019, .013, .018], [.2, .0145, .012, .0145], [.28, .0145, .013, .0145], [LOW, .016, .015, .016]], { rows: 34 }), M.white, 0, 0, 0, lower);
  mesh(loft([[.05, .02, .0215, .006], [.09, .0145, .018, .004], [.15, .0095, .0155, .004], [.21, .0075, .0145, .004], [.27, .0072, .0147, .004], [.302, .006, .015, .004]], { rows: 26 }), M.cream, 0, 0, 0, lower);
  const slider = new T.Group(); lower.add(slider);
  mesh(rbox(.0135, .042, .007, .003), M.cream, 0, .266, .0175, slider);
  const tab = mesh(rbox(.0135, .013, .02, .004), M.cream, 0, .284, .025, slider); tab.rotation.x = -.45;
  const prongs = new T.Group(); lower.add(prongs);
  for (let i = -2; i <= 2; i++) for (const z of [-.009, .009]) mesh(new T.CylinderGeometry(.0042, .0034, .026, 8), M.white, i * .0105, -.009, z, prongs);
  // tongue + spring latch
  mesh(rbox(.019, .05, .017, .004), M.white, 0, LOW + .024, 0, lower);
  const latch = mesh(rbox(.0085, .011, .007, .002), M.white, 0, LOW + .03, .0095, lower);
  mesh(rbox(.0125, .017, .001, .001), mat(0xb9c2cf, .6), 0, LOW + .03, .0088, lower);
  // upper half, curving away from the slider
  const bend = y => -.62 * y * y;
  mesh(loft([[0, .0165, .0155, .0165], [.02, .0165, .0158, .0165], [.06, .0154, .0152, .0154, 0, bend(.06)], [.11, .0149, .0148, .0149, 0, bend(.11)], [.145, .0151, .0146, .0146, 0, bend(.145)]], { rows: 26, capA: false }), M.white, 0, 0, 0, upper);
  mesh(new T.CircleGeometry(.0145, 24).rotateX(Math.PI / 2), mat(0x7d8796, .9), 0, .003, 0, upper);
  const windowHole = mesh(rbox(.0115, .0135, .004, .001), mat(0x3b4452, .9), 0, .03, .0147, upper);
  mesh(rbox(.0155, .0175, .003, .002), M.white, 0, .03, .0146, upper);
  const tip = mesh(loft([[.13, .0154, .0150, .0150, 0, bend(.13)], [.16, .0152, .012, .012, 0, bend(.16)], [.185, .0125, .009, .009, 0, bend(.185)], [.198, .005, .004, .004, 0, bend(.198)]], { rows: 14 }), M.cream, 0, 0, 0, upper);
  const hole = mesh(new T.CylinderGeometry(.0068, .0068, .026, 18).rotateX(Math.PI / 2), mat(0x6d5a40, .9), 0, .173, bend(.173), upper); hole.scale.y = 1.35;
  const g = new T.Group(); g.add(lower, upper); upper.position.y = LOW; shadow(g);
  return { g, lower, upper, slider, latch, windowHole, prongs, tip, head: null };
}
/* ---- the old way: bristle brush with the same interface as the wand, and its wet holder ---- */
function makeBrush() {
  const lower = new T.Group(), upper = new T.Group(), slider = new T.Group(), g = new T.Group(), plastic = mat(0xdedacd, .5), bend = y => -.62 * y * y;
  mesh(loft([[-.012, .008, .008, .008], [.0, .012, .012, .012], [.075, .012, .012, .012], [.095, .008, .008, .008], [.2, .0068, .0068, .0068], [LOW, .0085, .0085, .0085]], { rows: 24 }), plastic, 0, 0, 0, lower);
  const n = 1500, bristle = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .75 }), im = new T.InstancedMesh(new T.CylinderGeometry(.00055, .0008, 1, 4), bristle, n), o = new T.Object3D(), clean = [], c = new T.Color();
  for (let i = 0; i < n; i++) {               // tufts that spread out and splay a little, as a used brush does
    const t = (i + .5) / n, a = Math.round(i * 2.39996 / .2618) * .2618 + (Math.random() - .5) * .16, y = -.01 + t * .088, tilt = (t - .5) * -.9 + (Math.random() - .5) * .34, L = .027 * (1 - .28 * Math.abs(t - .45) * 2) * (.86 + Math.random() * .2);
    const d = V(Math.cos(a), -tilt * .8, Math.sin(a)).normalize(); o.position.set(Math.cos(a) * .009, y, Math.sin(a) * .009).addScaledVector(d, L / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); o.scale.set(1.5, L, 1.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    clean.push(c.setHSL(.12, .16, .74 + Math.random() * .1).clone()); im.setColorAt(i, clean[i]);
  }
  lower.add(im); const mud = [new T.Color(0x6b4b20), new T.Color(0x8a6a34), new T.Color(0x4f3a1c)];
  const dirty = k => { for (let i = 0; i < n; i++) im.setColorAt(i, c.copy(clean[i]).lerp(mud[i % 3], clamp(k * (.55 + (i * 7 % 10) / 14), 0, .92))); im.instanceColor.needsUpdate = true; };
  mesh(loft([[0, .0095, .0095, .0095], [.02, .0135, .0135, .0135], [.08, .0148, .0146, .0146, 0, bend(.08)], [.15, .0146, .0142, .0142, 0, bend(.15)], [.185, .011, .009, .009, 0, bend(.185)], [.196, .005, .004, .004, 0, bend(.196)]], { rows: 24 }), plastic, 0, 0, 0, upper);
  g.add(lower, upper); upper.position.y = LOW; shadow(g); dirty(.35); return { g, lower, upper, slider, head: null, dirty };
}
function makeHolder() {
  const g = new T.Group(), pl = mat(0xd9d5c8, .5), C = (y, r) => [y, r, r, r];
  mesh(loft([C(0, .062), C(.01, .064), C(.05, .054), C(.13, .058), C(.136, .06)], { rows: 10, capB: false }), pl, 0, 0, 0, g); mesh(loft([C(.136, .06), C(.137, .055), C(.12, .053), C(.02, .048)], { capA: false }), mat(0xa99b7c, .8), 0, 0, 0, g);
  const w = mesh(new T.CircleGeometry(.053, 32).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x5a4a22, roughness: .08, clearcoat: 1 }), 0, .085, 0, g); shadow(g); w.castShadow = false; return g;
}
const SCENTS = { blue: { foam: 0x56c5f5, line: 0x0b84c6 }, none: { foam: 0xf4faff, line: 0x9fb2c6 }, forest: { foam: 0x74dba0, line: 0x1d8a4f } };
const hexSec = (y, r) => [y, r, r * .92, r * .92];
function hexPad(r, h, seg = 84) {              // rounded hexagon cushion with enough vertices for real displacement
  const pos = [], uv = [], idx = [], prof = [[0, 0], [.3, 0], [.6, 0], [.82, 0], [.93, .06], [.985, .2], [1, .38], [1, .5], [1, .62], [.985, .8], [.93, .94], [.82, 1], [.5, 1]];
  prof.forEach(([k, y], j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319, s = a % 1.0472 - .5236, hex = .905 / Math.max(.905, Math.cos(s)) * .5 + .5 * Math.min(1.06, .9063 / Math.cos(s)), R = r * k * hex; pos.push(Math.cos(a) * R, y * h, Math.sin(a) * R * .92); j < 5 || j > 9 ? uv.push(Math.cos(a) * R * 26, Math.sin(a) * R * 26) : uv.push(a * r * 26, y * h * 26); } });
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1; idx.push(a, b, c, b, c + 1, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < prof.length; j++) { const a = j * (seg + 1), b = a + seg; N.setXYZ(b, N.getX(a), N.getY(a), N.getZ(a)); } return g;
}
let PADS;
function makeHead(scent = 'blue') {
  PADS ??= { low: hexPad(.0425, .0085), up: hexPad(.0425, .0085), line: hexPad(.0432, .0022, 48) }; const g = new T.Group();
  const line = new T.MeshStandardMaterial(pbrShare('terry', { color: SCENTS[scent].line, roughness: .95 }));
  mesh(PADS.low, M.fibre, 0, -PAD, 0, g); mesh(PADS.line, line, 0, -.0145, 0, g); mesh(PADS.up, M.fibre, 0, -.0118, 0, g);
  mesh(new T.CylinderGeometry(.021, .023, .003, 32), M.cream, 0, -.0008, 0, g);
  const stud = mesh(new T.CylinderGeometry(.005, .006, .017, 18), M.cream, 0, .009, 0, g); mesh(new T.TorusGeometry(.0052, .0016, 8, 18).rotateX(Math.PI / 2), M.creamDark, 0, .012, 0, g);
  shadow(g); g.userData = { line, stud }; return g;
}
const shared = {}; const pbrShare = (n, o) => { const p = shared[n] ??= pbr(n); return { ...p, ...o }; };

/* ---- caddy: lens-shaped tower, hinged lid, wand pocket at the foot ---- */
const CAD_H = .36;
function makeCaddy(count = 16) {
  const g = new T.Group(), lens = (y, k = 1) => [y, .06 * k, .066 * k, .06 * k, 0, 0, 2.15];
  mesh(loft([lens(0, .97), lens(.02), lens(.18), lens(CAD_H, .98)], { rows: 10, capB: false }), M.cream, 0, 0, 0, g);
  mesh(loft([lens(CAD_H, .98), lens(CAD_H + .001, .94), lens(CAD_H - .02, .93), lens(.02, .9)], { capA: false, capB: false }), M.creamDark, 0, 0, 0, g);
  // wand pocket (front-left)
  const P = (y, k = 1) => [y, .042 * k, .04 * k, .06 * k, 0, 0, 2.4], pocket = new T.Group(); pocket.position.set(0, 0, .085); g.add(pocket);
  mesh(loft([P(0, .96), P(.015), P(.075), P(.1, 1)], { rows: 8, capB: false }), M.cream, 0, 0, 0, pocket);
  mesh(loft([P(.1), P(.1005, .92), P(.09, .9), P(.02, .88)], { capA: false }), M.creamDark, 0, 0, 0, pocket);
  const lid = new T.Group(); lid.position.set(0, CAD_H, -.058); g.add(lid);
  mesh(loft([[0, .062, .068, .062, 0, .058, 2.15], [.008, .062, .068, .062, 0, .058, 2.15], [.014, .055, .06, .055, 0, .058, 2.15]], { rows: 6 }), M.cream, 0, 0, 0, lid);
  const heads = new T.Group(); g.add(heads); shadow(g);
  const fill = (n, scent) => { heads.clear(); const show = Math.min(3, n); for (let i = 0; i < show; i++) { const h = makeHead(scent); h.position.y = CAD_H - .045 - i * PAD; heads.add(h); } };
  fill(count, 'blue');
  return { g, lid, heads, fill };
}

/* ---- toilet with a paintable bowl ---- */
const BOWL = [[.402, .152, .208, .162], [.375, .163, .222, .172], [.32, .156, .21, .162], [.26, .13, .172, .136], [.21, .1, .128, .108], [.165, .074, .086, .08], [.11, .05, .052, .05], [.06, .04, .04, .04]].map(s => [...s, 0, 0, 2]);
const WATER_Y = .185;
// floor pan: long and narrow, falling to a drain at the wall end
const SQUAT = [[.172, .105, .25, .25, 0, 0, 2.3], [.155, .1, .243, .243, 0, 0, 2.3], [.12, .091, .222, .222, 0, -.005, 2.2], [.086, .078, .18, .18, 0, -.02, 2.1], [.06, .062, .12, .12, 0, -.05, 2], [.044, .046, .066, .066, 0, -.08, 2], [.028, .036, .042, .042, 0, -.1, 2], [.012, .03, .034, .034, 0, -.1, 2]];
let PAN = BOWL;                                // cross-sections of the toilet in play
const bowlAt = (u, v) => ring(sampleSec(PAN, v), u * Math.PI * 2);
function bowlNormal(u, v) { const e = .01, a = bowlAt(u + e, v).sub(bowlAt(u - e, v)), b = bowlAt(u, v + e).sub(bowlAt(u, v - e)); return b.cross(a).normalize(); }
/* ---- blue cleaning water: moving waves, ripples, clear edge, depth tint ---- */
function makeWater(g, wx, wy, wl, wz) {
  const geo = new T.RingGeometry(.001, 1, 56, 22).rotateX(-Math.PI / 2), nm = texOf(MATS.tex.waterN, false, 1), U = { uT: { value: 0 }, uStir: { value: 0 }, uSpin: { value: 0 } };
  const m = new T.MeshPhysicalMaterial({ color: 0x0878f0, emissive: 0x0450c8, emissiveIntensity: .22, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .9, normalMap: nm, normalScale: new T.Vector2(.5, .5), envMapIntensity: 1, specularIntensity: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'uniform float uT, uStir, uSpin; varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; vW = position.xz; float r = length( vW );
      transformed.y += ( sin( r * 15. - uT * 7. ) * .35 + sin( vW.x * 9. + uT * 4.1 ) * .3 + sin( vW.y * 11. - uT * 5.3 ) * .3 ) * ( .0012 + uStir * .0055 ) * ( 1. - r * r * .6 ) - uSpin * .03 * ( 1. - r ) * ( 1. - r );`);
    s.fragmentShader = 'uniform float uT, uStir, uSpin; varying vec2 vW;\n' + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `float ang = uSpin * ( 5. * ( 1.1 - length( vW ) ) ) ; mat2 rt = mat2( cos( ang ), - sin( ang ), sin( ang ), cos( ang ) ); vec2 wq = rt * vW;
        vec3 mapN = texture2D( normalMap, wq * .55 + vec2( uT * .045, uT * .03 ) ).xyz + texture2D( normalMap, wq * .9 - vec2( uT * .06, uT * .02 ) ).xyz - 1.; mapN.xy *= normalScale * ( .55 + uStir * 2.2 ); normal = normalize( tbn * mapN );`)
      .replace('#include <color_fragment>', `float rr = length( vW ); float cau = texture2D( normalMap, vW * .8 + vec2( uT * .05, -uT * .04 ) ).x * texture2D( normalMap, vW * 1.1 - uT * .05 ).y; diffuseColor.rgb = mix( diffuseColor.rgb * .55, diffuseColor.rgb * 1.35 + vec3( 0., .06, .08 ), smoothstep( .25, 1., rr ) ) + smoothstep( .27, .42, cau ) * vec3( .12, .3, .36 ); diffuseColor.a *= 1. - smoothstep( .93, 1., rr ) * .45;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + uStir * .1;'); };
  const w = mesh(geo, m, 0, wy, wz, g); w.scale.set(wx, 1, wl); w.userData = U; w.renderOrder = 1; return w;
}
function makePan(g, secs, wy, wx, wl, wz) {   // bowl surface, dirt and foam layers, water
  const bowl = mesh(loft(secs, { rows: 44, seg: 72, capA: false }), M.ceramic, 0, 0, 0, g);
  const layer = (offset, rough, bump) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const tex = new T.CanvasTexture(c); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapS = T.RepeatWrapping;
    const m = mesh(loft(secs.map(s => [s[0], s[1] - offset, s[2] - offset, s[3] - offset, s[4], s[5], s[6]]), { rows: 44, seg: 72, capA: false, capB: false }), new T.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: bump, transparent: true, roughness: rough, depthWrite: false, envMapIntensity: .7 }), 0, 0, 0, g);
    return { c, x: c.getContext('2d', { willReadFrequently: false }), tex, m };
  };
  const dirt = layer(.0012, .62, 1.6), foam = layer(.0024, .28, 3.2); dirt.m.renderOrder = 1; foam.m.renderOrder = 2;
  const water = makeWater(g, wx, wy, wl, wz);
  const swirl = mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: canvasTex(256, 256, (x) => { x.translate(128, 128); x.strokeStyle = '#fff'; x.lineCap = 'round'; for (let a = 0; a < 5; a++) { x.rotate(1.2566); x.beginPath(); for (let r = 6; r < 120; r += 3) { const k = r / 30; x.lineTo(Math.cos(k) * r, Math.sin(k) * r); } x.lineWidth = 7; x.stroke(); } }) }), 0, wy + .002, wz, g); swirl.scale.copy(water.scale); swirl.renderOrder = 3;
  return { g, secs, wy, wx, wl, bowl, dirt, foam, water, swirl };
}
function noCast(p) { [p.dirt.m, p.foam.m, p.water, p.swirl].forEach(o => { o.castShadow = false; }); p.swirl.receiveShadow = false; }
function makeToilet() {
  const g = new T.Group(), C = M.ceramic;
  mesh(loft([[0, .115, .16, .26, 0, 0, 2.5], [.03, .11, .15, .26, 0, 0, 2.5], [.12, .105, .14, .26, 0, 0, 2.4], [.24, .135, .195, .26, 0, 0, 2.2], [.34, .178, .238, .26, 0, 0, 2.1], [.39, .187, .247, .25, 0, 0, 2.1], [.408, .182, .242, .245, 0, 0, 2.1], [.412, .17, .228, .2, 0, 0, 2.1], [.402, .152, .208, .162]], { rows: 60, seg: 64, capB: false }), C, 0, 0, 0, g);
  const pan = makePan(g, BOWL, WATER_Y, .086, .11, .01);
  // seat and lid, both raised
  const seatShape = new T.Shape(); for (let i = 0; i <= 60; i++) { const p = ring([0, .186, .25, .2, 0, 0, 2.1], i / 60 * 6.2832); i ? seatShape.lineTo(p.x, p.z) : seatShape.moveTo(p.x, p.z); }
  const lidShape = seatShape.clone(), hole = new T.Path(); for (let i = 0; i <= 60; i++) { const p = ring([0, .125, .185, .14, 0, 0, 2.1], i / 60 * 6.2832); i ? hole.lineTo(p.x, p.z) : hole.moveTo(p.x, p.z); } seatShape.holes.push(hole);
  const ext = { depth: .008, bevelSize: .005, bevelThickness: .005, bevelSegments: 3, curveSegments: 1 };
  const up = (s, z, tilt) => { const p = new T.Group(); p.position.set(0, .43, z); p.rotation.x = tilt; mesh(new T.ExtrudeGeometry(s, ext), M.white, 0, .2, 0, p); g.add(p); return p; };
  up(lidShape, -.262, -.05); up(seatShape, -.232, -.035);
  for (const x of [-.07, .07]) mesh(new T.CylinderGeometry(.012, .012, .04, 12).rotateZ(1.5708), M.chrome, x, .425, -.225, g);
  mesh(rbox(.36, .05, .27, .05), C, 0, .386, -.31, g);
  mesh(rbox(.41, .37, .175, .035), C, 0, .59, -.38, g); mesh(rbox(.43, .035, .195, .04), C, 0, .79, -.38, g);
  const button = mesh(new T.CylinderGeometry(.027, .027, .014, 24), M.chrome, 0, .812, -.38, g);
  shadow(g); noCast(pan);
  return Object.assign(pan, { button });
}
/* ---- squat toilet: tiled step, ceramic pan with footrests, bucket, mug and tap ---- */
function makeSquat() {
  const g = new T.Group(), C = M.ceramic, x0 = -.4, x1 = .52, z0 = -.46, z1 = .34, W = x1 - x0, D = z1 - z0;
  const rect = (a, b, c, d) => { const s = new T.Shape(); s.moveTo(a, -d); s.lineTo(b, -d); s.lineTo(b, -c); s.lineTo(a, -c); return s; };
  const hole = (k) => { const p = new T.Path(); for (let i = 0; i <= 72; i++) { const q = ring([0, .105 + k, .25 + k, .25 + k, 0, 0, 2.3], -i / 72 * 6.2832); i ? p.lineTo(q.x, -q.z) : p.moveTo(q.x, -q.z); } return p; };
  const top = rect(x0, x1, z0, z1); top.holes.push(hole(.03));
  mesh(new T.ExtrudeGeometry(top, { depth: .158, bevelEnabled: false }).rotateX(-Math.PI / 2), new T.MeshStandardMaterial(pbr('floor', 2.2, { color: 0xc9d8e2 })), 0, 0, 0, g);
  mesh(rbox(W + .01, .016, .02, .006), M.white, (x0 + x1) / 2, .155, z1, g);
  const r = .05, slab = new T.Shape(), w = .27, l = .3; slab.absarc(w - r, l - r, r, 0, 1.5708); slab.absarc(-w + r, l - r, r, 1.5708, 3.1416); slab.absarc(-w + r, -l + r, r, 3.1416, 4.7124); slab.absarc(w - r, -l + r, r, 4.7124, 6.2832); slab.holes.push(hole(.004));
  mesh(new T.ExtrudeGeometry(slab, { depth: .008, bevelSize: .004, bevelThickness: .004, bevelSegments: 3, curveSegments: 8 }).rotateX(-Math.PI / 2), C, 0, .16, 0, g);
  const lip = SQUAT[0]; mesh(loft([[.168, .122, .267, .267, 0, 0, 2.3], [.178, .118, .263, .263, 0, 0, 2.3], [.18, .112, .257, .257, 0, 0, 2.3], lip], { rows: 14, seg: 72, capA: false, capB: false }), C, 0, 0, 0, g);
  for (const s of [-1, 1]) { mesh(rbox(.1, .014, .25, .035), C, s * .193, .179, .02, g); for (let i = 0; i < 9; i++) { const k = mesh(new T.CapsuleGeometry(.0045, .062, 4, 8), C, s * .193, .187, -.076 + i * .024, g); k.rotation.z = Math.PI / 2; } }
  const pan = makePan(g, SQUAT, .05, .049, .078, -.073);
  // bucket under a wall tap, with a mug for pouring
  const blue = mat(0x1a5fc4, .38, { side: T.DoubleSide }), bx = .4, bz = -.32, wet = new T.MeshPhysicalMaterial({ color: 0x5cc4f2, roughness: .05, transparent: true, opacity: .85, normalMap: texOf(MATS.tex.waterN, false, 1), normalScale: new T.Vector2(.3, .3) });
  mesh(loft([[0, .066, .066, .066], [.02, .07, .07, .07], [.19, .092, .092, .092], [.2, .099, .099, .099], [.21, .095, .095, .095]], { rows: 18, capB: false }), blue, bx, .158, bz, g);
  mesh(new T.CircleGeometry(.088, 30).rotateX(-1.5708), wet, bx, .335, bz, g); const bail = mesh(new T.TorusGeometry(.096, .0035, 6, 28, Math.PI), M.chrome, bx, .355, bz, g); bail.rotation.x = 1.15;
  mesh(new T.CylinderGeometry(.013, .013, .11, 14).rotateX(1.5708), M.chrome, bx, .56, -.44, g); mesh(new T.CylinderGeometry(.011, .013, .05, 14), M.chrome, bx, .54, -.385, g); mesh(rbox(.05, .012, .016, .005), M.chrome, bx, .585, -.41, g);
  const mug = new T.Group(); g.add(mug); mesh(loft([[-.045, .036, .036, .036], [.045, .045, .045, .045]], { rows: 6, capB: false }), mat(0xe11b22, .4, { side: T.DoubleSide }), 0, 0, 0, mug); const fillW = mesh(new T.CircleGeometry(.041, 24).rotateX(-1.5708), wet, 0, .028, 0, mug); const hd = mesh(new T.TorusGeometry(.028, .006, 8, 18), M.shoe, -.055, 0, 0, mug); hd.scale.y = 1.15;
  shadow(g); noCast(pan); const home = V(bx, .385, bz); mug.position.copy(home);
  return Object.assign(pan, { mug, fillW, mugHome: home });
}

/* ---- retail box, using the real packaging art ---- */
function makeBox() {
  const g = new T.Group(), w = .2, h = .4, d = .12, blue = mat(0x1257d6, .5), front = mat(0xffffff, .45, { map: art(ART.front) }), side = mat(0xffffff, .45, { map: art(ART.side) }), inside = mat(0xd9c6a4, .9);
  const pl = (W, H, m, x, y, z, ry, rx = 0) => { m.side = T.DoubleSide; const p = mesh(new T.PlaneGeometry(W, H), m, x, y, z, g); p.rotation.set(rx, ry, 0); return p; };
  pl(w, h, front, 0, h / 2, d / 2, 0); pl(w, h, blue, 0, h / 2, -d / 2, Math.PI); pl(d, h, side, w / 2, h / 2, 0, Math.PI / 2); pl(d, h, blue, -w / 2, h / 2, 0, -Math.PI / 2); pl(w, d, inside, 0, .002, 0, 0, -Math.PI / 2);
  const flaps = [[w, d, 0, d / 2, 0], [w, d, 0, -d / 2, Math.PI], [d, w / 2, w / 2, 0, Math.PI / 2], [d, w / 2, -w / 2, 0, -Math.PI / 2]].map(([W, D, x, z, ry], i) => { const y = new T.Group(); y.position.set(x, h - i * .0006, z); y.rotation.y = ry; const p = new T.Group(); y.add(p); const f = mesh(new T.PlaneGeometry(W, D).translate(0, D / 2, 0), i > 1 ? inside : blue, 0, 0, 0, p); f.material.side = T.DoubleSide; p.rotation.x = -Math.PI / 2; g.add(y); return p; });
  shadow(g); return { g, flaps };
}

function makeBin() {
  const g = new T.Group(), body = mat(0xf7f9fc, .4), blue = mat(0x1d44c4, .35);
  body.side = T.DoubleSide;
  mesh(loft([[0, .105, .105, .105], [.02, .11, .11, .11], [.26, .135, .135, .135]], { rows: 8, capB: false }), body, 0, 0, 0, g);
  mesh(loft([[.24, .137, .137, .137], [.25, .143, .143, .143], [.3, .147, .147, .147], [.308, .143, .143, .143], [.3, .135, .135, .135], [.24, .13, .13, .13]], { rows: 24, capA: false, capB: false }), blue, 0, 0, 0, g);
  mesh(new T.CircleGeometry(.12, 32).rotateX(-Math.PI / 2), mat(0x2b3558, .95), 0, .09, 0, g);
  return shadow(g);
}
function makeGerm(hue) {
  const g = new T.Group(), c = new T.Color().setHSL(hue, .62, .45), body = mesh(new T.IcosahedronGeometry(.0165, 3), skinShader(new T.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .1, emissive: c, emissiveIntensity: .12 }), 2.2), 0, 0, 0, g);
  const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), k = 1 + .13 * Math.sin(v.x * 420) * Math.sin(v.y * 420 + 1) * Math.cos(v.z * 420); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } body.geometry.computeVertexNormals();
  for (const x of [-.0062, .0062]) { mesh(new T.SphereGeometry(.0056, 12, 10), M.white, x, .0045, .0125, g); mesh(new T.SphereGeometry(.0027, 8, 8), M.dark, x * .92, .0042, .0172, g); const b = mesh(new T.BoxGeometry(.008, .002, .002), M.dark, x, .0115, .0155, g); b.rotation.z = x > 0 ? .4 : -.4; }
  const m = mesh(new T.TorusGeometry(.0035, .001, 6, 12, Math.PI), M.dark, 0, -.0065, .0148, g); g.userData.body = body; return g;
}

/* ---- the player character, with IK arms and legs ---- */
const UP = V(0, 1, 0);
function limb(r1, r2, m) { return mesh(new T.CylinderGeometry(r2, r1, 1, 32, 1, true), m); }     // r1 at start, r2 at end
function span(o, a, b) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(UP, d.divideScalar(l || 1)); }
function ik(a, t, l1, l2, pole) {
  const d = t.clone().sub(a), L = clamp(d.length(), .05, l1 + l2 - .002); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return [a.clone().addScaledVector(d, x).addScaledVector(p, h), a.clone().addScaledVector(d, L)];
}
function basis(y, zHint) { const Y = y.clone().normalize(), X = Y.clone().cross(zHint).normalize(); if (X.lengthSq() < .1) X.set(1, 0, 0); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); }
/* ---- the bathroom ---- */
function drape(w, h, folds, depth, m) {        // hanging towel: folded sheet with displaced loops
  const g = new T.PlaneGeometry(w, h, 90, 110), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = p.getY(i) / h, k = .5 - y; p.setZ(i, Math.sin(x * folds * 6.283 + Math.sin(y * 3) * .6) * depth * (.35 + k) + Math.sin(x * 17 + y * 5) * depth * .12); p.setX(i, p.getX(i) * (1 - .05 * Math.sin(k * 3))); } g.computeVertexNormals(); return mesh(g, m);
}
function makeRoom(scene) {
  const R = {}, plane = (w, h, m, x, y, z, ry = 0, rx = 0, seg = 1) => { const o = mesh(new T.PlaneGeometry(w, h, seg, seg), m, x, y, z, scene); o.rotation.set(rx, ry, 0, 'YXZ'); o.receiveShadow = true; return o; };
  const uvScale = (o, u, v) => { const a = o.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return o; };
  const tile = new T.MeshPhysicalMaterial(pbr('wall', 1, { normalScale: new T.Vector2(.9, .9), clearcoat: .55, clearcoatRoughness: .1, envMapIntensity: .75 })), H = 1.8, S = .56;
  for (const [w, x, z, r] of [[4, 0, -1.7, 0], [5, -2, .8, Math.PI / 2], [5, 2, .8, -Math.PI / 2]]) uvScale(plane(w, H, tile, x, H / 2, z, r), w / S, H / S);
  const plaster = new T.MeshStandardMaterial(pbr('plaster', 1, { color: 0xf3efe8, envMapIntensity: .7 })); for (const [w, x, z, r] of [[4, 0, -1.7, 0], [5, -2, .8, Math.PI / 2], [5, 2, .8, -Math.PI / 2]]) uvScale(plane(w, 1.2, plaster, x, 2.4, z, r), w, 1.2);
  plane(4, 5, plaster, 0, 3, .8, 0, Math.PI / 2);
  const trim = (w, x, z, r) => { const o = mesh(rbox(w, .035, .034, .012), M.ceramic, x, 1.812, z, scene); o.rotation.y = r; o.castShadow = o.receiveShadow = true; const b = mesh(rbox(w, .075, .026, .008), M.ceramic, x, .038, z, scene); b.rotation.y = r; b.receiveShadow = true; }; trim(4, 0, -1.69, 0); trim(5, -1.99, .8, Math.PI / 2); trim(5, 1.99, .8, Math.PI / 2);
  uvScale(plane(4, 5, new T.MeshPhysicalMaterial(pbr('floor', 1, { normalScale: new T.Vector2(.8, .8), clearcoat: .35, clearcoatRoughness: .22, envMapIntensity: .6 })), 0, 0, .8, 0, -Math.PI / 2), 4 / .46, 5 / .46);
  // window onto Tilicho Lake
  const view = art(ART.lake);
  const win = new T.Group(); win.position.set(-1.15, 1.74, -1.69); scene.add(win); mesh(new T.PlaneGeometry(.86, .7), new T.MeshBasicMaterial({ map: view, color: new T.Color(1.55, 1.55, 1.6) }), 0, 0, .004, win); mesh(new T.PlaneGeometry(.86, .7), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .08, roughness: .03, envMapIntensity: 1.6 }), 0, 0, .02, win);
  for (const [w, h, x, y] of [[.98, .06, 0, .375], [.98, .06, 0, -.375], [.06, .8, .46, 0], [.06, .8, -.46, 0], [.03, .7, 0, 0]]) mesh(rbox(w, h, .06, .01), M.white, x, y, .024, win); mesh(rbox(1.06, .032, .15, .012), M.white, 0, -.415, .06, win); shadow(win);
  // wood counter with cupboard doors
  const wood = new T.MeshPhysicalMaterial(pbr('wood', 1, { clearcoat: .3, clearcoatRoughness: .4, normalScale: new T.Vector2(.8, .8) })), cab = new T.Group(); cab.position.set(-1.15, 0, -1.42); scene.add(cab);
  const board = (w, h, d, x, y, z) => { const b = mesh(rbox(w, h, d, .012), wood, x, y, z, cab), p = b.geometry.attributes.position, u = b.geometry.attributes.uv, n = b.geometry.attributes.normal; for (let i = 0; i < p.count; i++) Math.abs(n.getY(i)) > .5 ? u.setXY(i, p.getX(i) * 1.5, p.getZ(i) * 1.7) : u.setXY(i, p.getX(i) * 1.5 + p.getZ(i), p.getY(i) * 1.7); return b; };
  board(1.08, .046, .58, 0, .84, 0); mesh(rbox(.98, .74, .48, .01), M.white, 0, .447, -.02, cab); for (const s of [-1, 1]) { mesh(rbox(.465, .64, .022, .008), M.white, s * .24, .46, .23, cab); mesh(rbox(.36, .53, .01, .006), M.white, s * .24, .46, .243, cab); const k = mesh(new T.CapsuleGeometry(.006, .12, 6, 12), M.chrome, s * .045, .56, .268, cab); for (const y of [-.05, .05]) mesh(new T.CylinderGeometry(.004, .004, .024, 8).rotateX(1.5708), M.chrome, k.position.x, .56 + y, .255, cab); } shadow(cab);
  // plant with bent, veined leaves
  const plant = new T.Group(); plant.position.set(1.66, 0, -1.36); scene.add(plant); mesh(loft([[0, .09, .09, .09], [.02, .096, .096, .096], [.26, .125, .125, .125], [.275, .128, .128, .128], [.275, .116, .116, .116], [.24, .112, .112, .112]], { rows: 24, capB: false }), M.ceramic, 0, 0, 0, plant); mesh(new T.CircleGeometry(.112, 28).rotateX(-1.5708), new T.MeshStandardMaterial(pbr('terry', 1, { color: 0x3a2a1e })), 0, .245, 0, plant);
  const lt = canvasTex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#256b3a'); g.addColorStop(.48, '#3f9152'); g.addColorStop(.5, '#a9d49a'); g.addColorStop(.52, '#3f9152'); g.addColorStop(1, '#256b3a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(170,215,150,.35)'; for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64, i * 18); x.lineTo(64 + s * 60, i * 18 + 34); x.stroke(); } });
  const lg = new T.PlaneGeometry(1, 1, 8, 16).translate(0, .5, 0), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i), wd = Math.max(0, Math.sin(Math.min(1, y * 1.02 + .02) * 3.1415)) ** .8 * .058, x = lp.getX(i) * 2; lp.setXYZ(i, x * wd, y * .5 * (1 - y * .12), y * y * .3 + Math.abs(x) * wd * .35); } lg.computeVertexNormals();
  const gm = skinShader(new T.MeshStandardMaterial({ map: lt, roughness: .42, side: T.DoubleSide }), .5); for (let i = 0; i < 24; i++) { const l = mesh(lg, gm, 0, .24, 0, plant); l.rotation.set(.1 + (i % 6) * .15, i * 2.4, 0, 'YXZ'); l.scale.setScalar(.72 + (i % 5) * .13); } shadow(plant);
  // toilet paper
  const tp = new T.Group(); tp.position.set(.86, .74, -1.615); scene.add(tp); const tis = new T.MeshStandardMaterial(pbr('plaster', 2, { color: 0xffffff, side: T.DoubleSide, normalScale: new T.Vector2(1.4, 1.4) })); mesh(loft([[-.05, .056, .056, .056], [.05, .056, .056, .056], [.05, .019, .019, .019], [-.05, .019, .019, .019]], { rows: 4, capA: false, capB: false }).rotateZ(1.5708), tis, 0, 0, 0, tp); mesh(new T.PlaneGeometry(.098, .14), tis, 0, -.07, .0565, tp); mesh(new T.CylinderGeometry(.008, .008, .15, 14).rotateZ(1.5708), M.chrome, 0, 0, 0, tp); const arm = mesh(new T.TorusGeometry(.03, .005, 8, 16, 1.6), M.chrome, .075, 0, -.03, tp); arm.rotation.y = 1.57; shadow(tp);
  // bath mat and towels: real loop displacement
  const terry = (c, u, v, d) => { const p = pbr('terry', 1, { color: c, displacementScale: d, displacementBias: -d * .3, normalScale: new T.Vector2(1.6, 1.6), side: T.DoubleSide, envMapIntensity: .6 }); const m = [p.map, p.normalMap, p.roughnessMap]; m.forEach(t => t.repeat.set(u, v)); p.displacementMap = p.roughnessMap; return new T.MeshStandardMaterial(p); };
  const mat3 = (w, d, c, y, seg) => { const g = new T.PlaneGeometry(w, d, seg, seg * d / w | 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = Math.min(w / 2 - Math.abs(p.getX(i)), d / 2 - Math.abs(p.getY(i))); p.setZ(i, .015 * clamp(e / .02, 0, 1) ** .5); } g.computeVertexNormals(); const o = mesh(g.rotateX(-1.5708), terry(c, w * 7, d * 7, .009), .08, y, .62, scene); o.receiveShadow = true; o.castShadow = true; return o; }; mat3(1.02, .6, 0x2c62c8, .001, 200);
  const rail = new T.Group(); rail.position.set(1.95, 1.28, -.72); rail.rotation.y = -Math.PI / 2; scene.add(rail); mesh(new T.CylinderGeometry(.009, .009, .62, 16).rotateZ(1.5708), M.chrome, 0, 0, .05, rail); for (const s of [-1, 1]) mesh(new T.CylinderGeometry(.012, .016, .055, 16).rotateX(1.5708), M.chrome, s * .3, 0, .025, rail);
  const t1 = drape(.4, .62, 2.4, .016, terry(0xf2f4f7, 3, 4.6, .006)); t1.position.set(-.04, -.31, .064); rail.add(t1); const roll = mesh(new T.CylinderGeometry(.0125, .0125, .4, 18, 30, true).rotateZ(1.5708), t1.material, -.04, 0, .05, rail); const band = mesh(new T.PlaneGeometry(.4, .03), mat(0x2c62c8, .8), -.04, -.52, .092, rail); band.visible = false; shadow(rail);
  // counter props: soap pump, tumbler with toothbrushes, phone
  const pump = new T.Group(); pump.position.set(-1.56, .864, -1.54); scene.add(pump); mesh(loft([[0, .03, .03, .03, 0, 0, 3], [.01, .034, .034, .034, 0, 0, 3], [.1, .034, .034, .034, 0, 0, 3], [.12, .016, .016, .016], [.132, .013, .013, .013]], { rows: 30 }), new T.MeshPhysicalMaterial({ color: 0x9ed8f0, roughness: .12, transparent: true, opacity: .78, clearcoat: 1 }), 0, 0, 0, pump); mesh(new T.CylinderGeometry(.013, .013, .02, 18), M.white, 0, .14, 0, pump); mesh(rbox(.05, .01, .018, .006), M.white, .014, .163, 0, pump); mesh(new T.CylinderGeometry(.005, .005, .02, 10), M.white, 0, .153, 0, pump); shadow(pump);
  const cup = new T.Group(); cup.position.set(-1.44, .864, -1.6); scene.add(cup); mesh(loft([[0, .028, .028, .028], [.004, .03, .03, .03], [.095, .034, .034, .034]], { rows: 10, capB: false }), new T.MeshPhysicalMaterial({ color: 0xeaf6ff, roughness: .04, transparent: true, opacity: .35, side: T.DoubleSide, envMapIntensity: 1.6 }), 0, 0, 0, cup); [[0xe11b22, .22], [0x1257d6, -.2]].forEach(([c, r], i) => { const b = new T.Group(); b.position.set(r * -.05, .008, i * .012 - .006); b.rotation.z = r; cup.add(b); mesh(new T.CapsuleGeometry(.0042, .15, 6, 10), mat(c, .3), 0, .08, 0, b); mesh(rbox(.01, .026, .009, .003), M.white, .007, .148, 0, b); }); shadow(cup);
  const ph = R.phone = new T.Group(); scene.add(ph); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 540; R.phoneCv = cv; R.phoneTex = new T.CanvasTexture(cv); R.phoneTex.colorSpace = T.SRGBColorSpace; mesh(rbox(.074, .0085, .154, .011), mat(0x161b26, .3, { metalness: .5 }), 0, 0, 0, ph); mesh(new T.PlaneGeometry(.068, .146).rotateX(-1.5708), new T.MeshStandardMaterial({ color: 0x000000, roughness: .08, emissive: 0xffffff, emissiveMap: R.phoneTex, emissiveIntensity: .95 }), 0, .0046, 0, ph); shadow(ph);
  // framed enamel sign with the logo
  const sign = new T.Group(); sign.position.set(.98, 1.5, -1.668); scene.add(sign); mesh(rbox(.66, .43, .022, .02), wood, 0, 0, 0, sign); mesh(rbox(.61, .38, .024, .012), M.ceramic, 0, 0, .013, sign); mesh(new T.PlaneGeometry(.545, .336), new T.MeshPhysicalMaterial({ map: art(ART.full), transparent: true, roughness: .25, clearcoat: 1, clearcoatRoughness: .05 }), 0, 0, .0335, sign); shadow(sign); sign.children[2].castShadow = false;
  return R;
}
