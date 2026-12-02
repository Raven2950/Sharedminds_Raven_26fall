/* Whose Voice? — ink version. three.js world built from ink-painted layers on rice paper.
   Text and rules: data.js (window.WV). Pictures: img/ink/ (backgrounds) and img/wash/ (figures and scenes), all run through one ink filter. */
import * as THREE from "three";

const D = window.WV, $ = s => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLIP_RE = /\{(\w+):([^}]+)\}/g;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PAPER = 0xe9e3d5;

/* ---------------- state and text ---------------- */
let lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
const S = { mode: "title", pocket: [], opened: [], answers: {}, ansSlip: {}, q: 0, visit: null, line: 0, pro: 0, ep: 0, brief: 0, result: null, reached: new Set(["gate"]) };
const t = o => (o && typeof o === "object" && (lang in o)) ? o[lang] : o;
const fill = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => m[k] ?? "");
const SLIPS = {};
function indexSlips(src, byLang) {
  for (const L of ["zh", "en"]) for (const line of byLang[L]) for (const m of line.matchAll(SLIP_RE)) { SLIPS[m[1]] = SLIPS[m[1]] || { src, text: {} }; SLIPS[m[1]].text[L] = m[2]; }
}
indexSlips("frame", D.PROLOGUE);
for (const k in D.STATEMENTS) indexSlips(k, D.STATEMENTS[k]);
const has = id => S.pocket.includes(id);
const TXT = {
  loading: { zh: "载入中", en: "loading" }, start: { zh: "进入", en: "Enter" },
  chapters: { gate: { zh: "罗生门", en: "Rashōmon" }, case: { zh: "案情", en: "The Case" }, voices: { zh: "七个声音", en: "Seven Voices" }, truth: { zh: "拼出真相", en: "The Truth" }, multi: { zh: "平行宇宙", en: "Multiverse" }, end: { zh: "尾声", en: "Afterward" } },
  places: { gate: ["羅生門", { zh: "城门 · 黄昏 · 雨", en: "The city gate · dusk · rain" }], grove: ["藪の中", { zh: "山科驿道旁的竹林", en: "A grove off the Yamashina road" }], multi: ["多元宇宙", { zh: "所有人的那一晚", en: "Everyone's version of that night" }] },
  hubHint: { zh: "拖动环顾 · 点一个人，听他说话。捡齐他的话，他才会完整地出现。", en: "Drag to look around · Click someone to hear them. Collect all their words and they come fully into view." },
  visitMeta: { zh: "点击继续 · 点红色的词，把它钉到案情板上", en: "Click to continue · Click a red word to pin it to the case board" },
  leave: { zh: "回到竹林", en: "Back to the grove" },
  piece: { zh: "拼出真相", en: "Piece together the truth" },
  sound: { zh: ["声音 开", "声音 关"], en: ["Sound on", "Sound off"] },
  board: { zh: "案情板", en: "Case board" },
  boardSub: { zh: "每个人说过的话，都钉在他旁边。红线连着互相矛盾的说法。", en: "Every word you pick up is pinned beside the person who said it. Red threads join the statements that contradict each other." },
  boardIntro: { zh: "这是案情板。七个人都在这里。你听到的每一句话，都会钉在说话的人旁边；说法互相矛盾时，会出现红线。", en: "This is the case board. All seven people are here. Every word you hear will be pinned beside the person who said it. When their stories contradict each other, a red thread appears." },
  toGrove: { zh: "走进竹林", en: "Walk into the grove" },
  close: { zh: "关闭", en: "Close" },
  heard: { zh: "已问", en: "heard" }, unheard: { zh: "未问", en: "not yet heard" },
  you: { zh: "你自己", en: "Yourself" },
  pinned: { zh: "钉上：", en: "Pinned: " },
  contra: { zh: "新的矛盾：", en: "New contradiction: " },
  briefHead: { zh: "案情", en: "The Case" }, briefSub: { zh: "门楼上，有人在火光下念着一卷供状", en: "Up in the tower, someone reads a scroll by torchlight" },
  next: { zh: "继续", en: "Continue" },
  pickHint: { zh: "点亮着的纸条来回答。也可以说“我不知道”。", en: "Click a lit slip to answer. Or say “I don't know”." },
  noAns: { zh: "还没有回答", en: "Not answered yet" },
  multiHint: { zh: "滚动或拖动，穿过一层层宇宙 · 点一页走近它", en: "Scroll or drag through the universes · Click a page to go closer" },
  toMulti: { zh: "走进平行宇宙", en: "Step into the multiverse" }, toEnd: { zh: "回到罗生门", en: "Back to the gate" },
  again: { zh: "再拼一次", en: "Piece it together again" }, restart: { zh: "从头再来", en: "Start over" },
  yourUni: { zh: "你的宇宙", en: "Your universe" }, gateName: { zh: "罗生门", en: "Rashōmon" }, narrator: { zh: "你", en: "You" }
};

/* ---------------- renderer ---------------- */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
let dpr = Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(dpr);
/* if frames are slow (integrated graphics), render at a lower resolution */
const perf = { n: 0, sum: 0 };
function watchPerf(dt) { if (dpr <= .75 || dt <= 0) return; perf.n++; perf.sum += dt; if (perf.n >= 90) { const avg = perf.sum / perf.n; perf.n = perf.sum = 0; if (avg > 1 / 40) { dpr = Math.max(.75, dpr - .25); renderer.setPixelRatio(dpr); resize(); } } }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(PAPER);
scene.fog = new THREE.FogExp2(PAPER, .028);
const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, .1, 500);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); if (!$("#board").hidden) drawThreads(); }
addEventListener("resize", resize); resize();

const GATE = V(0, 0, 0), GROVE = V(300, 0, 0), MULTI = V(-300, 0, 0);
const loader = new THREE.TextureLoader(), texCache = {};
function tex(key) { if (!texCache[key]) { const x = loader.load(`img/${key}.webp`); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; texCache[key] = x; } return texCache[key]; }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }

/* ---------------- one shared look for every picture ----------------
   Every generated picture goes through the same treatment, so they read as one hand:
   grey ink tones on rice paper, soft posterization, grain, and (for scenes) edges that melt into the paper.
   Figures are cut out: the background is flood-filled from the border and only the largest shape is kept,
   which also removes the stray seals the model likes to add. */
const INK = [28, 26, 22], PAPER_RGB = [233, 227, 213];
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
function toneOf(l, g) {
  let v = Math.min(1, Math.max(0, (Math.pow(l, 1.1) - .06) / .86));
  const q = Math.round(v * 6) / 6; v = v * .75 + q * .25; v += (g - .5) * .06;
  return Math.min(1, Math.max(0, v));
}
const fxCache = {};
async function sceneFX(key, { feather = "soft" } = {}) {
  const ck = key + feather; if (fxCache[ck]) return fxCache[ck];
  const img = await loadImg(`img/${key}.webp`), sc = Math.min(1, 1100 / img.width), w = Math.round(img.width * sc), h = Math.round(img.height * sc);
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, l = (p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114) / 255, v = toneOf(l, Math.random());
    for (let k = 0; k < 3; k++) p[i + k] = INK[k] + (PAPER_RGB[k] - INK[k]) * v;
    let a = 255;
    if (feather === "soft") { const ex = Math.min(x, w - 1 - x) / (w * .14), ey = Math.min(y, h - 1 - y) / (h * .16), e = Math.min(1, ex, ey); a = 255 * e * e * (3 - 2 * e) * (1 - .08 * Math.random()); }
    else if (feather === "left") { const e = Math.min(1, Math.max(0, (x / w - .05) / .45)), ey = Math.min(1, Math.min(y, h - 1 - y) / (h * .12)); a = 255 * e * e * (3 - 2 * e) * ey; }
    p[i + 3] = a;
  }
  g.putImageData(d, 0, 0);
  const url = await new Promise(r => c.toBlob(b => r(URL.createObjectURL(b)), "image/png"));
  return (fxCache[ck] = { canvas: c, url });
}
async function figureFX(key) {
  if (fxCache[key]) return fxCache[key];
  const img = await loadImg(`img/${key}.webp`), sc = Math.min(1, 640 / img.height), W = Math.round(img.width * sc), H = Math.round(img.height * sc);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data, N = W * H, L = new Float32Array(N);
  for (let i = 0; i < N; i++) L[i] = (p[i * 4] * .299 + p[i * 4 + 1] * .587 + p[i * 4 + 2] * .114) / 255;
  /* ink wash leaves outlines open, so thicken the ink before filling the background, then shrink back */
  /* square dilation by R: a pixel is set if any source pixel lies within R of it (rows, then columns) */
  const R = 7, dilate = (src, out) => {
    const tmp = new Uint8Array(N);
    for (let y = 0; y < H; y++) {
      let last = -1e9; for (let x = 0; x < W; x++) { if (src[y * W + x]) last = x; if (x - last <= R) tmp[y * W + x] = 1; }
      last = 1e9; for (let x = W - 1; x >= 0; x--) { if (src[y * W + x]) last = x; if (last - x <= R) tmp[y * W + x] = 1; }
    }
    for (let x = 0; x < W; x++) {
      let last = -1e9; for (let y = 0; y < H; y++) { if (tmp[y * W + x]) last = y; if (y - last <= R) out[y * W + x] = 1; }
      last = 1e9; for (let y = H - 1; y >= 0; y--) { if (tmp[y * W + x]) last = y; if (last - y <= R) out[y * W + x] = 1; }
    }
  };
  const dark = new Uint8Array(N); for (let i = 0; i < N; i++) dark[i] = L[i] < .86 ? 1 : 0;
  const thick = new Uint8Array(N); dilate(dark, thick);
  const bg0 = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
  const push = i => { if (!bg0[i] && !thick[i]) { bg0[i] = 1; q[qt++] = i; } };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); } for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (qh < qt) { const i = q[qh++], x = i % W, y = (i / W) | 0; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (y > 0) push(i - W); if (y < H - 1) push(i + W); }
  const bg = new Uint8Array(N); dilate(bg0, bg);
  /* keep only the largest shape (drops seals and specks) */
  const lab = new Int32Array(N), sizes = []; let best = 0, bestN = 0, cur = 0;
  for (let s = 0; s < N; s++) {
    if (bg[s] || lab[s]) continue; cur++; let n = 0; qh = qt = 0; q[qt++] = s; lab[s] = cur;
    while (qh < qt) { const i = q[qh++]; n++; const x = i % W, y = (i / W) | 0; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) if (j >= 0 && !bg[j] && !lab[j]) { lab[j] = cur; q[qt++] = j; } }
    sizes[cur] = n; if (n > bestN) { bestN = n; best = cur; }
  }
  const keep = new Uint8Array(cur + 1); for (let k = 1; k <= cur; k++) if (sizes[k] > bestN * .03) keep[k] = 1;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < N; i++) if (keep[lab[i]]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, full = document.createElement("canvas"), sil = document.createElement("canvas");
  full.width = sil.width = cw; full.height = sil.height = ch;
  const fg = full.getContext("2d"), sg = sil.getContext("2d"), fd = fg.createImageData(cw, ch), sd = sg.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const si = (y + y0) * W + (x + x0), o = (y * cw + x) * 4; if (!keep[lab[si]]) continue;
    const v = toneOf(L[si], Math.random());
    for (let k = 0; k < 3; k++) { fd.data[o + k] = INK[k] + (PAPER_RGB[k] - INK[k]) * (v * .96 + .04); sd.data[o + k] = INK[k]; }
    fd.data[o + 3] = 255; sd.data[o + 3] = 245;
  }
  fg.putImageData(fd, 0, 0); sg.putImageData(sd, 0, 0);
  const url = async cv => await new Promise(r => cv.toBlob(b => r(URL.createObjectURL(b)), "image/png"));
  return (fxCache[key] = { full, sil, aspect: cw / ch, fullURL: await url(full), silURL: await url(sil) });
}
/* ---------------- ink dots ----------------
   Pictures are not shown as pictures. Their ink is read and redrawn as dots: darker ink gives bigger,
   denser dots, white stays empty paper, faces never come into focus. */
const dotSrcCache = {};
async function dotSource(key, { cut = .86, max = 520 } = {}) {
  const ck = key + cut; if (dotSrcCache[ck]) return dotSrcCache[ck];
  const img = await loadImg(`img/${key}.webp`), s = Math.min(1, max / Math.max(img.width, img.height)), W = Math.round(img.width * s), H = Math.round(img.height * s);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(img, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = p[i], gg = p[i + 1], b = p[i + 2];
    if (r > gg + 40 && r > b + 40) continue; /* the red seals */
    const l = (r * .299 + gg * .587 + b * .114) / 255; if (l > cut) continue;
    const dark = 1 - l / cut; if (Math.random() > .22 + dark * .9) continue;
    const ex = Math.min(x, W - 1 - x) / (W * .16), ey = Math.min(y, H - 1 - y) / (H * .16), edge = Math.min(1, ex, ey); if (Math.random() > edge * edge) continue;
    pts.push([x, y, dark, Math.random()]);
  }
  for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
  return (dotSrcCache[ck] = { W, H, pts });
}
/* 3D: a cloud of ink dots that gathers from mist into the picture as prog goes 0 → 1 */
async function inkCloud(key, { maxPts, w, height, depth = .3, size = .9, opacity = .9, spread = 3, cut = .86 }) {
  const src = await dotSource(key, { cut }); if (height) w = height * src.W / src.H; const n = Math.min(maxPts, src.pts.length), sc = w / src.W, h = src.H * sc;
  const pos = new Float32Array(n * 3), from = new Float32Array(n * 3), dark = new Float32Array(n), seed = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const [x, y, d, s] = src.pts[k], tx = x * sc - w / 2, ty = h - y * sc, tz = (Math.random() - .5) * depth * (1 - d * .5);
    pos.set([tx, ty, tz], k * 3); dark[k] = d; seed[k] = s;
    from.set([tx * 1.3 + (Math.random() - .5) * spread, ty * .6 + Math.random() * h * .7, tz + (Math.random() - .5) * spread], k * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("from", new THREE.BufferAttribute(from, 3));
  geo.setAttribute("dark", new THREE.BufferAttribute(dark, 1)); geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { prog: { value: 0 }, time: { value: 0 }, size: { value: size * renderer.getPixelRatio() }, opacity: { value: opacity }, lift: { value: 0 } },
    vertexShader: `attribute vec3 from; attribute float dark; attribute float seed; uniform float prog, time, size, lift; varying float vDark; varying float vSeed; varying float vSettle; varying float vNear;
      void main(){ float local = clamp((prog * 1.2 - seed) / .2, 0., 1.); float e = local * local * (3. - 2. * local);
        vec3 p = mix(from, position, e); float drift = (1. - e) * .9 + .03;
        p.x += sin(time * .35 + seed * 31. + p.y * .7) * drift; p.y += sin(time * .27 + seed * 17.) * drift * .6; p.z += cos(time * .3 + seed * 23.) * drift;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = min(size * 9., size * (1.2 + dark * 3.) * (14. / -mv.z) * (1. - (1. - e) * .35) * (1. + lift * .15));
        vDark = dark; vSeed = seed; vSettle = e; vNear = smoothstep(1.2, 3.2, -mv.z); }`,
    fragmentShader: `uniform float opacity; varying float vDark; varying float vSeed; varying float vSettle; varying float vNear;
      void main(){ vec2 c = gl_PointCoord - .5; float r = length(c); float rg = .5 - .035 * sin(atan(c.y, c.x) * 7. + vSeed * 40.);
        float a = smoothstep(rg, rg * .35, r) * (.18 + vDark * .82) * opacity * (.06 + vSettle * .94) * vNear; if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(.11,.10,.086), vec3(.33,.31,.28), 1. - vDark), a); }`
  });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = 6; pts.frustumCulled = false; pts.userData.h = h; pts.userData.w = w; return pts;
}
/* 2D: the same dots drawn on a canvas, for the briefing, the case board, the result and the multiverse */
function drawDots(g, src, W, H, { frac = 1, t = 1, fit = "cover", alpha = 1 } = {}) {
  const s = fit === "cover" ? Math.max(W / src.W, H / src.H) : Math.min(W / src.W, H / src.H), ox = (W - src.W * s) / 2, oy = (H - src.H * s) / 2;
  const n = Math.floor(src.pts.length * frac), unit = Math.max(.7, s * .9);
  g.fillStyle = "#1c1a16";
  for (let k = 0; k < n; k++) {
    const [x, y, d, sd] = src.pts[k], local = Math.min(1, Math.max(0, t * 1.35 - sd * .35)), e = local * local * (3 - 2 * local);
    const px = ox + x * s + (1 - e) * (Math.sin(sd * 91) * W * .18), py = oy + y * s + (1 - e) * (Math.cos(sd * 57) * H * .12 - H * .08);
    g.globalAlpha = (.16 + d * .8) * (.08 + e * .92) * alpha;
    g.beginPath(); g.arc(px, py, unit * (.55 + d * 1.5), 0, 6.283); g.fill();
  }
  g.globalAlpha = 1;
}
async function dotStill(key, W, H, opts = {}) {
  const src = await dotSource(key, opts), c = document.createElement("canvas"); c.width = W; c.height = H; drawDots(c.getContext("2d"), src, W, H, opts); return c;
}
const dotURL = async (key, W, H, opts) => { const c = await dotStill(key, W, H, opts); return await new Promise(r => c.toBlob(b => r(URL.createObjectURL(b)), "image/png")); };
async function dotAnim(canvas, key, { dur = 1800, fit = "cover" } = {}) {
  const src = await dotSource(key), dpr = Math.min(devicePixelRatio, 1.5), W = canvas.clientWidth * dpr, H = canvas.clientHeight * dpr;
  canvas.width = W; canvas.height = H; const g = canvas.getContext("2d"), t0 = performance.now(), token = (canvas._tok = (canvas._tok || 0) + 1);
  const step = now => { if (canvas._tok !== token) return; const t = still ? 1 : Math.min(1, (now - t0) / dur); g.clearRect(0, 0, W, H); drawDots(g, src, W, H, { t, fit }); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); if (still) step(performance.now());
}

/* how much of each person you have heard: collected words / all their words */
const TOTAL = {}; for (const id in SLIPS) TOTAL[SLIPS[id].src] = (TOTAL[SLIPS[id].src] || 0) + 1;
const progress = who => TOTAL[who] ? S.pocket.filter(id => SLIPS[id].src === who).length / TOTAL[who] : 0;
const figKey = id => `wash/fig-${id}`, boardFig = id => id === "dead" ? "wash/fig-takehiro" : figKey(id);

/* ink on paper: white becomes transparent, ink stays. keep=1 keeps the painting's own colours (the gate's vermilion). */
function inkMat(map, { opacity = 1, keep = 1, dropRed = 0, rep = 1, fog = true, lo = .48, hi = .82 } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, opacity: { value: opacity }, keep: { value: keep }, dropRed: { value: dropRed }, rep: { value: rep }, lo: { value: lo }, hi: { value: hi }, tint: { value: new THREE.Color(0x1c1a16) } }]),
    vertexShader: "varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main(){ vUv=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
    fragmentShader: "uniform sampler2D map; uniform float opacity; uniform float keep; uniform float dropRed; uniform float rep; uniform float lo; uniform float hi; uniform vec3 tint; varying vec2 vUv;\n#include <fog_pars_fragment>\nvoid main(){ vec4 c=texture2D(map,vUv*rep); float l=dot(c.rgb,vec3(.299,.587,.114)); float a=(1.0-smoothstep(lo,hi,l))*opacity; if(dropRed>.5 && c.r>c.g+.18) a=0.0; vec3 col=mix(tint*(.35+l*.9), c.rgb, keep); gl_FragColor=vec4(col,a);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}",
    transparent: true, depthWrite: false, fog, side: THREE.DoubleSide
  });
  m.uniforms.map.value = map; return m;
}
const softTex = canvasTex(256, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });

/* ---------------- tweens ---------------- */
const tweens = [], ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
function tween(dur, fn, done) { if (still) { fn(1); done && done(); return; } tweens.push({ t: 0, dur, fn, done }); }

/* ---------------- the gate ---------------- */
let gateMist = [];
function buildGate() {
  const g = new THREE.Group(); g.position.copy(GATE);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 22.5), inkMat(tex("ink/gate"), { keep: 1, fog: false }));
  back.position.set(0, 9.5, -8); g.add(back);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 5), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, opacity: .55, depthWrite: false, fog: false }));
    m.position.set((Math.random() - .5) * 30, .8 + Math.random() * 3, -4 + i * 1.6); g.add(m); gateMist.push({ m, v: .3 + Math.random() * .4 });
  }
  scene.add(g); return g;
}

/* ---------------- rain: dark ink strokes ---------------- */
const RAIN_N = 1800, rainPos = new Float32Array(RAIN_N * 6), rainSpd = new Float32Array(RAIN_N);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x3b3830, transparent: true, opacity: .28, fog: false }));
for (let i = 0; i < RAIN_N; i++) { const x = (Math.random() - .5) * 50, y = Math.random() * 24, z = -6 + Math.random() * 20; rainPos.set([x, y, z, x - .08, y - 1.1, z], i * 6); rainSpd[i] = 16 + Math.random() * 10; }
scene.add(rain);
function updRain(dt) {
  if (!rain.visible) return;
  for (let i = 0; i < RAIN_N; i++) { const o = i * 6; let y = rainPos[o + 1] - rainSpd[i] * dt; if (y < -1) { y += 25; const x = (Math.random() - .5) * 50; rainPos[o] = x; rainPos[o + 3] = x - .08; } rainPos[o + 1] = y; rainPos[o + 4] = y - 1.1; }
  rainGeo.attributes.position.needsUpdate = true;
}

/* ---------------- the grove: ink layers in depth ---------------- */
const lanterns = {}; let fallLeaves, groveMist = [];
const LPOS = { woodcutter: [-8.4, 3.6], priest: [-13.5, -6], policeman: [9.4, 4], mother: [14, -6.5], bandit: [-4.6, .4], wife: [4.8, .2], dead: [.6, -3] };
/* a kneeling figure: a black silhouette that fills in as you collect that person's words */
function figureMat() {
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { full: { value: null }, sil: { value: null }, reveal: { value: 0 }, lift: { value: 0 } }]),
    vertexShader: "varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main(){ vUv=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
    fragmentShader: "uniform sampler2D full; uniform sampler2D sil; uniform float reveal; uniform float lift; varying vec2 vUv;\n#include <fog_pars_fragment>\nvoid main(){ vec4 f=texture2D(full,vUv); vec4 s=texture2D(sil,vUv); float a=max(f.a,s.a); if(a<.02) discard; vec3 col=mix(s.rgb, f.rgb, reveal); col=mix(col, vec3(.91,.89,.84), lift*.18); gl_FragColor=vec4(col,a);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}",
    transparent: true, depthWrite: false, fog: true
  });
}
const shadowTex = canvasTex(128, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(28,26,22,.45)"); r.addColorStop(1, "rgba(28,26,22,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function buildGrove() {
  const g = new THREE.Group(); g.position.copy(GROVE);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ color: 0xd9d1be })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const leavesTex = tex("ink/leaves"); leavesTex.wrapS = leavesTex.wrapT = THREE.RepeatWrapping;
  const litter = new THREE.Mesh(new THREE.PlaneGeometry(48, 27), inkMat(leavesTex, { keep: 0, opacity: .35, dropRed: 1, rep: 1 })); litter.rotation.x = -Math.PI / 2; litter.position.set(0, .02, -2); g.add(litter);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(190, 81), inkMat(tex("ink/grove-far"), { keep: 0, opacity: .7, fog: false, dropRed: 1 })); far.position.set(0, 26, -80); g.add(far);
  const kinds = ["ink/bamboo-1", "ink/bamboo-2", "ink/bamboo-3"].map(k => tex(k));
  const plane = new THREE.PlaneGeometry(9, 16);
  let placed = 0, tries = 0;
  while (placed < 64 && tries < 3000) {
    tries++;
    const x = (Math.random() - .5) * 90, z = -55 + Math.random() * 62;
    if (Math.abs(x) < 15 && z > -10) continue;
    if (Object.values(LPOS).some(([lx, lz]) => Math.abs(x - lx) < 3 && Math.abs(z - lz) < 3)) continue;
    const h = 15 + Math.random() * 9, s = h / 16;
    const m = new THREE.Mesh(plane, inkMat(kinds[placed % 3], { keep: 0, dropRed: 1, opacity: .95 }));
    m.scale.set((Math.random() < .5 ? -1 : 1) * s, s, 1); m.position.set(x, h / 2 - .3, z); g.add(m); placed++;
  }
  for (const [x, z, flip] of [[-15, 8, 1], [16, 7.5, -1], [-21, 2, -1], [22, 1, 1]]) {
    const m = new THREE.Mesh(plane, inkMat(kinds[1], { keep: 0, dropRed: 1 })); m.scale.set(flip * 2.1, 2.1, 1); m.position.set(x, 16, z); g.add(m);
  }
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 6), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, opacity: .5, depthWrite: false })); m.position.set((Math.random() - .5) * 50, 1 + Math.random() * 4, -30 + i * 4); g.add(m); groveMist.push({ m, v: .2 + Math.random() * .3 });
  }
  const leafTex = canvasTex(64, 64, c => { c.translate(32, 32); c.rotate(.6); c.fillStyle = "rgba(40,37,30,.9)"; c.beginPath(); c.ellipse(0, 0, 26, 5, 0, 0, 6.3); c.fill(); });
  const LN = 140, lp = new Float32Array(LN * 3); for (let i = 0; i < LN; i++) lp.set([(Math.random() - .5) * 46, Math.random() * 16, -26 + Math.random() * 36], i * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  fallLeaves = new THREE.Points(lg, new THREE.PointsMaterial({ map: leafTex, size: .4, transparent: true, depthWrite: false, opacity: .8 })); g.add(fallLeaves);
  for (const id in LPOS) {
    const sp = D.SPEAKERS[id], party = sp.group === "party", [x, z] = LPOS[id];
    const L = new THREE.Group(); L.position.set(x, 0, z);
    /* the figure is a cloud of ink dots; an invisible card in front of it catches the pointer */
    const h = party ? 3.0 : 2.5, mat = { uniforms: { reveal: { value: 0 }, lift: { value: 0 } } };
    const fig = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); fig.scale.set(h * .75, h, 1); fig.position.y = h / 2; L.add(fig);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .02; L.add(shadow);
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), new THREE.MeshBasicMaterial({ map: softTex, color: 0xe9e3d5, transparent: true, opacity: 0, depthWrite: false, fog: false })); veil.position.set(0, h * .55, -1.2); veil.renderOrder = 4; L.add(veil);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); label.position.y = h + .45; L.add(label);
    fig.userData.id = label.userData.id = id; g.add(L);
    lanterns[id] = { group: L, sprite: fig, mat, label, veil, party, h, phase: Math.random() * 6, reveal: 0 };
    inkCloud(figKey(id), { maxPts: party ? 15000 : 12000, height: h, depth: .35, size: .9, spread: 2 }).then(P => {
      L.add(P); lanterns[id].cloud = P; fig.scale.set(P.userData.w * .8, h, 1);
    }).catch(() => { });
  }
  scene.add(g); return g;
}
function labelTex(text, party) {
  const fam = lang === "zh" ? "Ma Shan Zheng" : "Shippori Mincho", px = party ? 84 : 66, weight = lang === "zh" ? 400 : 700;
  const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = `${weight} ${px}px "${fam}"`; const w = Math.ceil(g.measureText(text).width) + 60;
  c.width = w; c.height = px + 44; g.font = `${weight} ${px}px "${fam}"`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "rgba(233,227,213,.9)"; g.strokeText(text, w / 2, c.height / 2);
  g.fillStyle = party ? "#1c1a16" : "#3c3830"; g.fillText(text, w / 2, c.height / 2);
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return { x, aspect: w / c.height };
}
function relabel() {
  for (const id in lanterns) { const L = lanterns[id], { x, aspect } = labelTex(t(D.SPEAKERS[id].name), L.party); if (L.label.material.map) L.label.material.map.dispose(); L.label.material.map = x; L.label.material.needsUpdate = true; const h = L.party ? .7 : .55; L.label.scale.set(h * aspect, h, 1); L.labelBase = L.label.scale.clone(); }
}

/* ---------------- the painted scroll that unrolls ---------------- */
let scrollObj = null;
function showScroll(key, at) {
  hideScroll(true);
  const g = new THREE.Group(); g.position.copy(at);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.5), new THREE.MeshBasicMaterial({ color: 0xf4efe3, fog: false }));
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.93), new THREE.MeshBasicMaterial({ map: tex(key), fog: false })); pic.position.z = .01; paper.add(pic);
  const sheet = new THREE.Group(); sheet.add(paper); sheet.scale.y = .02; g.add(sheet);
  const rodMat = new THREE.MeshBasicMaterial({ color: 0x2a2018 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 6.1, 10), rodMat); top.rotation.z = Math.PI / 2; g.add(top); const bot = top.clone(); g.add(bot);
  scene.add(g); scrollObj = { g, sheet, top, bot };
  tween(1.1, p => { const k = ease(p); sheet.scale.y = .02 + .98 * k; top.position.y = 1.78 * k; bot.position.y = -1.78 * k; });
}
function hideScroll(instant) {
  if (!scrollObj) return; const s = scrollObj; scrollObj = null;
  if (instant) { scene.remove(s.g); return; }
  tween(.6, p => { const k = 1 - ease(p); s.sheet.scale.y = .02 + .98 * k; s.top.position.y = 1.78 * k; s.bot.position.y = -1.78 * k; }, () => scene.remove(s.g));
  setTimeout(() => scene.remove(s.g), 900); /* in case frames are paused */
}

/* ---------------- camera ---------------- */
const rig = { pos: V(0, 2, 24), look: V(0, 8, -5), tPos: V(0, 2, 24), tLook: V(0, 8, -5), yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, dYaw: 0, dPitch: 0, speed: 1.4 };
function camTo(pos, look, instant, speed = 1.4) { rig.tPos.copy(pos); rig.tLook.copy(look); rig.speed = speed; if (instant) { rig.pos.copy(pos); rig.look.copy(look); } }
let clock = 0;
function updCam(dt) {
  const k = 1 - Math.exp(-dt * rig.speed); rig.pos.lerp(rig.tPos, k); rig.look.lerp(rig.tLook, k);
  rig.yaw += (rig.tYaw - rig.yaw) * (1 - Math.exp(-dt * 4)); rig.pitch += (rig.tPitch - rig.pitch) * (1 - Math.exp(-dt * 4));
  camera.position.set(rig.pos.x, rig.pos.y + (still ? 0 : Math.sin(clock * .6) * .05), rig.pos.z);
  const d = rig.look.clone().sub(rig.pos); d.applyAxisAngle(V(0, 1, 0), rig.yaw); d.y += rig.pitch * d.length(); camera.lookAt(camera.position.clone().add(d));
}

/* ---------------- pointer ---------------- */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let drag = null, hovered = null;
const lookable = () => ["hub", "prologue", "epilogue"].includes(S.mode);
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, yaw: rig.dYaw, pitch: rig.dPitch, moved: 0 }; });
addEventListener("pointerup", e => { if (drag && drag.moved < 6 && e.target === canvas) { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); updHover(); click(); } drag = null; });
addEventListener("pointermove", e => {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (drag) {
    drag.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
    if (lookable()) { rig.dYaw = Math.max(-.6, Math.min(.6, drag.yaw - (e.clientX - drag.x) * .0035)); rig.dPitch = Math.max(-.2, Math.min(.25, drag.pitch + (e.clientY - drag.y) * .003)); }
    if (S.mode === "multi") { multiZ = Math.max(multiMin, Math.min(multiMax, multiZ + (e.movementY || 0) * .03)); multiInput = performance.now(); }
  }
  if (lookable()) { rig.tYaw = rig.dYaw - mouse.x * .05; rig.tPitch = rig.dPitch + mouse.y * .025; } else rig.tYaw = rig.tPitch = 0;
});
addEventListener("wheel", e => { if (S.mode === "multi") { multiZ = Math.max(multiMin, Math.min(multiMax, multiZ - e.deltaY * .012)); multiInput = performance.now(); } }, { passive: true });
function targets() { if (S.mode === "hub") return Object.values(lanterns).flatMap(L => [L.sprite, L.label]); if (S.mode === "multi") return multiCards.map(c => c.mesh); return []; }
function updHover() {
  const tg = targets(); let id = null;
  if (tg.length) { ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(tg, false)[0]; if (hit) id = hit.object.userData.id ?? null; }
  if (id !== hovered) { hovered = id; canvas.style.cursor = id != null ? "pointer" : (S.mode === "hub" ? "grab" : "default"); if (id != null && S.mode === "hub") whisper(mouse.x); }
}
function click() {
  if (S.mode === "hub" && hovered && lanterns[hovered]) visit(hovered);
  else if (S.mode === "multi" && hovered != null) { const c = multiCards.find(c => c.mesh.userData.id === hovered); if (c) { multiZ = c.z + 5.2; multiInput = 0; } }
}

/* ---------------- sound ---------------- */
let AC = null, master, rainG, windG, noiseBuf, muted = false, crickets = null;
function initAudio() {
  if (AC) return; AC = new (window.AudioContext || window.webkitAudioContext)();
  master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = w * .4 + b * 3.2; }
  const loop = () => { const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; };
  const bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = .35; rainG = AC.createGain(); rainG.gain.value = 0; loop().connect(bp); bp.connect(rainG); rainG.connect(master);
  const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; windG = AC.createGain(); windG.gain.value = 0; loop().connect(lp); lp.connect(windG); windG.connect(master);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .07; lg.gain.value = .06; lfo.connect(lg); lg.connect(windG.gain); lfo.start();
}
function ambience(kind) {
  if (!AC) return; const now = AC.currentTime;
  rainG.gain.setTargetAtTime(kind === "gate" ? .3 : 0, now, .8); windG.gain.setTargetAtTime(kind === "grove" ? .16 : kind === "multi" ? .06 : .02, now, .8);
  clearInterval(crickets); crickets = null; if (kind === "grove") crickets = setInterval(() => { if (Math.random() < .5) sfx("cricket"); }, 900);
}
function sfx(kind) {
  if (!AC || muted) return; const now = AC.currentTime, g = AC.createGain(); g.connect(master);
  const tone = (f, at, len, vol, type = "sine") => { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; const gg = AC.createGain(); gg.gain.setValueAtTime(.0001, now + at); gg.gain.exponentialRampToValueAtTime(vol, now + at + .01); gg.gain.exponentialRampToValueAtTime(.0001, now + at + len); o.connect(gg); gg.connect(master); o.start(now + at); o.stop(now + at + len + .05); };
  if (kind === "tick") tone(1900 + Math.random() * 300, 0, .03, .02, "triangle");
  else if (kind === "pick") { tone(660, 0, .3, .1); tone(990, .08, .35, .08); }
  else if (kind === "pin") { tone(240, 0, .12, .1, "triangle"); }
  else if (kind === "contra") { tone(330, 0, .5, .08); tone(349, 0, .5, .06); }
  else if (kind === "page") { const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1800; g.gain.setValueAtTime(.06, now); g.gain.exponentialRampToValueAtTime(.0001, now + .25); s.connect(f); f.connect(g); s.start(now, Math.random()); s.stop(now + .3); }
  else if (kind === "gong") { for (const f of [110, 165, 221]) tone(f, 0, 3.5, .13); }
  else if (kind === "cricket") { const o = AC.createOscillator(); o.frequency.value = 4200 + Math.random() * 500; for (let i = 0; i < 3; i++) { g.gain.setValueAtTime(.0001, now + i * .07); g.gain.linearRampToValueAtTime(.01, now + i * .07 + .02); g.gain.linearRampToValueAtTime(.0001, now + i * .07 + .05); } o.connect(g); o.start(now); o.stop(now + .25); }
}
/* a breath of someone speaking, from the direction of the lantern */
function whisper(x) {
  if (!AC || muted) return; const now = AC.currentTime, pan = AC.createStereoPanner ? AC.createStereoPanner() : null;
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 3; const g = AC.createGain(); g.gain.value = 0;
  for (let i = 0; i < 7; i++) { const at = now + i * .11; f.frequency.setValueAtTime(900 + Math.random() * 1600, at); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(.09, at + .03); g.gain.linearRampToValueAtTime(.0001, at + .1); }
  s.connect(f); f.connect(g); if (pan) { pan.pan.value = Math.max(-1, Math.min(1, x)); g.connect(pan); pan.connect(master); } else g.connect(master);
  s.start(now, Math.random() * 2); s.stop(now + .85);
}
$("#sound").onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : .9; hud(); };

/* ---------------- HUD ---------------- */
function hud() {
  document.body.classList.toggle("zh", lang === "zh"); document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  $("#lang").textContent = lang === "zh" ? "EN" : "中文"; $("#sound").textContent = t(TXT.sound)[muted ? 1 : 0];
  $("#boardBtn").innerHTML = `${t(TXT.board)}<b>${S.pocket.length}</b>`;
  $("#credit").textContent = t(D.UI.credit);
  if ($("#t-loading")) $("#t-loading").textContent = t(TXT.loading); if ($("#start")) $("#start").textContent = t(TXT.start);
  drawChapters();
}
let chapter = null;
function setChapter(k) { chapter = k; S.reached.add(k); drawChapters(); }
function drawChapters() {
  const nav = $("#chapters"); if (!chapter) { nav.innerHTML = ""; return; }
  nav.innerHTML = Object.keys(TXT.chapters).map((k, i) => `${i ? "<i></i>" : ""}<span class="${k === chapter ? "on" : ""}">${t(TXT.chapters[k])}</span>`).join("");
}
function setPlace(k) { const p = k && TXT.places[k]; $("#place").innerHTML = p ? `<b>${p[0]}</b><small>${t(p[1])}</small>` : ""; }
function setHint(s) { $("#hint").textContent = s || ""; }
function setAction(btns, up) { const box = $("#action"); box.innerHTML = ""; box.classList.toggle("up", !!up); for (const b of btns) { const e = document.createElement("button"); e.className = "gbtn" + (b.cls ? " " + b.cls : ""); e.type = "button"; e.textContent = b.label; e.onclick = b.fn; box.append(e); } }
function fadeOut(cb) { $("#fade").classList.remove("clear"); setTimeout(cb, still ? 0 : 1000); }
function fadeIn() { $("#fade").classList.add("clear"); }
function toast(html, red) { const d = document.createElement("div"); if (red) d.className = "red"; d.innerHTML = html; $("#toast").append(d); setTimeout(() => d.remove(), 3700); }

/* ---------------- dialogue ---------------- */
let typing = null, onNext = null;
function say(plate, sub, line, meta, next, face) {
  const d = $("#dialog"); d.hidden = false; d.classList.toggle("side", S.mode === "visit");
  $("#plate").innerHTML = `<b>${plate}</b>${sub ? `<small>${sub}</small>` : ""}`;
  const f = $("#face"); if (face) { f.hidden = false; f.style.backgroundImage = `url(${face})`; } else f.hidden = true;
  $("#meta").textContent = meta || ""; $("#more").style.visibility = "hidden";
  const txt = $("#txt"); txt.innerHTML = ""; const chars = []; let last = 0;
  const add = (s, p) => { for (const ch of s) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; p.append(c); chars.push(c); } };
  for (const m of line.matchAll(SLIP_RE)) { add(line.slice(last, m.index), txt); const b = document.createElement("button"); b.type = "button"; b.className = "grab" + (has(m[1]) ? " got" : ""); b.dataset.id = m[1]; b.onclick = ev => { ev.stopPropagation(); pick(b); }; add(m[2], b); txt.append(b); last = m.index + m[0].length; }
  add(line.slice(last), txt);
  clearInterval(typing); let i = 0;
  const finish = () => { clearInterval(typing); typing = null; chars.forEach(c => c.classList.add("on")); $("#more").style.visibility = "visible"; txt.querySelectorAll(".grab").forEach((b, k) => setTimeout(() => { b.classList.add("mark"); if (!b.classList.contains("got")) sfx("tick"); }, still ? 0 : 220 + k * 280)); };
  if (still) finish(); else typing = setInterval(() => { if (i >= chars.length) return finish(); chars[i++].classList.add("on"); if (i % 3 === 0) sfx("tick"); }, lang === "zh" ? 45 : 22);
  onNext = () => { if (typing) { finish(); return; } next && next(); };
}
$("#dialog").addEventListener("click", () => onNext && onNext());
addEventListener("keydown", e => {
  if ((e.key === " " || e.key === "Enter") && !$("#dialog").hidden && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); onNext && onNext(); }
  if (e.key === "Escape") { if (!$("#board").hidden && S.mode !== "truth" && S.mode !== "intro") closeBoard(); else if (S.mode === "visit") leave(); }
  if ((e.key === "b" || e.key === "B") && !$("#boardBtn").hidden && S.mode !== "truth") { $("#board").hidden ? openBoard() : closeBoard(); }
});
function hideDialog() { $("#dialog").hidden = true; onNext = null; clearInterval(typing); typing = null; }

/* ---------------- picking up words ---------------- */
function contraCount() { return D.CONTRA.filter(c => c.ids.filter(has).length >= 2).length; }
function pick(btn) {
  const id = btn.dataset.id; if (has(id)) return;
  const before = contraCount(); S.pocket.push(id); btn.classList.add("got"); sfx("pick");
  const from = btn.getBoundingClientRect(), to = $("#boardBtn").getBoundingClientRect(), f = document.createElement("div");
  f.style.cssText = `position:fixed;z-index:60;pointer-events:none;left:${from.left}px;top:${from.top}px;font-family:var(--f-text);font-weight:700;font-size:18px;color:#1c1a16;background:#fff;padding:5px 11px;box-shadow:0 6px 18px rgba(0,0,0,.2)`;
  f.textContent = btn.textContent; document.body.append(f);
  if (!still) f.animate([{ transform: "translate(0,0) scale(1.1)" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(.35)`, opacity: .3 }], { duration: 750, easing: "cubic-bezier(.4,0,.2,1)" });
  setTimeout(() => {
    f.remove(); hud(); const bb = $("#boardBtn"); bb.classList.remove("bump"); void bb.offsetWidth; bb.classList.add("bump"); sfx("pin");
    toast(`${t(TXT.pinned)}<b>${SLIPS[id].text[lang]}</b> · ${t(D.SPEAKERS[SLIPS[id].src].name)}`);
    if (contraCount() > before) { const c = D.CONTRA.find(c => c.ids.includes(id) && c.ids.filter(has).length >= 2); if (c) { setTimeout(() => { toast(`${t(TXT.contra)}<b>${t(c.label)}</b>`, true); sfx("contra"); }, 500); } }
  }, still ? 0 : 740);
}

/* ---------------- the case board ---------------- */
let boardMode = null;
function openBoard(mode = "view") {
  boardMode = mode; const b = $("#board"); b.hidden = false; b.classList.toggle("asking", mode === "truth");
  renderBoard(); sfx("page");
}
function closeBoard() { $("#board").hidden = true; boardMode = null; }
$("#boardBtn").onclick = () => $("#board").hidden ? openBoard() : closeBoard();
const boardY = y => boardMode === "truth" ? 25 + y * .73 : y;
function canAnswer(Q, id) { return Q.options.find(o => o.unlock.includes(id)); }
function renderBoard() {
  const b = $("#board"), asking = boardMode === "truth", Q = asking ? D.QUESTIONS[S.q] : null;
  let top;
  if (boardMode === "intro") top = `<div><b>${t(TXT.board)}</b><small>${t(TXT.boardIntro)}</small></div><button class="gbtn red" id="bGo" type="button">${t(TXT.toGrove)}</button>`;
  else if (asking) top = `<div><b>${t(TXT.board)}</b><small>${t(TXT.pickHint)}</small></div><button class="gbtn ghost" id="bClose" type="button">${t(TXT.leave)}</button>`;
  else top = `<div><b>${t(TXT.board)}</b><small>${t(TXT.boardSub)}</small></div><button class="gbtn ghost" id="bClose" type="button">${t(TXT.close)}</button>`;
  let html = `<div class="bgtext">藪の中</div><div class="top">${top}</div><svg id="threads"></svg>`;
  for (const id in D.CAST) {
    const c = D.CAST[id], sp = D.SPEAKERS[id], heard = S.opened.includes(id);
    html += `<div class="node ${id === "dead" ? "dead" : ""} ${heard ? "heard" : "unheard"}" data-node="${id}" style="left:${c.x}%;top:${boardY(c.y)}%">
      <div class="pic" data-fig="${id}"><img class="s" alt=""><img class="f" alt="" style="opacity:${Math.pow(progress(id), .8).toFixed(2)}"></div><div class="nm">${t(sp.name)}</div><div class="rl">${t(c.role)}${c.voice ? " · " + t(c.voice) : ""}</div>
      <span class="st">${heard ? t(TXT.heard) : t(TXT.unheard)}</span></div><div class="cluster" data-cl="${id}"></div>`;
  }
  html += `<div class="youNode"><div class="cluster" data-cl="frame" style="position:static;transform:none;margin:0 auto 4px"></div>${t(TXT.you)}</div>`;
  html += contraList();
  if (asking) {
    const cur = S.answers[Q.id], o = cur ? Q.options.find(x => x.id === cur) : null;
    html += `<div class="qbar"><div class="row"><span class="qn">${fill(t(D.UI.qOf), { n: S.q + 1 })}</span><span class="qdots">${D.QUESTIONS.map((q, i) => `<i class="${i === S.q ? "on" : (q.id in S.answers ? "done" : "")}"></i>`).join("")}</span></div>
      <div class="qq">${t(Q.ask)}</div><div class="ans">${o ? "→ " + t(o.label) : cur === null ? "→ " + t(D.UI.blank) : t(TXT.noAns)}</div>
      <div class="row"><span><button class="qbtn" id="qPrev" type="button" ${S.q === 0 ? "disabled" : ""}>${t(D.UI.prev)}</button><button class="qbtn ${cur === null ? "sel" : ""}" id="qBlank" type="button">${t(D.UI.blank)}</button></span>
      <button class="qbtn solid" id="qNext" type="button">${S.q === 7 ? t(D.UI.handIn) : t(D.UI.next)}</button></div></div>`;
  }
  b.innerHTML = html; wireContraList();
  /* portraits on the board: a sparse scatter of dots, filled in as you hear that person */
  b.querySelectorAll(".pic[data-fig]").forEach(p => {
    const k = boardFig(p.dataset.fig);
    Promise.all([dotURL(k, 240, 320, { fit: "contain", frac: .1, alpha: .4 }), dotURL(k, 240, 320, { fit: "contain" })]).then(([s, f]) => { p.querySelector(".s").src = s; p.querySelector(".f").src = f; setTimeout(layoutBoard, 0); }).catch(() => { });
  });
  const contraIds = new Set(D.CONTRA.flatMap(c => { const got = c.ids.filter(has); return got.length >= 2 ? got : []; }));
  S.pocket.forEach((id, i) => {
    const s = SLIPS[id], box = b.querySelector(`[data-cl="${s.src}"]`); if (!box) return;
    const el = document.createElement(asking ? "button" : "span"); el.className = "slip" + (contraIds.has(id) ? " contra" : ""); el.dataset.id = id;
    el.style.setProperty("--r", (((i * 53) % 9) - 4) * .8 + "deg"); el.innerHTML = `${s.text[lang]}`;
    if (asking) {
      el.type = "button"; const o = canAnswer(Q, id);
      if (o) { el.classList.add("can"); el.innerHTML += `<small>→ ${t(o.label)}</small>`; if (S.ansSlip[Q.id] === id && S.answers[Q.id] === o.id) el.classList.add("chosen"); el.onclick = () => answer(Q, o, id); }
      else el.disabled = true;
    }
    box.append(el);
  });
  if (boardMode === "intro") $("#bGo").onclick = () => { closeBoard(); toGrove(); };
  else $("#bClose").onclick = () => { closeBoard(); if (asking) hub(); };
  if (asking) {
    $("#qPrev").onclick = () => { S.q--; renderBoard(); sfx("page"); };
    $("#qBlank").onclick = () => { S.answers[Q.id] = null; delete S.ansSlip[Q.id]; sfx("pin"); renderBoard(); setTimeout(advance, still ? 0 : 400); };
    $("#qNext").onclick = () => { if (!(Q.id in S.answers)) S.answers[Q.id] = null; if (S.q === 7) finish(); else { S.q++; sfx("page"); renderBoard(); } };
  }
  setTimeout(layoutBoard, 0);
}
function answer(Q, o, id) { S.answers[Q.id] = o.id; S.ansSlip[Q.id] = id; sfx("pick"); renderBoard(); setTimeout(advance, still ? 0 : 550); }
function advance() { if (boardMode !== "truth") return; if (S.q < 7) { S.q++; sfx("page"); renderBoard(); } }
function layoutBoard() {
  const b = $("#board"); if (b.hidden) return; const H = b.clientHeight;
  for (const id in D.CAST) {
    const node = b.querySelector(`[data-node="${id}"]`), cl = b.querySelector(`[data-cl="${id}"]`); if (!node || !cl) continue;
    const c = D.CAST[id], cy = boardY(c.y) / 100 * H, nh = node.offsetHeight;
    cl.style.left = c.x + "%";
    if (c.y >= 75) cl.style.top = Math.max(70, cy - nh / 2 - 12 - cl.offsetHeight) + "px"; else cl.style.top = (cy + nh / 2 + 10) + "px";
  }
  drawThreads();
}
function drawThreads() {
  const b = $("#board"), svg = b.querySelector("#threads"); if (!svg) return;
  const R = b.getBoundingClientRect(), ctr = el => { const r = el.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; };
  const nodeC = id => { const p = b.querySelector(`[data-node="${id}"] .pic`); return p ? ctr(p) : null; };
  let s = "";
  for (const L of D.LINKS) {
    const a = nodeC(L.a), c = nodeC(L.b); if (!a || !c) continue;
    s += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="#8c867a" stroke-width="1.2" stroke-dasharray="${L.a === "bandit" ? "3 5" : "0"}"/>`;
    s += `<text x="${(a[0] + c[0]) / 2}" y="${(a[1] + c[1]) / 2 - 6}" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" fill="#6b665c" style="paint-order:stroke" stroke="#f3efe5" stroke-width="4">${t(L.label)}</text>`;
  }
  for (const id in D.CAST) { const n = nodeC(id), cl = b.querySelector(`[data-cl="${id}"]`); if (!n || !cl || !cl.children.length) continue; const r = cl.getBoundingClientRect(); const top = D.CAST[id].y >= 75 ? r.bottom - R.top : r.top - R.top; s += `<line x1="${n[0]}" y1="${n[1]}" x2="${r.left - R.left + r.width / 2}" y2="${top}" stroke="#1c1a16" stroke-width="1" opacity=".35"/>`; }
  D.CONTRA.forEach((c, ci) => {
    const els = c.ids.filter(has).map(id => b.querySelector(`.slip[data-id="${id}"]`)).filter(Boolean); if (els.length < 2) return;
    for (let i = 0; i < els.length - 1; i++) {
      const [x1, y1] = ctr(els[i]), [x2, y2] = ctr(els[i + 1]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(90, Math.abs(x2 - x1) * .25);
      s += `<path class="ct" data-c="${ci}" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#b3362a" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    }
  });
  svg.innerHTML = s;
}
/* the list of contradictions: hover one to see only its threads */
function contraList() {
  const found = D.CONTRA.map((c, i) => [c, i]).filter(([c]) => c.ids.filter(has).length >= 2);
  if (!found.length) return "";
  return `<div class="clist"><b>${lang === "zh" ? "矛盾" : "Contradictions"} · ${found.length}</b>${found.map(([c, i]) => `<span data-c="${i}">${t(c.label)}</span>`).join("")}</div>`;
}
function wireContraList() {
  const b = $("#board");
  b.querySelectorAll(".clist span").forEach(sp => {
    const i = sp.dataset.c, c = D.CONTRA[i];
    sp.onmouseenter = () => { b.classList.add("focus"); b.querySelectorAll(`.ct[data-c="${i}"]`).forEach(p => p.classList.add("on")); c.ids.forEach(id => b.querySelector(`.slip[data-id="${id}"]`)?.classList.add("lit")); };
    sp.onmouseleave = () => { b.classList.remove("focus"); b.querySelectorAll(".ct.on").forEach(p => p.classList.remove("on")); b.querySelectorAll(".slip.lit").forEach(s => s.classList.remove("lit")); };
  });
}

/* ---------------- flow ---------------- */
let gateG, groveG, multiG;
function prologue() {
  S.mode = "prologue"; setChapter("gate"); setPlace("gate"); setHint(""); rain.visible = true; ambience("gate");
  scene.fog.density = .02; camTo(V(0, 4, 22 - S.pro * 1.8), V(0, 9, -6), false, .45);
  const lines = t(D.PROLOGUE);
  say(t(TXT.gateName), "1915", lines[S.pro], `${S.pro + 1} / ${lines.length}`, () => { if (S.pro < lines.length - 1) { S.pro++; prologue(); } else toBrief(); });
}
function toBrief() {
  hideDialog(); sfx("gong"); camTo(V(0, 13, 2), V(0, 15, -8), false, .7);
  setTimeout(() => fadeOut(() => { S.mode = "brief"; S.brief = 0; rain.visible = false; setChapter("case"); setPlace(null); renderBrief(); fadeIn(); }), still ? 0 : 1300);
}
function renderBrief() {
  const b = $("#brief"); b.hidden = false; const n = D.BRIEF.length, end = S.brief >= n, P = end ? null : D.BRIEF[S.brief];
  b.innerHTML = `<div class="head"><b>${t(TXT.briefHead)}</b><small>${t(TXT.briefSub)}</small></div>
    <div class="frame"><div id="bImg"><canvas style="width:100%;height:100%;display:block"></canvas></div></div><div><div class="cap">${end ? t(D.BRIEF_END) : t(P)}</div></div>
    <div class="foot"><span class="dots">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i === S.brief ? "on" : ""}"></i>`).join("")}</span><button class="gbtn red" id="bNext" type="button">${t(TXT.next)}</button></div>`;
  dotAnim($("#bImg canvas"), end ? "ink/tower" : `wash/${P.img}`, { dur: 2200 }).catch(() => { });
  $("#bNext").onclick = () => { sfx("page"); if (end) { b.hidden = true; S.mode = "intro"; $("#boardBtn").hidden = false; hud(); openBoard("intro"); } else { S.brief++; renderBrief(); } };
}
function toGrove() {
  fadeOut(() => {
    scene.fog.density = .03; camTo(GROVE.clone().add(V(0, 4.5, 22)), GROVE.clone().add(V(0, 3.4, -4)), true);
    hub(); fadeIn();
  });
}
function hub() {
  S.mode = "hub"; S.visit = null; hideDialog(); setChapter("voices"); setPlace("grove"); setHint(t(TXT.hubHint)); ambience("grove");
  camTo(GROVE.clone().add(V(0, 3.4, 16.5)), GROVE.clone().add(V(0, 3.2, -4)), false, .8);
  for (const id in lanterns) lanterns[id].group.visible = true;
  hideMemory();
  setAction([{ label: `${t(TXT.piece)} · ${S.opened.length}/7`, cls: "red", fn: truth }]); canvas.style.cursor = "grab";
}
/* walking up to someone: the camera frames them on the left, their memory bleeds in from the right */
function visit(id) {
  S.mode = "visit"; S.visit = id; S.line = 0; if (!S.opened.includes(id)) S.opened.push(id);
  setHint(""); setAction([{ label: t(TXT.leave), cls: "ghost", fn: leave }], true); sfx("page");
  const L = lanterns[id], wp = L.group.getWorldPosition(V(0, 0, 0)); rig.dYaw = rig.dPitch = rig.tYaw = rig.tPitch = 0;
  for (const k in lanterns) lanterns[k].group.visible = k === id;
  camTo(wp.clone().add(V(1.9, L.h * .62, 4.4)), wp.clone().add(V(1.9, L.h * .5, 0)), false, 1.2);
  showMemory(`wash/mem-${id}`);
  setTimeout(sayLine, still ? 0 : 1100);
}
function sayLine() {
  if (S.mode !== "visit") return; const id = S.visit, sp = D.SPEAKERS[id], lines = t(D.STATEMENTS[id]);
  say(t(sp.name), t(D.CAST[id].role), lines[S.line], `${S.line + 1} / ${lines.length} · ${t(TXT.visitMeta)}`, () => { if (S.line < lines.length - 1) { S.line++; sayLine(); } else leave(); });
}
function leave() { hideDialog(); hub(); }
/* the memory is not a picture behind them: it is ink dots that drift in from the mist on their right,
   gather while they talk, and scatter again when you leave (the loop drives it) */
function showMemory(key) {
  const id = S.visit, L = lanterns[id]; if (!L || L.mem || L.memLoading) return; L.memLoading = true;
  /* fit it into the right part of whatever the window shows (narrow windows see less) */
  const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 4.9 * camera.aspect, w = Math.min(4.6, halfW * .88);
  inkCloud(key, { maxPts: 26000, w, depth: .6, size: .5, opacity: .7, spread: 5, cut: .84 }).then(P => {
    P.position.set(1.9 + w / 2 + halfW * .04, L.h * .55 - P.userData.h / 2, -.5); P.visible = false; L.group.add(P); L.mem = P; L.memProg = 0;
  }).catch(() => { L.memLoading = false; });
}
function hideMemory() { }
function truth() { S.mode = "truth"; S.q = 0; setChapter("truth"); setHint(""); setAction([]); openBoard("truth"); }

/* ---------------- reading the player ---------------- */
function credited(Q, oid) {
  const o = Q.options.find(x => x.id === oid); if (!o) return null;
  const chosen = S.ansSlip[Q.id]; if (chosen && o.unlock.includes(chosen)) return SLIPS[chosen].src;
  const id = o.unlock.find(has); return id ? SLIPS[id].src : (Array.isArray(o.src) ? o.src[0] : o.src);
}
function score(ans) {
  let e = 0, i = 0, s = 0, n = 0, th = 0, fe = 0, blanks = 0; const bySrc = {};
  for (const Q of D.QUESTIONS) {
    const a = ans[Q.id]; if (a == null) { blanks++; n++; continue; }
    const o = Q.options.find(x => x.id === a), who = credited(Q, a), side = who && D.SPEAKERS[who].side;
    if (side === "E") e++; else if (side === "I") i++; if (o.sn === "S") s++; else if (o.sn === "N") n++;
    if (Q.id === "q5" || Q.id === "q7") { if (o.tf === "T") th++; else if (o.tf === "F") fe++; }
    if (who && D.SPEAKERS[who].group === "party") bySrc[who] = (bySrc[who] || 0) + 1;
  }
  if (S.pocket.some(id => D.SPEAKERS[SLIPS[id].src].group === "witness")) s++;
  if (S.opened[0]) { if (D.SPEAKERS[S.opened[0]].group === "witness") s++; else n++; }
  if (has("arrows20") && has("arrows17")) s++;
  const q1side = ans.q1 ? D.SPEAKERS[credited(D.QUESTIONS[0], ans.q1)].side : "I";
  const EI = e > i ? "E" : e < i ? "I" : q1side, SN = s > n ? "S" : s < n ? "N" : (ans.q2 == null ? "N" : "S"), TF = th > fe ? "T" : th < fe ? "F" : (ans.q4 != null ? "F" : "T");
  const answered = 8 - blanks, topEntry = Object.entries(bySrc).sort((a, b) => b[1] - a[1])[0], top = topEntry ? topEntry[1] : 0, share = answered ? top / answered : 0;
  const JP = (blanks >= 3 || ans.q1 === "someone" || share < .5) ? "P" : (blanks <= 1 && share >= .6) ? "J" : (S.opened.length >= 7 ? "P" : "J");
  return { type: EI + SN + TF + JP, d: { e, i, s, n, th, fe, blanks, share, topWho: topEntry ? topEntry[0] : null, EI, SN, TF, JP } };
}
/* why each letter: written from the player's own answers */
function explain(ans, d) {
  const nm = k => t(D.SPEAKERS[k].name), lab = q => { const Q = D.QUESTIONS.find(x => x.id === q), o = Q && Q.options.find(x => x.id === ans[q]); return o ? t(o.label).split(/[：:]/)[0] : null; };
  const zh = lang === "zh", out = [];
  if (d.EI === "E") out.push(["E", zh ? `你更相信当众说出口的话：你的回答里有 ${d.e} 处来自公堂上的陈述，只有 ${d.i} 处来自私下的忏悔或亡魂。` : `You trusted what was said out loud: ${d.e} of your answers come from statements made before the magistrate, only ${d.i} from private confessions or the dead.`]);
  else out.push(["I", zh ? `你更相信私下说的话：你的回答里有 ${d.i} 处来自真砂在寺里的忏悔或武弘借巫女说的话，只有 ${d.e} 处来自公堂。` : `You trusted what was said in private: ${d.i} of your answers come from Masago's confession or Takehiro through the medium, only ${d.e} from the court.`]);
  if (d.SN === "S") out.push(["S", zh ? `你靠东西下判断：${d.s} 处落在刀、绳子、伤口这些看得见的东西上，${d.n} 处落在感受或未知上。` : `You judged by things: ${d.s} points rest on the blade, the rope, the wound; ${d.n} on feelings or the unknown.`]);
  else out.push(["N", zh ? `你靠看不见的东西下判断：${d.n} 处落在羞耻、轻蔑、嫉妒或“不知道”上，只有 ${d.s} 处落在物证上。` : `You judged by what can't be seen: ${d.n} points rest on shame, contempt, jealousy or not knowing; only ${d.s} on evidence.`]);
  const why = lab("q7");
  if (d.TF === "F") out.push(["F", zh ? `你认为这一切是因为一种感受${why ? `：你选了“${why}”` : ""}。` : `You think it happened because of a feeling${why ? `: you chose “${why}”` : ""}.`]);
  else out.push(["T", zh ? `你认为这一切有一个原因${why ? `：你选了“${why}”` : ""}，而不是谁的情绪。` : `You think it had a cause${why ? `: you chose “${why}”` : ""}, not someone's mood.`]);
  const pct = Math.round(d.share * 100);
  if (d.JP === "J") out.push(["J", zh ? `你几乎只信了一个人：${d.topWho ? nm(d.topWho) : "同一个人"}的说法占了你答案的 ${pct}%，你只留了 ${d.blanks} 个“不知道”。` : `You mostly believed one person: ${d.topWho ? nm(d.topWho) : "one voice"} makes up ${pct}% of your answers, and you left only ${d.blanks} blank.`]);
  else out.push(["P", zh ? (ans.q1 === "someone" ? `你把凶手留给了“另一个人”，没有把案子结上。` : d.blanks >= 3 ? `你留了 ${d.blanks} 个“不知道”，没有急着把案子结上。` : `你把好几个人的说法拼在一起：说得最多的${d.topWho ? nm(d.topWho) : ""}也只占 ${pct}%。`) : (ans.q1 === "someone" ? `You left the killer as “someone else” and didn't close the case.` : d.blanks >= 3 ? `You left ${d.blanks} answers as “I don't know” and didn't rush to close the case.` : `You stitched several voices together: even the one you used most, ${d.topWho ? nm(d.topWho) : ""}, is only ${pct}%.`)]);
  return out;
}
function matches(ans) { const out = {}; for (const who in D.CLAIMS) { const c = D.CLAIMS[who]; let hit = 0, tot = 0; for (const q in c) { tot++; const a = ans[q]; if (a != null && (Array.isArray(c[q]) ? c[q].includes(a) : c[q] === a)) hit++; } out[who] = Math.round(hit / tot * 100); } return out; }
function voices(ans) { const c = {}; for (const Q of D.QUESTIONS) { const a = ans[Q.id]; if (a == null) continue; const who = credited(Q, a); if (who) c[who] = (c[who] || 0) + 1; } return c; }
function narrative(ans) {
  const N = D.NARRATIVE, pick = (k, a) => t(N[k])[a ?? "_"] ?? t(N[k])._;
  const who = ans.q1 ? fill(t(N.q1q2), { who: t(N.who)[ans.q1], weapon: t(N.weapon)[ans.q2 ?? "_"] }) : t(N.q1blank);
  return [["q7", pick("q7", ans.q7)], ["q4", pick("q4", ans.q4)], ["q1", who], ["q3", pick("q3", ans.q3)], ["q5", pick("q5", ans.q5)], ["q6", pick("q6", ans.q6)], ["q8", pick("q8", ans.q8)]];
}
const differs = (a, b, key) => (key === "q1" ? ["q1", "q2"] : [key]).some(q => (a[q] ?? null) !== (b[q] ?? null));
const UIMG = new Set(["u-bandit-sword", "u-bandit-dagger", "u-wife-dagger", "u-wife-sword", "u-self-dagger", "u-someone-dagger"]);

/* ---------------- result ---------------- */
function finish() {
  const sc = score(S.answers); S.result = { type: sc.type, d: sc.d, answers: { ...S.answers } }; closeBoard(); sfx("gong");
  camTo(GROVE.clone().add(V(0, 9, 6)), GROVE.clone().add(V(0, 14, -8)), false, .5);
  setTimeout(() => { S.mode = "result"; renderResult(); }, still ? 0 : 900);
}
function renderResult() {
  const R = S.result, ans = R.answers, T = D.TYPES[R.type][lang], m = matches(ans), v = voices(ans), nm = k => t(D.SPEAKERS[k].name);
  const total = Object.values(v).reduce((a, b) => a + b, 0) || 1; let party = 0, wit = 0; for (const k in v) { if (D.SPEAKERS[k].group === "party") party += v[k]; else if (D.SPEAKERS[k].group === "witness") wit += v[k]; }
  const pw = party + wit || 1, ranked = Object.entries(m).sort((a, b) => b[1] - a[1]);
  const mline = ranked[0][1] >= 85 ? fill(t(D.UI.matchOne), { name: nm(ranked[0][0]) }) : ranked[0][1] < 50 ? t(D.UI.matchNone) : fill(t(D.UI.matchTwo), { a: ranked[0][1], n1: nm(ranked[0][0]), b: ranked[1][1], n2: nm(ranked[1][0]) });
  const eggs = []; if (has("arrows20") && has("arrows17")) eggs.push(t(D.UI.arrows)); if (ans.q8 === "someone" && has("nosword")) eggs.push(t(D.UI.firstIn));
  const combo = `u-${ans.q1}-${ans.q2}`, endImg = { bandit: "end-vanished", wife: "end-survived", dead: "end-fled" }[ans.q6];
  const box = $("#result"); box.hidden = false;
  box.innerHTML = `<div class="inner"><div class="portrait" id="portrait" data-k="wash/type-${R.type}"></div>
    <div><div class="rtype"><b>${R.type}</b><i>${lang === "zh" ? "你的类型" : "藪の中"}</i></div><div class="rname">${T[0]}</div><p class="rdesc">${T[1]}</p>
      <div class="stat"><h4>${t(D.UI.match)}</h4>${ranked.map(([k, p]) => `<div class="mrow"><span>${nm(k)}</span><div class="b"><i data-w="${p}"></i></div><span>${p}%</span></div>`).join("")}<p class="line">${mline}</p></div>
      <div class="stat"><h4>${lang === "zh" ? "为什么是这四个字母" : "Why these four letters"}</h4>${explain(ans, R.d).map(([L, s]) => `<div class="why"><b>${L}</b><span>${s}</span></div>`).join("")}</div>
      ${eggs.map(x => `<p class="egg">${x}</p>`).join("")}</div>
    <div class="narr"><div><h3>${t(D.UI.yourUniverse)}</h3><p>${narrative(ans).map(([, s]) => `<span>${s}</span>`).join("")}</p></div>
      <div class="pics"><div data-k="wash/${UIMG.has(combo) ? combo : "brief-objects"}"></div><div data-k="wash/${endImg || "brief-missing"}"></div></div></div>
    <div class="cta"><button class="gbtn red" id="toMulti" type="button">${t(TXT.toMulti)}</button><button class="gbtn ghost" id="again" type="button">${t(TXT.again)}</button></div></div>`;
  box.scrollTop = 0;
  box.querySelectorAll("[data-k]").forEach(el => { const por = el.id === "portrait"; dotURL(el.dataset.k, por ? 600 : 640, por ? 800 : 360).then(u => el.style.backgroundImage = `url(${u})`).catch(() => { }); });
  const por = $("#portrait"); if (still) por.style.setProperty("--m", "100%"); else { const st = performance.now(); const step = now => { const mm = Math.min(100, (now - st) / 18); por.style.setProperty("--m", mm + "%"); if (mm < 100) requestAnimationFrame(step); }; requestAnimationFrame(step); setTimeout(() => por.style.setProperty("--m", "100%"), 2200); }
  setTimeout(() => box.querySelectorAll(".mrow i").forEach(i => i.style.width = i.dataset.w + "%"), 200);
  $("#toMulti").onclick = () => fadeOut(() => { box.hidden = true; multiverse(); });
  $("#again").onclick = () => { box.hidden = true; S.answers = {}; S.ansSlip = {}; S.q = 0; S.result = null; hub(); };
}

/* ---------------- multiverse ---------------- */
let multiCards = [], multiZ = 0, multiMin = -10, multiMax = 6, multiInput = 0;
function wrapLines(g, text, maxW) { const out = [], zh = lang === "zh"; let cur = ""; for (const tk of (zh ? [...text] : text.split(" "))) { const test = cur ? (zh ? cur + tk : cur + " " + tk) : tk; if (g.measureText(test).width > maxW && cur) { out.push(cur); cur = tk; } else cur = test; } if (cur) out.push(cur); return out; }
/* a universe page: mostly picture, three short facts underneath; what differs from yours is ringed in red brush */
function short(q, a) {
  if (a == null) return t(D.UI.blank);
  const o = D.QUESTIONS.find(x => x.id === q).options.find(x => x.id === a); return o ? t(o.label).split(/[：:，,]/)[0] : "";
}
function cardTex(u, mine, isYou, pic) {
  return canvasTex(1200, 900, (g, w, h) => {
    const fam = lang === "zh" ? "Noto Serif SC" : "Shippori Mincho", brush = lang === "zh" ? "Ma Shan Zheng" : "Shippori Mincho";
    g.fillStyle = "#efe9dc"; g.fillRect(0, 0, w, h);
    if (pic) g.drawImage(pic, 0, 0, w, Math.round(w * pic.height / pic.width));
    const fade = g.createLinearGradient(0, 470, 0, 640); fade.addColorStop(0, "rgba(239,233,220,0)"); fade.addColorStop(1, "rgba(239,233,220,1)"); g.fillStyle = fade; g.fillRect(0, 470, w, 180); g.fillStyle = "#efe9dc"; g.fillRect(0, 640, w, h - 640);
    if (isYou) { g.strokeStyle = "#b3362a"; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); }
    g.fillStyle = "#1c1a16"; g.font = `${lang === "zh" ? 400 : 600} 50px "${brush}"`; g.fillText(`${isYou ? t(TXT.yourUni) + " · " : ""}${t(D.UI.universe)} #${u.n}`, 60, 690);
    g.font = `500 24px "${fam}"`; g.fillStyle = "#b3362a"; g.fillText(`${u.type} · ${D.TYPES[u.type][lang][0]}`, 60, 732);
    const facts = [["q1", lang === "zh" ? "凶手" : "Who"], ["q2", lang === "zh" ? "凶器" : "With"], ["q7", lang === "zh" ? "因为" : "Why"]];
    let x = 60;
    for (const [q, head] of facts) {
      const val = short(q, u.a[q]), diff = !isYou && (u.a[q] ?? null) !== (mine[q] ?? null);
      g.font = `500 20px "${fam}"`; g.fillStyle = "#6f6a5f"; g.fillText(head, x, 790);
      g.font = `700 30px "${fam}"`; const tw = g.measureText(val).width;
      if (diff) { g.save(); g.fillStyle = "rgba(179,54,42,.22)"; g.beginPath(); g.ellipse(x + tw / 2, 828, tw / 2 + 22, 30, -.04, 0, 6.3); g.fill(); g.strokeStyle = "rgba(179,54,42,.85)"; g.lineWidth = 4; g.beginPath(); g.ellipse(x + tw / 2, 828, tw / 2 + 24, 32, -.05, .3, 5.9); g.stroke(); g.restore(); }
      g.fillStyle = diff ? "#9c2c22" : "#1c1a16"; g.fillText(val, x, 838); x += Math.max(220, tw + 90);
    }
  });
}
function multiverse() {
  S.mode = "multi"; setChapter("multi"); setPlace("multi"); setHint(t(TXT.multiHint)); ambience("multi"); rain.visible = false; scene.fog.density = .055;
  for (const c of multiCards) { multiG.remove(c.mesh); c.mesh.material.map.dispose(); c.mesh.material.dispose(); } multiCards = [];
  const ans = S.result.answers, dist = u => D.QUESTIONS.reduce((d, Q) => d + ((u.a[Q.id] ?? null) !== (ans[Q.id] ?? null) ? 1 : 0), 0);
  const others = D.SAMPLES.map((u, i) => ({ n: i + 1, type: u.type, a: u.a })).sort((a, b) => dist(a) - dist(b)), you = { n: others.length + 1, type: S.result.type, a: ans };
  [you, ...others].forEach((u, i) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshBasicMaterial({ map: cardTex(u, ans, i === 0), transparent: true, side: THREE.DoubleSide, fog: false }));
    const z = -i * 3.2; mesh.position.set(Math.sin(i * 1.7) * (i ? 1.2 : 0), Math.cos(i * 1.3) * (i ? .35 : 0), z); mesh.rotation.set(0, Math.sin(i * 2.1) * (i ? .08 : 0), Math.sin(i) * (i ? .03 : 0));
    mesh.userData.id = i; multiG.add(mesh); multiCards.push({ mesh, z });
    const key = UIMG.has(`u-${u.a.q1}-${u.a.q2}`) ? `wash/u-${u.a.q1}-${u.a.q2}` : "wash/brief-objects";
    dotStill(key, 1200, 675).then(C => { if (!mesh.parent) return; const old = mesh.material.map; mesh.material.map = cardTex(u, ans, i === 0, C); mesh.material.needsUpdate = true; old.dispose(); }).catch(() => { });
  });
  multiMin = -(multiCards.length - 1) * 3.2 + 5.2; multiMax = 5.2; multiZ = 5.2;
  camTo(MULTI.clone().add(V(0, 0, multiZ)), MULTI.clone().add(V(0, 0, multiZ - 10)), true);
  const all = [you, ...others], count = o => all.filter(u => (u.a.q1 ?? null) === o).length, rows = [...D.QUESTIONS[0].options.map(o => [o.id, t(o.label)]), [null, t(D.UI.blank)]];
  const h = $("#multiHud"); h.hidden = false;
  h.innerHTML = `<h4>${fill(t(D.UI.census), { n: all.length })} ${t(D.QUESTIONS[0].ask)}</h4>${rows.map(([id, lab]) => { const c = count(id); return `<div class="crow"><span>${lab}</span><i style="width:${c / all.length * 100}%"></i><span>${c}</span></div>`; }).join("")}<p class="fine">${t(D.UI.multiHint)}</p><p class="fine">${t(D.UI.samplesNote)}</p>`;
  setAction([{ label: t(TXT.toEnd), cls: "red", fn: epilogue }]); fadeIn();
}
function updMulti() {
  if (S.mode !== "multi") return;
  /* when you stop scrolling, settle on the nearest page so it can be read */
  if (performance.now() - multiInput > 380 && multiCards.length) { const near = multiCards.reduce((b, c) => Math.abs(c.z + 5.2 - multiZ) < Math.abs(b.z + 5.2 - multiZ) ? c : b); multiZ += (near.z + 5.2 - multiZ) * .12; }
  camTo(MULTI.clone().add(V(0, 0, multiZ)), MULTI.clone().add(V(0, 0, multiZ - 10)), false, 2.6);
  for (const c of multiCards) {
    const d = rig.pos.z - MULTI.z - c.z;
    c.mesh.material.opacity = d < 1.6 ? Math.max(0, (d - .6) / 1) : d < 6.6 ? 1 : Math.max(.06, .3 - (d - 6.6) * .03);
    c.mesh.visible = c.mesh.material.opacity > .01; c.mesh.scale.setScalar(hovered === c.mesh.userData.id ? 1.03 : 1);
  }
}

/* ---------------- epilogue ---------------- */
function epilogue() {
  $("#multiHud").hidden = true; setAction([]); setHint("");
  fadeOut(() => { S.mode = "epilogue"; S.ep = 0; setChapter("end"); setPlace("gate"); rain.visible = true; ambience("gate"); scene.fog.density = .02; camTo(V(0, 6, 9), V(0, 7, -8), true); camTo(V(0, 5, 14), V(0, 8, -8), false, .2); fadeIn(); epLine(); });
}
function epLine() {
  const lines = [...t(D.UI.ep), D.UI.epOriginal, t(D.UI.robber)];
  say(t(TXT.narrator), "", lines[S.ep], `${S.ep + 1} / ${lines.length}`, () => {
    if (S.ep < lines.length - 1) { S.ep++; if (S.ep === 3) sfx("gong"); epLine(); }
    else { hideDialog(); setAction([{ label: t(TXT.restart), cls: "red", fn: () => location.reload() }, { label: t(TXT.toMulti), cls: "ghost", fn: () => fadeOut(() => multiverse()) }]); }
  });
}

/* ---------------- language ---------------- */
$("#lang").onclick = () => {
  lang = lang === "zh" ? "en" : "zh"; hud(); relabel();
  if (S.mode === "prologue") prologue(); else if (S.mode === "brief") renderBrief(); else if (S.mode === "hub") hub(); else if (S.mode === "visit") sayLine();
  else if (S.mode === "result") renderResult(); else if (S.mode === "multi") multiverse(); else if (S.mode === "epilogue") epLine();
  if (!$("#board").hidden) renderBoard();
  setPlace({ prologue: "gate", hub: "grove", visit: "grove", multi: "multi", epilogue: "gate" }[S.mode] || null);
};

/* ---------------- loop ---------------- */
let lastT = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; clock += dt; watchPerf(dt);
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const p = Math.min(1, tw.t / tw.dur); tw.fn(p); if (p >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
  updRain(dt);
  if (!still) {
    for (const o of [...gateMist, ...groveMist]) { o.m.position.x += o.v * dt; if (o.m.position.x > 30) o.m.position.x = -30; }
    if (fallLeaves) { const l = fallLeaves.geometry.attributes.position; for (let i = 0; i < l.count; i++) { let y = l.getY(i) - dt * (.5 + (i % 5) * .15); if (y < 0) y = 16; l.setY(i, y); l.setX(i, l.getX(i) + Math.sin(clock + i) * dt * .3); } l.needsUpdate = true; }
  }
  for (const id in lanterns) {
    const L = lanterns[id], hot = hovered === id && S.mode === "hub", target = Math.pow(progress(id), .8);
    L.reveal += (target - L.reveal) * Math.min(1, dt * 2.2); L.mat.uniforms.reveal.value = L.reveal;
    const lt = L.mat.uniforms.lift; lt.value += ((hot ? 1 : 0) - lt.value) * Math.min(1, dt * 8);
    if (L.labelBase) L.label.scale.copy(L.labelBase).multiplyScalar(hot ? 1.12 : 1);
    L.group.scale.setScalar(1 + lt.value * .04);
    const vOn = S.mode === "visit" && S.visit === id ? 1 : 0; L.veil.material.opacity += (vOn * .97 - L.veil.material.opacity) * Math.min(1, dt * 3); L.label.visible = S.mode !== "visit";
    if (L.cloud) { const u = L.cloud.material.uniforms; u.prog.value = .2 + L.reveal * .8; u.time.value = clock + L.phase; u.lift.value = lt.value; }
    if (L.mem) {
      /* gathers over ~2.5 s once the camera arrives; scatters faster on leaving */
      L.memProg += ((vOn ? 1 : 0) - L.memProg) * Math.min(1, dt * (vOn ? .7 : 2.2)); if (still) L.memProg = vOn;
      const u = L.mem.material.uniforms; u.prog.value = L.memProg; u.time.value = clock; u.opacity.value = .7 * Math.min(1, L.memProg * 2.5); L.mem.visible = L.memProg > .01;
    }
  }
  updMulti(); updCam(dt); updHover(); renderer.render(scene, camera); requestAnimationFrame(loop);
}

/* ---------------- boot ---------------- */
async function boot() {
  hud(); gateG = buildGate(); groveG = buildGrove(); multiG = new THREE.Group(); multiG.position.copy(MULTI); scene.add(multiG);
  const dust = new THREE.BufferGeometry(), dp = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) dp.set([(Math.random() - .5) * 30, (Math.random() - .5) * 18, -60 + Math.random() * 75], i * 3);
  dust.setAttribute("position", new THREE.BufferAttribute(dp, 3)); multiG.add(new THREE.Points(dust, new THREE.PointsMaterial({ size: .06, color: 0x1c1a16, transparent: true, opacity: .5 })));
  camTo(V(0, 4, 28), V(0, 9, -6), true); rain.visible = true;
  requestAnimationFrame(loop);
  try { await Promise.race([Promise.all(['400 40px "Ma Shan Zheng"', '700 40px "Shippori Mincho"', '600 40px "Noto Serif SC"', '400 40px "Yuji Syuku"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3000))]); } catch (e) { }
  relabel(); fadeIn();
  ["ink/scene-woodcutter", "ink/scene-bandit", "ink/scene-wife", "ink/scene-dead", "ink/scene-priest", "ink/scene-policeman", "ink/scene-mother"].forEach(tex);
  $("#t-loading").hidden = true; const st = $("#start"); st.hidden = false;
  st.onclick = () => { initAudio(); D.BRIEF.forEach(p => dotSource(`wash/${p.img}`).catch(() => { })); if (AC.state === "suspended") AC.resume(); $("#title").classList.add("gone"); setTimeout(() => $("#title").remove(), 1200); prologue(); };
}
window.__wv = { S, lanterns, camera, hub: () => hub(), toGrove: () => toGrove(), brief: n => { S.mode = "brief"; S.brief = n; renderBrief(); }, finish: () => finish(), multiverse: () => multiverse(), visit: id => visit(id), leave: () => leave(), truth: () => truth(), openBoard: m => openBoard(m) };
boot();
