/* Whose Voice? — game logic. Text and rules live in data.js. */
(function () {
  const D = window.WV, $ = s => document.querySelector(s);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const layer = $("#layer"), bg = $("#bg");
  const SLIP_RE = /\{(\w+):([^}]+)\}/g;

  /* ---------- state ---------- */
  let lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  const S = { view: "prologue", pocket: [], opened: [], answers: {}, q: 0, scene: null, line: 0, pro: 0, fresh: null };
  const t = o => (o && typeof o === "object" && (lang in o)) ? o[lang] : o;
  const fill = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => m[k] ?? "");
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* every pick-up-able word, with who said it */
  const SLIPS = {};
  function indexSlips(src, byLang) {
    for (const L of ["zh", "en"]) for (const line of byLang[L]) for (const m of line.matchAll(SLIP_RE)) {
      SLIPS[m[1]] = SLIPS[m[1]] || { src, text: {} };
      SLIPS[m[1]].text[L] = m[2];
    }
  }
  indexSlips("frame", D.PROLOGUE);
  for (const k in D.STATEMENTS) indexSlips(k, D.STATEMENTS[k]);
  const has = id => S.pocket.includes(id);

  /* ---------- pictures and weather ---------- */
  const IMGS = new Set(["grove","body","bandit","wife","dead","priest","policeman","mother","gate","tower",
    "u-bandit-sword","u-bandit-dagger","u-wife-dagger","u-wife-sword","u-self-dagger","u-someone-dagger","end-vanished","end-survived","end-fled"]);
  const img = k => `img/${k}.webp`;
  ["gate","tower","grove"].forEach(k => { const i = new Image(); i.src = img(k); });
  let curBg = null;
  function setBg(k, kb) {
    if (curBg === k) return; curBg = k;
    bg.style.backgroundImage = `url(${img(k)})`; bg.classList.remove("kb"); void bg.offsetWidth;
    if (kb && !still) bg.classList.add("kb"); bg.style.transform = "";
    bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still ? 1 : 600 });
  }
  const fx = $("#fx"), cx = fx.getContext("2d"); let fxMode = "none", parts = [];
  function sizeFx() { fx.width = fx.clientWidth * devicePixelRatio; fx.height = fx.clientHeight * devicePixelRatio; }
  sizeFx(); addEventListener("resize", sizeFx);
  function setFx(m) {
    if (fxMode === m) return; fxMode = m; parts = [];
    const n = m === "rain" ? 140 : m === "leaves" ? 26 : 0;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random(), y: Math.random(), s: .4 + Math.random() * .8, v: m === "rain" ? .012 + Math.random() * .01 : .0006 + Math.random() * .0012, a: Math.random() * 6.28, w: .6 + Math.random() });
  }
  function drawFx() {
    cx.clearRect(0, 0, fx.width, fx.height);
    for (const p of parts) {
      p.y += p.v;
      if (fxMode === "leaves") { p.a += .02 * p.w; p.x += Math.sin(p.a) * .0006; }
      if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); }
      const X = p.x * fx.width, Y = p.y * fx.height;
      if (fxMode === "rain") { cx.strokeStyle = "rgba(200,215,210,.28)"; cx.lineWidth = devicePixelRatio; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X - 3 * devicePixelRatio, Y + 22 * p.s * devicePixelRatio); cx.stroke(); }
      else { const Sz = 14 * p.s * devicePixelRatio; cx.save(); cx.translate(X, Y); cx.rotate(Math.sin(p.a) * .9); cx.fillStyle = "rgba(183,170,110,.55)"; cx.beginPath(); cx.ellipse(0, 0, Sz, Sz * .22, 0, 0, 6.28); cx.fill(); cx.restore(); }
    }
    if (!still) requestAnimationFrame(drawFx);
  }
  drawFx();
  $("#stage").addEventListener("pointermove", e => {
    if (still || S.view !== "hub") return;
    const r = e.currentTarget.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    bg.style.transform = `translate(${-dx * 18}px,${-dy * 12}px) scale(1.03)`;
  });

  /* ---------- words you can pick up ---------- */
  function lineHTML(s) {
    return s.replace(SLIP_RE, (_, id, txt) => `<button class="grab${has(id) ? " got" : ""}" type="button" data-id="${id}">${txt}</button>`);
  }
  function wireGrabs(root) { root.querySelectorAll(".grab").forEach(g => g.onclick = () => pick(g)); }
  function pick(g) {
    const id = g.dataset.id; if (has(id)) return;
    S.pocket.push(id); g.classList.add("got");
    const from = g.getBoundingClientRect(), to = $("#slips").getBoundingClientRect(), f = el("div", "fly", g.textContent);
    document.body.append(f); f.style.left = from.left + "px"; f.style.top = from.top + "px";
    const a = f.animate([{ transform: "translate(0,0) scale(1.2)" }, { transform: `translate(${to.left + 12 - from.left}px,${to.top + 4 - from.top}px) scale(.9)` }], { duration: still ? 1 : 650, easing: "cubic-bezier(.4,0,.2,1)" });
    const done = () => { if (!f.isConnected) return; f.remove(); S.fresh = id; drawPocket(); };
    a.onfinish = done; setTimeout(done, still ? 0 : 750); /* timer in case the animation is paused */
  }
  function drawPocket() {
    const box = $("#slips"); box.innerHTML = "";
    S.pocket.forEach((id, i) => {
      const s = SLIPS[id], sp = D.SPEAKERS[s.src], c = el("span", "chip" + (id === S.fresh ? " new" : ""));
      c.style.setProperty("--r", ((i * 37 % 11) / 2 - 2.5).toFixed(1) + "deg"); c.style.setProperty("--c", sp.color);
      c.innerHTML = `${s.text[lang]}<small>${t(sp.name)}</small>`; box.append(c);
    });
    $("#count").textContent = S.pocket.length ? S.pocket.length : t(D.UI.empty);
    S.fresh = null;
  }

  /* ---------- views ---------- */
  function render() {
    document.body.classList.toggle("zh", lang === "zh"); document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    $("#t-title").textContent = t(D.UI.title); $("#t-goal").textContent = t(D.UI.goal); $("#lang").textContent = t(D.UI.lang);
    $("#t-pocket").textContent = t(D.UI.pocket); $("#t-credit").textContent = t(D.UI.credit);
    drawPocket();
    ({ prologue, hub, scene, case: caseView, end: endView })[S.view]();
  }
  $("#lang").onclick = () => { lang = lang === "zh" ? "en" : "zh"; render(); if (S.view === "end") renderAfter(); };

  function prologue() {
    S.view = "prologue"; setBg("gate", true); setFx("rain");
    const lines = t(D.PROLOGUE), last = S.pro >= lines.length - 1;
    layer.innerHTML = `<div class="cap"><small>羅生門 · Rashōmon</small></div><div class="sub"><p class="say" id="say">${lineHTML(lines[S.pro])}</p>
      <div class="ctl"><span class="tap">${S.pro + 1} / ${lines.length}${/\{/.test(lines[S.pro]) ? " · " + t(D.UI.tapGold) : ""}</span><button class="btn" id="go" type="button">${last ? t(D.UI.begin) : t(D.UI.next)}</button></div></div>`;
    const say = $("#say"); wireGrabs(say); requestAnimationFrame(() => say.classList.add("in"));
    $("#go").onclick = () => { if (last) { setBg("tower"); setTimeout(hub, still ? 0 : 900); } else { S.pro++; prologue(); } };
  }

  function hub() {
    S.view = "hub"; setBg("grove"); setFx("leaves");
    layer.innerHTML = `<div class="cap"><small>${t(D.UI.hubCap)}</small>${t(D.UI.hubLine)}</div>`;
    D.DOORS.forEach(d => {
      const sp = D.SPEAKERS[d.id], b = el("button", `door ${sp.group}${S.opened.includes(d.id) ? " seen" : ""}`, t(sp.name));
      b.type = "button"; b.style.left = d.x + "%"; b.style.top = d.y + "%"; b.onclick = () => enter(d.id, b); layer.append(b);
    });
    const sub = el("div", "sub");
    sub.innerHTML = `<div class="ctl"><span class="tap">${S.opened.length}/7 ${t(D.UI.opened)}</span><button class="btn" id="piece" type="button">${t(D.UI.piece)}</button></div>`;
    layer.append(sub); $("#piece").onclick = () => { S.q = 0; caseView(); };
  }

  function enter(id, btn) {
    if (!S.opened.includes(id)) S.opened.push(id);
    const r = btn.getBoundingClientRect(), z = el("div", "zoom", btn.textContent);
    z.style.left = r.left + "px"; z.style.top = r.top + "px"; z.style.fontSize = getComputedStyle(btn).fontSize; document.body.append(z);
    layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 1 : 350, fill: "forwards" });
    if (!still) z.animate([{ transform: "translate(0,0) scale(1)", opacity: 1, filter: "blur(0)" }, { transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px,${innerHeight / 2 - r.top - r.height / 2}px) scale(10)`, opacity: 0, filter: "blur(8px)" }], { duration: 850, easing: "cubic-bezier(.5,0,.2,1)" });
    setTimeout(() => z.remove(), still ? 0 : 900);
    setTimeout(() => { S.scene = id; S.line = 0; scene(); layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still ? 1 : 500, fill: "forwards" }); }, still ? 0 : 480);
  }

  function scene() {
    S.view = "scene"; const id = S.scene, sp = D.SPEAKERS[id], lines = t(D.STATEMENTS[id]), last = S.line >= lines.length - 1;
    setBg(sp.img, true); setFx("none");
    layer.innerHTML = `<div class="cap"><small>${t(sp.title)}</small></div><div class="sub"><p class="say" id="say">${lineHTML(lines[S.line])}</p>
      <div class="ctl"><span class="tap">${S.line + 1} / ${lines.length}${/\{/.test(lines[S.line]) ? " · " + t(D.UI.tapGold) : ""}</span>
      <span><button class="btn ghost" id="back" type="button">${t(D.UI.back)}</button> <button class="btn" id="next" type="button">${last ? t(D.UI.back) : t(D.UI.next)}</button></span></div></div>`;
    const say = $("#say"); wireGrabs(say); requestAnimationFrame(() => say.classList.add("in"));
    $("#back").onclick = hub;
    $("#next").onclick = () => { if (last) hub(); else { S.line++; scene(); } };
  }

  /* ---------- piecing the truth together ---------- */
  const unlocked = o => o.unlock.some(has);
  function caseView() {
    S.view = "case"; const Q = D.QUESTIONS[S.q]; setBg(Q.img); setFx(Q.img === "grove" ? "leaves" : "none");
    const cur = S.answers[Q.id];
    layer.innerHTML = `<div class="case"><div class="ctl"><span class="tap">${fill(t(D.UI.qOf), { n: S.q + 1 })}</span><button class="btn ghost" id="toGrove" type="button">${t(D.UI.back)}</button></div>
      <p class="q">${t(Q.ask)}</p><div class="opts" id="opts"></div>
      <div class="ctl"><button class="btn ghost" id="prev" type="button" ${S.q === 0 ? "disabled" : ""}>${t(D.UI.prev)}</button>
      <button class="btn" id="fwd" type="button">${S.q === 7 ? t(D.UI.handIn) : t(D.UI.next)}</button></div></div>`;
    const box = $("#opts");
    Q.options.forEach(o => {
      const open = unlocked(o), b = el("button", "opt" + (open ? "" : " locked") + (cur === o.id ? " sel" : ""));
      b.type = "button";
      if (open) { const who = SLIPS[o.unlock.find(has)].src; b.innerHTML = `${t(o.label)}<small>${t(D.SPEAKERS[who].name)}</small>`; b.onclick = () => choose(Q.id, o.id); }
      else { b.innerHTML = `· · ·<small>${t(D.UI.notHeard)}</small>`; b.disabled = true; }
      box.append(b);
    });
    const blank = el("button", "opt blank" + (cur === null ? " sel" : ""), t(D.UI.blank)); blank.type = "button"; blank.onclick = () => choose(Q.id, null); box.append(blank);
    $("#prev").onclick = () => { S.q--; caseView(); };
    $("#fwd").onclick = () => { if (!(Q.id in S.answers)) S.answers[Q.id] = null; if (S.q === 7) finish(); else { S.q++; caseView(); } };
    $("#toGrove").onclick = hub;
  }
  function choose(q, o) { S.answers[q] = o; setTimeout(() => { if (S.q === 7) caseView(); else { S.q++; caseView(); } }, still ? 0 : 220); }

  /* ---------- reading the player ---------- */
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
    const EI = e > i ? "E" : e < i ? "I" : q1side;
    const SN = s > n ? "S" : s < n ? "N" : (ans.q2 == null ? "N" : "S");
    const TF = th > fe ? "T" : th < fe ? "F" : (ans.q4 != null ? "F" : "T");
    const answered = 8 - blanks, top = Math.max(0, ...Object.values(bySrc)), share = answered ? top / answered : 0;
    let JP;
    if (blanks >= 3 || ans.q1 === "someone" || share < .5) JP = "P";
    else if (blanks <= 1 && share >= .6) JP = "J";
    else JP = S.opened.length >= 7 ? "P" : "J";
    return EI + SN + TF + JP;
  }
  function matches(ans) {
    const out = {};
    for (const who in D.CLAIMS) {
      const c = D.CLAIMS[who]; let hit = 0, tot = 0;
      for (const q in c) { tot++; const a = ans[q]; if (a != null && (Array.isArray(c[q]) ? c[q].includes(a) : c[q] === a)) hit++; }
      out[who] = Math.round(hit / tot * 100);
    }
    return out;
  }
  function voices(ans) {
    const c = {};
    for (const Q of D.QUESTIONS) { const a = ans[Q.id]; if (a == null) continue; const who = credited(Q, a); if (who) c[who] = (c[who] || 0) + 1; }
    return c;
  }
  function narrative(ans) {
    const N = D.NARRATIVE, pick = (k, a) => t(N[k])[a ?? "_"] ?? t(N[k])._;
    const who = ans.q1 ? fill(t(N.q1q2), { who: t(N.who)[ans.q1], weapon: t(N.weapon)[ans.q2 ?? "_"] }) : t(N.q1blank);
    return [["q7", pick("q7", ans.q7)], ["q4", pick("q4", ans.q4)], ["q1", who], ["q3", pick("q3", ans.q3)], ["q5", pick("q5", ans.q5)], ["q6", pick("q6", ans.q6)], ["q8", pick("q8", ans.q8)]];
  }
  const diffKeys = { q1: ["q1", "q2"] };
  function differs(a, b, key) { return (diffKeys[key] || [key]).some(q => (a[q] ?? null) !== (b[q] ?? null)); }

  /* ---------- the ending ---------- */
  let result = null;
  function finish() {
    result = { type: score(S.answers), answers: { ...S.answers } };
    S.view = "end"; endView(); renderAfter();
    setTimeout(() => $("#after").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }), 300);
  }
  function endView() {
    S.view = "end"; setBg("tower"); setFx("rain");
    layer.innerHTML = `<div class="cap"><small>${t(D.UI.silent)}</small></div><div class="sub"><div class="ctl"><span></span><button class="btn" id="again" type="button">${t(D.UI.again)}</button></div></div>`;
    $("#again").onclick = () => { S.answers = {}; S.q = 0; $("#after").innerHTML = ""; hub(); $("#stage").scrollIntoView({ behavior: "smooth" }); };
  }
  function renderAfter() {
    if (!result) return;
    const ans = result.answers, T = D.TYPES[result.type][lang], m = matches(ans), v = voices(ans);
    const total = Object.values(v).reduce((a, b) => a + b, 0) || 1;
    let party = 0, wit = 0; for (const k in v) { if (D.SPEAKERS[k].group === "party") party += v[k]; else if (D.SPEAKERS[k].group === "witness") wit += v[k]; }
    const pw = party + wit || 1, nm = k => t(D.SPEAKERS[k].name);
    const ranked = Object.entries(m).sort((a, b) => b[1] - a[1]);
    let mline;
    if (ranked[0][1] >= 85) mline = fill(t(D.UI.matchOne), { name: nm(ranked[0][0]) });
    else if (ranked[0][1] < 50) mline = t(D.UI.matchNone);
    else mline = fill(t(D.UI.matchTwo), { a: ranked[0][1], n1: nm(ranked[0][0]), b: ranked[1][1], n2: nm(ranked[1][0]) });
    const eggs = [];
    if (has("arrows20") && has("arrows17")) eggs.push(t(D.UI.arrows));
    if (ans.q8 === "someone" && has("nosword")) eggs.push(t(D.UI.firstIn));

    const mine = narrative(ans);
    const combo = `u-${ans.q1}-${ans.q2}`, endImg = { bandit: "end-vanished", wife: "end-survived", dead: "end-fled" }[ans.q6];
    const pics = [IMGS.has(combo) ? combo : "grove", endImg || "tower"];

    /* multiverse: samples plus you, nearest first */
    const unis = D.SAMPLES.map((u, i) => ({ n: i + 1, type: u.type, a: u.a, sample: true }));
    const you = { n: unis.length + 1, type: result.type, a: ans, you: true };
    const dist = u => D.QUESTIONS.reduce((d, Q) => d + ((u.a[Q.id] ?? null) !== (ans[Q.id] ?? null) ? 1 : 0), 0);
    const others = unis.sort((a, b) => dist(a) - dist(b));
    const all = [...others, you];
    const count = (q, o) => all.filter(u => (u.a[q] ?? null) === o).length;
    const q1opts = [...D.QUESTIONS[0].options.map(o => [o.id, t(o.label)]), [null, t(D.UI.blank)]];

    $("#after").innerHTML = `
    <section class="block"><div class="result">
      <div class="portrait" style="background-image:url(img/type-${result.type}.webp)"><div class="type">${result.type}</div></div>
      <div style="display:grid;gap:12px">
        <div class="card"><div class="name">${T[0]}</div><p>${T[1]}</p>
          <div class="small">${t(D.UI.match)}</div>
          ${ranked.map(([k, p]) => `<div class="matchrow"><span>${nm(k)}</span><div class="m"><i style="width:${p}%;background:${D.SPEAKERS[k].color}"></i></div><span>${p}%</span></div>`).join("")}
          <p style="font-size:16px">${mline}</p>
          <div class="small">${t(D.UI.madeOf)}</div>
          <div class="bar">${Object.entries(v).map(([k, n]) => `<i style="width:${n / total * 100}%;background:${D.SPEAKERS[k].color}"></i>`).join("")}</div>
          <div class="legend">${Object.entries(v).map(([k, n]) => `<span><b style="background:${D.SPEAKERS[k].color}"></b>${nm(k)} ${Math.round(n / total * 100)}%</span>`).join("")}</div>
          <div class="small">${fill(t(D.UI.partyWitness), { p: Math.round(party / pw * 100), w: Math.round(wit / pw * 100) })}</div>
        </div>
        ${eggs.map(x => `<p class="egg">${x}</p>`).join("")}
      </div></div></section>

    <section class="block"><h2>${t(D.UI.yourUniverse)} · ${t(D.UI.universe)} #${you.n}</h2>
      <div class="story"><p class="narr">${mine.map(([, s]) => `<span>${s}</span>`).join("")}</p>
      <div class="pics">${pics.map(p => `<div style="background-image:url(${img(p)})"></div>`).join("")}</div></div>
      <p class="hint">${t(D.UI.numberNote)}</p></section>

    <section class="block"><h2>${t(D.UI.multiverse)}</h2><p class="hint">${t(D.UI.multiHint)}</p>
      <div class="deck" id="deck"></div><p class="fake">${t(D.UI.samplesNote)}</p>
      <div class="census"><b style="font-weight:500">${fill(t(D.UI.census), { n: all.length })} ${t(D.QUESTIONS[0].ask)}</b>
      ${q1opts.map(([id, lab]) => { const c = count("q1", id); return `<div class="row"><span>${lab}</span><i style="width:${c / all.length * 100}%"></i><span>${c}</span></div>`; }).join("")}</div></section>

    <section class="block"><h2>${t(D.UI.epilogue)}</h2><div class="ep"><div class="pic"></div>
      <div style="display:grid;gap:10px">${t(D.UI.ep).map((s, i) => `<p${i === 2 ? ' class="jp"' : ""}>${s}</p>`).join("")}
      <p class="hint">${D.UI.epOriginal}</p><p class="egg">${t(D.UI.robber)}</p></div></div></section>`;

    /* the stacked deck of universes */
    const deck = $("#deck"); let order = others.slice();
    function drawDeck() {
      deck.innerHTML = "";
      order.forEach((u, i) => {
        const b = el("button", "uni"); b.type = "button";
        const lines = narrative(u.a), d = dist(u);
        b.innerHTML = `<h3>${t(D.UI.universe)} #${u.n} · ${u.type} ${D.TYPES[u.type][lang][0]}<small>${d === 0 ? t(D.UI.same) : ""}</small></h3>
          ${lines.map(([k, s]) => `<span class="l${differs(u.a, ans, k) ? " diff" : ""}">${s}</span>`).join("")}`;
        const depth = Math.min(i, 6);
        b.style.transform = `translate(${depth * 12}px,${depth * 16}px) scale(${1 - depth * .03})`;
        b.style.zIndex = 100 - i; b.style.opacity = i > 6 ? 0 : 1 - depth * .1;
        b.onclick = () => { order = [u, ...order.filter(x => x !== u)]; drawDeck(); };
        deck.append(b);
      });
    }
    drawDeck();
  }

  render();
})();
