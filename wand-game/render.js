// Renderer: image-based light, contact-hardening soft shadows, ambient occlusion, bloom, and quality that adapts to the device.
const TOUCH = matchMedia('(pointer:coarse)').matches;
{ // soft shadows: find how far the blocker is, then widen the blur with distance (PCSS)
  const a = TOUCH ? 6 : 9, b = TOUCH ? 10 : 18, C = T.ShaderChunk, src = C.shadowmap_pars_fragment;
  C.shadowmap_pars_fragment = src.replace('float getShadow( sampler2D shadowMap', `
    vec2 vogel( int i, int n, float r ) { float d = sqrt( ( float( i ) + .5 ) / float( n ) ), t = float( i ) * 2.39996 + r; return vec2( cos( t ), sin( t ) ) * d; }
    float grain( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }
    float softShadow( sampler2D map, vec2 uv, float z ) {
      float rot = grain( gl_FragCoord.xy ) * 6.28318, sum = 0., n = 0.;
      for ( int i = 0; i < ${a}; i ++ ) { float d = unpackRGBAToDepth( texture2D( map, uv + vogel( i, ${a}, rot ) * .011 ) ); if ( d < z - .0008 ) { sum += d; n += 1.; } }
      if ( n < .5 ) return 1.;
      float w = clamp( ( z - sum / n ) * .085, .0007, .012 ), s = 0.;
      for ( int i = 0; i < ${b}; i ++ ) s += step( z - w * .035, unpackRGBAToDepth( texture2D( map, uv + vogel( i, ${b}, rot ) * w ) ) );
      return s / ${b}.;
    }
    float getShadow( sampler2D shadowMap`).replace('#if defined( SHADOWMAP_TYPE_PCF )', '#if defined( SHADOWMAP_TYPE_PCF )\n shadow = softShadow( shadowMap, shadowCoord.xy, shadowCoord.z );\n#elif defined( SHADOWMAP_TYPE_NEVER )');
}
function makeRenderer(canvas, scene, cam, stage) {
  const rdr = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); rdr.shadowMap.enabled = true; rdr.shadowMap.type = T.PCFShadowMap; rdr.toneMapping = T.ACESFilmicToneMapping; rdr.toneMappingExposure = 1;
  const R = { rdr, q: +(new URLSearchParams(location.search).get('q') ?? (TOUCH ? 1 : 2)), w: 0, h: 0 }; let comp, ao, bloom, slow = 0, n = 0, skip = 40;
  function build() {
    comp?.dispose(); comp = null; if (!R.q || !R.w) return;
    comp = new T.EffectComposer(rdr, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType })); ao = new T.N8AOPass(scene, cam, R.w, R.h);
    Object.assign(ao.configuration, { aoRadius: .22, distanceFalloff: .5, intensity: 2.1, gammaCorrection: false, halfRes: true, depthAwareUpsampling: true }); ao.configuration.color = new T.Color(0x0a1424); ao.setQualityMode(R.q > 1 ? 'Medium' : 'Performance');
    comp.addPass(ao); if (R.q > 1) { bloom = new T.UnrealBloomPass(new T.Vector2(R.w / 2, R.h / 2), .16, .5, .92); comp.addPass(bloom); } comp.addPass(new T.OutputPass()); comp.addPass(new T.SMAAPass(R.w, R.h)); comp.setPixelRatio(rdr.getPixelRatio()); comp.setSize(R.w, R.h);
  }
  R.size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return false; R.w = w; R.h = h; const cap = [1.25, 1.5, 1.6][R.q], px = Math.sqrt([.9e6, 1.5e6, 3.2e6][R.q] / (w * h)); rdr.setPixelRatio(Math.min(devicePixelRatio || 1, cap, Math.max(.75, px))); rdr.setSize(w, h, false); build(); return true; };
  R.render = dt => { comp ? comp.render(dt) : rdr.render(scene, cam); };
  // step quality down when frames are slow, never back up
  R.watch = ms => { if (R.lock || document.hidden || ms > 400) return; if (skip-- > 0) return; slow += ms; if (++n === 50) { if (slow / n > 27 && R.q > 0) { R.q--; R.size(); skip = 40; } slow = n = 0; } };
  R.set = q => { R.q = q; R.size(); };
  return R;
}
const loadHDR = (rdr, scene) => new Promise(done => { try { new T.EXRLoader().load(HDRI, t => { t.mapping = T.EquirectangularReflectionMapping; const p = new T.PMREMGenerator(rdr); scene.environment = p.fromEquirectangular(t).texture; t.dispose(); p.dispose(); done(true); }, undefined, () => done(false)); } catch { done(false); } });
