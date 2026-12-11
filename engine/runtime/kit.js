/* Motion Factory kit — raw building blocks. Codex composes them differently for every video. */
(() => {
  const MF = window.MF, NS = 'http://www.w3.org/2000/svg';
  const K = (MF.K = {});
  const clamp = MF.clamp;
  const pal = (K.c = Object.assign({ bg: '#0b1020', bg2: '#141b34', primary: '#4f8cff', accent: '#ffb02e', text: '#f4f6ff', muted: '#8b95b8', good: '#2ee6a6', bad: '#ff5d73' }, MF.palette));
  for (const k in pal) document.documentElement.style.setProperty('--' + k, pal[k]);
  const W = MF.W, H = MF.H;
  K.safe = { top: 150, bottom: H - 430, left: 60, right: W - 60 };
  const use = MF.use;
  const LOOK = (K.look = Object.assign({ mode: 'dark', motion: 'snappy', shape: 'round', stroke: 2, grade: 'cinematic', world: ['aurora'], seed: 1, light: { angle: 45 } }, MF.look || {}));
  const PERS = { snappy: { d: 1, main: 'snap', pop: 'overshoot', link: 'smooth' }, smooth: { d: 1.3, main: 'smooth', pop: 'smooth', link: 'smooth' }, bouncy: { d: 1.1, main: 'outBack', pop: 'outElastic', link: 'overshoot' }, sharp: { d: 0.75, main: 'outQuart', pop: 'swift', link: 'swift' }, floaty: { d: 1.6, main: 'inOutSine', pop: 'outSine', link: 'inOutSine' }, mechanical: { d: 0.9, main: 'inOutQuart', pop: 'inOutQuart', link: 'inOutQuart' } };
  K.persona = PERS[LOOK.motion] || PERS.snappy;
  const RAD = { round: 36, sharp: 6, pill: 60, organic: 54 }, BADGE = { round: 'squircle', sharp: 'square', pill: 'circle', organic: 'circle' };
  K.radius = RAD[LOOK.shape] || 36;
  /** Unified light: every shadow falls the same way. depth 0.5 (subtle) .. 2 (floating). */
  K.shadow = (depth = 1, c = 'rgba(0,0,0,0.45)') => { const a = ((LOOK.light && LOOK.light.angle) || 45) * Math.PI / 180, d = depth * 22; return `${(Math.cos(a) * d).toFixed(0)}px ${(Math.sin(a) * d * 1.2).toFixed(0)}px ${(depth * 46).toFixed(0)}px ${c}, inset 0 1px 0 rgba(255,255,255,0.16)`; };

  /* ---------- random (seeded) ---------- */
  const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  K.rng = (seed) => { let a = (typeof seed === 'string' ? hash(seed) : seed) >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const R = (s) => K.rng(MF.id + ':' + s);
  K.hexA = (hex, a) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  K.ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ---------- text ---------- */
  K.text = (s, str, o = {}) => {
    use('text', 'text');
    return s.el('div', Object.assign({}, o, { text: str, css: Object.assign({ fontSize: (o.size || 64) + 'px', fontWeight: o.weight || 800, color: o.color || 'var(--text)', width: o.width ? o.width + 'px' : 'auto', textAlign: o.align || 'center', lineHeight: o.lh || 1.3, whiteSpace: o.nowrap ? 'nowrap' : 'normal', letterSpacing: 'normal', fontFamily: o.font === 'display' ? 'var(--font-display)' : o.font === 'body' ? 'var(--font-body)' : o.font || ((o.size || 64) >= 90 ? 'var(--font-display)' : 'var(--font-body)'), textShadow: o.shadow || 'none' }, o.css || {}) }));
  };
  const INS = {
    pop: [{ s: 0.3, o: 0 }, 'overshoot', 0.5], popHard: [{ s: 0, o: 0, r: -12 }, 'outBackHard', 0.6], rise: [{ y: 90, o: 0 }, 'snap', 0.65], fall: [{ y: -90, o: 0 }, 'snap', 0.65],
    slideL: [{ x: -240, o: 0, bx: 40 }, 'snap', 0.65], slideR: [{ x: 240, o: 0, bx: 40 }, 'snap', 0.65], fade: [{ o: 0 }, 'linear', 0.4], blur: [{ blur: 22, o: 0, s: 1.15 }, 'snap', 0.7],
    zoom: [{ s: 1.8, o: 0, blur: 14 }, 'snap', 0.7], flip: [{ rx: 90, o: 0 }, 'outBack', 0.7], spin: [{ r: -160, s: 0.2, o: 0 }, 'outBack', 0.8], elastic: [{ s: 0, o: 0 }, 'outElastic', 0.9], anticip: [{ s: 0.6, o: 0 }, 'anticip', 0.75],
    wipeX: [{ sx: 0 }, 'outCubic', 0.5], wipeY: [{ sy: 0 }, 'outCubic', 0.5], draw: [{ dash: 0 }, 'inOutCubic', 0.9],
  };
  const REL = ['x', 'y'];
  K.motionsIn = Object.keys(INS);
  K.in = (s, d, kind = 'pop', at = 0, dur) => {
    const e = INS[kind]; if (!e) { MF.warn('unknown in-motion ' + kind); return d; }
    use('motion', 'in:' + kind);
    const per = K.persona, ease = e[1] === 'snap' ? per.main : e[1] === 'overshoot' ? per.pop : e[1];
    const f = {}; for (const k in e[0]) f[k] = REL.includes(k) ? s.last(d, k) + e[0][k] : e[0][k];
    return s.from(d, f, at, (dur || e[2]) * (dur ? 1 : per.d), ease);
  };
  const OUTS = { fade: { o: 0 }, shrink: { s: 0, o: 0 }, sink: { y: 80, o: 0 }, lift: { y: -80, o: 0 }, slideL: { x: -220, o: 0 }, slideR: { x: 220, o: 0 }, blur: { blur: 24, o: 0 }, zoom: { s: 1.6, o: 0 } };
  K.motionsOut = Object.keys(OUTS);
  K.out = (s, d, kind = 'fade', at = 0, dur = 0.4) => {
    const e = OUTS[kind]; if (!e) { MF.warn('unknown out-motion ' + kind); return d; }
    use('motion', 'out:' + kind);
    const t = {}; for (const k in e) t[k] = REL.includes(k) ? s.last(d, k) + e[k] : e[k];
    return s.to(d, t, at, dur, 'inCubic');
  };
  K.counter = (s, d, from, to, at = 0, dur = 1.2, o = {}) => {
    use('motion', 'counter');
    const fmt = o.fmt || ((v) => { const r = Math.round(v * (o.dec ? 10 ** o.dec : 1)) / (o.dec ? 10 ** o.dec : 1); let t = r.toLocaleString('en-US'); if (o.ar) t = K.ar(t); return (o.prefix || '') + t + (o.suffix || ''); });
    s.custom((p) => { d.textContent = fmt(from + (to - from) * p); }, at, dur, o.ease || 'outCubic');
    d.textContent = fmt(from);
  };
  K.kinetic = (s, o = {}) => {
    use('text', 'kinetic:' + (o.from || 'rise'));
    const words = o.words || (o.text || '').split(/\s+/).filter(Boolean).map((w) => ({ w }));
    const sync = o.sync ? s.words.slice(o.range ? o.range[0] : 0, o.range ? o.range[1] : undefined) : null;
    const box = s.el('div', { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, w: o.width || W - 160, css: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: (o.gapY || 14) + 'px ' + (o.gapX || 22) + 'px', direction: 'rtl' } });
    const spans = words.map((wd, i) => {
      if (o.from === 'mask') {
        const sz = wd.size || o.size || 90, wrap = s.el('span', { flow: true, parent: box, css: { display: 'inline-block', overflow: 'hidden', padding: '0.14em 0.08em' } });
        const inner = s.el('span', { flow: true, parent: wrap, text: wd.w || wd, css: { display: 'inline-block', fontFamily: 'var(--font-display)', fontSize: sz + 'px', fontWeight: o.weight || 900, color: (o.hi && o.hi.includes(i) ? o.hiColor || 'var(--accent)' : wd.color || o.color || 'var(--text)'), lineHeight: 1.25 } });
        const at = sync && sync[i] ? sync[i].start : (o.at || 0) + i * (o.gap == null ? 0.13 : o.gap);
        s.from(inner, { y: sz * 1.5 }, at, o.dur || 0.75, 'outQuart'); return inner;
      }
      const sp = s.el('span', { flow: true, parent: box, text: wd.w || wd, css: { display: 'inline-block', fontFamily: 'var(--font-display)', fontSize: (wd.size || o.size || 90) + 'px', fontWeight: o.weight || 900, color: (o.hi && o.hi.includes(i) ? o.hiColor || 'var(--accent)' : wd.color || o.color || 'var(--text)'), lineHeight: 1.25, textShadow: o.shadow || 'none' } });
      const at = sync && sync[i] ? sync[i].start : (o.at || 0) + i * (o.gap == null ? 0.13 : o.gap);
      K.in(s, sp, o.from || 'rise', at, o.dur);
      return sp;
    });
    return { box, spans };
  };

  /* ---------- icons ---------- */
  const B = {
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/>',
    'wifi-off': '<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M5 12.86a10 10 0 0 1 5.17-2.7"/><path d="M13.9 10.2A10 10 0 0 1 19 12.86"/><path d="M2 8.82a15 15 0 0 1 4.18-2.5"/><path d="M10.66 5A15 15 0 0 1 22 8.82"/><path d="m2 2 20 20"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    landmark: '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    hospital: '<path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/>',
    cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"/><path d="M17 12h2a3 3 0 0 1 0 6h-2"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    'circle-help': '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  };
  const ALIAS = { 'bar-chart': 'chart-bar', 'bar-chart-2': 'chart-column', 'line-chart': 'chart-line', 'pie-chart': 'chart-pie', 'chart-bar': 'bar-chart', 'chart-line': 'line-chart', 'chart-pie': 'pie-chart', 'alert-triangle': 'triangle-alert', 'triangle-alert': 'alert-triangle', 'help-circle': 'circle-help', 'circle-help': 'help-circle', 'check-circle': 'circle-check', 'circle-check': 'check-circle', 'x-circle': 'circle-x', 'circle-x': 'x-circle' };
  K.iconInner = (name) => {
    const L = window.MF_ICONS || {}; const n = String(name).toLowerCase().trim().replace(/[\s_]+/g, '-');
    return L[n] || B[n] || (ALIAS[n] && (L[ALIAS[n]] || B[ALIAS[n]])) || null;
  };
  K.icon = (s, name, o = {}) => {
    let inner = K.iconInner(name); use('icon', name);
    if (!inner) { MF.warn('missing-icon:' + name); inner = B['circle-help']; }
    const size = o.size || 120;
    const d = s.svg(24, 24, inner, Object.assign({}, o, { w: size, h: size }));
    d.setAttribute('fill', o.fill || 'none'); d.setAttribute('stroke', 'currentColor'); d.setAttribute('stroke-width', o.stroke || LOOK.stroke);
    d.setAttribute('stroke-linecap', 'round'); d.setAttribute('stroke-linejoin', 'round');
    d.style.color = o.color || 'var(--text)';
    if (o.glow) d._fx = `drop-shadow(0 0 ${o.glowSize || 18}px ${o.glow === true ? pal.primary : o.glow}) `;
    return d;
  };
  K.iconBadge = (s, name, o = {}) => {
    const size = o.size || 200, shp = o.shape || BADGE[LOOK.shape] || 'squircle', rad = shp === 'circle' ? size / 2 : shp === 'square' ? Math.max(6, size * 0.06) : size * 0.28;
    const g = s.el('div', Object.assign({}, o, { w: size, h: size, css: { borderRadius: rad + 'px', background: o.fill || `linear-gradient(145deg, ${pal.primary}, ${K.hexA(pal.primary, 0.55)})`, boxShadow: o.shadow || `0 18px 50px ${K.hexA(pal.primary, 0.35)}`, border: o.border || 'none' } }));
    g.icon = K.icon(s, name, { parent: g, x: size / 2, y: size / 2, size: size * 0.52, color: o.color || '#fff', stroke: o.stroke || 2 });
    return g;
  };

  /* ---------- shapes ---------- */
  const poly = (n, r = 46, rot = -90, inner) => { const pts = []; for (let i = 0; i < (inner ? n * 2 : n); i++) { const rr = inner && i % 2 ? inner : r; const a = ((rot + (360 / (inner ? n * 2 : n)) * i) * Math.PI) / 180; pts.push((50 + rr * Math.cos(a)).toFixed(2) + ',' + (50 + rr * Math.sin(a)).toFixed(2)); } return pts.join(' '); };
  const blobPath = (rnd, n = 8) => { const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 34 + rnd() * 14; p.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]); } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = 'M' + m(p[n - 1], p[0]).join(','); for (let i = 0; i < n; i++) d += ' Q' + p[i].join(',') + ' ' + m(p[i], p[(i + 1) % n]).join(','); return d + 'Z'; };
  K.shape = (s, kind = 'circle', o = {}) => {
    use('shape', kind);
    const fill = o.fill == null ? 'var(--primary)' : o.fill, st = o.stroke || 'none', sw = o.sw || 4;
    const at = `fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    const m = {
      circle: `<circle cx="50" cy="50" r="46" ${at}/>`, ring: `<circle cx="50" cy="50" r="44" fill="none" stroke="${o.stroke || fill}" stroke-width="${o.sw || 6}"/>`,
      rect: `<rect x="4" y="4" width="92" height="92" rx="${o.rx == null ? 14 : o.rx}" ${at}/>`, pill: `<rect x="2" y="30" width="96" height="40" rx="20" ${at}/>`,
      tri: `<polygon points="${poly(3, 50, -90)}" ${at}/>`, diamond: `<polygon points="${poly(4, 48, -90)}" ${at}/>`, hex: `<polygon points="${poly(6, 47, 0)}" ${at}/>`,
      pent: `<polygon points="${poly(5, 47)}" ${at}/>`, star: `<polygon points="${poly(5, 48, -90, 20)}" ${at}/>`, burst: `<polygon points="${poly(12, 48, -90, 32)}" ${at}/>`,
      cross: `<path d="M38 6h24v32h32v24H62v32H38V62H6V38h32z" ${at}/>`, blob: `<path d="${blobPath(R('blob' + (o.seed || 0)))}" ${at}/>`,
    };
    if (!m[kind]) { MF.warn('unknown shape ' + kind); kind = 'circle'; }
    return s.svg(100, 100, m[kind], Object.assign({}, o, { w: o.size || 200, h: o.size || 200 }));
  };
  K.pulse = (s, o = {}) => {
    use('motion', 'pulse');
    const r = K.shape(s, 'ring', { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, size: o.size || 300, stroke: o.color || pal.accent, sw: o.sw || 5, o: 0, qa: false });
    const at = o.at || 0, d = o.dur || 1.1;
    s.to(r, { o: 0.9, s: 0.6 }, at, 0.01, 'linear'); s.to(r, { o: 0, s: o.scale || 3.2 }, at + 0.01, d, 'outCubic');
    return r;
  };
  K.shapeKinds = ['circle', 'ring', 'rect', 'pill', 'tri', 'diamond', 'hex', 'pent', 'star', 'burst', 'cross', 'blob'];
  K.path = (s, d, o = {}) => {
    use('shape', 'path');
    return s.svg(W, H, `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.color || 'var(--primary)'}" stroke-width="${o.width || 8}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"/>`, Object.assign({ x: W / 2, y: H / 2, w: W, h: H, qa: false }, o));
  };
  K.connector = (ax, ay, bx, by, curve = 0.3) => { const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay; return `M${ax},${ay} Q${mx - dy * curve},${my + dx * curve} ${bx},${by}`; };
  K.card = (s, o = {}) => s.el('div', Object.assign({}, o, { css: Object.assign({ borderRadius: (o.radius == null ? K.radius : o.radius) + 'px', background: o.fill || 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.02) 40%), var(--bg2)', border: o.border || '1.5px solid rgba(255,255,255,0.14)', boxShadow: o.shadow || K.shadow(1.3) }, o.css || {}) }));
  K.phone = (s, o = {}) => {
    use('device', 'phone');
    const w = o.w || 380, h = o.h || Math.round(w * 2.05), bz = Math.round(w * 0.035);
    const p = s.el('div', Object.assign({}, o, { w, h, css: { borderRadius: w * 0.14 + 'px', background: o.frame || '#05070f', boxShadow: '0 40px 90px rgba(0,0,0,0.5), inset 0 0 0 3px #2a3150' } }));
    p.screen = s.el('div', { parent: p, anchor: [0, 0], x: bz, y: bz, w: w - bz * 2, h: h - bz * 2, qa: false, css: { borderRadius: w * 0.115 + 'px', background: o.screen || 'var(--bg2)', overflow: 'hidden' } });
    s.el('div', { parent: p, x: w / 2, y: bz + 18, w: w * 0.26, h: 22, qa: false, css: { borderRadius: '12px', background: '#05070f' } });
    return p;
  };
  K.browser = (s, o = {}) => {
    use('device', 'browser');
    const w = o.w || 860, h = o.h || 540, bar = 64;
    const b = s.el('div', Object.assign({}, o, { w, h, css: { borderRadius: '26px', background: o.screen || 'var(--bg2)', boxShadow: '0 30px 80px rgba(0,0,0,0.45)', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.1)' } }));
    const hd = s.el('div', { parent: b, anchor: [0, 0], x: 0, y: 0, w, h: bar, qa: false, css: { background: 'rgba(255,255,255,0.06)' } });
    [pal.bad, pal.accent, pal.good].forEach((c, i) => s.el('div', { parent: hd, x: 34 + i * 30, y: bar / 2, w: 16, h: 16, qa: false, css: { borderRadius: '50%', background: c } }));
    s.el('div', { parent: hd, x: w / 2 + 40, y: bar / 2, w: w * 0.55, h: 34, qa: false, text: o.url || '', css: { borderRadius: '17px', background: 'rgba(255,255,255,0.08)', color: 'var(--muted)', fontSize: '20px', textAlign: 'center', lineHeight: '34px', direction: 'ltr' } });
    b.content = s.el('div', { parent: b, anchor: [0, 0], x: 0, y: bar, w, h: h - bar, qa: false, css: { overflow: 'hidden' } });
    return b;
  };

  /* ---------- charts ---------- */
  K.bars = (s, o = {}) => {
    use('chart', 'bars');
    const vals = o.values || [3, 5, 4, 8], n = vals.length, w = o.w || 700, h = o.h || 420, gap = o.gap || 28, bw = (w - gap * (n - 1)) / n, mx = Math.max(...vals) * 1.08;
    const g = s.el('div', { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, w, h, qa: false });
    const bars = vals.map((v, i) => {
      const hh = (v / mx) * h, col = (o.colors && o.colors[i]) || (o.hi === i ? pal.accent : pal.primary);
      const b = s.el('div', { parent: g, anchor: [0.5, 1], x: i * (bw + gap) + bw / 2, y: h, w: bw, h: hh, qa: false, css: { background: `linear-gradient(180deg, ${col}, ${K.hexA(col, 0.55)})`, borderRadius: Math.min(22, bw / 3) + 'px ' + Math.min(22, bw / 3) + 'px 6px 6px', boxShadow: `0 0 40px ${K.hexA(col, 0.35)}` } });
      s.from(b, { sy: 0 }, (o.at || 0) + i * (o.stagger == null ? 0.12 : o.stagger), o.dur || 0.8, 'outBack');
      if (o.labels) { const l = s.el('div', { parent: g, x: i * (bw + gap) + bw / 2, y: h + 38, text: o.labels[i], css: { color: 'var(--muted)', fontSize: '30px', fontWeight: 700, whiteSpace: 'nowrap' } }); K.in(s, l, 'fade', (o.at || 0) + i * 0.12 + 0.3); }
      return b;
    });
    return { box: g, bars };
  };
  K.lineChart = (s, o = {}) => {
    use('chart', 'line');
    const vals = o.values || [2, 3, 2.5, 5, 4, 7, 9], w = o.w || 760, h = o.h || 420, mx = Math.max(...vals), mn = Math.min(...vals), col = o.color || pal.primary;
    const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - ((v - mn) / (mx - mn || 1)) * (h * 0.86) - h * 0.07]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const id = 'lg' + Math.floor(R('lc' + (o.x || 0) + (o.y || 0))() * 1e6);
    const svg = s.svg(w, h, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path class="area" d="${d} L${w},${h} L0,${h}Z" fill="url(#${id})" stroke="none"/><path class="ln" d="${d}" fill="none" stroke="${col}" stroke-width="${o.sw || 8}" stroke-linecap="round" stroke-linejoin="round"/>` + pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${pal.text}" stroke="${col}" stroke-width="4"/>`).join(''), { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, qa: false });
    const area = svg.querySelector('.area'), ln = svg.querySelector('.ln'), dots = [...svg.querySelectorAll('circle')];
    ln.setAttribute('pathLength', '1'); ln.style.strokeDasharray = '1 1';
    const at = o.at || 0, dur = o.dur || 1.6;
    s.custom((p) => { ln.style.strokeDashoffset = String(1 - p); area.style.opacity = clamp((p - 0.3) / 0.7); dots.forEach((c, i) => { const q = clamp((p * vals.length - i) / 1.2); c.style.opacity = q; }); }, at, dur, 'inOutCubic');
    return svg;
  };
  K.donut = (s, o = {}) => {
    use('chart', 'donut');
    const size = o.size || 420, col = o.color || pal.primary, pct = o.pct == null ? 0.7 : o.pct;
    const g = s.el('div', { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, w: size, h: size, qa: false });
    s.svg(100, 100, `<circle cx="50" cy="50" r="42" fill="none" stroke="${o.track || (K.look.mode === 'light' ? 'rgba(90,60,30,0.14)' : 'rgba(255,255,255,0.1)')}" stroke-width="9"/><circle class="arc" cx="50" cy="50" r="42" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" transform="rotate(-90 50 50)" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`, { parent: g, x: size / 2, y: size / 2, w: size, h: size, qa: false });
    const arc = g.querySelector('.arc');
    const lab = o.label === false ? null : K.text(s, '0%', { parent: g, x: size / 2, y: size / 2, size: size * 0.2, color: col });
    s.custom((p) => { arc.style.strokeDashoffset = String(1 - pct * p); if (lab) lab.textContent = (o.ar ? K.ar(Math.round(pct * p * 100)) : Math.round(pct * p * 100)) + '%'; }, o.at || 0, o.dur || 1.4, 'outCubic');
    return g;
  };

  /* ---------- composite visuals ---------- */
  K.network = (s, o = {}) => {
    use('visual', 'network');
    const rnd = R('net' + (o.seed || 0)), x0 = o.x == null ? W / 2 : o.x, y0 = o.y == null ? H / 2 : o.y, w = o.w || 900, h = o.h || 900, n = o.nodes || 9, at = o.at || 0;
    const pts = []; let tries = 0;
    while (pts.length < n && tries++ < 400) { const p = [rnd() * w - w / 2, rnd() * h - h / 2]; if (pts.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > Math.min(w, h) / (n * 0.42))) pts.push(p); }
    const links = [], seen = new Set();
    pts.forEach((p, i) => { pts.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])]).filter((a) => a[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (!seen.has(k)) { seen.add(k); links.push([i, j, rnd(), rnd()]); } }); });
    const cut = o.cutAt, cutSpread = o.cutSpread || 1.2, ac = o.color || pal.primary;
    const svg = s.svg(w, h, links.map((l) => `<line x1="${pts[l[0]][0] + w / 2}" y1="${pts[l[0]][1] + h / 2}" x2="${pts[l[1]][0] + w / 2}" y2="${pts[l[1]][1] + h / 2}" stroke="${ac}" stroke-width="4" opacity="0.55"/>`).join('') + links.map(() => `<circle r="9" fill="${pal.text}"/>`).join('') + pts.map((p) => `<circle cx="${p[0] + w / 2}" cy="${p[1] + h / 2}" r="${o.nodeR || 22}" fill="${pal.bg2}" stroke="${ac}" stroke-width="6"/>`).join(''), { x: x0, y: y0, qa: false });
    const lines = [...svg.querySelectorAll('line')], pk = [...svg.querySelectorAll('circle')].slice(0, links.length), nodes = [...svg.querySelectorAll('circle')].slice(links.length);
    s.tick((lt) => {
      links.forEach((l, i) => {
        const a = pts[l[0]], b = pts[l[1]], dieT = cut == null ? 1e9 : cut + l[2] * cutSpread, dead = lt >= dieT, vis = clamp((lt - at - l[3] * 0.6) / 0.5);
        lines[i].setAttribute('stroke', dead ? pal.bad : ac); lines[i].setAttribute('opacity', dead ? 0.25 * vis : 0.55 * vis); lines[i].setAttribute('stroke-dasharray', dead ? '10 14' : 'none');
        const p = (((lt - at) * (o.speed || 0.45) + l[3]) % 1 + 1) % 1, q = l[2] > 0.5 ? p : 1 - p;
        pk[i].setAttribute('cx', a[0] + w / 2 + (b[0] - a[0]) * q); pk[i].setAttribute('cy', a[1] + h / 2 + (b[1] - a[1]) * q); pk[i].setAttribute('opacity', dead || vis < 1 ? 0 : 1);
      });
      nodes.forEach((c, i) => { const dead = cut != null && lt >= cut + cutSpread + 0.2; const pop = clamp((lt - at - i * 0.07) / 0.4); c.setAttribute('r', (o.nodeR || 22) * MF.ease.outBack(pop)); c.setAttribute('stroke', dead ? pal.muted : ac); c.setAttribute('fill', dead ? '#0c0f1c' : pal.bg2); });
    });
    return svg;
  };
  K.globe = (s, o = {}) => {
    use('visual', 'globe');
    const r = o.r || 320, col = o.color || pal.primary, n = o.meridians || 6, m = 6;
    const svg = s.svg(r * 2 + 20, r * 2 + 20, `<circle cx="${r + 10}" cy="${r + 10}" r="${r}" fill="${K.hexA(col, 0.07)}" stroke="${col}" stroke-width="5"/>` + Array.from({ length: n }, () => `<ellipse cx="${r + 10}" cy="${r + 10}" ry="${r}" fill="none" stroke="${col}" stroke-width="3" opacity=".7"/>`).join('') + Array.from({ length: m }, () => `<ellipse cx="${r + 10}" rx="1" ry="1" fill="none" stroke="${col}" stroke-width="3" opacity=".5"/>`).join(''), { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, qa: false });
    const el = [...svg.querySelectorAll('ellipse')], mer = el.slice(0, n), lat = el.slice(n);
    s.tick((lt) => { mer.forEach((e, i) => e.setAttribute('rx', Math.abs(Math.cos((i / n) * Math.PI + lt * (o.spin || 0.6))) * r)); lat.forEach((e, i) => { const a = ((i + 1) / (m + 1)) * Math.PI, cy = r + 10 - Math.cos(a) * r, rr = Math.sin(a) * r; e.setAttribute('cy', cy); e.setAttribute('rx', rr); e.setAttribute('ry', rr * 0.16); }); });
    return svg;
  };
  K.orbit = (s, items, o = {}) => {
    use('visual', 'orbit');
    const cx = o.x == null ? W / 2 : o.x, cy = o.y == null ? H / 2 : o.y, rr = o.r || 360, tilt = o.tilt == null ? 0.45 : o.tilt, sz = o.size || 130;
    const els = items.map((nm, i) => { const b = K.iconBadge(s, nm, { size: sz, shape: 'circle', fill: o.fill }); b._i = i; return b; });
    s.tick((lt) => els.forEach((b, i) => { const a = (i / els.length) * Math.PI * 2 + lt * (o.speed || 0.5), depth = (Math.sin(a) + 1) / 2; Object.assign(b._s, { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * tilt, s: 0.7 + depth * 0.45, o: (o.appearAt == null ? 1 : clamp((lt - o.appearAt - i * 0.1) / 0.4)) * (0.55 + depth * 0.45) }); MF.paint(b); b.style.zIndex = depth > 0.5 ? 5 : -1; }));
    return els;
  };

  /* ---------- backgrounds ---------- */
  K.bgKinds = ['gradient', 'grid', 'particles', 'rings', 'waves', 'beams', 'hex'];
  K.bg = (s, kind = 'gradient', o = {}) => {
    use('bg', kind);
    const c1 = o.c1 || pal.primary, c2 = o.c2 || pal.accent, rnd = R('bg' + kind + s.id), box = s.el('div', { parent: s.root, x: W / 2, y: H / 2, w: W, h: H, qa: 'tree', css: { overflow: 'hidden' } });
    s.root.insertBefore(box, s.cam);
    if (o.base) s.bgcolor(o.base);
    if (kind === 'gradient') {
      const blobs = [c1, c2, o.c3 || pal.good].map((c, i) => s.el('div', { parent: box, x: W / 2, y: H / 2, w: 1100, h: 1100, qa: false, css: { background: `radial-gradient(circle, ${K.hexA(c, 0.5)} 0%, transparent 62%)` } }));
      s.drive(box, () => ({})); blobs.forEach((b, i) => s.drive(b, (lt) => ({ x: W * (0.2 + 0.6 * ((Math.sin(lt * (0.35 + i * 0.13) + i * 2) + 1) / 2)), y: H * (0.18 + 0.64 * ((Math.cos(lt * (0.27 + i * 0.1) + i) + 1) / 2)), o: o.alpha || 0.9 })));
    } else if (kind === 'grid') {
      const hz = o.horizon || H * 0.42, N = 14, V = 18;
      let html = ''; for (let i = 0; i < N; i++) html += '<line class="h" x1="0" x2="' + W + '" stroke="' + c1 + '" stroke-width="2"/>';
      for (let i = -V / 2; i <= V / 2; i++) html += `<line x1="${W / 2}" y1="${hz}" x2="${W / 2 + i * (W / 5)}" y2="${H}" stroke="${c1}" stroke-width="2" opacity=".45"/>`;
      const sv = s.svg(W, H, html, { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false }), hl = [...sv.querySelectorAll('.h')];
      s.tick((lt) => hl.forEach((l, i) => { const z = ((i + lt * (o.speed || 0.35)) % N) / N, y = hz + (H - hz) * z * z; l.setAttribute('y1', y); l.setAttribute('y2', y); l.setAttribute('opacity', 0.15 + z * 0.6); }));
    } else if (kind === 'particles') {
      const n = o.n || 70, P = Array.from({ length: n }, () => [rnd() * W, rnd() * H, 2 + rnd() * 6, 18 + rnd() * 60, rnd() * 6.28, rnd()]);
      const sv = s.svg(W, H, P.map((p) => `<circle r="${p[2]}" fill="${p[5] > 0.5 ? c1 : c2}"/>`).join(''), { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false }), cs = [...sv.querySelectorAll('circle')];
      s.tick((lt) => cs.forEach((c, i) => { const p = P[i]; c.setAttribute('cx', p[0] + Math.sin(lt * 0.6 + p[4]) * 24); c.setAttribute('cy', (((p[1] - lt * p[3]) % H) + H) % H); c.setAttribute('opacity', 0.25 + 0.5 * p[2] / 8); }));
    } else if (kind === 'rings') {
      const n = o.n || 6, cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? H / 2 : o.cy;
      const sv = s.svg(W, H, Array.from({ length: n }, () => `<circle cx="${cx}" cy="${cy}" fill="none" stroke="${c1}" stroke-width="3"/>`).join(''), { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false }), cs = [...sv.querySelectorAll('circle')];
      s.tick((lt) => cs.forEach((c, i) => { const f = ((lt * (o.speed || 0.18) + i / n) % 1 + 1) % 1; c.setAttribute('r', f * (o.R || 1100)); c.setAttribute('opacity', (1 - f) * 0.6); }));
    } else if (kind === 'waves') {
      const n = 4, sv = s.svg(W, H, Array.from({ length: n }, (_, i) => `<path fill="${K.hexA(i % 2 ? c1 : c2, 0.05 + i * 0.015)}"/>`).join(''), { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false }), ps = [...sv.querySelectorAll('path')];
      s.tick((lt) => ps.forEach((p, i) => { let d = 'M0,' + H; for (let x = 0; x <= W; x += 30) d += ' L' + x + ',' + (H * (o.level || 0.72) + i * 90 + Math.sin(x * 0.006 + lt * (0.8 + i * 0.3) + i) * (50 + i * 14)); p.setAttribute('d', d + ` L${W},${H}Z`); }));
    } else if (kind === 'beams') {
      const n = o.n || 5, bs = Array.from({ length: n }, (_, i) => s.el('div', { parent: box, x: W / 2, y: H / 2, w: 180 + rnd() * 220, h: H * 2, r: 22, qa: false, css: { background: `linear-gradient(90deg, transparent, ${K.hexA(i % 2 ? c1 : c2, 0.22)}, transparent)` } }));
      bs.forEach((b, i) => s.drive(b, (lt) => ({ x: ((((i / n) * W * 1.4 + lt * (30 + i * 9)) % (W * 1.4)) - W * 0.2), r: 22 + Math.sin(lt * 0.2 + i) * 4 })));
    } else if (kind === 'hex') {
      const cols = 9, rows = 16, sz = W / cols, polys = []; let html = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) { const cx = c * sz + (r % 2 ? sz / 2 : 0), cy = r * sz * 0.87, pts = Array.from({ length: 6 }, (_, k) => (cx + (sz / 2.1) * Math.cos((Math.PI / 3) * k + Math.PI / 6)).toFixed(1) + ',' + (cy + (sz / 2.1) * Math.sin((Math.PI / 3) * k + Math.PI / 6)).toFixed(1)).join(' '); html += `<polygon points="${pts}" fill="${c1}" stroke="${c1}" stroke-width="2"/>`; polys.push([cx, cy]); }
      const sv = s.svg(W, H, html, { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false }), ps = [...sv.querySelectorAll('polygon')];
      s.tick((lt) => ps.forEach((p, i) => { const q = polys[i], v = (Math.sin(Math.hypot(q[0] - W / 2, q[1] - H / 2) * 0.006 - lt * 1.4) + 1) / 2; p.setAttribute('fill-opacity', 0.02 + v * 0.16); p.setAttribute('stroke-opacity', 0.06 + v * 0.3); }));
    } else MF.warn('unknown bg ' + kind);
    return box;
  };

  /* ---------- transitions (global overlay, cover at boundary) ---------- */
  K.transitionKinds = ['wipe', 'stripes', 'blinds', 'iris', 'flash', 'glitch'];
  K.transition = (kind, at, dur = 0.6, o = {}) => {
    const G = MF.G, h = dur / 2, a0 = at - h, col = o.color || pal.primary, col2 = o.color2 || pal.accent; use('transition', kind);
    const sfx = o.sfx === undefined ? (kind === 'flash' ? 'hit' : kind === 'glitch' ? 'glitch' : 'whoosh') : o.sfx; if (sfx) MF.sfx(sfx, a0 + h * 0.2, o.gain || 0.9);
    const mkWipe = (c, lag, dir) => { const horiz = dir === 'l' || dir === 'r', sg = dir === 'l' || dir === 'u' ? 1 : -1, ax = horiz ? 'x' : 'y', D = horiz ? W : H, p = G.el('div', { x: horiz ? (sg > 0 ? -D / 2 : 1.5 * D) : W / 2, y: horiz ? H / 2 : sg > 0 ? -D / 2 : 1.5 * D, w: W + 4, h: H + 4, qa: false, css: { background: c } }); G.to(p, { [ax]: D / 2 }, a0 + lag, h, 'inOutCubic'); G.to(p, { [ax]: sg > 0 ? 1.5 * D : -D / 2 }, at + lag, h, 'inOutCubic'); };
    if (kind === 'wipe') { const d = o.dir || 'l'; mkWipe(col2, 0.07, d); mkWipe(col, 0, d); }
    else if (kind === 'stripes') { const n = o.n || 6, bh = H / n + 2; for (let i = 0; i < n; i++) { const fromL = i % 2 === 0, p = G.el('div', { x: fromL ? -W / 2 : 1.5 * W, y: (i + 0.5) * (H / n), w: W + 4, h: bh, qa: false, css: { background: i % 3 === 0 ? col2 : i % 3 === 1 ? col : pal.bg2 } }), lag = i * 0.035; G.to(p, { x: W / 2 }, a0 + lag, h, 'inOutCubic'); G.to(p, { x: fromL ? 1.5 * W : -W / 2 }, at + lag, h, 'inOutCubic'); } }
    else if (kind === 'blinds') { const n = o.n || 8, bw = W / n + 2; for (let i = 0; i < n; i++) { const p = G.el('div', { x: (i + 0.5) * (W / n), y: H / 2, w: bw, h: H + 4, sx: 0, qa: false, css: { background: i % 2 ? col : col2 } }), lag = i * 0.03; G.to(p, { sx: 1 }, a0 + lag, h * 0.9, 'inOutQuad'); G.to(p, { sx: 0 }, at + lag, h * 0.9, 'inOutQuad'); } }
    else if (kind === 'iris') {
      const cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? H / 2 : o.cy, RR = Math.hypot(W, H), p = G.el('div', { x: W / 2, y: H / 2, w: W, h: H, qa: false, css: { background: col } });
      G.custom((q) => { if (q < 0.5) { const r = RR * MF.ease.inOutCubic(q * 2); p.style.webkitMaskImage = p.style.maskImage = 'none'; p.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`; } else { const r = RR * MF.ease.inOutCubic((q - 0.5) * 2); p.style.clipPath = 'none'; const ux = o.cx2 == null ? cx : o.cx2, uy = o.cy2 == null ? cy : o.cy2; p.style.webkitMaskImage = p.style.maskImage = q >= 1 ? 'linear-gradient(transparent,transparent)' : `radial-gradient(circle at ${ux}px ${uy}px, transparent ${r}px, #000 ${r + 1}px)`; } }, a0, dur, 'linear');
    } else if (kind === 'flash') { const p = G.el('div', { x: W / 2, y: H / 2, w: W, h: H, o: 0, qa: false, css: { background: o.color || '#fff' } }); G.to(p, { o: 1 }, a0, h * 0.7, 'outQuad'); G.to(p, { o: 0 }, at, h * 1.3, 'outCubic'); }
    else if (kind === 'glitch') {
      const box = G.el('div', { x: W / 2, y: H / 2, w: W, h: H, qa: false }), cols = [pal.bad, pal.primary, pal.good, '#fff'];
      G.tick((lt, t) => { const on = Math.abs(t - at) < h; if (!on) { if (box._on) { box.innerHTML = ''; box._on = false; } return; } box._on = true; const r = K.rng('gl' + Math.floor(t * 30)); let hh = ''; for (let i = 0; i < 12; i++) { const y = r() * H, sh = 20 + r() * 160, dx = (r() - 0.5) * 220; hh += `<div style="position:absolute;left:${dx}px;top:${y}px;width:${W}px;height:${sh}px;background:${cols[(r() * 4) | 0]};opacity:${0.25 + r() * 0.55}"></div>`; } if (Math.abs(t - at) < 0.07) hh += `<div style="position:absolute;inset:0;background:${pal.bg}"></div>`; box.innerHTML = hh; });
    } else MF.warn('unknown transition ' + kind);
  };

  /* ---------- subtitles (synced to real word timings) ---------- */
  K.subtitles = (o = {}) => {
    use('subtitles', 'words');
    const G = MF.G, words = MF.T.words, max = o.maxWords || 4, chunks = [];
    const byLine = {}; words.forEach((w) => (byLine[w.line] = byLine[w.line] || []).push(w));
    Object.values(byLine).forEach((ws) => { for (let i = 0; i < ws.length; i += max) { const part = ws.slice(i, i + max); chunks.push({ ws: part, a: part[0].start, b: part[part.length - 1].end }); } });
    const box = G.el('div', { cls: 'mf-sub', x: W / 2, y: o.y == null ? H - 330 : o.y, w: W - 140, qa: false }), inner = document.createElement('div');
    inner.style.cssText = `display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;direction:rtl;font-family:var(--font-display);font-size:${o.size || 66}px;font-weight:900;line-height:1.3;` + (LOOK.mode === 'light' ? 'width:fit-content;margin:0 auto;padding:6px 34px 10px;border-radius:44px;background:rgba(255,250,240,0.88);box-shadow:0 10px 30px rgba(60,30,10,0.18)' : 'text-shadow:0 4px 18px rgba(0,0,0,.85),0 0 4px rgba(0,0,0,.9)');
    box.appendChild(inner); let cur = -2, spans = [];
    G.tick((lt, t) => {
      let idx = chunks.findIndex((c) => t >= c.a - 0.05 && t <= c.b + 0.22);
      if (idx !== cur) { cur = idx; inner.innerHTML = ''; spans = []; if (idx >= 0) chunks[idx].ws.forEach((w) => { const sp = document.createElement('span'); sp.textContent = w.w; sp.style.display = 'inline-block'; inner.appendChild(sp); spans.push(sp); }); }
      if (idx < 0) { inner.style.opacity = 0; return; }
      const c = chunks[idx]; inner.style.opacity = clamp((t - c.a + 0.05) / 0.12) * clamp((c.b + 0.22 - t) / 0.12);
      c.ws.forEach((w, i) => { const act = t >= w.start && t < w.end + 0.04; spans[i].style.color = act ? (o.hi || pal.accent) : (o.color || pal.text); spans[i].style.transform = act ? 'scale(1.1)' : 'scale(1)'; });
    });
    return box;
  };
  K.progressBar = (o = {}) => { const G = MF.G, b = G.el('div', { anchor: [0, 0], x: 0, y: o.y || 0, w: 0, h: o.h || 8, qa: false, css: { background: o.color || pal.accent } }); G.to(b, { w: W }, 0, MF.total, 'linear'); return b; };
  /* ================= v2: continuity, reveals, camera ================= */
  K.linkKinds = ['push', 'whip', 'zoom', 'fade', 'rise', 'flip'];
  /** Continuous scene link: outgoing and incoming scenes MOVE together (no cover panel). Call after all scenes exist. */
  K.link = (kind, i, dur = 0.8, o = {}) => {
    const G = MF.G, out = MF.scenes[i - 1], inc = MF.scenes[i];
    if (!out || !inc) { MF.warn('link: bad scene index ' + i); return; }
    use('link', kind);
    const B = inc.start, h = dur / 2, a = B - h, e = o.ease || K.persona.link, X = W / 2, Y = H / 2, ro = out.rootEl, ri = inc.rootEl;
    out.visTo = Math.max(out.visTo, B + h); inc.visFrom = Math.min(inc.visFrom, B - h);
    if (o.sfx !== false) MF.sfx(o.sfx || 'whoosh', a + 0.05, o.gain || 0.7);
    if (kind === 'push' || kind === 'whip') {
      const sg = o.dir === 'r' || o.dir === 'd' ? -1 : 1, ax = o.dir === 'u' || o.dir === 'd' ? 'y' : 'x', D = ax === 'x' ? W : H, C = ax === 'x' ? X : Y, whip = kind === 'whip', pk = o.blur == null ? (whip ? 110 : 55) : o.blur, bp = ax === 'x' ? 'bx' : 'by';
      G.to(ro, { [ax]: C - sg * D * (whip ? 1 : 0.45), o: whip ? 1 : 0.55 }, a, dur, e); G.fromTo(ri, { [ax]: C + sg * D }, { [ax]: C }, a, dur, e);
      if (pk > 0) G.custom((p) => { const v = Math.sin(Math.PI * p) * pk; for (const r of [ro, ri]) { r._s[bp] = v; MF.paint(r); } }, a, dur, 'linear');
    } else if (kind === 'zoom') {
      G.to(ro, { s: 1.35, o: 0, blur: 10 }, a, dur, e); G.fromTo(ri, { s: 0.78, o: 0, blur: 10 }, { s: 1, o: 1, blur: 0 }, a, dur, e);
    } else if (kind === 'fade') {
      G.to(ro, { o: 0, blur: 6 }, a, dur, 'inOutSine'); G.fromTo(ri, { o: 0, blur: 6 }, { o: 1, blur: 0 }, a, dur, 'inOutSine');
    } else if (kind === 'rise') {
      G.to(ro, { y: Y - H * 0.3, o: 0 }, a, dur, e); G.fromTo(ri, { y: Y + H * 0.3, o: 0 }, { y: Y, o: 1 }, a, dur, e);
    } else if (kind === 'flip') {
      G.to(ro, { ry: -80, o: 0 }, a, dur, e); G.fromTo(ri, { ry: 80, o: 0 }, { ry: 0, o: 1 }, a, dur, e);
    } else MF.warn('unknown link ' + kind);
  };
  K.sparks = (s, o = {}) => {
    use('motion', 'sparks');
    const n = o.n || 12, rnd = R('sp' + (o.x || 0) + (o.y || 0) + (o.at || 0)), cx = o.x == null ? W / 2 : o.x, cy = o.y == null ? H / 2 : o.y, col = o.color || pal.accent, rr = o.r || 260;
    const P = Array.from({ length: n }, () => [rnd() * 6.283, 0.55 + rnd() * 0.45, 5 + rnd() * 9]);
    const sv = s.svg(W, H, P.map((p) => `<circle r="${p[2]}" fill="${col}" opacity="0"/>`).join(''), { x: W / 2, y: H / 2, w: W, h: H, qa: false }), cs = [...sv.querySelectorAll('circle')];
    s.custom((p) => cs.forEach((c, i) => { const q = MF.ease.outCubic(p), d = rr * P[i][1] * q; c.setAttribute('cx', cx + Math.cos(P[i][0]) * d); c.setAttribute('cy', cy + Math.sin(P[i][0]) * d); c.setAttribute('r', P[i][2] * (1 - p)); c.setAttribute('opacity', p <= 0 || p >= 1 ? 0 : 1 - p * p); }), o.at || 0, o.dur || 0.9, 'linear');
    return sv;
  };
  K.revealKinds = ['draw', 'scan', 'flicker', 'burst'];
  /** Icon/element reveal styles beyond K.in: draw (stroke draws itself), scan (wipe), flicker (neon on), burst (pop + ring + sparks). */
  K.reveal = (s, el, kind = 'draw', at = 0, dur = 0.9, o = {}) => {
    use('motion', 'reveal:' + kind);
    if (kind === 'draw') { s.from(el, { dash: 0 }, at, dur, 'inOutCubic'); s.from(el, { o: 0 }, at, Math.min(0.2, dur * 0.3), 'linear'); }
    else if (kind === 'scan') { const side = o.side || 'right'; s.custom((p) => { el.style.clipPath = p >= 1 ? 'none' : side === 'right' ? `inset(0 0 0 ${(1 - p) * 100}%)` : `inset(0 ${(1 - p) * 100}% 0 0)`; }, at, dur, 'outCubic'); }
    else if (kind === 'flicker') s.custom((p) => { const q = K.rng('fl' + MF.id + Math.round(p * 24)); el._s.o = p <= 0 ? 0 : p >= 1 ? 1 : q() < 0.25 + p * 0.7 ? 1 : 0.1; MF.paint(el); }, at, dur, 'linear');
    else if (kind === 'burst') { K.in(s, el, 'popHard', at, dur * 0.7); const x = el._init.x, y = el._init.y, sz = Math.max(el._init.w || 200, 160); K.pulse(s, { x, y, size: sz * 1.3, color: o.color || pal.accent, at, dur }); K.sparks(s, { x, y, color: o.color || pal.accent, at, r: sz * 1.1, n: o.n || 12 }); }
    else MF.warn('unknown reveal ' + kind);
    return el;
  };
  K.float = (s, el, o = {}) => {
    use('motion', 'float');
    const A = o.amp || 14, sp = o.speed || 1.3, ph = o.phase || 0, ax = o.axis || 'y';
    s.tick((lt) => { el._s[ax] = (el._seg[ax] ? el._s[ax] : el._init[ax]) + Math.sin(lt * sp + ph) * A; if (o.rot) el._s.r = (el._seg.r ? el._s.r : el._init.r) + Math.sin(lt * sp * 0.8 + ph) * o.rot; MF.paint(el); });
    return el;
  };
  K.camKinds = ['push', 'pull', 'panL', 'panR', 'drift'];
  K.cam = (s, kind = 'push', amt = 0.08) => {
    use('camera', kind); const c = s.cam, X = W / 2, Y = H / 2;
    if (kind === 'push') s.to(c, { s: 1 + amt }, 0, s.dur, 'inOutSine');
    else if (kind === 'pull') s.fromTo(c, { s: 1 + amt }, { s: 1 }, 0, s.dur, 'inOutSine');
    else if (kind === 'panL') s.fromTo(c, { x: X + amt * W, s: 1 + amt * 1.6 }, { x: X - amt * W, s: 1 + amt * 1.6 }, 0, s.dur, 'inOutSine');
    else if (kind === 'panR') s.fromTo(c, { x: X - amt * W, s: 1 + amt * 1.6 }, { x: X + amt * W, s: 1 + amt * 1.6 }, 0, s.dur, 'inOutSine');
    else if (kind === 'drift') s.drive(c, (lt) => ({ x: X + Math.sin(lt * 0.45) * amt * W * 0.5, y: Y + Math.cos(lt * 0.37) * amt * H * 0.3, s: 1 + amt * 0.8 }));
    else MF.warn('unknown cam ' + kind);
  };
  const lin = (n, a, b, i) => (n === 1 ? (a + b) / 2 : a + (i * (b - a)) / (n - 1));
  K.pos = {
    row: (n, o = {}) => Array.from({ length: n }, (_, i) => ({ x: lin(n, (o.x == null ? W / 2 : o.x) - (o.w || W - 200) / 2, (o.x == null ? W / 2 : o.x) + (o.w || W - 200) / 2, i), y: o.y == null ? H / 2 : o.y })),
    col: (n, o = {}) => Array.from({ length: n }, (_, i) => ({ x: o.x == null ? W / 2 : o.x, y: lin(n, (o.y == null ? H / 2 : o.y) - (o.h || 800) / 2, (o.y == null ? H / 2 : o.y) + (o.h || 800) / 2, i) })),
    grid: (n, o = {}) => { const cols = o.cols || 3, rows = Math.ceil(n / cols), cx = o.x == null ? W / 2 : o.x, cy = o.y == null ? H / 2 : o.y, w = o.w || 900, h = o.h || 900; return Array.from({ length: n }, (_, i) => ({ x: lin(cols, cx - w / 2, cx + w / 2, i % cols), y: lin(rows, cy - h / 2, cy + h / 2, Math.floor(i / cols)) })); },
  };
  /* ================= v4: look & feel (post FX, depth, impact) ================= */
  /** Global finishing layer: vignette + film grain + optional tint. Call ONCE after scenes, BEFORE transitions/subtitles. */
  K.post = (o = {}) => {
    use('post', 'fx'); const G = MF.G, v = o.vignette == null ? 0.55 : o.vignette, gr = o.grain == null ? 0.08 : o.grain;
    const GR = { cinematic: 'contrast(1.08) saturate(1.05)', warm: 'sepia(0.22) saturate(1.1) contrast(1.04)', cool: 'hue-rotate(-8deg) saturate(1.05) contrast(1.05)', noir: 'grayscale(0.85) contrast(1.18)', pastel: 'saturate(0.82) brightness(1.04) contrast(0.96)', neon: 'saturate(1.45) contrast(1.12)', none: 'none' };
    const gname = o.grade || LOOK.grade; use('post', 'grade:' + gname); const st = document.getElementById('stage'); if (st) st.style.filter = GR[gname] || 'none';
    if (gr > 0) {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
      const g = G.el('div', { x: W / 2, y: H / 2, w: W, h: H, o: gr, qa: false, css: { backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`, mixBlendMode: 'overlay' } });
      G.tick((lt, t) => { const r = K.rng('g' + Math.floor(t * 24)); g.style.backgroundPosition = `${(r() * 256) | 0}px ${(r() * 256) | 0}px`; });
    }
    if (v > 0) G.el('div', { x: W / 2, y: H / 2, w: W, h: H, qa: false, css: { background: `radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,${v}) 100%)` } });
    if (o.tint) G.el('div', { x: W / 2, y: H / 2, w: W, h: H, o: o.tintAlpha || 0.25, qa: false, css: { background: o.tint, mixBlendMode: 'soft-light' } });
  };
  /** Soft light bloom (screen blend) — gives depth/lighting. Animate with s.to(el,{x,y,o}). */
  K.light = (s, o = {}) => {
    use('depth', 'light'); const r = o.r || 700;
    return s.el('div', { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, w: r * 2, h: r * 2, o: o.a == null ? 0.35 : o.a, qa: false, parent: o.parent, css: { background: `radial-gradient(circle, ${o.color || pal.primary} 0%, transparent 65%)`, mixBlendMode: 'screen' } });
  };
  K.glass = (s, o = {}) => {
    use('depth', 'glass');
    return s.el('div', Object.assign({}, o, { css: Object.assign({ borderRadius: (o.radius == null ? K.radius + 4 : o.radius) + 'px', background: 'linear-gradient(150deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))', border: '1.5px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(22px)', webkitBackdropFilter: 'blur(22px)', boxShadow: '0 30px 70px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.3)' }, o.css || {}) }));
  };
  /** Camera impact on a hit word. */
  K.shake = (s, at, dur = 0.45, amp = 22) => {
    use('camera', 'shake'); s.sfx('hit', at, 0.8); const c = s.cam;
    s.tick((lt) => { if (lt < at || lt > at + dur) return; const k = Math.pow(1 - (lt - at) / dur, 2), r = K.rng('sh' + Math.floor(lt * 45)); c._s.x = (c._seg.x ? c._s.x : c._init.x) + (r() - 0.5) * 2 * amp * k; c._s.y = (c._seg.y ? c._s.y : c._init.y) + (r() - 0.5) * 2 * amp * k; c._s.r = (c._seg.r ? c._s.r : c._init.r) + (r() - 0.5) * 1.2 * k; MF.paint(c); });
  };
  /** Depth: items=[{el,z}] z<1 far (moves less with the camera), z>1 near. Combine with K.cam('panL'|'panR'|'drift'). */
  K.parallax = (s, items) => {
    use('depth', 'parallax');
    s.tick(() => { const c = s.cam, dx = c._s.x - W / 2, dy = c._s.y - H / 2; items.forEach(({ el, z }) => { el._s.x = (el._seg.x ? el._s.x : el._init.x) + (z - 1) * dx; el._s.y = (el._seg.y ? el._s.y : el._init.y) + (z - 1) * dy; MF.paint(el); }); });
  };
  /* ================= v5: generative worlds (every video/scene gets its own background) ================= */
  const noise = (seed) => { const r = K.rng(seed), P = new Float32Array(65536); for (let i = 0; i < P.length; i++) P[i] = r(); const sm = (t) => t * t * (3 - 2 * t), g = (a, b) => P[((b & 255) << 8) | (a & 255)]; return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); return (g(xi, yi) * (1 - xf) + g(xi + 1, yi) * xf) * (1 - yf) + (g(xi, yi + 1) * (1 - xf) + g(xi + 1, yi + 1) * xf) * yf; }; };
  const layerBox = (s) => { const b = s.el('div', { parent: s.root, x: W / 2, y: H / 2, w: W, h: H, qa: 'tree', css: { overflow: 'hidden' } }); s.root.insertBefore(b, s.cam); return b; };
  const sv = (s, box, inner) => s.svg(W, H, inner, { parent: box, x: W / 2, y: H / 2, w: W, h: H, qa: false });
  const cols3 = () => [pal.primary, pal.accent, pal.good];
  K.mesh = (s, o = {}) => {
    use('world', 'mesh'); const rnd = R('mesh' + s.id + (o.seed || 0)), cols = o.colors || cols3(), n = o.n || 4, box = layerBox(s);
    if (o.base) s.bgcolor(o.base);
    Array.from({ length: n }, (_, i) => { const sz = (o.size || 900) * (0.7 + rnd() * 0.8), c = cols[i % cols.length], el = s.el('div', { parent: box, x: W / 2, y: H / 2, w: sz, h: sz, qa: false, css: { background: `radial-gradient(circle, ${K.hexA(c, o.alpha || 0.5)} 0%, transparent 65%)` } }), ph = [rnd() * 6.28, rnd() * 6.28], sp = [0.15 + rnd() * 0.3, 0.12 + rnd() * 0.3], ax = W * (0.2 + rnd() * 0.35), ay = H * (0.15 + rnd() * 0.3), k = o.speed || 1; s.drive(el, (lt) => ({ x: W / 2 + Math.sin(lt * sp[0] * k + ph[0]) * ax, y: H / 2 + Math.cos(lt * sp[1] * k + ph[1]) * ay })); });
    return box;
  };
  K.flow = (s, o = {}) => {
    use('world', 'flow'); const nz = noise('fl' + MF.id + s.id + (o.seed || 0)), rnd = R('flow' + s.id + (o.seed || 0)), box = layerBox(s), n = o.count || 48, steps = o.steps || 34, sc = o.scale || 0.0042, cols = o.colors || [pal.primary, pal.accent];
    let html = ''; const ph = [];
    for (let i = 0; i < n; i++) { let x = rnd() * W, y = rnd() * H, d = `M${x.toFixed(0)},${y.toFixed(0)}`; for (let k = 0; k < steps; k++) { const a = nz(x * sc + 40, y * sc + 40) * 6.283 * 2; x += Math.cos(a) * 26; y += Math.sin(a) * 26; d += ` L${x.toFixed(0)},${y.toFixed(0)}`; } ph.push(rnd()); html += `<path d="${d}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="${(1.5 + rnd() * 3.5).toFixed(1)}" stroke-linecap="round" opacity="${o.opacity || 0.4}" pathLength="1" stroke-dasharray="0.16 0.84"/>`; }
    const el = [...sv(s, box, html).querySelectorAll('path')], sp = o.speed || 0.12;
    s.tick((lt) => el.forEach((p, i) => p.setAttribute('stroke-dashoffset', String(-(((lt * sp + ph[i]) % 1) + 1) % 1))));
    return box;
  };
  K.topo = (s, o = {}) => {
    use('world', 'topo'); const nz = noise('tp' + MF.id + s.id + (o.seed || 0)), box = layerBox(s), rings = o.rings || 16, cx = o.x == null ? W * 0.5 : o.x, cy = o.y == null ? H * 0.45 : o.y, col = o.color || pal.primary; let html = '';
    for (let i = 0; i < rings; i++) { const r0 = 70 + i * (o.gap || 68); let d = ''; for (let k = 0; k <= 96; k++) { const a = (k / 96) * 6.2832, r = r0 * (1 + 0.38 * (nz(Math.cos(a) * 1.3 + i * 0.12 + 8, Math.sin(a) * 1.3 + i * 0.12 + 8) - 0.5)); d += (k ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1); } html += `<path d="${d}Z" fill="none" stroke="${col}" stroke-width="2.5" opacity="${((1 - i / rings) * (o.opacity || 0.5)).toFixed(2)}"/>`; }
    const ps = [...sv(s, box, html).querySelectorAll('path')];
    s.tick((lt) => ps.forEach((p, i) => p.setAttribute('transform', `translate(${cx} ${cy}) rotate(${lt * 2.2 * (i % 2 ? 1 : -1)}) scale(${1 + 0.035 * Math.sin(lt * 0.6 + i * 0.4)}) translate(${-cx} ${-cy})`)));
    return box;
  };
  K.dots = (s, o = {}) => {
    use('world', 'dots'); const box = layerBox(s), cols = o.cols || 16, gap = W / cols, rows = Math.ceil(H / gap) + 1, col = o.color || pal.primary, ang = (o.angle == null ? 0.6 : o.angle); let html = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) html += `<circle cx="${c * gap + (r % 2 ? gap / 2 : 0)}" cy="${r * gap}" r="3" fill="${col}"/>`;
    const cs = [...sv(s, box, html).querySelectorAll('circle')], mx = gap * (o.size || 0.42);
    s.tick((lt) => cs.forEach((c, i) => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'), v = 0.5 + 0.5 * Math.sin((x * Math.cos(ang) + y * Math.sin(ang)) * 0.006 - lt * (o.speed || 0.9)); c.setAttribute('r', (1 + v * mx).toFixed(1)); c.setAttribute('opacity', (0.12 + v * (o.opacity || 0.5)).toFixed(2)); }));
    return box;
  };
  K.lines = (s, o = {}) => {
    use('world', 'lines'); const box = layerBox(s), n = o.count || 26, col = o.color || pal.primary, gap = H / n; let html = '';
    for (let i = 0; i < n; i++) html += `<path fill="none" stroke="${i % 5 === 0 ? (o.color2 || pal.accent) : col}" stroke-width="${i % 5 === 0 ? 3 : 1.6}" opacity="${o.opacity || 0.3}"/>`;
    const ps = [...sv(s, box, html).querySelectorAll('path')];
    s.tick((lt) => ps.forEach((p, i) => { let d = ''; for (let x = -20; x <= W + 20; x += 40) d += (x < 0 ? 'M' : 'L') + x + ',' + (i * gap + Math.sin(x * 0.007 + lt * (o.speed || 0.7) + i * 0.4) * (o.amp || 40)).toFixed(1); p.setAttribute('d', d); }));
    return box;
  };
  K.rays = (s, o = {}) => {
    use('world', 'rays'); const box = layerBox(s), n = o.count || 20, cx = o.x == null ? W / 2 : o.x, cy = o.y == null ? H * 0.42 : o.y, RR = Math.hypot(W, H); let html = '<g class="g">';
    for (let i = 0; i < n; i += 2) { const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832; html += `<polygon points="${cx},${cy} ${cx + Math.cos(a0) * RR},${cy + Math.sin(a0) * RR} ${cx + Math.cos(a1) * RR},${cy + Math.sin(a1) * RR}" fill="${o.color || pal.accent}" opacity="${o.opacity || 0.12}"/>`; } html += '</g>';
    const g = sv(s, box, html).querySelector('.g'); s.tick((lt) => g.setAttribute('transform', `rotate(${lt * (o.speed || 4)} ${cx} ${cy})`));
    return box;
  };
  K.flatgrid = (s, o = {}) => {
    use('world', 'flatgrid'); const box = layerBox(s), sp = o.gap || 90, col = o.color || pal.primary; let html = '<g class="g">';
    for (let x = -sp; x <= W + sp * 2; x += sp) html += `<line x1="${x}" y1="${-sp}" x2="${x}" y2="${H + sp * 2}" stroke="${col}" stroke-width="${(Math.round(x / sp) % 4) ? 1.2 : 2.4}" opacity="${o.opacity || 0.22}"/>`;
    for (let y = -sp; y <= H + sp * 2; y += sp) html += `<line x1="${-sp}" y1="${y}" x2="${W + sp * 2}" y2="${y}" stroke="${col}" stroke-width="${(Math.round(y / sp) % 4) ? 1.2 : 2.4}" opacity="${o.opacity || 0.22}"/>`;
    const g = sv(s, box, html + '</g>').querySelector('.g'); s.tick((lt) => g.setAttribute('transform', `translate(${(lt * (o.speed || 14)) % sp},${(lt * (o.speed || 14) * 0.6) % sp})`));
    return box;
  };
  K.shapesField = (s, o = {}) => {
    use('world', 'shapes'); const rnd = R('sf' + s.id + (o.seed || 0)), box = layerBox(s), n = o.count || 14, kinds = o.kinds || ['circle', 'ring', 'hex', 'diamond', 'tri', 'blob', 'cross'], cols = o.colors || cols3();
    for (let i = 0; i < n; i++) { const el = K.shape(s, kinds[(rnd() * kinds.length) | 0], { parent: box, x: rnd() * W, y: rnd() * H, size: 60 + rnd() * (o.max || 260), fill: i % 3 ? 'none' : K.hexA(cols[i % cols.length], 0.14), stroke: K.hexA(cols[(i + 1) % cols.length], 0.4), sw: 3, o: 0.55 + rnd() * 0.4, r: rnd() * 360, seed: i, qa: false }), x0 = el._init.x, y0 = el._init.y, ph = rnd() * 6.28, sp = 0.2 + rnd() * 0.5, rot = (rnd() - 0.5) * 14; s.drive(el, (lt) => ({ x: x0 + Math.sin(lt * sp + ph) * 30, y: y0 + Math.cos(lt * sp * 0.8 + ph) * 40, r: el._init.r + lt * rot })); }
    return box;
  };
  const WORLDS = {
    aurora: (s, o) => { K.mesh(s, Object.assign({ n: 4 }, o)); K.flow(s, Object.assign({ count: 34, opacity: 0.35 }, o)); },
    blueprint: (s, o) => { K.mesh(s, Object.assign({ n: 2, alpha: 0.28 }, o)); K.flatgrid(s, o); K.topo(s, Object.assign({ rings: 9, opacity: 0.22 }, o)); },
    paper: (s, o) => { K.mesh(s, Object.assign({ n: 3, alpha: 0.35 }, o)); K.dots(s, Object.assign({ opacity: 0.25, size: 0.3 }, o)); K.shapesField(s, Object.assign({ count: 9 }, o)); },
    topographic: (s, o) => { K.mesh(s, Object.assign({ n: 3, alpha: 0.3 }, o)); K.topo(s, Object.assign({ rings: 18 }, o)); },
    halftone: (s, o) => { K.rays(s, Object.assign({ opacity: 0.1 }, o)); K.dots(s, Object.assign({ cols: 20, opacity: 0.6, size: 0.5 }, o)); },
    nocturne: (s, o) => { K.mesh(s, Object.assign({ n: 3, alpha: 0.35 }, o)); K.bg(s, 'particles', { c1: o.colors ? o.colors[0] : pal.primary, c2: o.colors ? o.colors[1] : pal.accent }); },
    sunburst: (s, o) => { K.mesh(s, Object.assign({ n: 2, alpha: 0.4 }, o)); K.rays(s, Object.assign({ opacity: 0.16 }, o)); K.shapesField(s, Object.assign({ count: 8, max: 200 }, o)); },
    glass: (s, o) => { K.mesh(s, Object.assign({ n: 5, size: 1100, alpha: 0.55 }, o)); K.shapesField(s, Object.assign({ count: 7, max: 380 }, o)); },
    weave: (s, o) => { K.lines(s, o); K.dots(s, Object.assign({ opacity: 0.2 }, o)); },
    flowfield: (s, o) => { K.flow(s, Object.assign({ count: 90, opacity: 0.45, scale: 0.0034 }, o)); K.mesh(s, Object.assign({ n: 2, alpha: 0.3 }, o)); },
  };
  K.worldStyles = Object.keys(WORLDS);
  /** Generative background: composition is derived from (style, scene id, video id) — never identical twice. */
  K.world = (s, style = 'aurora', o = {}) => { use('world', 'style:' + style); const f = WORLDS[style]; if (!f) { MF.warn('unknown world ' + style); return; } f(s, o); };
  /** Pick the style for this scene from brief.look.world (cycles) — each scene still gets a unique seed. */
  K.worldAuto = (s, o = {}) => { const l = LOOK.world && LOOK.world.length ? LOOK.world : ['aurora']; K.world(s, l[s.index % l.length], Object.assign({ seed: s.index }, o)); };
  K.texture = (s, o = {}) => {
    use('world', 'texture:' + (o.kind || 'paper')); const f = { paper: [0.035, 5, 'multiply', 0.22], grain: [0.9, 2, 'overlay', 0.18], linen: [0.012, 4, 'multiply', 0.25] }[o.kind || 'paper'] || [0.035, 5, 'multiply', 0.22];
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f[0]}' numOctaves='${f[1]}' seed='${Math.abs(hash(MF.id + s.id)) % 99}' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
    const b = s.el('div', { parent: s.root, x: W / 2, y: H / 2, w: W, h: H, o: o.alpha == null ? f[3] : o.alpha, qa: false, css: { backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`, mixBlendMode: f[2] } }); s.root.insertBefore(b, s.cam); return b;
  };

  /* ================= v5: physics & character ================= */
  /** Deterministic rigid-circle simulation (gravity, floor, walls, collisions) precomputed from a seed. */
  K.sim = (s, items, o = {}) => {
    use('physics', 'sim'); const g = o.gravity == null ? 2400 : o.gravity, floor = o.floor == null ? H * 0.78 : o.floor, L = o.left == null ? 70 : o.left, Rr = o.right == null ? W - 70 : o.right, bn = o.bounce == null ? 0.5 : o.bounce, dt = 1 / 120, dur = o.dur || 3, rnd = R('sim' + s.id + (o.seed || 0)), N = Math.ceil(dur / dt);
    const B = items.map((it) => ({ x: it.x, y: it.y, vx: it.vx == null ? (rnd() - 0.5) * 500 : it.vx, vy: it.vy == null ? 0 : it.vy, r: it.r || 60, a: 0, w: (rnd() - 0.5) * 5 })), fr = [];
    for (let n = 0; n <= N; n++) {
      fr.push(B.map((b) => [b.x, b.y, b.a]));
      for (const b of B) { b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt * 57.3; if (b.y + b.r > floor) { b.y = floor - b.r; b.vy *= -bn; b.vx *= 0.985; b.w *= 0.92; if (Math.abs(b.vy) < 50) b.vy = 0; } if (b.x - b.r < L) { b.x = L + b.r; b.vx *= -bn; } if (b.x + b.r > Rr) { b.x = Rr - b.r; b.vx *= -bn; } }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d < m && d > 1e-3) { const nx = dx / d, ny = dy / d, ov = (m - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv < 0) { const im = -(1 + bn) * rv / 2; a.vx += im * nx; a.vy += im * ny; b.vx -= im * nx; b.vy -= im * ny; } } }
    }
    s.custom((p) => { const f = fr[Math.min(N, Math.floor(p * N))]; items.forEach((it, i) => { Object.assign(it.el._s, { x: f[i][0], y: f[i][1], r: f[i][2] }); MF.paint(it.el); }); }, o.at || 0, dur, 'linear');
  };
  /** Squash & stretch pulse on impact. */
  K.squash = (s, el, at, amt = 0.2) => { use('physics', 'squash'); s.to(el, { sy: 1 - amt, sx: 1 + amt * 0.9 }, at, 0.07, 'outQuad'); s.to(el, { sy: 1 + amt * 0.35, sx: 1 - amt * 0.3 }, at + 0.07, 0.12, 'outQuad'); s.to(el, { sy: 1, sx: 1 }, at + 0.19, 0.22, 'outBack'); };
  /** Follow-through: damped wobble after a move (default rotation). */
  K.settle = (s, el, at, o = {}) => { use('physics', 'settle'); const amp = o.amp == null ? 6 : o.amp, fq = o.freq || 7, dc = o.decay || 4.5, dur = o.dur || 1, pr = o.prop || 'r'; s.custom((p) => { if (p <= 0) return; el._s[pr] = (el._seg[pr] ? el._s[pr] : el._init[pr]) + (p >= 1 ? 0 : amp * Math.exp(-dc * p) * Math.sin(fq * p * 6.283)); MF.paint(el); }, at, dur, 'linear'); };
  /** Gravity drop: anticipation-free fall with stretch, then squash & stretch landing, then follow-through. */
  K.drop = (s, el, at, o = {}) => {
    use('physics', 'drop'); const h = o.height || 700, fall = Math.sqrt((2 * h) / 2400) * 1.0;
    s.from(el, { y: el._init.y - h, sy: 1.14, sx: 0.92 }, at, fall, 'inQuad'); s.from(el, { o: 0 }, at, 0.06, 'linear');
    K.squash(s, el, at + fall, o.squash || 0.2); K.settle(s, el, at + fall + 0.1, { amp: o.wobble || 3 }); s.sfx('pop', at + fall, 0.7);
  };
  /** Cause → effect: effects ALWAYS start after the cause (never an effect before its trigger). */
  K.cause = (s, t, cause, effects = [], o = {}) => { use('motion', 'cause'); cause(t); const d = o.delay == null ? 0.14 : o.delay, g = o.gap == null ? 0.12 : o.gap; effects.forEach((fn, i) => fn(t + d + i * g, i)); if (o.sfx) s.sfx(o.sfx, t, o.gain || 0.8); };
  /** Trim Paths (After Effects style): animate start/end of a stroke. from/to = [start,end] in 0..1. */
  K.trim = (s, el, o = {}) => {
    use('motion', 'trim'); const f = o.from || [0, 0], t = o.to || [0, 1], sel = 'path,line,polyline,circle,rect,ellipse,polygon';
    const ps = el.matches && el.matches(sel) ? [el] : [...el.querySelectorAll(sel)]; ps.forEach((p) => p.setAttribute('pathLength', '1'));
    s.custom((p) => { const a = f[0] + (t[0] - f[0]) * p, b = f[1] + (t[1] - f[1]) * p, len = Math.max(0, b - a); ps.forEach((x) => { x.style.strokeDasharray = `${len} 2`; x.style.strokeDashoffset = String(-a); x.style.opacity = len < 0.002 ? 0 : 1; }); }, o.at || 0, o.dur || 1, o.ease || 'smooth');
    return el;
  };
  /** A hero element that persists across a scene boundary (match cut). Hide your own copies in the two scenes. */
  K.carry = (o) => {
    use('transition', 'carry'); const G = MF.G, f = o.from, t = o.to; const el = o.icon ? K.iconBadge(G, o.icon, { x: f.x, y: f.y, size: f.size, shape: o.shape || 'circle', fill: o.fill }) : K.shape(G, o.shape || 'circle', { x: f.x, y: f.y, size: f.size, fill: o.fill || 'var(--primary)' });
    G.from(el, { o: 0 }, o.at - 0.05, 0.05, 'linear'); G.to(el, { x: t.x, y: t.y, s: t.size / f.size }, o.at, o.dur || 0.8, o.ease || 'smooth'); G.to(el, { o: 0 }, o.at + (o.dur || 0.8) + 0.05, 0.2, 'linear'); return el;
  };
  /** Mask transition: a shape (hex|star|diamond|tri|circle) grows to cover, then a shape-shaped hole opens the next scene (optionally elsewhere = match cut). */
  K.transitionMask = (shape, at, dur = 0.8, o = {}) => {
    use('transition', 'mask:' + shape); const G = MF.G, h = dur / 2, a0 = at - h, RR = Math.hypot(W, H) * 1.05, cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? H / 2 : o.cy, cx2 = o.cx2 == null ? cx : o.cx2, cy2 = o.cy2 == null ? cy : o.cy2;
    const pts = (x, y, r) => { const N = { hex: 6, star: 10, diamond: 4, tri: 3, circle: 48 }[shape] || 48, out = []; for (let i = 0; i < N; i++) { const rr = shape === 'star' && i % 2 ? r * 0.45 : r, a = ((shape === 'hex' ? 0 : -90) + (360 / N) * i) * Math.PI / 180; out.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); } return out; };
    const p = G.el('div', { x: W / 2, y: H / 2, w: W, h: H, qa: false, css: { background: o.color || pal.primary } }); MF.sfx('whoosh', a0 + 0.05, 0.8);
    G.custom((q) => { if (q <= 0 || q >= 1) { p.style.clipPath = q >= 1 ? 'path("M0 0")' : 'path("M0 0")'; return; } if (q < 0.5) { const r = RR * MF.ease.inOutCubic(q * 2); p.style.clipPath = `polygon(${pts(cx, cy, r).map((a) => a[0].toFixed(0) + 'px ' + a[1].toFixed(0) + 'px').join(',')})`; } else { const r = RR * MF.ease.inOutCubic((q - 0.5) * 2); p.style.clipPath = `path(evenodd, 'M0 0H${W}V${H}H0Z ${pts(cx2, cy2, Math.max(r, 0.5)).map((a, i) => (i ? 'L' : 'M') + a[0].toFixed(0) + ' ' + a[1].toFixed(0)).join(' ')}Z')`; } }, a0, dur, 'linear');
  };
  /* ================= v5b: anticipation, shape morph, match-cut link ================= */
  /** Anticipation: pulls back slightly, then overshoots into the target and settles. */
  K.anticipate = (s, el, props, at = 0, dur = 0.7, o = {}) => { use('physics', 'anticipate'); for (const k in props) { const cur = s.last(el, k), tgt = props[k], back = cur - (tgt - cur) * (o.pull == null ? 0.14 : o.pull); s.to(el, { [k]: back }, at, dur * 0.25, 'outQuad'); s.to(el, { [k]: tgt }, at + dur * 0.25, dur * 0.75, o.ease || 'overshoot'); } return el; };
  const ptsOf = (str) => str.trim().split(/\s+/).map((p) => p.split(',').map(Number));
  const OUTL = { tri: () => ptsOf(poly(3, 50, -90)), diamond: () => ptsOf(poly(4, 48, -90)), hex: () => ptsOf(poly(6, 47, 0)), pent: () => ptsOf(poly(5, 47)), star: () => ptsOf(poly(5, 48, -90, 20)), burst: () => ptsOf(poly(12, 48, -90, 32)), rect: () => [[8, 8], [92, 8], [92, 92], [8, 92]], cross: () => [[38, 6], [62, 6], [62, 38], [94, 38], [94, 62], [62, 62], [62, 94], [38, 94], [38, 62], [6, 62], [6, 38], [38, 38]] };
  const outline = (kind, N = 72) => {
    if (kind === 'circle' || kind === 'ring') return Array.from({ length: N }, (_, i) => [50 + 46 * Math.cos((i / N) * 6.2832 - 1.5708), 50 + 46 * Math.sin((i / N) * 6.2832 - 1.5708)]);
    const v = (OUTL[kind] || OUTL.rect)(), seg = v.map((p, i) => Math.hypot(v[(i + 1) % v.length][0] - p[0], v[(i + 1) % v.length][1] - p[1])), L = seg.reduce((a, b) => a + b, 0), out = [];
    for (let i = 0; i < N; i++) { let d = (i / N) * L, k = 0; while (k < seg.length - 1 && d > seg[k]) { d -= seg[k]; k++; } const a = v[k], b = v[(k + 1) % v.length], u = seg[k] ? d / seg[k] : 0; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
    return out;
  };
  const alignPts = (A, B) => { let best = 0, bd = 1e18; for (let k = 0; k < B.length; k++) { let d = 0; for (let i = 0; i < A.length; i += 3) { const b = B[(i + k) % B.length]; d += (A[i][0] - b[0]) ** 2 + (A[i][1] - b[1]) ** 2; } if (d < bd) { bd = d; best = k; } } return B.map((_, i) => B[(i + best) % B.length]); };
  K.outline = outline;
  /** Morph between shapes: kinds:['circle','star','hex'] — each step takes `step` s, then holds `hold` s. fills[] optional per kind. */
  K.morphShape = (s, o = {}) => {
    use('motion', 'morph'); const kinds = o.kinds || ['circle', 'star'], N = 72; const sh = kinds.map((k) => outline(k, N)); for (let i = 1; i < sh.length; i++) sh[i] = alignPts(sh[i - 1], sh[i]);
    const step = o.step || 0.8, hold = o.hold == null ? 0.25 : o.hold, per = step + hold, cols = o.fills || [o.fill || pal.primary];
    const el = s.svg(100, 100, `<path d="" fill="${cols[0]}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 4}" stroke-linejoin="round"/>`, { x: o.x == null ? W / 2 : o.x, y: o.y == null ? H / 2 : o.y, w: o.size || 300, h: o.size || 300, qa: false }), path = el.querySelector('path');
    const dstr = (A, B, u) => A.map((p, i) => (i ? 'L' : 'M') + (p[0] + (B[i][0] - p[0]) * u).toFixed(2) + ',' + (p[1] + (B[i][1] - p[1]) * u).toFixed(2)).join(' ') + 'Z';
    const draw = (t) => { const i = Math.max(0, Math.min(kinds.length - 2, Math.floor(t / per))), u = MF.ease.inOutCubic(Math.max(0, Math.min(1, (t - i * per) / step))); path.setAttribute('d', dstr(sh[i], sh[i + 1], u)); if (cols.length > 1) path.setAttribute('fill', cols[Math.min(cols.length - 1, u > 0.5 ? i + 1 : i)]); };
    draw(0); s.custom((p) => draw(p * per * (kinds.length - 1)), o.at || 0, per * (kinds.length - 1), 'linear');
    return el;
  };
  const _link = K.link;
  /** Match cut: both scenes keep the same focal point; the outgoing scene zooms INTO (x,y) while the next scene zooms out of it. */
  K.link = (kind, i, dur = 0.8, o = {}) => {
    if (kind !== 'match') return _link(kind, i, dur, o);
    const G = MF.G, out = MF.scenes[i - 1], inc = MF.scenes[i]; if (!out || !inc) { MF.warn('link: bad scene index ' + i); return; }
    use('link', 'match'); const B = inc.start, h = dur / 2, a = B - h, X = W / 2, Y = H / 2, px = o.x == null ? W / 2 : o.x, py = o.y == null ? H / 2 : o.y, zm = o.zoom || 3.2, ro = out.rootEl, ri = inc.rootEl;
    out.visTo = Math.max(out.visTo, B + h); inc.visFrom = Math.min(inc.visFrom, B - h); if (o.sfx !== false) MF.sfx(o.sfx || 'whoosh', a + 0.05, 0.7);
    const at = (z) => ({ s: z, x: px + (X - px) * z, y: py + (Y - py) * z });
    G.to(ro, at(zm), a, dur, 'inCubic'); G.to(ro, { o: 0 }, a + dur * 0.7, dur * 0.3, 'linear');
    G.fromTo(ri, Object.assign(at(1.5), { o: 0 }), at(1), a + dur * 0.4, dur * 0.6, 'outCubic'); G.fromTo(ri, { o: 0 }, { o: 1 }, a + dur * 0.45, dur * 0.4, 'linear');
  };
  K.linkKinds.push('match');
})();
