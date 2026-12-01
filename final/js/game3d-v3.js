/* Whose Voice? — three.js version. Text and rules live in data.js (window.WV). */
import * as THREE from "three";

const D = window.WV, $ = s => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLIP_RE = /\{(\w+):([^}]+)\}/g;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------------- state and text ---------------- */
let lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
const S = { mode: "title", pocket: [], opened: [], answers: {}, q: 0, visit: null, line: 0, pro: 0, ep: 0, result: null };
const t = o => (o && typeof o === "object" && (lang in o)) ? o[lang] : o;
const fill = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => m[k] ?? "");
const SLIPS = {};
function indexSlips(src, byLang) {
  for (const L of ["zh", "en"]) for (const line of byLang[L]) for (const m of line.matchAll(SLIP_RE)) {
    SLIPS[m[1]] = SLIPS[m[1]] || { src, text: {} }; SLIPS[m[1]].text[L] = m[2];
  }
}
indexSlips("frame", D.PROLOGUE);
for (const k in D.STATEMENTS) indexSlips(k, D.STATEMENTS[k]);
const has = id => S.pocket.includes(id);
const PLACE = {
  gate: { zh: ["羅生門", "罗生门 · 黄昏 · 雨"], en: ["Rashōmon", "The city gate · dusk · rain"] },
  grove: { zh: ["藪の中", "竹林 · 山科驿道旁"], en: ["In a Grove", "Off the Yamashina road"] },
  cedar: { zh: ["杉の根", "杉树根下"], en: ["The cedar", "At the foot of the cedar"] },
  multi: { zh: ["多元宇宙", "所有人的那一晚"], en: ["The Multiverse", "Everyone's version of that night"] }
};
const TXT = {
  loading: { zh: "载入中", en: "loading" }, start: { zh: "进入", en: "Enter" },
  hubHint: { zh: "拖动鼠标环顾四周 · 点一盏灯笼，听那个人说话", en: "Drag to look around · Click a lantern to hear what that person said" },
  visitMeta: { zh: "点击继续 · 点金色的词把它捡起来", en: "Click to continue · Click a gold word to pick it up" },
  leave: { zh: "回到竹林", en: "Back to the grove" },
  piece: { zh: "拼出真相", en: "Piece together the truth" },
  sound: { zh: ["声音 开", "声音 关"], en: ["Sound on", "Sound off"] },
  multiHint: { zh: "滚动或拖动，穿过一层层宇宙 · 点一页走近它", en: "Scroll or drag to pass through the universes · Click a page to go closer" },
  toMulti: { zh: "走进平行宇宙", en: "Step into the multiverse" },
  toEnd: { zh: "回到罗生门", en: "Back to the gate" },
  again: { zh: "再拼一次", en: "Piece it together again" },
  restart: { zh: "从头再来", en: "Start over" },
  you: { zh: "你的宇宙", en: "Your universe" },
  gateName: { zh: "罗生门", en: "Rashōmon" },
  narrator: { zh: "你", en: "You" }
};

/* ---------------- renderer ---------------- */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b09);
scene.fog = new THREE.FogExp2(0x0b1310, 0.035);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

const GATE = V(0, 0, 0), GROVE = V(300, 0, 0), MULTI = V(-300, 0, 0);
const loader = new THREE.TextureLoader();
const texCache = {};
function tex(key) {
  if (!texCache[key]) { const tx = loader.load(`img/${key}.webp`); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; texCache[key] = tx; }
  return texCache[key];
}
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const glowTex = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, "rgba(255,220,150,1)"); r.addColorStop(.25, "rgba(255,190,110,.55)"); r.addColorStop(1, "rgba(255,170,80,0)");
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});

/* ---------------- tweens ---------------- */
const tweens = [];
const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
function tween(dur, fn, done) { if (still) { fn(1); done && done(); return; } tweens.push({ t: 0, dur, fn, done }); }

/* ---------------- the gate (Rashōmon) ---------------- */
function buildGate() {
  const g = new THREE.Group(); g.position.copy(GATE);
  const M = (color, rough = .8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  const wet = M(0x121a17, .22, .25), stone = M(0x4a524c, .9), red = M(0x8a2c22, .7), wood = M(0x2b211b, .9), roof = M(0x1b2422, .65);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
  add(new THREE.PlaneGeometry(400, 400), wet, 0, 0, 0, -Math.PI / 2);
  for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(20, .36, 1.1), stone, 0, .18 + i * .36, 5.5 - i * 1.0);
  add(new THREE.BoxGeometry(24, .4, 11), stone, 0, 2.55, -5.6);
  for (const x of [-8.4, -2.9, 2.9, 8.4]) for (const z of [-1.2, -9.8]) add(new THREE.CylinderGeometry(.48, .55, 10.4, 14), red, x, 7.95, z);
  for (const z of [-1.2, -9.8]) add(new THREE.BoxGeometry(19.5, .8, .8), red, 0, 12.6, z);
  for (const x of [-8.4, 8.4]) add(new THREE.BoxGeometry(.8, .8, 9.4), red, x, 12.6, -5.5);
  add(new THREE.BoxGeometry(26, .5, 14), roof, 0, 13.3, -5.5);
  add(new THREE.BoxGeometry(27, .35, 8.4), roof, 0, 13.9, 0.9, -.34);
  add(new THREE.BoxGeometry(27, .35, 8.4), roof, 0, 13.9, -11.9, .34);
  add(new THREE.BoxGeometry(17, 4.2, 8), wood, 0, 15.6, -5.5);
  for (const x of [-5.2, 0, 5.2]) {
    add(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshBasicMaterial({ color: x === 0 ? 0xffb15a : 0x5b3a1c }), x, 15.8, -1.48);
  }
  add(new THREE.BoxGeometry(20, .45, 10.5), roof, 0, 17.9, -5.5);
  add(new THREE.BoxGeometry(21, .3, 6.6), roof, 0, 18.5, -0.6, -.42);
  add(new THREE.BoxGeometry(21, .3, 6.6), roof, 0, 18.5, -10.4, .42);
  add(new THREE.BoxGeometry(21.5, .5, .5), roof, 0, 19.9, -5.5);
  const torch = new THREE.PointLight(0xffa24a, 60, 28, 2); torch.position.set(0, 15.8, 0); g.add(torch);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0, 15.8, -1.2); glow.scale.set(7, 5, 1); g.add(glow);
  /* walls either side, fading into the dark */
  for (const x of [-30, 30]) add(new THREE.BoxGeometry(36, 5, 1.2), M(0x3b3e37, .95), x, 2.5, -5.5);
  const hemi = new THREE.HemisphereLight(0x7393a0, 0x141c18, 1.7); g.add(hemi);
  const moon = new THREE.DirectionalLight(0xb4c8e8, 2.2); moon.position.set(-18, 30, 25); moon.target.position.set(0, 0, -5); g.add(moon, moon.target);
  scene.add(g); return g;
}

/* ---------------- rain ---------------- */
const RAIN_N = 2600, rainPos = new Float32Array(RAIN_N * 6), rainSpd = new Float32Array(RAIN_N);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xaec3bd, transparent: true, opacity: .32 }));
for (let i = 0; i < RAIN_N; i++) {
  const x = (Math.random() - .5) * 60, y = Math.random() * 26, z = (Math.random() - .5) * 50 + 4;
  rainPos.set([x, y, z, x - .05, y - .9, z], i * 6); rainSpd[i] = 20 + Math.random() * 12;
}
scene.add(rain);
function updRain(dt) {
  if (!rain.visible) return;
  for (let i = 0; i < RAIN_N; i++) {
    const o = i * 6; let y = rainPos[o + 1] - rainSpd[i] * dt;
    if (y < 0) { y += 26; const x = (Math.random() - .5) * 60, z = (Math.random() - .5) * 50 + 4; rainPos[o] = x; rainPos[o + 2] = z; rainPos[o + 3] = x - .05; rainPos[o + 5] = z; }
    rainPos[o + 1] = y; rainPos[o + 4] = y - .9;
  }
  rainGeo.attributes.position.needsUpdate = true;
}

/* ---------------- the grove ---------------- */
const lanterns = {}; let fireflies, fallLeaves, flyBase;
const LPOS = { woodcutter: [-8.6, 3.6], priest: [-11.2, -2.6], policeman: [9.2, 4.2], mother: [11.6, -2.2], bandit: [-4.3, 0.8], wife: [4.6, 0.6], dead: [0.9, -2.0] };
function buildGrove() {
  const g = new THREE.Group(); g.position.copy(GROVE);
  const litter = canvasTex(512, 512, (c, w) => {
    c.fillStyle = "#1a2619"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 2400; i++) {
      c.save(); c.translate(Math.random() * w, Math.random() * w); c.rotate(Math.random() * 6.3);
      const k = Math.random(); c.fillStyle = k < .5 ? `rgba(${90 + k * 80},${100 + k * 40},${50},.5)` : `rgba(${50},${70 + k * 30},${40},.6)`;
      c.beginPath(); c.ellipse(0, 0, 6 + Math.random() * 10, 1.5 + Math.random() * 2, 0, 0, 6.3); c.fill(); c.restore();
    }
  });
  litter.wrapS = litter.wrapT = THREE.RepeatWrapping; litter.repeat.set(16, 16);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshStandardMaterial({ map: litter, roughness: .95 }));
  ground.rotation.x = -Math.PI / 2; g.add(ground);

  /* bamboo: instanced stalks with darker nodes */
  const N = 760, stalkGeo = new THREE.CylinderGeometry(.12, .15, 18, 7), nodeGeo = new THREE.CylinderGeometry(.165, .165, .09, 7);
  const stalks = new THREE.InstancedMesh(stalkGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .55 }), N);
  const nodes = new THREE.InstancedMesh(nodeGeo, new THREE.MeshStandardMaterial({ color: 0x1f2c1d, roughness: .7 }), N * 6);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  let placed = 0, tries = 0;
  while (placed < N && tries < 20000) {
    tries++;
    const x = (Math.random() - .5) * 100, z = -60 + Math.random() * 78;
    if ((x * x) / (14 * 14) + ((z - 1) ** 2) / (8.5 * 8.5) < 1) continue;
    if (z > 7 && Math.abs(x) < 7) continue;
    if (Object.values(LPOS).some(([lx, lz]) => (x - lx) ** 2 + (z - lz) ** 2 < 4)) continue;
    const h = 16 + Math.random() * 6, lean = (Math.random() - .5) * .08;
    e.set(lean, 0, (Math.random() - .5) * .08); q.setFromEuler(e);
    m4.compose(V(x, h / 2 - 1, z), q, V(1, h / 18, 1)); stalks.setMatrixAt(placed, m4);
    col.setHSL(.27 + Math.random() * .07, .32 + Math.random() * .25, .16 + Math.random() * .16); stalks.setColorAt(placed, col);
    for (let k = 0; k < 6; k++) { m4.compose(V(x + lean * 0, 1.2 + k * 2.7, z), q, V(1, 1, 1)); nodes.setMatrixAt(placed * 6 + k, m4); }
    placed++;
  }
  stalks.count = placed; nodes.count = placed * 6; g.add(stalks, nodes);

  /* the cedar, the rope and the comb */
  const bark = new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: .95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.5, 26, 12), bark); trunk.position.set(0, 12, -5.2); g.add(trunk);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(.5, 2.6, 6), bark); const a = i / 5 * 6.28; r.position.set(Math.cos(a) * 1.3, .35, -5.2 + Math.sin(a) * 1.3); r.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); g.add(r); }
  const straw = new THREE.MeshStandardMaterial({ color: 0xcdb98a, roughness: .9 });
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(.36 - i * .07, .05, 8, 28), straw); c.rotation.x = -Math.PI / 2; c.position.set(-1.6, .06 + i * .06, -3.6); g.add(c); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.4, 6), straw); tail.rotation.set(Math.PI / 2, 0, .9); tail.position.set(-1.0, .06, -3.1); g.add(tail);
  const comb = new THREE.Mesh(new THREE.BoxGeometry(.55, .07, .26), new THREE.MeshStandardMaterial({ color: 0x8c3b1e, roughness: .35, metalness: .1 })); comb.position.set(1.1, .05, -3.4); comb.rotation.y = .5; g.add(comb);

  /* light */
  g.add(new THREE.HemisphereLight(0x557571, 0x0c130e, .95));
  const moon = new THREE.DirectionalLight(0xbcd2ff, 1.25); moon.position.set(-25, 40, 18); moon.target.position.set(0, 0, -4); g.add(moon, moon.target);
  const shaft = new THREE.SpotLight(0xd8e6ff, 120, 40, .32, .7, 1.6); shaft.position.set(-2, 26, -2); shaft.target.position.set(0, 0, -3.6); g.add(shaft, shaft.target);

  /* fireflies and falling leaves */
  const FN = 150, fp = new Float32Array(FN * 3); flyBase = [];
  for (let i = 0; i < FN; i++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 22; const p = [Math.cos(a) * r, .4 + Math.random() * 4.5, Math.sin(a) * r * .7 - 2]; flyBase.push(p); fp.set(p, i * 3); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  fireflies = new THREE.Points(fg, new THREE.PointsMaterial({ map: glowTex, size: .32, color: 0xffd27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(fireflies);
  const leafTex = canvasTex(64, 64, (c) => { c.translate(32, 32); c.rotate(.6); c.fillStyle = "rgba(196,178,112,.95)"; c.beginPath(); c.ellipse(0, 0, 26, 6, 0, 0, 6.3); c.fill(); });
  const LN = 160, lp = new Float32Array(LN * 3);
  for (let i = 0; i < LN; i++) lp.set([(Math.random() - .5) * 50, Math.random() * 16, -30 + Math.random() * 40], i * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  fallLeaves = new THREE.Points(lg, new THREE.PointsMaterial({ map: leafTex, size: .35, transparent: true, depthWrite: false, opacity: .85 }));
  g.add(fallLeaves);

  /* lanterns: one per voice */
  for (const id in LPOS) {
    const sp = D.SPEAKERS[id], party = sp.group === "party", [x, z] = LPOS[id];
    const L = new THREE.Group(); L.position.set(x, 0, z);
    const dark = new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: .8 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1.7, 6), dark); pole.position.y = .85; L.add(pole);
    const tint = new THREE.Color(sp.color).lerp(new THREE.Color(0xffb35a), .55);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf6e7c6, emissive: tint, emissiveIntensity: 1.3, roughness: .6 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(party ? .36 : .3, party ? .36 : .3, party ? .9 : .75, 18), bodyMat); body.position.y = 2.1; L.add(body);
    for (const dy of [-.5, .5]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .1, 12), dark); cap.position.y = 2.1 + dy * (party ? .95 : .8); L.add(cap); }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: tint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
    glow.position.y = 2.1; glow.scale.setScalar(party ? 3.6 : 2.8); L.add(glow);
    if (party) { const pl = new THREE.PointLight(tint, 14, 9, 2); pl.position.y = 2.1; L.add(pl); }
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
    label.position.y = party ? 3.25 : 3.0; L.add(label);
    body.userData.id = glow.userData.id = label.userData.id = id;
    g.add(L);
    lanterns[id] = { group: L, body, bodyMat, glow, label, party, base: glow.scale.x, phase: Math.random() * 6 };
  }
  scene.add(g); return g;
}
function labelTex(text, party) {
  const fam = lang === "zh" ? "Noto Serif SC" : "Shippori Mincho", px = party ? 76 : 60;
  const c = document.createElement("canvas"), g = c.getContext("2d");
  g.font = `700 ${px}px "${fam}"`; const w = Math.ceil(g.measureText(text).width) + 60;
  c.width = w; c.height = px + 50; g.font = `700 ${px}px "${fam}"`; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 18; g.fillStyle = party ? "#f3d996" : "#e6dcc0"; g.fillText(text, w / 2, c.height / 2);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return { tx, aspect: w / c.height };
}
function relabel() {
  for (const id in lanterns) {
    const L = lanterns[id], { tx, aspect } = labelTex(t(D.SPEAKERS[id].name), L.party);
    if (L.label.material.map) L.label.material.map.dispose();
    L.label.material.map = tx; L.label.material.needsUpdate = true;
    const h = L.party ? .62 : .48; L.label.scale.set(h * aspect, h, 1); L.labelBase = L.label.scale.clone();
  }
}

/* ---------------- the painted scroll that unrolls in a scene ---------------- */
let scrollObj = null;
function showScroll(key, at) {
  hideScroll(true);
  const g = new THREE.Group(); g.position.copy(at);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.45), new THREE.MeshStandardMaterial({ color: 0xe9dcbc, roughness: .9 }));
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.87), new THREE.MeshBasicMaterial({ map: tex(key), toneMapped: false, fog: false }));
  pic.position.z = .01; paper.add(pic);
  const sheet = new THREE.Group(); sheet.add(paper); sheet.scale.y = .02; g.add(sheet);
  const rodMat = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: .6 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 6, 10), rodMat); top.rotation.z = Math.PI / 2; g.add(top);
  const bot = top.clone(); g.add(bot);
  scene.add(g); scrollObj = { g, sheet, top, bot };
  tween(1.1, p => { const k = ease(p); sheet.scale.y = .02 + .98 * k; top.position.y = 1.75 * k; bot.position.y = -1.75 * k; });
}
function hideScroll(instant) {
  if (!scrollObj) return; const s = scrollObj; scrollObj = null;
  if (instant) { scene.remove(s.g); return; }
  tween(.6, p => { const k = 1 - ease(p); s.sheet.scale.y = .02 + .98 * k; s.top.position.y = 1.75 * k; s.bot.position.y = -1.75 * k; }, () => scene.remove(s.g));
}

/* ---------------- camera rig ---------------- */
const rig = { pos: V(0, 2, 20), look: V(0, 6, -5), tPos: V(0, 2, 20), tLook: V(0, 6, -5), yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, dragYaw: 0, dragPitch: 0, speed: 1.6 };
function camTo(pos, look, instant, speed = 1.6) { rig.tPos.copy(pos); rig.tLook.copy(look); rig.speed = speed; if (instant) { rig.pos.copy(pos); rig.look.copy(look); } }
let clock = 0;
function updCam(dt) {
  const k = 1 - Math.exp(-dt * rig.speed);
  rig.pos.lerp(rig.tPos, k); rig.look.lerp(rig.tLook, k);
  rig.yaw += (rig.tYaw - rig.yaw) * (1 - Math.exp(-dt * 4)); rig.pitch += (rig.tPitch - rig.pitch) * (1 - Math.exp(-dt * 4));
  const breath = still ? 0 : Math.sin(clock * .7) * .05;
  camera.position.set(rig.pos.x, rig.pos.y + breath, rig.pos.z);
  const d = rig.look.clone().sub(rig.pos); d.applyAxisAngle(V(0, 1, 0), rig.yaw); d.y += rig.pitch * d.length();
  camera.lookAt(camera.position.clone().add(d));
}

/* ---------------- pointer: look around, hover, click ---------------- */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let drag = null, hovered = null;
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, yaw: rig.dragYaw, pitch: rig.dragPitch, moved: 0 }; });
addEventListener("pointerup", e => {
  if (drag && drag.moved < 6 && e.target === canvas) { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); updHover(); click(); }
  drag = null;
});
addEventListener("pointermove", e => {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const look = S.mode === "hub" || S.mode === "prologue" || S.mode === "epilogue";
  if (drag) {
    drag.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
    if (look) { rig.dragYaw = Math.max(-.75, Math.min(.75, drag.yaw - (e.clientX - drag.x) * .004)); rig.dragPitch = Math.max(-.25, Math.min(.3, drag.pitch + (e.clientY - drag.y) * .003)); }
    if (S.mode === "multi") { multiZ = Math.max(multiMin, Math.min(multiMax, multiZ + (e.movementY || 0) * .03)); }
  }
  if (look) { rig.tYaw = rig.dragYaw - mouse.x * .06; rig.tPitch = rig.dragPitch + mouse.y * .03; } else { rig.tYaw = rig.tPitch = 0; }
});
addEventListener("wheel", e => { if (S.mode === "multi") multiZ = Math.max(multiMin, Math.min(multiMax, multiZ - e.deltaY * .012)); }, { passive: true });
function pickTargets() {
  if (S.mode === "hub") return Object.values(lanterns).flatMap(L => [L.body, L.glow, L.label]);
  if (S.mode === "multi") return multiCards.map(c => c.mesh);
  return [];
}
function updHover() {
  const targets = pickTargets(); let id = null;
  if (targets.length) { ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(targets, false)[0]; if (hit) id = hit.object.userData.id ?? null; }
  if (id !== hovered) { hovered = id; canvas.style.cursor = id != null ? "pointer" : (S.mode === "hub" ? "grab" : "default"); if (id != null && S.mode === "hub") sfx("hover"); }
}
function click() {
  if (S.mode === "hub" && hovered && lanterns[hovered]) visit(hovered);
  else if (S.mode === "multi" && hovered != null) { const c = multiCards.find(c => c.mesh.userData.id === hovered); if (c) multiZ = c.z + 3.2; }
}

/* ---------------- sound (all synthesized) ---------------- */
let AC = null, master, rainG, windG, muted = false, crickets = null;
function initAudio() {
  if (AC) return; AC = new (window.AudioContext || window.webkitAudioContext)();
  master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
  const buf = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), d = buf.getChannelData(0); let b = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = w * .4 + b * 3.2; }
  const loop = () => { const s = AC.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
  const r = loop(), bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = .35;
  rainG = AC.createGain(); rainG.gain.value = 0; r.connect(bp); bp.connect(rainG); rainG.connect(master);
  const w = loop(), lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
  windG = AC.createGain(); windG.gain.value = 0; w.connect(lp); lp.connect(windG); windG.connect(master);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .07; lg.gain.value = .06; lfo.connect(lg); lg.connect(windG.gain); lfo.start();
}
function ambience(kind) {
  if (!AC) return; const now = AC.currentTime;
  rainG.gain.setTargetAtTime(kind === "gate" ? .3 : 0, now, .8);
  windG.gain.setTargetAtTime(kind === "grove" ? .16 : kind === "multi" ? .07 : .02, now, .8);
  clearInterval(crickets); crickets = null;
  if (kind === "grove") crickets = setInterval(() => { if (Math.random() < .55) sfx("cricket"); }, 900);
}
function sfx(kind) {
  if (!AC || muted) return; const now = AC.currentTime, g = AC.createGain(); g.connect(master);
  if (kind === "tick") {
    const o = AC.createOscillator(); o.type = "triangle"; o.frequency.value = 1800 + Math.random() * 400;
    g.gain.setValueAtTime(.025, now); g.gain.exponentialRampToValueAtTime(.0001, now + .03); o.connect(g); o.start(now); o.stop(now + .04);
  } else if (kind === "pick") {
    for (const [f, dt] of [[660, 0], [990, .08]]) { const o = AC.createOscillator(); o.type = "sine"; o.frequency.value = f; const gg = AC.createGain(); gg.gain.setValueAtTime(.0001, now + dt); gg.gain.exponentialRampToValueAtTime(.12, now + dt + .01); gg.gain.exponentialRampToValueAtTime(.0001, now + dt + .35); o.connect(gg); gg.connect(master); o.start(now + dt); o.stop(now + dt + .4); }
  } else if (kind === "hover") {
    const o = AC.createOscillator(); o.type = "sine"; o.frequency.value = 520; g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.05, now + .02); g.gain.exponentialRampToValueAtTime(.0001, now + .25); o.connect(g); o.start(now); o.stop(now + .3);
  } else if (kind === "page") {
    const o = AC.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(90, now + .25);
    const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; g.gain.setValueAtTime(.05, now); g.gain.exponentialRampToValueAtTime(.0001, now + .3); o.connect(f); f.connect(g); o.start(now); o.stop(now + .32);
  } else if (kind === "gong") {
    for (const f of [110, 165, 221]) { const o = AC.createOscillator(); o.type = "sine"; o.frequency.value = f; const gg = AC.createGain(); gg.gain.setValueAtTime(.0001, now); gg.gain.exponentialRampToValueAtTime(.14, now + .02); gg.gain.exponentialRampToValueAtTime(.0001, now + 3.5); o.connect(gg); gg.connect(master); o.start(now); o.stop(now + 3.6); }
  } else if (kind === "cricket") {
    const o = AC.createOscillator(); o.type = "sine"; o.frequency.value = 4200 + Math.random() * 500;
    for (let i = 0; i < 3; i++) { g.gain.setValueAtTime(.0001, now + i * .07); g.gain.linearRampToValueAtTime(.012, now + i * .07 + .02); g.gain.linearRampToValueAtTime(.0001, now + i * .07 + .05); }
    o.connect(g); o.start(now); o.stop(now + .25);
  }
}
$("#sound").onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : .9; hudText(); };

/* ---------------- HUD ---------------- */
function hudText() {
  document.body.classList.toggle("zh", lang === "zh"); document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  $("#lang").textContent = lang === "zh" ? "EN" : "中文";
  $("#sound").textContent = t(TXT.sound)[muted ? 1 : 0];
  $("#logo").textContent = t(D.UI.title);
  $("#credit").textContent = t(D.UI.credit);
  if ($("#t-loading")) $("#t-loading").textContent = t(TXT.loading);
  if ($("#start")) $("#start").textContent = t(TXT.start);
}
function setPlace(k) { const p = k && t(PLACE[k]); $("#place").innerHTML = p ? `<small>${p[1]}</small><b>${p[0]}</b>` : ""; }
function setHint(s) { $("#hint").textContent = s || ""; }
function setAction(btns, up) {
  const box = $("#action"); box.innerHTML = ""; box.classList.toggle("up", !!up);
  for (const b of btns) { const e = document.createElement("button"); e.className = "gbtn" + (b.ghost ? " ghost" : ""); e.type = "button"; e.textContent = b.label; e.onclick = b.fn; if (b.disabled) e.disabled = true; box.append(e); }
}
function fadeOut(cb) { const f = $("#fade"); f.classList.remove("clear"); setTimeout(cb, still ? 0 : 900); }
function fadeIn() { $("#fade").classList.add("clear"); }

/* ---------------- pocket ---------------- */
function drawPocket(fresh) {
  $("#pocketN").textContent = S.pocket.length;
  const box = $("#slips"); box.innerHTML = "";
  S.pocket.forEach((id, i) => {
    const s = SLIPS[id], sp = D.SPEAKERS[s.src], c = document.createElement("span");
    c.className = "ofuda"; c.style.setProperty("--c", sp.color); c.style.setProperty("--r", ((i * 37 % 11) / 3 - 1.8).toFixed(1) + "deg");
    c.innerHTML = `${s.text[lang]}<small>${t(sp.name)}</small>`; box.append(c);
  });
  if (fresh) { const p = $("#pouch"); p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); }
}
$("#pouch").onclick = () => { const s = $("#slips"); s.hidden = !s.hidden; };
function pick(btn) {
  const id = btn.dataset.id; if (has(id)) return;
  S.pocket.push(id); btn.classList.add("got"); sfx("pick");
  const from = btn.getBoundingClientRect(), to = $("#pouch").getBoundingClientRect(), f = document.createElement("div");
  f.className = "flyer"; f.textContent = btn.textContent; document.body.append(f); f.style.left = from.left + "px"; f.style.top = from.top + "px";
  if (!still) f.animate([{ transform: "translate(0,0) scale(1.15) rotate(0)" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top - 30}px) scale(1) rotate(-8deg)`, offset: .7 }, { transform: `translate(${to.left - from.left}px,${to.top - from.top + 10}px) scale(.3) rotate(-14deg)`, opacity: .2 }], { duration: 800, easing: "cubic-bezier(.4,0,.2,1)" });
  setTimeout(() => { f.remove(); drawPocket(true); }, still ? 0 : 790);
}

/* ---------------- dialogue box with typewriter ---------------- */
let typing = null, onNext = null;
function say(plate, sub, line, meta, next) {
  const d = $("#dialog"); d.hidden = false;
  $("#plate").innerHTML = `${plate}${sub ? `<small>${sub}</small>` : ""}`;
  $("#meta").textContent = meta || ""; $("#more").style.visibility = "hidden";
  const txt = $("#txt"); txt.innerHTML = "";
  const chars = []; let last = 0;
  const addText = (s, parent) => { for (const ch of s) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; parent.append(c); chars.push(c); } };
  for (const m of line.matchAll(SLIP_RE)) {
    addText(line.slice(last, m.index), txt);
    const b = document.createElement("button"); b.type = "button"; b.className = "grab" + (has(m[1]) ? " got" : ""); b.dataset.id = m[1];
    b.onclick = ev => { ev.stopPropagation(); pick(b); }; addText(m[2], b); txt.append(b); last = m.index + m[0].length;
  }
  addText(line.slice(last), txt);
  clearInterval(typing); let i = 0;
  const finish = () => { clearInterval(typing); typing = null; chars.forEach(c => c.classList.add("on")); $("#more").style.visibility = "visible"; };
  if (still) finish();
  else typing = setInterval(() => { if (i >= chars.length) return finish(); chars[i++].classList.add("on"); if (i % 3 === 0) sfx("tick"); }, lang === "zh" ? 45 : 22);
  onNext = () => { if (typing) { finish(); return; } next && next(); };
}
$("#dialog").addEventListener("click", () => onNext && onNext());
addEventListener("keydown", e => {
  if ((e.key === " " || e.key === "Enter") && !$("#dialog").hidden && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); onNext && onNext(); }
  if (e.key === "Escape" && S.mode === "visit") leave();
});
function hideDialog() { $("#dialog").hidden = true; onNext = null; clearInterval(typing); typing = null; }

/* ---------------- flow ---------------- */
let gateG, groveG, multiG;
function prologue() {
  S.mode = "prologue"; setPlace("gate"); setHint(""); rain.visible = true; rain.position.copy(GATE); ambience("gate");
  scene.fog.density = .02; scene.fog.color.set(0x0e1714);
  camTo(V(0, 1.8, 17 - S.pro * 1.6), V(0, 7.5, -6), false, .5);
  const lines = t(D.PROLOGUE);
  say(t(TXT.gateName), "1915", lines[S.pro], `${S.pro + 1} / ${lines.length}`, () => { if (S.pro < lines.length - 1) { S.pro++; prologue(); } else toGrove(); });
}
function toGrove() {
  hideDialog(); camTo(V(0, 8, -1), V(0, 15.8, -2), false, .9); sfx("gong");
  setTimeout(() => fadeOut(() => {
    rain.visible = false; scene.fog.density = .045; scene.fog.color.set(0x0a1410);
    camTo(GROVE.clone().add(V(0, 3.4, 18)), GROVE.clone().add(V(0, 1.8, -2)), true);
    camTo(GROVE.clone().add(V(0, 2.7, 13.5)), GROVE.clone().add(V(0, 1.9, -2)), false, .6);
    hub(); fadeIn(); $("#logo").classList.add("on"); $("#pocketBox").hidden = false;
  }), still ? 0 : 1400);
}
function hubPose() { return [GROVE.clone().add(V(0, 2.7, 13.5)), GROVE.clone().add(V(0, 1.9, -2))]; }
function hub() {
  S.mode = "hub"; S.visit = null; hideDialog(); $("#scroll").hidden = true; ambience("grove"); setPlace("grove"); setHint(t(TXT.hubHint));
  const [p, l] = hubPose(); camTo(p, l, false, 1.1);
  for (const id in lanterns) { const L = lanterns[id]; L.group.visible = true; L.seen = S.opened.includes(id); }
  setAction([{ label: `${t(TXT.piece)} · ${S.opened.length}/7`, fn: () => { S.q = 0; caseMode(); } }]);
  canvas.style.cursor = "grab";
}
function visit(id) {
  S.mode = "visit"; S.visit = id; S.line = 0; if (!S.opened.includes(id)) S.opened.push(id);
  setHint(""); setAction([{ label: t(TXT.leave), ghost: true, fn: leave }], true); sfx("page");
  const L = lanterns[id], wp = L.group.getWorldPosition(V(0, 0, 0));
  rig.dragYaw = rig.dragPitch = rig.tYaw = rig.tPitch = 0;
  camTo(wp.clone().add(V(0, 2.5, 5.6)), wp.clone().add(V(0, 2.75, 0)), false, 1.4);
  tween(.5, p => L.group.scale.setScalar(1 - p * .999), () => { L.group.visible = false; L.group.scale.setScalar(1); });
  setTimeout(() => showScroll(D.SPEAKERS[id].img, wp.clone().add(V(0, 3.05, .2))), still ? 0 : 450);
  setTimeout(() => sayLine(), still ? 0 : 1300);
}
function sayLine() {
  if (S.mode !== "visit") return;
  const id = S.visit, sp = D.SPEAKERS[id], lines = t(D.STATEMENTS[id]);
  say(t(sp.name), t(sp.title).split(/ · |，|, /).slice(-1)[0], lines[S.line], `${S.line + 1} / ${lines.length} · ${t(TXT.visitMeta)}`,
    () => { if (S.line < lines.length - 1) { S.line++; sayLine(); } else leave(); });
}
function leave() { hideDialog(); hideScroll(); if (S.visit) lanterns[S.visit].seen = true; hub(); }

/* ---------------- piecing the truth together ---------------- */
const unlocked = o => o.unlock.some(has);
function caseMode() {
  S.mode = "case"; hideDialog(); setPlace("cedar"); setHint(""); setAction([]); ambience("grove");
  camTo(GROVE.clone().add(V(.4, 2.1, 2.6)), GROVE.clone().add(V(0, .4, -3.6)), false, 1.1);
  renderQuestion();
}
function renderQuestion() {
  const Q = D.QUESTIONS[S.q], cur = S.answers[Q.id], box = $("#scroll"); box.hidden = false;
  box.innerHTML = `<div class="qn">${fill(t(D.UI.qOf), { n: S.q + 1 })}</div><div class="qq">${t(Q.ask)}</div><div class="opts" id="opts"></div>
    <div class="row"><span><button class="sbtn ghost" id="qprev" type="button" ${S.q === 0 ? "disabled" : ""}>${t(D.UI.prev)}</button>
    <button class="sbtn ghost" id="qgrove" type="button">${t(TXT.leave)}</button></span>
    <button class="sbtn" id="qnext" type="button">${S.q === 7 ? t(D.UI.handIn) : t(D.UI.next)}</button></div>`;
  const opts = $("#opts");
  Q.options.forEach((o, i) => {
    const open = unlocked(o), b = document.createElement("button"); b.type = "button"; b.style.animationDelay = i * 60 + "ms";
    b.className = "tali" + (open ? "" : " locked") + (cur === o.id ? " sel" : "");
    if (open) {
      const who = SLIPS[o.unlock.find(has)].src, sp = D.SPEAKERS[who];
      b.style.setProperty("--c", sp.color);
      b.innerHTML = `<span class="seal">${t(sp.name).replace(/^The /, "").slice(0, 1)}</span>${t(o.label)}<small>${t(sp.name)}</small>`;
      b.onclick = () => choose(Q.id, o.id);
    } else { b.innerHTML = `· · ·<small>${t(D.UI.notHeard)}</small>`; b.disabled = true; }
    opts.append(b);
  });
  const bl = document.createElement("button"); bl.type = "button"; bl.className = "tali blank" + (cur === null ? " sel" : ""); bl.style.animationDelay = Q.options.length * 60 + "ms";
  bl.innerHTML = `${t(D.UI.blank)}<small>—</small>`; bl.onclick = () => choose(Q.id, null); opts.append(bl);
  $("#qprev").onclick = () => { S.q--; sfx("page"); renderQuestion(); };
  $("#qgrove").onclick = () => { $("#scroll").hidden = true; hub(); };
  $("#qnext").onclick = () => { if (!(Q.id in S.answers)) S.answers[Q.id] = null; sfx("page"); if (S.q === 7) finish(); else { S.q++; renderQuestion(); } };
}
function choose(q, o) { S.answers[q] = o; sfx("pick"); setTimeout(() => { if (S.q === 7) renderQuestion(); else { S.q++; sfx("page"); renderQuestion(); } }, still ? 0 : 260); }

/* ---------------- reading the player (same rules as the 2D version) ---------------- */
function credited(Q, oid) { const o = Q.options.find(x => x.id === oid); if (!o) return null; const id = o.unlock.find(has); return id ? SLIPS[id].src : (Array.isArray(o.src) ? o.src[0] : o.src); }
function score(ans) {
  let e = 0, i = 0, s = 0, n = 0, th = 0, fe = 0, blanks = 0; const bySrc = {};
  for (const Q of D.QUESTIONS) {
    const a = ans[Q.id]; if (a == null) { blanks++; n++; continue; }
    const o = Q.options.find(x => x.id === a), who = credited(Q, a), side = who && D.SPEAKERS[who].side;
    if (side === "E") e++; else if (side === "I") i++;
    if (o.sn === "S") s++; else if (o.sn === "N") n++;
    if (Q.id === "q5" || Q.id === "q7") { if (o.tf === "T") th++; else if (o.tf === "F") fe++; }
    if (who && D.SPEAKERS[who].group === "party") bySrc[who] = (bySrc[who] || 0) + 1;
  }
  if (S.pocket.some(id => D.SPEAKERS[SLIPS[id].src].group === "witness")) s++;
  if (S.opened[0]) { if (D.SPEAKERS[S.opened[0]].group === "witness") s++; else n++; }
  if (has("arrows20") && has("arrows17")) s++;
  const q1side = ans.q1 ? D.SPEAKERS[credited(D.QUESTIONS[0], ans.q1)].side : "I";
  const EI = e > i ? "E" : e < i ? "I" : q1side, SN = s > n ? "S" : s < n ? "N" : (ans.q2 == null ? "N" : "S");
  const TF = th > fe ? "T" : th < fe ? "F" : (ans.q4 != null ? "F" : "T");
  const answered = 8 - blanks, top = Math.max(0, ...Object.values(bySrc)), share = answered ? top / answered : 0;
  const JP = (blanks >= 3 || ans.q1 === "someone" || share < .5) ? "P" : (blanks <= 1 && share >= .6) ? "J" : (S.opened.length >= 7 ? "P" : "J");
  return EI + SN + TF + JP;
}
function matches(ans) {
  const out = {};
  for (const who in D.CLAIMS) { const c = D.CLAIMS[who]; let hit = 0, tot = 0; for (const q in c) { tot++; const a = ans[q]; if (a != null && (Array.isArray(c[q]) ? c[q].includes(a) : c[q] === a)) hit++; } out[who] = Math.round(hit / tot * 100); }
  return out;
}
function voices(ans) { const c = {}; for (const Q of D.QUESTIONS) { const a = ans[Q.id]; if (a == null) continue; const who = credited(Q, a); if (who) c[who] = (c[who] || 0) + 1; } return c; }
function narrative(ans) {
  const N = D.NARRATIVE, pick = (k, a) => t(N[k])[a ?? "_"] ?? t(N[k])._;
  const who = ans.q1 ? fill(t(N.q1q2), { who: t(N.who)[ans.q1], weapon: t(N.weapon)[ans.q2 ?? "_"] }) : t(N.q1blank);
  return [["q7", pick("q7", ans.q7)], ["q4", pick("q4", ans.q4)], ["q1", who], ["q3", pick("q3", ans.q3)], ["q5", pick("q5", ans.q5)], ["q6", pick("q6", ans.q6)], ["q8", pick("q8", ans.q8)]];
}
const differs = (a, b, key) => (key === "q1" ? ["q1", "q2"] : [key]).some(q => (a[q] ?? null) !== (b[q] ?? null));
const IMGS = new Set(["u-bandit-sword", "u-bandit-dagger", "u-wife-dagger", "u-wife-sword", "u-self-dagger", "u-someone-dagger"]);

/* ---------------- result ---------------- */
function finish() {
  S.result = { type: score(S.answers), answers: { ...S.answers } };
  $("#scroll").hidden = true; setAction([]); setHint(""); sfx("gong");
  camTo(GROVE.clone().add(V(0, 9, 6)), GROVE.clone().add(V(0, 12, -5.2)), false, .5);
  setTimeout(() => { S.mode = "result"; renderResult(); }, still ? 0 : 900);
}
function renderResult() {
  const R = S.result, ans = R.answers, T = D.TYPES[R.type][lang], m = matches(ans), v = voices(ans);
  const total = Object.values(v).reduce((a, b) => a + b, 0) || 1, nm = k => t(D.SPEAKERS[k].name);
  let party = 0, wit = 0; for (const k in v) { if (D.SPEAKERS[k].group === "party") party += v[k]; else if (D.SPEAKERS[k].group === "witness") wit += v[k]; }
  const pw = party + wit || 1, ranked = Object.entries(m).sort((a, b) => b[1] - a[1]);
  const mline = ranked[0][1] >= 85 ? fill(t(D.UI.matchOne), { name: nm(ranked[0][0]) }) : ranked[0][1] < 50 ? t(D.UI.matchNone) : fill(t(D.UI.matchTwo), { a: ranked[0][1], n1: nm(ranked[0][0]), b: ranked[1][1], n2: nm(ranked[1][0]) });
  const eggs = []; if (has("arrows20") && has("arrows17")) eggs.push(t(D.UI.arrows)); if (ans.q8 === "someone" && has("nosword")) eggs.push(t(D.UI.firstIn));
  const combo = `u-${ans.q1}-${ans.q2}`, endImg = { bandit: "end-vanished", wife: "end-survived", dead: "end-fled" }[ans.q6];
  const box = $("#result"); box.hidden = false;
  box.innerHTML = `<div class="inner">
    <div class="portrait" id="portrait" style="background-image:url(img/type-${R.type}.webp)"></div>
    <div>
      <div class="rtype">${R.type}</div><div class="rname">${T[0]}</div><p class="rdesc">${T[1]}</p>
      <div class="stat"><h4>${t(D.UI.match)}</h4>${ranked.map(([k, p]) => `<div class="mrow"><span>${nm(k)}</span><div class="b"><i data-w="${p}" style="background:${D.SPEAKERS[k].color}"></i></div><span>${p}%</span></div>`).join("")}<p class="line">${mline}</p></div>
      <div class="stat"><h4>${t(D.UI.madeOf)}</h4><div class="vbar">${Object.entries(v).map(([k, n]) => `<i style="width:${n / total * 100}%;background:${D.SPEAKERS[k].color}"></i>`).join("")}</div>
        <div class="leg">${Object.entries(v).map(([k, n]) => `<span><b style="background:${D.SPEAKERS[k].color}"></b>${nm(k)} ${Math.round(n / total * 100)}%</span>`).join("")}</div>
        <p class="line" style="font-size:15px;color:var(--muted)">${fill(t(D.UI.partyWitness), { p: Math.round(party / pw * 100), w: Math.round(wit / pw * 100) })}</p></div>
      ${eggs.map(x => `<p class="egg">${x}</p>`).join("")}
    </div>
    <div class="narr"><div><h3>${t(D.UI.yourUniverse)}</h3><p>${narrative(ans).map(([, s]) => `<span>${s}</span>`).join("")}</p><div class="note">${t(D.UI.numberNote)}</div></div>
      <div class="pics"><div style="background-image:url(img/${IMGS.has(combo) ? combo : "grove"}.webp)"></div><div style="background-image:url(img/${endImg || "tower"}.webp)"></div></div></div>
    <div class="cta"><button class="gbtn" id="toMulti" type="button">${t(TXT.toMulti)}</button><button class="gbtn ghost" id="again" type="button">${t(TXT.again)}</button></div>
  </div>`;
  box.scrollTop = 0;
  const por = $("#portrait"); let mm = 0;
  if (still) por.style.setProperty("--m", "100%"); else { const st = performance.now(); const step = now => { mm = Math.min(100, (now - st) / 18); por.style.setProperty("--m", mm + "%"); if (mm < 100) requestAnimationFrame(step); }; requestAnimationFrame(step); setTimeout(() => por.style.setProperty("--m", "100%"), 2200); }
  setTimeout(() => box.querySelectorAll(".mrow i").forEach(i => i.style.width = i.dataset.w + "%"), 200);
  $("#toMulti").onclick = () => fadeOut(() => { box.hidden = true; multiverse(); });
  $("#again").onclick = () => { box.hidden = true; S.answers = {}; S.q = 0; S.result = null; hub(); };
}

/* ---------------- the multiverse: pages stacked in depth ---------------- */
let multiCards = [], multiZ = 0, multiMin = -10, multiMax = 6;
function wrapLines(g, text, maxW) {
  const out = []; const zh = lang === "zh"; let cur = "";
  const tokens = zh ? [...text] : text.split(" ");
  for (const tk of tokens) { const test = cur ? (zh ? cur + tk : cur + " " + tk) : tk; if (g.measureText(test).width > maxW && cur) { out.push(cur); cur = tk; } else cur = test; }
  if (cur) out.push(cur); return out;
}
function cardTexture(u, mine, isYou) {
  return canvasTex(1100, 760, (g, w, h) => {
    const fam = lang === "zh" ? "Noto Serif SC" : "Shippori Mincho";
    g.fillStyle = isYou ? "#f3e6c4" : "#e6dbbf"; g.fillRect(0, 0, w, h);
    g.strokeStyle = isYou ? "#c9a35a" : "rgba(90,70,40,.35)"; g.lineWidth = isYou ? 14 : 4; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#2a2116"; g.font = `700 40px "${fam}"`;
    g.fillText(`${isYou ? t(TXT.you) + " · " : ""}${t(D.UI.universe)} #${u.n}`, 56, 92);
    g.font = `600 26px "${fam}"`; g.fillStyle = "#8a6e3a"; g.fillText(`${u.type} · ${D.TYPES[u.type][lang][0]}`, 56, 136);
    let y = 196; const lines = narrative(u.a);
    for (const [k, s] of lines) {
      const diff = !isYou && differs(u.a, mine, k);
      g.font = `${diff ? 700 : 500} 27px "${fam}"`; g.fillStyle = diff ? "#a8372f" : (isYou ? "#2a2116" : "#6f6553");
      for (const ln of wrapLines(g, s, w - 112)) { if (y > h - 40) break; g.fillText(ln, 56, y); y += 38; }
      y += 6;
    }
  });
}
function multiverse() {
  S.mode = "multi"; setPlace("multi"); setHint(t(TXT.multiHint)); ambience("multi"); rain.visible = false;
  scene.fog.color.set(0x07070c); scene.fog.density = .06;
  for (const c of multiCards) { multiG.remove(c.mesh); c.mesh.material.map.dispose(); c.mesh.material.dispose(); }
  multiCards = [];
  const ans = S.result.answers;
  const dist = u => D.QUESTIONS.reduce((d, Q) => d + ((u.a[Q.id] ?? null) !== (ans[Q.id] ?? null) ? 1 : 0), 0);
  const others = D.SAMPLES.map((u, i) => ({ n: i + 1, type: u.type, a: u.a })).sort((a, b) => dist(a) - dist(b));
  const you = { n: others.length + 1, type: S.result.type, a: ans };
  [you, ...others].forEach((u, i) => {
    const isYou = i === 0, mat = new THREE.MeshBasicMaterial({ map: cardTexture(u, ans, isYou), transparent: true, side: THREE.DoubleSide, toneMapped: false, fog: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.8), mat);
    const z = -i * 2.6; mesh.position.set(Math.sin(i * 1.7) * (i ? 1.6 : 0), Math.cos(i * 1.3) * (i ? .5 : 0), z);
    mesh.rotation.set(0, Math.sin(i * 2.1) * (i ? .12 : 0), Math.sin(i) * (i ? .04 : 0));
    mesh.userData.id = i; multiG.add(mesh); multiCards.push({ mesh, z, isYou });
  });
  multiMin = -(multiCards.length - 1) * 2.6 + 3.2; multiMax = 6.5; multiZ = 6.5;
  camTo(MULTI.clone().add(V(0, 0, multiZ)), MULTI.clone().add(V(0, 0, multiZ - 10)), true);
  const all = [you, ...others], count = o => all.filter(u => (u.a.q1 ?? null) === o).length;
  const rows = [...D.QUESTIONS[0].options.map(o => [o.id, t(o.label)]), [null, t(D.UI.blank)]];
  const hud = $("#multiHud"); hud.hidden = false;
  hud.innerHTML = `<h4>${fill(t(D.UI.census), { n: all.length })}</h4><div style="margin-bottom:6px">${t(D.QUESTIONS[0].ask)}</div>
    ${rows.map(([id, lab]) => { const c = count(id); return `<div class="crow"><span>${lab}</span><i style="width:${c / all.length * 100}%"></i><span>${c}</span></div>`; }).join("")}
    <p class="fine">${t(D.UI.multiHint)}</p><p class="fine">${t(D.UI.samplesNote)}</p>`;
  setAction([{ label: t(TXT.toEnd), fn: epilogue }]);
  fadeIn();
}
function updMulti() {
  if (S.mode !== "multi") return;
  camTo(MULTI.clone().add(V(0, 0, multiZ)), MULTI.clone().add(V(0, 0, multiZ - 10)), false, 2.2);
  for (const c of multiCards) {
    const d = rig.pos.z - MULTI.z - c.z;
    c.mesh.material.opacity = d < .6 ? Math.max(0, d / .6) * .9 : Math.max(.12, Math.min(1, 1.25 - (d - 3) * .09));
    const hover = hovered === c.mesh.userData.id; c.mesh.scale.setScalar(hover ? 1.04 : 1);
  }
}

/* ---------------- epilogue ---------------- */
function epilogue() {
  $("#multiHud").hidden = true; setAction([]); setHint("");
  fadeOut(() => {
    S.mode = "epilogue"; S.ep = 0; setPlace("gate"); rain.visible = true; rain.position.copy(GATE); ambience("gate");
    scene.fog.color.set(0x0b1310); scene.fog.density = .03;
    camTo(V(0, 3.6, -4), V(0, 2.2, 20), true); camTo(V(0, 3.4, -2.5), V(0, 2, 20), false, .3);
    fadeIn(); epLine();
  });
}
function epLine() {
  const lines = [...t(D.UI.ep), D.UI.epOriginal, t(D.UI.robber)];
  say(t(TXT.narrator), "", lines[S.ep], `${S.ep + 1} / ${lines.length}`, () => {
    if (S.ep < lines.length - 1) { S.ep++; if (S.ep === 3) sfx("gong"); epLine(); }
    else { hideDialog(); setAction([{ label: t(TXT.restart), fn: () => location.reload() }, { label: t(TXT.toMulti), ghost: true, fn: () => fadeOut(() => multiverse()) }]); }
  });
}

/* ---------------- language ---------------- */
$("#lang").onclick = () => {
  lang = lang === "zh" ? "en" : "zh"; hudText(); relabel(); drawPocket();
  if (S.mode === "prologue") prologue();
  else if (S.mode === "hub") hub();
  else if (S.mode === "visit") sayLine();
  else if (S.mode === "case") renderQuestion();
  else if (S.mode === "result") renderResult();
  else if (S.mode === "multi") multiverse();
  else if (S.mode === "epilogue") epLine();
  setPlace({ prologue: "gate", hub: "grove", visit: "grove", case: "cedar", multi: "multi", epilogue: "gate" }[S.mode]);
};

/* ---------------- loop ---------------- */
let lastT = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; clock += dt;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const p = Math.min(1, tw.t / tw.dur); tw.fn(p); if (p >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
  updRain(dt);
  if (fireflies && !still) {
    const a = fireflies.geometry.attributes.position;
    for (let i = 0; i < flyBase.length; i++) { const b = flyBase[i]; a.setXYZ(i, b[0] + Math.sin(clock * .5 + i) * .6, b[1] + Math.sin(clock * .9 + i * 1.7) * .35, b[2] + Math.cos(clock * .4 + i) * .6); }
    a.needsUpdate = true; fireflies.material.opacity = .65 + Math.sin(clock * 2) * .25;
    const l = fallLeaves.geometry.attributes.position;
    for (let i = 0; i < l.count; i++) { let y = l.getY(i) - dt * (.6 + (i % 5) * .15); if (y < 0) y = 16; l.setY(i, y); l.setX(i, l.getX(i) + Math.sin(clock + i) * dt * .3); }
    l.needsUpdate = true;
  }
  for (const id in lanterns) {
    const L = lanterns[id], hot = hovered === id && S.mode === "hub", target = hot ? 2.8 : (L.seen ? .55 : 1.3);
    L.bodyMat.emissiveIntensity += (target - L.bodyMat.emissiveIntensity) * .1;
    const gs = L.base * (hot ? 1.35 : 1) * (1 + Math.sin(clock * 2 + L.phase) * .05); L.glow.scale.setScalar(gs);
    L.glow.material.opacity = L.seen && !hot ? .4 : .9;
    if (L.labelBase) L.label.scale.copy(L.labelBase).multiplyScalar(hot ? 1.15 : 1);
    L.group.position.y = Math.sin(clock * 1.2 + L.phase) * .04;
  }
  updMulti(); updCam(dt); updHover();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ---------------- boot ---------------- */
async function boot() {
  hudText();
  gateG = buildGate(); groveG = buildGrove(); multiG = new THREE.Group(); multiG.position.copy(MULTI); scene.add(multiG);
  const dust = new THREE.BufferGeometry(), dp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) dp.set([(Math.random() - .5) * 30, (Math.random() - .5) * 18, -60 + Math.random() * 75], i * 3);
  dust.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  multiG.add(new THREE.Points(dust, new THREE.PointsMaterial({ map: glowTex, size: .12, color: 0xc9b6ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6 })));
  camTo(V(0, 2.2, 26), V(0, 9, -6), true);
  rain.visible = true; scene.fog.density = .03;
  requestAnimationFrame(loop);
  try { await Promise.race([Promise.all([document.fonts.load('700 40px "Shippori Mincho"'), document.fonts.load('700 40px "Noto Serif SC"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  relabel(); drawPocket();
  ["grove", "body", "bandit", "wife", "dead", "priest", "policeman", "mother"].forEach(tex);
  fadeIn();
  $("#t-loading").hidden = true; const st = $("#start"); st.hidden = false;
  st.onclick = () => { initAudio(); if (AC.state === "suspended") AC.resume(); $("#title").classList.add("gone"); setTimeout(() => $("#title").remove(), 1000); prologue(); };
}
window.__wv = { S, visit: id => visit(id), leave: () => leave(), caseMode: () => caseMode(), multiverse: () => multiverse(), epilogue: () => epilogue() };
boot();
