/* Motion Factory runtime — deterministic, seek-based.
   Every frame = MF.seek(t). No CSS animations, no Date.now(), no Math.random() (use K.rng). */
(() => {
  const D = window.MF_DATA || { config: {}, timing: { lines: [], words: [], total: 10 } };
  const cfg = D.config || {};
  const MF = (window.MF = {
    W: cfg.w || 1080, H: cfg.h || 1920, FPS: cfg.fps || 30,
    T: D.timing, total: (D.timing && D.timing.total) || 10,
    palette: cfg.palette || {}, brief: cfg.brief || {}, look: (cfg.brief && cfg.brief.look) || {}, id: cfg.id || 'video',
    scenes: [], warnings: [], usage: {}, sfxCues: [], t: 0,
  });
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  MF.clamp = clamp;
  MF.warn = (m) => { MF.warnings.push(m); console.warn('[MF] ' + m); };
  MF.use = (cat, name) => { const u = (MF.usage[cat] = MF.usage[cat] || {}); u[name] = (u[name] || 0) + 1; };
  MF.norm = (s) => String(s).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

  /* ---------- easing ---------- */
  const bo = (s = 1.70158) => (t) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
  MF.ease = {
    linear: (t) => t, inQuad: (t) => t * t, outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    inCubic: (t) => t ** 3, outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuart: (t) => 1 - Math.pow(1 - t, 4), inOutQuart: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2),
    outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)), inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
    outBack: bo(), outBackSoft: bo(0.9), outBackHard: bo(2.6), inBack: (t) => 2.70158 * t * t * t - 1.70158 * t * t,
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2, outSine: (t) => Math.sin((t * Math.PI) / 2),
    outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
    outBounce: bounce, spring: (t) => 1 - Math.exp(-6.5 * t) * Math.cos(11 * t),
  };
  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x; for (let i = 0; i < 8; i++) { const e = X(t) - x; if (Math.abs(e) < 1e-5) break; const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
      if (Math.abs(X(t) - x) > 1e-4) { let lo = 0, hi = 1; t = x; for (let i = 0; i < 30; i++) { const v = X(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; } }
      return Y(t);
    };
  };
  MF.bezier = bezier;
  Object.assign(MF.ease, { snap: bezier(0.16, 1, 0.3, 1), smooth: bezier(0.65, 0, 0.35, 1), swift: bezier(0.4, 0, 0.2, 1), overshoot: bezier(0.34, 1.56, 0.64, 1), anticip: bezier(0.68, -0.55, 0.27, 1.55) });
  const ez = (n) => (typeof n === 'function' ? n : Array.isArray(n) ? bezier(...n) : MF.ease[n] || MF.ease.outCubic);

  /* ---------- element state + paint ---------- */
  const DEF = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1, blur: 0, rx: 0, ry: 0, w: null, h: null, dash: null, skew: 0, bright: 1, bx: 0, by: 0 };
  let fid = 0;
  function dirFilter(d) {
    if (!d._f) {
      const ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'), f = document.createElementNS(ns, 'filter'), g = document.createElementNS(ns, 'feGaussianBlur'), id = 'mfb' + ++fid;
      sv.setAttribute('width', '0'); sv.setAttribute('height', '0'); sv.style.position = 'absolute'; f.setAttribute('id', id);
      ['x', 'y'].forEach((k) => f.setAttribute(k, '-25%')); ['width', 'height'].forEach((k) => f.setAttribute(k, '150%'));
      f.appendChild(g); sv.appendChild(f); document.body.appendChild(sv); d._f = { id, g };
    }
    return d._f;
  }
  const PROPS = Object.keys(DEF);
  function setDash(d, v) {
    if (!d._paths) {
      const sel = 'path,line,polyline,circle,rect,ellipse,polygon';
      d._paths = d.matches && d.matches(sel) ? [d] : [...d.querySelectorAll(sel)];
      d._paths.forEach((p) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; });
    }
    d._paths.forEach((p) => { p.style.strokeDashoffset = String(1 - v); });
  }
  function paint(d) {
    const s = d._s;
    let t = d._flow ? `translate(${s.x}px,${s.y}px)` : `translate(${s.x}px,${s.y}px) translate(${-d._ax * 100}%,${-d._ay * 100}%)`;
    if (s.rx || s.ry) t += ` perspective(1400px) rotateX(${s.rx}deg) rotateY(${s.ry}deg)`;
    if (s.r) t += ` rotate(${s.r}deg)`;
    if (s.skew) t += ` skewX(${s.skew}deg)`;
    t += ` scale(${s.s * s.sx},${s.s * s.sy})`;
    let f = (d._fx || '') + (s.blur > 0.05 ? ` blur(${s.blur}px)` : '') + (s.bright !== 1 ? ` brightness(${s.bright})` : '');
    const dirB = s.bx > 0.3 || s.by > 0.3;
    const key = t + '|' + s.o + '|' + f + '|' + s.w + '|' + s.h + '|' + s.dash + '|' + (dirB ? s.bx + ',' + s.by : 0);
    if (d._k === key) return;
    if (dirB) { const F = dirFilter(d); F.g.setAttribute('stdDeviation', `${s.bx.toFixed(1)} ${s.by.toFixed(1)}`); f += ` url(#${F.id})`; }
    d._k = key;
    d.style.transform = t;
    d.style.opacity = s.o;
    d.style.filter = f.trim() || 'none';
    if (s.w != null) d.style.width = s.w + 'px';
    if (s.h != null) d.style.height = s.h + 'px';
    if (s.dash != null) setDash(d, s.dash);
  }
  MF.paint = paint;
  function evalEl(d, t) {
    for (const k in d._seg) {
      let v;
      for (const g of d._seg[k]) {
        if (t >= g.t1) v = g.v1;
        else if (t >= g.t0) { v = g.v0 + (g.v1 - g.v0) * g.e(clamp((t - g.t0) / (g.t1 - g.t0))); break; }
        else { if (v === undefined) v = g.v0; break; }
      }
      if (v !== undefined) d._s[k] = v;
    }
    paint(d);
  }
  const applyCss = (d, css) => {
    if (!css) return;
    if (typeof css === 'string') { d.style.cssText += ';' + css; return; }
    for (const k in css) { if (k.startsWith('--')) d.style.setProperty(k, css[k]); else d.style[k] = css[k]; }
  };

  /* ---------- context (scene or global overlay) ---------- */
  function makeCtx(root, start, end) {
    const c = { root, start, end, dur: end - start, W: MF.W, H: MF.H, els: [], anim: new Set(), customs: [], ticks: [], words: [], lines: [] };
    const reg = (d, o) => {
      const a = o.anchor || [0.5, 0.5];
      d._ax = a[0]; d._ay = a[1]; d._flow = !!o.flow;
      const st = Object.assign({}, DEF);
      for (const k of PROPS) if (o[k] !== undefined) st[k] = o[k];
      d._init = Object.assign({}, st); d._s = Object.assign({}, st); d._seg = {};
      d.classList.add('mf');
      if (o.qa === false) d.dataset.qaIgnore = '1'; if (o.qa === 'tree') d.dataset.qaTree = '1';
      if (!o.flow) { d.style.position = 'absolute'; d.style.left = '0'; d.style.top = '0'; }
      d.style.transformOrigin = `${a[0] * 100}% ${a[1] * 100}%`;
      d.style.boxSizing = 'border-box';
      paint(d); c.els.push(d); return d;
    };
    c.reg = reg;
    c.el = (tag = 'div', o = {}) => {
      const d = document.createElement(tag);
      if (o.cls) d.className = o.cls;
      if (o.text != null) d.textContent = o.text;
      if (o.html != null) d.innerHTML = o.html;
      applyCss(d, o.css);
      (o.parent || c.cam || root).appendChild(d);
      return reg(d, o);
    };
    c.svg = (w, h, inner, o = {}) => {
      const d = document.createElementNS(NS, 'svg');
      d.setAttribute('viewBox', `0 0 ${w} ${h}`);
      d.style.overflow = 'visible';
      d.innerHTML = inner || '';
      applyCss(d, o.css);
      (o.parent || c.cam || root).appendChild(d);
      return reg(d, Object.assign({ w, h }, o));
    };
    const lastVal = (d, k) => { const g = d._seg[k]; const v = g && g.length ? g[g.length - 1].v1 : d._init[k]; return v == null && k === 'dash' ? 1 : v; };
    c.last = lastVal;
    const add = (d, props, from, at, dur, e) => {
      for (const k in props) {
        if (!PROPS.includes(k)) { MF.warn('unknown prop ' + k); continue; }
        const segs = d._seg[k] || (d._seg[k] = []);
        const v0 = from && from[k] !== undefined ? from[k] : lastVal(d, k);
        segs.push({ t0: at, t1: at + Math.max(dur, 1e-4), v0: v0 == null ? 0 : v0, v1: props[k], e: ez(e) });
        segs.sort((a, b) => a.t0 - b.t0);
      }
      c.anim.add(d); return d;
    };
    c.to = (d, props, at = 0, dur = 0.6, e = 'outCubic') => add(d, props, null, start + at, dur, e);
    c.from = (d, f, at = 0, dur = 0.6, e = 'outCubic') => { const p = {}; for (const k in f) { p[k] = lastVal(d, k); if (p[k] === f[k]) MF.warn(`from-noop:${k} (element rests at the same value; do not set initial ${k} when using K.in/s.from)`); } return add(d, p, f, start + at, dur, e); };
    c.fromTo = (d, f, t, at = 0, dur = 0.6, e = 'outCubic') => add(d, t, f, start + at, dur, e);
    c.set = (d, props) => { Object.assign(d._init, props); Object.assign(d._s, props); paint(d); return d; };
    c.stagger = (list, fn, at = 0, gap = 0.08) => list.forEach((d, i) => fn(d, at + i * gap, i));
    c.custom = (fn, at = 0, dur = 1, e = 'linear') => { c.customs.push({ fn, t0: start + at, dur: Math.max(dur, 1e-4), e: ez(e) }); };
    c.tick = (fn) => { c.ticks.push(fn); };
    c.drive = (d, fn) => c.tick((lt, t) => { Object.assign(d._s, fn(lt, t)); paint(d); });
    c.sfx = (kind, at = 0, gain = 1) => MF.sfx(kind, start + at, gain);
    c.cue = (what, n = 0) => {
      if (typeof what === 'number') return c.words[what] ? c.words[what].start : 0;
      const q = MF.norm(what); let k = 0;
      for (const w of c.words) if (MF.norm(w.w).includes(q) && k++ === n) return w.start;
      MF.warn(`cue not found: "${what}" in scene ${c.id}`); return 0;
    };
    c.hero = (d) => { d.dataset.hero = '1'; return d; };
    c.cueEnd = (what, n = 0) => {
      const q = MF.norm(what); let k = 0;
      for (const w of c.words) if (MF.norm(w.w).includes(q) && k++ === n) return w.end;
      return c.dur;
    };
    return c;
  }
  function run(c, t) {
    for (const d of c.anim) evalEl(d, t);
    for (const u of c.customs) u.fn(u.e(clamp((t - u.t0) / u.dur)), t - c.start);
    for (const f of c.ticks) f(t - c.start, t);
  }

  /* ---------- scenes ---------- */
  MF.scene = (o, build) => {
    const L = MF.T.lines; let a, b, id;
    const bnd = (j) => (j <= 0 ? 0 : j >= L.length ? MF.total : (L[j - 1].end + L[j].start) / 2);
    if (o.line || o.lines) {
      const ids = o.lines || [o.line]; id = o.id || ids.join('+');
      const idx = ids.map((i) => L.findIndex((l) => l.id === i));
      if (idx.some((i) => i < 0)) { MF.warn('scene: unknown line id in ' + ids); return null; }
      a = bnd(Math.min(...idx)); b = bnd(Math.max(...idx) + 1);
    } else { a = o.start; b = o.end; id = o.id || 'scene' + MF.scenes.length; }
    const root = document.createElement('div');
    root.className = 'mf-scene'; root.dataset.id = id; root.style.background = 'var(--bg)';
    document.getElementById('stage').appendChild(root);
    const s = makeCtx(root, a, b); s.id = id; s.index = MF.scenes.length;
    s.cam = s.el('div', { parent: root, x: MF.W / 2, y: MF.H / 2, w: MF.W, h: MF.H });
    s.words = MF.T.words.filter((w) => w.start >= a - 1e-3 && w.start < b).map((w) => Object.assign({}, w, { start: w.start - a, end: w.end - a }));
    s.lines = L.filter((l) => l.start >= a - 1e-3 && l.start < b).map((l) => Object.assign({}, l, { start: l.start - a, end: l.end - a }));
    s.visFrom = a; s.visTo = b;
    s.rootEl = MF.G.reg(root, { x: MF.W / 2, y: MF.H / 2, w: MF.W, h: MF.H });
    s.bgcolor = (css) => { root.style.background = css; };
    MF.scenes.push(s);
    try { build(s, MF.K); } catch (e) { MF.warn(`scene ${id} threw: ${e && e.message}`); console.error(e); }
    return s;
  };
  MF.firstBeat = () => { const s0 = MF.scenes[0]; if (!s0) return null; let m = 1e9; for (const d of s0.anim) { if (d === s0.cam) continue; for (const k in d._seg) { if (!['o', 's', 'x', 'y', 'sx', 'sy', 'dash', 'r', 'w', 'h', 'rx', 'ry'].includes(k)) continue; for (const g of d._seg[k]) m = Math.min(m, Math.max(0, g.t0 - s0.start)); } } for (const u of s0.customs) m = Math.min(m, Math.max(0, u.t0 - s0.start)); return m === 1e9 ? null : +m.toFixed(2); };
  MF.beatInfo = () => MF.scenes.map((s) => {
    const set = new Set(), add = (t) => { if (t >= s.start - 0.05 && t < s.end) set.add(Math.round((t - s.start) / 0.4)); };
    for (const d of s.anim) for (const k in d._seg) { if (!['o', 's', 'x', 'y', 'sx', 'sy', 'dash', 'r', 'w', 'h', 'rx', 'ry'].includes(k)) continue; for (const g of d._seg[k]) add(g.t0); }
    for (const u of s.customs) add(u.t0);
    return { id: s.id, dur: +(s.end - s.start).toFixed(2), beats: set.size };
  });
  MF.sceneStart = (i) => (MF.scenes[i] ? MF.scenes[i].start : 0);
  MF.sceneEnd = (i) => (MF.scenes[i] ? MF.scenes[i].end : MF.total);

  /* ---------- audio cues ---------- */
  MF.sfx = (kind, t, gain = 1) => { MF.use('sfx', kind); MF.sfxCues.push({ kind, t, gain }); };

  /* ---------- seek ---------- */
  MF.seek = (t) => {
    t = clamp(t, 0, MF.total); MF.t = t;
    for (const s of MF.scenes) {
      const vis = t >= s.visFrom - 1e-6 && (t < s.visTo - 1e-6 || (s.visTo >= MF.total - 1e-6 && t <= s.visTo + 1e-6));
      if (vis !== s.visible) { s.root.style.display = vis ? 'block' : 'none'; s.visible = vis; }
      if (vis) run(s, t);
    }
    run(MF.G, t);
  };

  /* ---------- QA (layout) ---------- */
  MF.qa = () => {
    const issues = [], W = MF.W, H = MF.H;
    const eff = (n) => { let o = 1; while (n && n.nodeType === 1) { o *= parseFloat(getComputedStyle(n).opacity || '1'); if (n.dataset && n.dataset.qaTree) return 0; n = n.parentElement; } return o; };
    const texts = [];
    document.querySelectorAll('#stage .mf').forEach((n) => {
      const sc = n.closest('.mf-scene'); if (sc && sc.style.display === 'none') return;
      const r = n.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
      if (n.dataset.qaIgnore || eff(n) < 0.2) return;
      const hasText = n.children.length === 0 && n.textContent.trim().length > 0;
      if (hasText || n.tagName.toLowerCase() === 'svg') {
        if (r.left < -40 || r.right > W + 40 || r.top < -40 || r.bottom > H + 40) {
          if (hasText || (r.width < W * 1.5 && r.height < H * 1.5)) issues.push({ type: 'overflow', el: (n.textContent || n.tagName).trim().slice(0, 30), rect: [r.left | 0, r.top | 0, r.right | 0, r.bottom | 0] });
        }
      }
      if (hasText && n.closest('.mf-sub') === null) texts.push({ r, tx: n.textContent.trim().slice(0, 24) });
    });
    document.querySelectorAll('#stage .mf').forEach((n) => {
      const sc = n.closest('.mf-scene'); if (sc && sc.style.display === 'none') return;
      if (n.dataset.qaIgnore || n.children.length || !n.textContent.trim() || eff(n) < 0.3) return;
      const r = n.getBoundingClientRect(), fs = parseFloat(getComputedStyle(n).fontSize);
      if (r.width < 4) return;
      if (fs < 40) issues.push({ type: 'small-text', el: n.textContent.trim().slice(0, 24), size: Math.round(fs) });
      if (r.left < 56 || r.right > W - 56 || r.bottom > H - 190) if (r.left > -40 && r.right < W + 40) issues.push({ type: 'safe-margin', el: n.textContent.trim().slice(0, 24), rect: [r.left | 0, r.top | 0, r.right | 0, r.bottom | 0] });
    });
    document.querySelectorAll('.mf-scene').forEach((sc) => {
      if (sc.style.display === 'none') return;
      const hs = [...sc.querySelectorAll('[data-hero]')].filter((n) => eff(n) > 0.3);
      if (!hs.length) { issues.push({ type: 'no-hero', scene: sc.dataset.id }); return; }
      const best = Math.max(...hs.map((n) => { const r = n.getBoundingClientRect(); return Math.max(r.width / W, (r.height / H) * 1.35); }));
      if (best < 0.5) issues.push({ type: 'small-hero', scene: sc.dataset.id, cover: +best.toFixed(2) });
    });
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 0 && iy > 0 && (ix * iy) / Math.min(a.width * a.height, b.width * b.height) > 0.35) issues.push({ type: 'text-overlap', a: texts[i].tx, b: texts[j].tx });
    }
    return issues;
  };

  /* ---------- start ---------- */
  MF.start = () => {
    MF.G.root.style.display = 'block';
    const loads = (cfg.fontLoads || []).map((f) => (document.fonts ? document.fonts.load(f, 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي Abc 123').catch(() => MF.warn('font-load-failed: ' + f)) : Promise.resolve()));
    const settled = Promise.all(loads).then(() => (document.fonts ? document.fonts.ready : null));
    return Promise.race([settled, new Promise((r) => setTimeout(r, 20000))]).catch(() => {}).then(() => { MF.seek(0); window.__ready = true; });
  };
  MF._makeCtx = makeCtx;
  for (const k in MF.palette) document.documentElement.style.setProperty('--' + k, MF.palette[k]);
  const stage = document.getElementById('stage');
  if (stage) { stage.style.width = MF.W + 'px'; stage.style.height = MF.H + 'px'; }
  const ov = document.createElement('div');
  ov.id = 'overlay'; ov.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:100;pointer-events:none;overflow:hidden';
  if (stage) stage.appendChild(ov);
  MF.G = makeCtx(ov, 0, MF.total); MF.G.id = 'global';
})();
