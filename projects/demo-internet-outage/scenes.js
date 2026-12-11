/* Demo v4 — reference for pacing: a NEW visual beat on spoken words every ~1s, depth (light, glass, parallax),
   camera always alive, scenes linked by motion. Copy the CRAFT, not the layout. */

const badgeBad = `linear-gradient(145deg, ${C.bad}, #8a1630)`;
const badgeAcc = `linear-gradient(145deg, ${C.accent}, #b86a00)`;

/* ---------- 1. hook ---------- */
MF.scene({ line: 'hook' }, (s, K) => {
  K.world(s, 'nocturne', { colors: [C.primary, C.accent] });
  K.light(s, { x: 540, y: 640, r: 800, color: C.primary, a: 0.45 });
  const globe = s.hero(K.globe(s, { x: 540, y: 660, r: 330, color: C.primary, spin: 0.5 }));
  K.in(s, globe, 'zoom', 0, 0.9); K.float(s, globe, { amp: 10, speed: 1.1 });
  K.kinetic(s, { words: [{ w: 'الإنترنت' }, { w: 'يختفي؟' }], from: 'mask', x: 540, y: 1180, size: 120, color: C.accent, hi: [1], hiColor: '#fff', at: s.cue('الإنترنت'), gap: 0.3 });
  const t = s.cue('اختفى');
  const badge = K.iconBadge(s, 'wifi-off', { x: 540, y: 660, size: 270, shape: 'circle', fill: badgeBad, shadow: `0 0 90px ${K.hexA(C.bad, 0.6)}` });
  K.reveal(s, badge, 'burst', t, 0.8, { color: C.bad }); K.shake(s, t, 0.45, 20);
  s.to(globe, { o: 0.25, blur: 3 }, t, 0.6);
  const chip = K.glass(s, { x: 830, y: 330, w: 300, h: 110, radius: 55 });
  K.icon(s, 'clock', { parent: chip, x: 70, y: 55, size: 54, color: C.accent });
  K.text(s, '٢٤ ساعة', { parent: chip, x: 190, y: 55, size: 40, nowrap: true, weight: 800 });
  K.in(s, chip, 'slideR', s.cue('يوم'), 0.6); K.float(s, chip, { amp: 8, speed: 1.6, phase: 1 });
  K.cam(s, 'push', 0.08);
});

/* ---------- 2. network ---------- */
MF.scene({ lines: ['n1', 'n2'] }, (s, K) => {
  K.world(s, 'blueprint', { color: C.primary, colors: [C.primary, C.accent] });
  K.light(s, { x: 540, y: 900, r: 900, color: C.primary, a: 0.3 });
  s.hero(K.network(s, { x: 540, y: 900, w: 940, h: 800, nodes: 11, seed: 3, speed: 0.5, color: C.primary, at: 0.3 }));
  const num = K.text(s, '0', { x: 540, y: 300, size: 190, color: C.accent, weight: 900 });
  K.in(s, num, 'pop', 0.1); K.counter(s, num, 0, 5.4, 0.2, 1.8, { dec: 1 });
  const lab = K.text(s, 'مليار إنسان متصل', { x: 540, y: 450, size: 60, color: C.muted, weight: 700 });
  K.in(s, lab, 'rise', 0.7);
  const u = K.iconBadge(s, 'users', { x: 880, y: 300, size: 150, shape: 'circle' }); K.in(s, u, 'pop', s.cue('إنسان')); K.float(s, u, { amp: 8, speed: 1.5 });
  const sv = K.iconBadge(s, 'server', { x: 200, y: 1330, size: 150, fill: badgeAcc, shadow: `0 18px 50px ${K.hexA(C.accent, 0.35)}` }); K.in(s, sv, 'slideL', s.cue('شبكة'), 0.6);
  // a message and a photo physically travel through the network
  const fly = (name, a, b, t0, col) => { const f = K.iconBadge(s, name, { x: a[0], y: a[1], size: 110, shape: 'circle', fill: col }); s.fromTo(f, { s: 0, o: 0 }, { s: 1, o: 1 }, t0, 0.3, 'overshoot'); s.to(f, { x: b[0], y: b[1] }, t0 + 0.2, 1.1, 'smooth'); s.to(f, { s: 0, o: 0 }, t0 + 1.3, 0.25, 'inCubic'); s.sfx('whoosh', t0, 0.5); };
  fly('mail', [160, 1000], [920, 760], s.cue('رسالة'), `linear-gradient(145deg, ${C.primary}, #1b3f99)`);
  fly('play', [920, 1120], [200, 800], s.cue('صورة'), badgeAcc);
  K.sparks(s, { x: 880, y: 300, color: C.primary, at: s.cue('متصلون'), r: 200, n: 10 }); K.pulse(s, { x: 880, y: 300, size: 200, color: C.primary, at: s.cue('متصلون'), dur: 1 });
  K.pulse(s, { x: 540, y: 900, size: 420, color: C.primary, at: s.cue('كابلات'), dur: 1.3 }); s.sfx('ding', s.cue('كابلات'), 0.5);
  K.cam(s, 'panL', 0.03);
});

/* ---------- 3. money ---------- */
MF.scene({ lines: ['m1', 'm2'] }, (s, K) => {
  K.world(s, 'topographic', { color: C.bad, colors: [C.bad, C.accent], x: 540, y: 520 });
  K.light(s, { x: 540, y: 520, r: 800, color: C.bad, a: 0.22 });
  const card = s.hero(K.card(s, { x: 540, y: 520, w: 640, h: 390, ry: -60, o: 0, radius: 44, fill: `linear-gradient(135deg, ${C.primary}, #14307a)` }));
  s.to(card, { ry: 0, o: 1 }, s.cue('الدقائق') - 0.1, 0.9, 'overshoot');
  s.el('div', { parent: card, x: 100, y: 130, w: 96, h: 70, qa: false, css: { borderRadius: '14px', background: 'linear-gradient(135deg,#ffd987,#d9a441)' } });
  K.text(s, '•••• •••• •••• 4821', { parent: card, x: 320, y: 300, size: 46, weight: 700, color: '#fff', nowrap: true, css: { direction: 'ltr' } });
  K.reveal(s, K.icon(s, 'landmark', { parent: card, x: 560, y: 80, size: 80, color: '#fff' }), 'draw', s.cue('الدقائق') + 0.3, 0.8);
  K.float(s, card, { amp: 9, speed: 1.4 });
  const cap = K.text(s, 'حركة التحويلات', { x: 540, y: 905, size: 46, color: C.muted, weight: 700 }); K.in(s, cap, 'fade', s.cue('التحويلات'));
  K.lineChart(s, { x: 540, y: 1130, w: 780, h: 280, values: [9, 8.6, 9.2, 8, 6, 3.2, 0.4], color: C.bad, at: s.cue('التحويلات'), dur: 2.2 });
  K.shake(s, s.cue('تتوقف'), 0.4, 16);
  const t = s.cue('تتجمد');
  s.to(card, { bright: 0.4, blur: 3 }, t, 0.5);
  const x = K.iconBadge(s, 'x', { x: 540, y: 520, size: 230, shape: 'circle', fill: badgeBad }); K.reveal(s, x, 'burst', t, 0.7, { color: C.bad });
  const cart = K.iconBadge(s, 'shopping-cart', { x: 170, y: 790, size: 140 }); K.in(s, cart, 'slideL', s.cue('المتاجر'), 0.6);
  const bank = K.iconBadge(s, 'landmark', { x: 910, y: 790, size: 140, fill: badgeAcc, shadow: `0 18px 50px ${K.hexA(C.accent, 0.35)}` }); K.in(s, bank, 'slideR', s.cue('المصارف'), 0.6);
  K.cam(s, 'drift', 0.04);
});

/* ---------- 4. travel ---------- */
MF.scene({ lines: ['t1', 't2'] }, (s, K) => {
  K.world(s, 'flowfield', { colors: [C.primary, C.accent] });
  K.light(s, { x: 540, y: 520, r: 800, color: C.accent, a: 0.18 });
  const P0 = [120, 700], P1 = [540, 160], P2 = [960, 560];
  const route = K.path(s, `M${P0} Q${P1} ${P2}`, { color: C.muted, width: 6, dash: 0 }); s.to(route, { dash: 1 }, 0.1, 1.8, 'smooth');
  const plane = K.icon(s, 'plane', { size: 150, color: C.accent, glow: C.accent, o: 0 }); s.to(plane, { o: 1 }, 0.1, 0.3);
  s.custom((p) => { const q = 1 - p, x = q * q * P0[0] + 2 * q * p * P1[0] + p * p * P2[0], y = q * q * P0[1] + 2 * q * p * P1[1] + p * p * P2[1], dx = 2 * q * (P1[0] - P0[0]) + 2 * p * (P2[0] - P1[0]), dy = 2 * q * (P1[1] - P0[1]) + 2 * p * (P2[1] - P1[1]); Object.assign(plane._s, { x, y, r: (Math.atan2(dy, dx) * 180) / Math.PI + 45 }); MF.paint(plane); }, 0.2, s.dur - 1.0, 'smooth');
  const clk = K.iconBadge(s, 'clock', { x: 880, y: 860, size: 130, shape: 'circle', fill: badgeAcc }); K.reveal(s, clk, 'draw', s.cue('ساعات'), 0.8);
  const t0 = s.cue('تتأخر');
  [['الرحلة ٢٠١ — تأخير', C.accent], ['الرحلة ٣٥٨ — ملغاة', C.bad], ['الرحلة ٧٤٤ — تأخير', C.accent]].forEach(([txt, col], i) => {
    const row = K.glass(s, { x: 540, y: 1010 + i * 128, w: 800, h: 104, radius: 28 }); if (i === 0) s.hero(row);
    K.text(s, txt, { parent: row, x: 400, y: 52, size: 42, weight: 800, color: '#fff', width: 560 }); K.icon(s, 'clock', { parent: row, x: 80, y: 52, size: 54, color: col });
    K.in(s, row, 'slideR', t0 + i * 0.25, 0.65);
  });
  const cpu = K.iconBadge(s, 'cpu', { x: 200, y: 860, size: 130 }); K.in(s, cpu, 'pop', s.cue('الحجز'));
  const gl = K.iconBadge(s, 'globe', { x: 540, y: 860, size: 130, fill: badgeAcc }); K.in(s, gl, 'pop', s.cue('الملاحة'));
  const off = K.iconBadge(s, 'wifi-off', { x: 880, y: 860, size: 130, shape: 'circle', fill: badgeBad }); s.to(clk, { o: 0, s: 0.6 }, s.cue('الاتصال'), 0.3, 'inCubic'); K.reveal(s, off, 'burst', s.cue('الاتصال') + 0.1, 0.7, { color: C.bad });
  K.cam(s, 'panR', 0.03);
});

/* ---------- 5. people ---------- */
MF.scene({ lines: ['p1', 'p2'] }, (s, K) => {
  K.world(s, 'aurora', { colors: [C.primary, C.bad, C.accent] });
  K.light(s, { x: 540, y: 760, r: 800, color: C.primary, a: 0.3 });
  const phone = s.hero(K.phone(s, { x: 540, y: 780, w: 400 })); K.in(s, phone, 'rise', 0.05, 0.8); K.float(s, phone, { amp: 12, speed: 1.2 });
  const sc = phone.screen;
  const ic = K.icon(s, 'wifi-off', { parent: sc, x: 186, y: 330, size: 170, color: C.bad, glow: C.bad }); K.reveal(s, ic, 'flicker', s.cue('نكتشف'), 0.9);
  K.text(s, 'لا يوجد اتصال', { parent: sc, x: 186, y: 480, size: 40, weight: 800, color: '#fff', width: 330 });
  const mk = (name, x, y, cue) => { const b = K.iconBadge(s, name, { x, y, size: 130, shape: 'circle' }); K.in(s, b, 'pop', cue); K.float(s, b, { amp: 10, speed: 1.4, phase: x }); return b; };
  const b1 = mk('message-circle', 190, 520, s.cue('الرسائل')), b2 = mk('mail', 890, 660, s.cue('المكالمات')), b3 = mk('globe', 190, 940, s.cue('الخرائط'));
  [b1, b2, b3].forEach((b) => s.to(b, { o: 0.3, blur: 5, s: 0.85 }, s.cue('نكتشف'), 0.5));
  K.parallax(s, [{ el: b1, z: 1.6 }, { el: b2, z: 1.6 }, { el: b3, z: 1.6 }, { el: phone, z: 1 }]);
  K.kinetic(s, { words: [{ w: 'شاشة' }, { w: 'صغيرة' }], from: 'mask', x: 540, y: 1330, size: 100, color: C.accent, at: s.cue('شاشة'), gap: 0.25 });
  K.cam(s, 'panR', 0.04);
});

/* ---------- 6. end ---------- */
MF.scene({ line: 'end' }, (s, K) => {
  K.world(s, 'halftone', { color: C.good, colors: [C.good, C.primary] });
  K.light(s, { x: 540, y: 900, r: 900, color: C.good, a: 0.28 });
  const clk = K.icon(s, 'clock', { x: 540, y: 420, size: 220, color: C.accent, glow: C.accent }); K.reveal(s, clk, 'draw', s.cue('يوم'), 0.8);
  const off = K.icon(s, 'wifi-off', { x: 540, y: 420, size: 220, color: C.bad, glow: C.bad }); K.reveal(s, off, 'flicker', s.cue('بلا'), 0.7); s.to(clk, { o: 0 }, s.cue('بلا'), 0.25);
  const g = s.hero(K.globe(s, { x: 540, y: 960, r: 290, color: C.good, spin: 0.7 })); K.in(s, g, 'zoom', s.cue('العالم'), 0.8); K.float(s, g, { amp: 8, speed: 1.1 });
  const th = K.path(s, 'M540,540 C700,640 380,760 540,730', { color: C.good, width: 9, dash: 0 }); s.to(th, { dash: 1 }, s.cue('مرتبط'), 0.9, 'smooth');
  K.kinetic(s, { words: [{ w: 'خيط' }, { w: 'واحد' }], from: 'mask', x: 540, y: 1290, size: 130, color: C.accent, at: s.cue('خيط'), gap: 0.25 });
  K.sparks(s, { x: 540, y: 960, color: C.good, at: s.cue('واحد'), r: 330 }); K.pulse(s, { x: 540, y: 960, size: 520, color: C.good, at: s.cue('واحد'), dur: 1.4 }); s.sfx('ding', s.cue('واحد'), 0.8);
  K.cam(s, 'pull', 0.06);
});

/* ---------- finishing + links ---------- */
K.post({ vignette: 0.5, grain: 0.07 });
K.link('whip', 1, 0.7, { dir: 'l' });
K.transition('glitch', MF.sceneStart(2), 0.5);
K.link('zoom', 3, 0.9);
K.transition('flash', MF.sceneStart(4), 0.5);
K.link('rise', 5, 0.9);
K.subtitles({ y: 1600 });
K.progressBar({ y: 0 });
