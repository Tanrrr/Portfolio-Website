import { useEffect, useRef } from 'react';
import { currentMoon, currentSun, moonView, skyLight, starField, weather } from './sky';

// One full-screen fragment shader: the real sky over Edmonton (sun-lit colours, live stars) quantized through a 4x4 Bayer matrix.
// Rendered at 1/PIXEL resolution and upscaled with nearest-neighbour, so the dither stays chunky and cheap.
// phones get finer cells: 4 css px reads as coarse on a small screen
const PIXEL = typeof window !== 'undefined' && window.innerWidth < 640 ? 3 : 4;
const FPS = 30;
const DEEP_FPS = 10; // once the sky has sunk behind reading text and nothing is moving, it barely changes

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScroll;
uniform float uLens;
uniform vec4 uBands;   // viewport y (0 top..1 bottom) of up to four section breaks; off-screen when unused
uniform float uVh;     // viewport height in css px, so band width is set in px
uniform vec3 uTint;    // hovered project's sky hue
uniform float uTintAmt;
uniform sampler2D uStars; // per sky cell (row 0 = top): r = star brightness, a = Milky Way glow
uniform vec3 uZenith;     // sky colours for the sun's current altitude (see sky.js STOPS)
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform float uGlowAmt;
uniform float uGlowX;     // where the sun's glow meets the horizon: west left, east right
uniform float uStarVis;   // stars fade out as the sky brightens
uniform float uDepth;     // 0 through the hero, 1 below it: past the hero the sky is always the colourful dusk
uniform vec4 uMoon;       // x, y (sky cells, y up), radius (0 = not in frame), illuminated fraction
uniform vec2 uMoonDir;    // screen direction of the sun from the moon: the bright limb faces it
uniform vec2 uCloud;      // Edmonton's live cloud cover, 0..1: x = low/mid (puffy), y = high (cirrus)
uniform vec2 uWind;       // Edmonton's live wind, km/h: x across the view, y away from the viewer

float bayer(vec2 a){
  a = floor(mod(a, 4.));
  int x = int(a.x); int y = int(a.y);
  if (y == 0) { if (x == 0) return 0.;  if (x == 1) return 8.;  if (x == 2) return 2.;  return 10.; }
  if (y == 1) { if (x == 0) return 12.; if (x == 1) return 4.;  if (x == 2) return 14.; return 6.; }
  if (y == 2) { if (x == 0) return 3.;  if (x == 1) return 11.; if (x == 2) return 1.;  return 9.; }
  if (x == 0) return 15.; if (x == 1) return 7.; if (x == 2) return 13.; return 5.;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1. - uv.y;
  float aspect = uRes.x / uRes.y;

  // cursor warp: push the field away from the pointer
  vec2 d = (uv - uMouse) * vec2(aspect, 1.);
  float w = exp(-dot(d, d) * 18.);
  uv += (uv - uMouse) * w * uLens * .22;

  float t = uTime * .025;
  float f = noise(uv * 3. + vec2(t, -t * .6)) * .6 + noise(uv * 7. - vec2(t * 1.4, 0.)) * .3;

  vec3 teal  = vec3(.30, .50, .60);
  vec3 blue  = vec3(.23, .26, .60);
  vec3 pink  = vec3(.88, .14, .29);
  vec3 navy  = vec3(.08, .09, .20);
  vec3 night = vec3(.035, .04, .075);

  // the hero's sky is live: zenith down to horizon, then the sun's glow, widest at the horizon and reaching up on its side
  vec3 live = mix(uZenith, uHorizon, smoothstep(0., .75, uv.y + f * .25));
  float gx = (uv.x - uGlowX) * aspect;
  float glow = exp(-gx * gx * .55) * (.5 + .5 * smoothstep(0., .75, uv.y));
  live = mix(live, uGlow, clamp(glow * (.6 + f * .9), 0., 1.) * uGlowAmt);
  // the Milky Way, where it really is tonight: a cool, clumpy haze that fades with daylight like the stars
  vec4 skyMap = texture2D(uStars, vec2(gl_FragCoord.x / uRes.x, 1. - gl_FragCoord.y / uRes.y));
  // patchy, star-cloud texture at a finer grain than the sky's own drift
  float clump = noise(gl_FragCoord.xy * .32) * .55 + noise(gl_FragCoord.xy * .9 + 7.) * .45;
  live += vec3(.46, .48, .70) * skyMap.a * uStarVis * smoothstep(.2, .8, clump) * 1.1;

  // the Moon, where and how full it really is: terminator from the lit fraction, faint maria, a glow at night
  vec2 mp = (gl_FragCoord.xy - uMoon.xy) / max(uMoon.z, 1.);
  float md = length(mp);
  float onMoon = step(.5, uMoon.z) * (1. - step(1., md));
  float mu = dot(mp, uMoonDir), mv = dot(mp, vec2(-uMoonDir.y, uMoonDir.x));
  float lit = onMoon * step((1. - 2. * uMoon.w) * sqrt(max(0., 1. - mv * mv)), mu);
  vec3 moonCol = vec3(.96, .94, .88) * (.82 + .18 * noise(mp * 2.6 + 3.));
  live += vec3(.20, .21, .30) * exp(-md * md * .08) * step(.5, uMoon.z) * uMoon.w * uStarVis;
  live = mix(live, moonCol, lit * mix(.75, 1., uStarVis));     // by day the moon is a pale ghost in the blue
  live = mix(live, live * .8, (onMoon - lit) * uStarVis);       // the unlit side blocks the stars behind it

  // clouds on a flat layer in perspective: large overhead, thinning to slivers at the horizon, drifting east
  float hgt = .72 - uv.y;
  vec2 drift = uWind * uTime * .0006;
  vec2 cp = vec2((uv.x - .5) * aspect, 1.) / max(hgt, .06) * .38 + drift;
  float cn = noise(cp) * .5 + noise(cp * 2.1 + 5.) * .28 + noise(cp * 4.3 + 9.) * .14 + noise(cp * 8.7) * .08;
  float th = mix(.66, .34, uCloud.x);
  float cloud = smoothstep(th, th + .14, cn) * smoothstep(.06, .22, hgt) * step(.01, uCloud.x);
  vec3 dayCloud = mix(vec3(.93, .94, .97), uHorizon * .7 + .2, smoothstep(th + .08, th + .4, cn) * .7);
  // low sun: violet-grey bodies, edges and the sun's side of the sky lit coral, the way sunset cumulus actually reads
  float rim = 1. - smoothstep(th, th + .22, cn);
  vec3 duskBody = mix(uZenith, uHorizon, .6) * .95 + vec3(.06, .04, .07);
  vec3 duskCloud = mix(duskBody, uGlow * 1.25 + vec3(.05), clamp(.25 + glow * .5 + rim * .4, 0., 1.));
  dayCloud = mix(dayCloud, duskCloud, smoothstep(.4, .85, uGlowAmt));
  // at night Edmonton's streetlights light the cloud deck from below: a warm grey, the way it really looks
  vec3 nightCloud = vec3(.17, .14, .17) + vec3(.04, .02, 0.) * smoothstep(.2, .7, uv.y);
  // cirrus: thin, translucent streaks stretched along the high-altitude flow
  vec2 hp = vec2((uv.x - .5) * aspect, 1.) / max(hgt, .06) * .22 + drift * 1.6;
  float hn = noise(hp * vec2(.6, 5.)) * .6 + noise(hp * vec2(1.4, 11.) + 3.) * .4;
  float wth = mix(.72, .38, uCloud.y);
  float wisp = smoothstep(wth, wth + .25, hn) * smoothstep(.06, .3, hgt) * step(.01, uCloud.y) * .6;
  cloud = max(cloud, wisp);
  live = mix(live, mix(dayCloud, nightCloud, uStarVis), cloud);
  // deeper in the page (section bands, the closing rise at contact) the sky is always the signature dusk
  vec3 dusk = mix(teal, blue, smoothstep(0., .5, uv.x + f * .3));
  dusk = mix(dusk, pink, smoothstep(.45, .95, uv.x * .9 + (1. - uv.y) * .2 + f * .4) * .85);
  vec3 col = mix(live, dusk, smoothstep(0., 1., uDepth));
  col = mix(col, navy, smoothstep(.45, 1., uv.y + f * .1));

  // scrolling sinks the camera: the sky drains toward night so reading text sits on dark
  float sink = smoothstep(0., 1., uScroll);
  // section breaks: in the empty gap between sections the sky rises back in a soft band,
  // so the descent reads as layers you pass through rather than one wall of dark
  vec4 dy = (vec4(uv.y) - uBands) * uVh / 120.;
  float band = max(max(exp(-dy.x * dy.x), exp(-dy.y * dy.y)), max(exp(-dy.z * dy.z), exp(-dy.w * dy.w)));
  float local = sink * (1. - band * .8);
  // keep a faint indigo/pink dither alive behind reading text instead of flat black
  vec3 deep = mix(night, navy * 1.25, .35 + f * .55) + pink * .07 * smoothstep(.55, 1., uv.x + f * .3);
  // a hovered project tints the deep sky toward its hue
  deep = mix(deep, mix(deep, uTint, .45 + f * .35), uTintAmt * .3);
  col = mix(col, deep, local);

  // the lens: under the cursor the dither cells shear sideways and the field lifts toward bone,
  // so the warp reads at cell scale rather than as a soft colour shift
  float lens = w * uLens * (1. - smoothstep(0., .25, sink));
  vec2 shear = gl_FragCoord.xy + vec2(floor(lens * 11.), floor(lens * 5.));
  col = mix(col, col + vec3(.22, .2, .18), lens * .8);

  float thr = (bayer(shear) + .5) / 16.;
  // open sky: 6 levels for the hero's live sky (night and day gradients are subtle and turn to checkerboard at 4),
  // the chunky 4 for the dusk deeper down; more levels behind reading text so the dither stays visible but quiet
  float levels = mix(mix(6., 4., smoothstep(0., 1., uDepth)), 14., local);
  vec3 q = floor(col * levels + thr) / levels;

  vec2 cell = floor(gl_FragCoord.xy);
  // stars live only in open sky; they would read as stray punctuation inside text runs
  float sv = skyMap.r;
  float star = sv * step(uv.y, .65) * (1. - smoothstep(0., .3, sink)) * (1. - cloud) * (1. - onMoon);
  // scintillation: each star flickers at its own rate, two out-of-step sines so it never reads as a metronome
  float ph = hash(cell + 3.) * 6.28, rate = 1.2 + hash(cell + 7.) * 2.4;
  star *= .55 + .45 * (.5 + .25 * sin(uTime * rate + ph) + .25 * sin(uTime * rate * 2.7 + ph * 1.7));
  q = mix(q, vec3(1.), clamp(star * uStarVis, 0., 1.));

  gl_FragColor = vec4(q, 1.);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export default function DitherSky() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) {
      canvas.dataset.fallback = 'true'; // CSS gradient in index.css takes over
      return undefined;
    }

    let program;
    try {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      gl.useProgram(program);
    } catch (err) {
      console.error('DitherSky: shader failed, using CSS fallback', err);
      canvas.dataset.fallback = 'true';
      return undefined;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = name => gl.getUniformLocation(program, name);
    const uRes = u('uRes'), uMouse = u('uMouse'), uTime = u('uTime'), uScroll = u('uScroll'), uLens = u('uLens');
    const uDepth = u('uDepth');
    const uBands = u('uBands'), uVh = u('uVh'), uTint = u('uTint'), uTintAmt = u('uTintAmt');

    // star map lives in a luminance texture sized to the sky canvas; rebuilt on resize and once a minute as the sky turns
    const starTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, starTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    const light = ['uZenith', 'uHorizon', 'uGlow', 'uGlowAmt', 'uGlowX', 'uStarVis'].map(n => gl.getUniformLocation(program, n));
    const setLight = () => {
      const l = skyLight(currentSun());
      gl.uniform3fv(light[0], l.zenith);
      gl.uniform3fv(light[1], l.horizon);
      gl.uniform3fv(light[2], l.glow);
      gl.uniform1f(light[3], l.glowAmt);
      gl.uniform1f(light[4], l.glowX);
      gl.uniform1f(light[5], l.stars);
    };
    const uMoon = u('uMoon'), uMoonDir = u('uMoonDir'), uCloud = u('uCloud');
    const setMoon = () => {
      const m = moonView(currentMoon(), currentSun(), canvas.width, canvas.height);
      gl.uniform4f(uMoon, m ? m.x : 0, m ? m.y : 0, m ? m.r : 0, m ? m.k : 0);
      gl.uniform2f(uMoonDir, m ? m.dir[0] : 1, m ? m.dir[1] : 0);
    };
    const uWind = u('uWind');
    gl.uniform2f(uCloud, 0, 0);
    gl.uniform2f(uWind, 0, 0);
    weather().then(w => { gl.uniform2f(uCloud, w.puffy, w.wispy); gl.uniform2f(uWind, w.wind[0], w.wind[1]); if (reduced) onStatic(); });
    const uploadStars = () => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, canvas.width, canvas.height, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, starField(canvas.width, canvas.height));
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: 0.74, y: 0.4 };
    const mouse = { ...target };
    let lensOn = 0; // the lens appears only once a real pointer has moved (touch and keyboard users never get a resting bloom)
    let lens = 0;
    const tint = { color: [0, 0, 0], target: 0, amt: 0 };
    let breaks = [];
    let raf = 0;
    let last = 0;
    const start = performance.now();

    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / PIXEL);
      canvas.height = Math.ceil(window.innerHeight / PIXEL);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      uploadStars();
      setMoon();
    };

    // descend out of the sky after the hero, rise back into it at the contact section
    const scrollAmt = () => {
      const vh = Math.max(window.innerHeight, 1);
      const fromTop = window.scrollY / (vh * 1.1);
      const fromBottom = (document.documentElement.scrollHeight - window.scrollY - vh) / (vh * 0.9);
      // the closing rise stops a third short so the contact form stays readable
      return Math.min(fromTop, Math.max(fromBottom, 0.35));
    };
    let scrolledAt = 0;
    const onScroll = () => { scrolledAt = performance.now(); };

    const draw = now => {
      mouse.x += (target.x - mouse.x) * 0.08;
      mouse.y += (target.y - mouse.y) * 0.08;
      const vh = Math.max(window.innerHeight, 1);
      const scroll = scrollAmt();
      lens += (lensOn - lens) * 0.06;
      tint.amt = reduced ? tint.target : tint.amt + (tint.target - tint.amt) * 0.08;
      const ys = breaks.map(el => el.getBoundingClientRect().top / vh);
      while (ys.length < 4) ys.push(-9);
      gl.uniform4f(uBands, ys[0], ys[1], ys[2], ys[3]);
      gl.uniform1f(uVh, vh);
      gl.uniform3f(uTint, tint.color[0], tint.color[1], tint.color[2]);
      gl.uniform1f(uTintAmt, tint.amt);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uLens, lens);
      gl.uniform1f(uTime, reduced ? 0 : (now - start) / 1000);
      gl.uniform1f(uScroll, Math.min(Math.max(scroll, 0), 1));
      // swap skies only after the hero sky has fully sunk to night (~1 viewport down), so the two never visibly mix
      gl.uniform1f(uDepth, Math.min(Math.max((window.scrollY / vh - 1) / 0.5, 0), 1));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = now => {
      raf = requestAnimationFrame(loop);
      // full rate while scrolling (section bands track the page) or anywhere near open sky
      const busy = now - scrolledAt < 400 || Math.abs(tint.target - tint.amt) > 0.01 || scrollAmt() < 0.9;
      if (now - last < 1000 / (busy ? FPS : DEEP_FPS)) return;
      last = now;
      draw(now);
    };

    const onMove = e => {
      target.x = e.clientX / window.innerWidth;
      target.y = e.clientY / window.innerHeight;
      if (e.pointerType === "mouse") lensOn = 1;
    };
    const onStatic = () => draw(performance.now());
    // project rows announce their hue with a 'sky:tint' event; null detail clears it
    const onTint = e => {
      if (e.detail) tint.color = e.detail;
      tint.target = e.detail ? 1 : 0;
      if (reduced) onStatic();
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
    };

    const onResize = () => { resize(); onStatic(); };
    const skyTurn = setInterval(() => { uploadStars(); setLight(); setMoon(); if (reduced) onStatic(); }, 60000);

    breaks = [...document.querySelectorAll('[data-sky-break]')].slice(0, 4);
    resize();
    setLight();
    draw(start);
    window.addEventListener('sky:tint', onTint);
    window.addEventListener('resize', onResize);
    if (reduced) {
      window.addEventListener('scroll', onStatic, { passive: true });
    } else {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(skyTurn);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('sky:tint', onTint);
      window.removeEventListener('scroll', onStatic);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
