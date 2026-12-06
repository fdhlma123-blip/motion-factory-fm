/* Demo project — written like Codex should write every video: unique visual concept per scene,
   real motion, sync to spoken words (s.cue), different backgrounds + transitions. */

MF.scene({ line: 'hook' }, (s, K) => {
  K.bg(s, 'particles', { c1: C.primary, c2: C.accent });
  const globe = K.globe(s, { x: 540, y: 700, r: 330, color: C.primary, spin: 0.5 });
  K.in(s, globe, 'zoom', 0.1, 0.9);
  const t = s.cue('اختفى');
  const badge = K.iconBadge(s, 'wifi-off', { x: 540, y: 700, size: 270, shape: 'circle', fill: `linear-gradient(145deg, ${C.bad}, #8a1630)`, shadow: `0 0 90px ${K.hexA(C.bad, 0.6)}` });
  K.in(s, badge, 'popHard', t, 0.6); s.sfx('hit', t, 0.9);
  K.pulse(s, { x: 540, y: 700, size: 320, color: C.bad, at: t, dur: 1.2 });
  s.to(globe, { o: 0.25, blur: 3 }, t, 0.6);
  const title = K.text(s, 'الإنترنت يختفي؟', { x: 540, y: 1220, size: 118, color: C.accent, weight: 900, width: 960 });
  K.in(s, title, 'blur', s.cue('الإنترنت'), 0.7);
  s.to(s.cam, { s: 1.08 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'network' }, (s, K) => {
  K.bg(s, 'grid', { c1: C.primary });
  K.network(s, { x: 540, y: 880, w: 940, h: 820, nodes: 11, seed: 3, speed: 0.5, color: C.primary, at: 0.3 });
  const num = K.text(s, '0', { x: 540, y: 320, size: 190, color: C.accent, weight: 900 });
  K.in(s, num, 'pop', 0.15); K.counter(s, num, 0, 5.4, 0.3, 1.8, { dec: 1 });
  const lab = K.text(s, 'مليار إنسان متصل', { x: 540, y: 470, size: 62, color: C.muted, weight: 700 });
  K.in(s, lab, 'rise', 0.8);
  s.sfx('ding', s.cue('مليارات'), 0.6);
  s.to(s.cam, { s: 1.07, y: MF.H / 2 - 20 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'money' }, (s, K) => {
  K.bg(s, 'rings', { c1: C.bad, R: 1300, cx: 540, cy: 620 });
  const card = K.card(s, { x: 540, y: 620, w: 640, h: 390, ry: -60, o: 0, radius: 44, fill: `linear-gradient(135deg, ${C.primary}, #14307a)` });
  s.to(card, { ry: 0, o: 1 }, 0.1, 0.9, 'outBack');
  s.el('div', { parent: card, x: 100, y: 130, w: 96, h: 70, qa: false, css: { borderRadius: '14px', background: 'linear-gradient(135deg,#ffd987,#d9a441)' } });
  K.text(s, '•••• •••• •••• 4821', { parent: card, x: 320, y: 300, size: 46, weight: 700, color: '#fff', nowrap: true, css: { direction: 'ltr' } });
  K.icon(s, 'landmark', { parent: card, x: 560, y: 80, size: 80, color: '#fff' });
  const t = s.cue('تتجمد');
  s.to(card, { bright: 0.4, blur: 3 }, t, 0.5);
  const x = K.iconBadge(s, 'x', { x: 540, y: 620, size: 230, shape: 'circle', fill: `linear-gradient(145deg, ${C.bad}, #8a1630)` });
  K.in(s, x, 'popHard', t, 0.55); s.sfx('hit', t, 0.8);
  const cap = K.text(s, 'حركة التحويلات', { x: 540, y: 930, size: 46, color: C.muted, weight: 700 });
  K.in(s, cap, 'fade', 0.8);
  K.lineChart(s, { x: 540, y: 1130, w: 780, h: 300, values: [9, 8.6, 9.2, 8, 6, 3.2, 0.4], color: C.bad, at: 0.9, dur: 2.2 });
});

MF.scene({ line: 'travel' }, (s, K) => {
  K.bg(s, 'waves', { c1: C.primary, c2: C.accent, level: 0.55 });
  const P0 = [120, 900], P1 = [540, 300], P2 = [960, 760];
  const route = K.path(s, `M${P0} Q${P1} ${P2}`, { color: C.muted, width: 6, dash: 0 });
  s.to(route, { dash: 1 }, 0.2, 1.8, 'inOutCubic');
  const plane = K.icon(s, 'plane', { size: 150, color: C.accent, glow: C.accent, o: 0 });
  s.to(plane, { o: 1 }, 0.2, 0.3);
  s.custom((p) => {
    const q = 1 - p, x = q * q * P0[0] + 2 * q * p * P1[0] + p * p * P2[0], y = q * q * P0[1] + 2 * q * p * P1[1] + p * p * P2[1];
    const dx = 2 * q * (P1[0] - P0[0]) + 2 * p * (P2[0] - P1[0]), dy = 2 * q * (P1[1] - P0[1]) + 2 * p * (P2[1] - P1[1]);
    Object.assign(plane._s, { x, y, r: (Math.atan2(dy, dx) * 180) / Math.PI + 45 }); MF.paint(plane);
  }, 0.3, s.dur - 1.2, 'inOutSine');
  const t0 = s.cue('تتأخر');
  [['الرحلة ٢٠١ — تأخير', C.accent], ['الرحلة ٣٥٨ — ملغاة', C.bad], ['الرحلة ٧٤٤ — تأخير', C.accent]].forEach(([txt, col], i) => {
    const row = K.card(s, { x: 540, y: 1030 + i * 140, w: 800, h: 108, radius: 28 });
    K.text(s, txt, { parent: row, x: 400, y: 54, size: 42, weight: 800, color: '#fff', width: 560 });
    K.icon(s, 'clock', { parent: row, x: 80, y: 54, size: 56, color: col });
    K.in(s, row, 'slideR', t0 + i * 0.28, 0.6);
  });
});

MF.scene({ line: 'people' }, (s, K) => {
  K.bg(s, 'gradient', { c1: C.primary, c2: C.bad, c3: C.accent });
  const phone = K.phone(s, { x: 540, y: 780, w: 400 });
  K.in(s, phone, 'rise', 0.1, 0.8);
  const sc = phone.screen;
  const ic = K.icon(s, 'wifi-off', { parent: sc, x: 186, y: 330, size: 170, color: C.bad, glow: C.bad });
  K.in(s, ic, 'pop', 0.7);
  K.text(s, 'لا يوجد اتصال', { parent: sc, x: 186, y: 480, size: 40, weight: 800, color: '#fff', width: 330 });
  K.orbit(s, ['message-circle', 'mail', 'globe', 'users', 'search', 'play'], { x: 540, y: 780, r: 400, tilt: 0.5, size: 120, speed: 0.6, appearAt: 0.4 });
  s.sfx('pop', 0.7, 0.8);
});

MF.scene({ line: 'end' }, (s, K) => {
  K.bg(s, 'hex', { c1: C.good });
  const thread = K.path(s, 'M540,140 C760,380 320,640 540,900', { color: C.good, width: 9, dash: 0 });
  s.to(thread, { dash: 1 }, 0.2, 1.5, 'inOutCubic');
  const wifi = K.icon(s, 'wifi', { x: 540, y: 1040, size: 320, color: C.good, glow: C.good });
  K.in(s, wifi, 'elastic', 1.5, 1.0); s.sfx('ding', 1.5, 0.8);
  K.pulse(s, { x: 540, y: 1040, size: 340, color: C.good, at: 1.6, dur: 1.4 });
  const t = s.cue('خيط');
  const tx = K.text(s, 'خيط واحد', { x: 540, y: 1290, size: 130, color: C.accent, weight: 900 });
  K.in(s, tx, 'zoom', t, 0.7);
  s.to(s.cam, { s: 1.06 }, 0, s.dur, 'inOutSine');
});

/* transitions between scenes — each one different */
K.transition('wipe', MF.sceneStart(1), 0.6, { dir: 'l', color: C.primary, color2: C.accent });
K.transition('glitch', MF.sceneStart(2), 0.5);
K.transition('iris', MF.sceneStart(3), 0.8, { color: C.bad });
K.transition('flash', MF.sceneStart(4), 0.5);
K.transition('wipe', MF.sceneStart(5), 0.7, { dir: 'u', color: C.good, color2: C.primary });
K.subtitles({ y: 1600 });
K.progressBar({ y: 0 });
