/* Original explainer: the touch signal transforms from a fingertip pulse into coordinates, events, then pixels. */
const glassFill = 'linear-gradient(145deg, rgba(210,255,250,.20), rgba(53,214,196,.045))';
const chipFill = 'linear-gradient(145deg, #24464a, #10252d)';
const hotFill = 'linear-gradient(145deg, #ffb45f, #b95729)';

/* 1 — A touch begins the journey. */
MF.scene({ lines: ['hook1', 'hook2'] }, (s, K) => {
  K.bg(s, 'waves', { c1: C.primary, c2: C.accent, base: C.bg });
  K.light(s, { x: 540, y: 720, r: 760, color: C.primary, a: 0.42 });
  const phone = K.phone(s, { x: 540, y: 790, w: 420 });
  K.in(s, phone, 'rise', 0.05, 0.8); K.float(s, phone, { amp: 8, speed: 1.1 });
  const screen = phone.screen;
  const glow = K.shape(s, 'ring', { x: 540, y: 760, size: 270, stroke: C.primary, sw: 8, fill: 'transparent' });
  K.reveal(s, glow, 'burst', s.cue('تلمس'), 0.75, { color: C.primary });
  const finger = K.iconBadge(s, 'fingerprint', { x: 540, y: 760, size: 150, shape: 'circle', fill: chipFill });
  K.in(s, finger, 'popHard', s.cue('تلمس'), 0.55); K.float(s, finger, { amp: 5, speed: 1.8 });
  const pulse = K.shape(s, 'circle', { x: 540, y: 760, size: 24, fill: C.accent });
  s.to(pulse, { s: 7, o: 0 }, s.cue('فورًا'), 0.75, 'outExpo');
  const q = K.glass(s, { x: 540, y: 1260, w: 760, h: 130, radius: 34 });
  K.text(s, 'رحلة داخل الهاتف', { parent: q, x: 380, y: 65, size: 54, weight: 800, color: C.text });
  K.in(s, q, 'slideR', s.cue('كيف'), 0.55); K.float(s, q, { amp: 4, speed: 1.2 });
  K.cam(s, 'push', 0.055);
});

/* 2 — The transparent layers and sensing grid. */
MF.scene({ lines: ['screen1', 'screen2'] }, (s, K) => {
  K.bg(s, 'beams', { c1: C.primary, c2: C.bg2, base: C.bg });
  K.light(s, { x: 540, y: 780, r: 850, color: C.primary, a: 0.3 });
  const layers = [];
  for (let i = 0; i < 4; i++) {
    const layer = K.card(s, { x: 540, y: 590 + i * 155, w: 690 - i * 46, h: 92, radius: 24, fill: glassFill, ry: -8 + i * 5 });
    layers.push(layer);
    s.from(layer, { y: 690 + i * 155, o: 0, ry: -24 }, 0.15 + i * 0.13, 0.65, 'overshoot');
    K.float(s, layer, { amp: 5 + i, speed: 1.1 + i * 0.12, phase: i });
  }
  const grid = K.shape(s, 'rect', { x: 540, y: 590, size: 500, fill: 'transparent', stroke: C.primary, sw: 3 });
  K.reveal(s, grid, 'scan', s.cue('شبكة'), 0.8, { color: C.primary });
  const dots = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const d = K.shape(s, 'circle', { x: 380 + i * 80, y: 560 + j * 80, size: 12, fill: C.accent });
    dots.push(d);
  }
  s.stagger(dots, (el, at) => K.in(s, el, 'pop', at, 0.25), s.cue('تكوّن'), 0.035);
  const tag = K.glass(s, { x: 540, y: 1320, w: 800, h: 110, radius: 30 });
  K.text(s, 'زجاج  •  طبقات  •  أقطاب دقيقة', { parent: tag, x: 400, y: 55, size: 40, color: C.text, weight: 700 });
  K.in(s, tag, 'rise', s.cue('شفافة'), 0.6);
  K.cam(s, 'panL', 0.035);
});

/* 3 — A capacitive change is detected near the finger. */
MF.scene({ lines: ['sense1', 'sense2'] }, (s, K) => {
  K.bg(s, 'hex', { c1: C.accent, c2: C.primary, base: C.bg });
  K.light(s, { x: 540, y: 650, r: 780, color: C.accent, a: 0.25 });
  const field = K.shape(s, 'circle', { x: 540, y: 650, size: 320, fill: 'transparent', stroke: C.muted, sw: 3 });
  K.in(s, field, 'zoom', 0.1, 0.6); K.float(s, field, { amp: 7, speed: 1.4 });
  const finger = K.iconBadge(s, 'fingerprint', { x: 540, y: 390, size: 145, shape: 'circle', fill: hotFill });
  K.in(s, finger, 'fall', s.cue('إصبعك'), 0.55);
  const nodes = [];
  for (let i = 0; i < 5; i++) {
    const x = 300 + i * 120;
    const v = K.shape(s, 'circle', { x, y: 650, size: 26, fill: C.primary });
    nodes.push(v);
    K.reveal(s, v, i % 2 ? 'flicker' : 'burst', s.cue('يتغير') + i * 0.08, 0.55, { color: C.primary });
    K.pulse(s, { x, y: 650, size: 72, color: C.accent, at: s.cue('المجال') + i * 0.08, dur: 0.7 });
  }
  const scan = K.path(s, 'M250,900 L830,900', { color: C.accent, width: 7, dash: 0 });
  s.to(scan, { dash: 1 }, s.cue('تلتقط'), 0.8, 'smooth');
  const sensor = K.iconBadge(s, 'scan', { x: 540, y: 1130, size: 150, shape: 'squircle', fill: chipFill });
  K.reveal(s, sensor, 'draw', s.cue('الدائرة'), 0.65, { color: C.primary }); K.float(s, sensor, { amp: 7, speed: 1.5 });
  K.text(s, 'تغيّر في السعة الكهربائية', { x: 540, y: 1370, size: 48, color: C.accent, weight: 800 });
  K.in(s, K.iconBadge(s, 'fingerprint', { x: 850, y: 390, size: 80 }), 'pop', s.cue('موقعه'), 0.4);
  K.cam(s, 'drift', 0.04);
});

/* 4 — The controller converts the touch into coordinates. */
MF.scene({ lines: ['control1', 'control2'] }, (s, K) => {
  K.bg(s, 'gradient', { c1: C.bg2, c2: C.primary, base: C.bg });
  K.light(s, { x: 540, y: 850, r: 800, color: C.primary, a: 0.32 });
  const board = K.glass(s, { x: 540, y: 760, w: 850, h: 680, radius: 42 });
  K.in(s, board, 'zoom', 0.05, 0.7); K.float(s, board, { amp: 4, speed: 1.1 });
  const vx = K.path(s, 'M250,760 L830,760', { color: C.muted, width: 4, dash: 0 });
  const vy = K.path(s, 'M540,480 L540,1040', { color: C.muted, width: 4, dash: 0 });
  s.to(vx, { dash: 1 }, s.cue('إحداثيات'), 0.5); s.to(vy, { dash: 1 }, s.cue('إحداثيات') + 0.15, 0.5);
  const point = K.iconBadge(s, 'crosshair', { x: 700, y: 640, size: 120, fill: hotFill });
  K.reveal(s, point, 'burst', s.cue('رقمية'), 0.65, { color: C.accent }); K.float(s, point, { amp: 6, speed: 1.7 });
  const labelX = K.text(s, 'X', { x: 850, y: 790, size: 52, color: C.accent, weight: 900 });
  const labelY = K.text(s, 'Y', { x: 500, y: 470, size: 52, color: C.accent, weight: 900 });
  K.in(s, labelX, 'pop', s.cue('إحداثيات')); K.in(s, labelY, 'pop', s.cue('إحداثيات') + 0.2);
  const route = K.path(s, 'M700,640 C760,900 680,1120 540,1270', { color: C.primary, width: 10, dash: 0 });
  s.to(route, { dash: 1 }, s.cue('وترسلها'), 0.9, 'smooth');
  const cpu = K.iconBadge(s, 'cpu', { x: 540, y: 1320, size: 150, fill: chipFill });
  K.reveal(s, cpu, 'draw', s.cue('وحدة التحكم'), 0.7, { color: C.primary }); K.float(s, cpu, { amp: 8, speed: 1.4 });
  K.cam(s, 'panR', 0.035);
});

/* 5 — The operating system routes the event to the app. */
MF.scene({ lines: ['system1', 'system2'] }, (s, K) => {
  K.bg(s, 'hex', { c1: C.primary, c2: C.good, base: C.bg2 });
  K.light(s, { x: 540, y: 850, r: 820, color: C.good, a: 0.22 });
  const event = K.glass(s, { x: 540, y: 430, w: 680, h: 150, radius: 34 });
  K.icon(s, 'pointer', { parent: event, x: 90, y: 75, size: 68, color: C.accent });
  K.text(s, 'حدث لمس', { parent: event, x: 400, y: 75, size: 52, color: C.text, weight: 800 });
  K.in(s, event, 'slideR', s.cue('الحدث'), 0.55); K.float(s, event, { amp: 5, speed: 1.3 });
  const os = K.card(s, { x: 540, y: 830, w: 570, h: 190, radius: 34, fill: chipFill });
  K.icon(s, 'layers', { parent: os, x: 100, y: 95, size: 78, color: C.primary });
  K.text(s, 'نظام التشغيل', { parent: os, x: 360, y: 95, size: 52, color: C.text, weight: 800 });
  K.in(s, os, 'pop', s.cue('النظام'), 0.6); K.float(s, os, { amp: 6, speed: 1.2 });
  const app = K.glass(s, { x: 540, y: 1240, w: 680, h: 150, radius: 34 });
  K.icon(s, 'app-window', { parent: app, x: 100, y: 75, size: 68, color: C.good });
  K.text(s, 'التطبيق ينفّذ الأمر', { parent: app, x: 410, y: 75, size: 46, color: C.text, weight: 800 });
  K.in(s, app, 'rise', s.cue('التطبيق'), 0.6); K.float(s, app, { amp: 5, speed: 1.5 });
  const a = K.path(s, 'M540,520 L540,720', { color: C.accent, width: 8, dash: 0 });
  const b = K.path(s, 'M540,940 L540,1120', { color: C.primary, width: 8, dash: 0 });
  s.to(a, { dash: 1 }, s.cue('يفهم'), 0.45); s.to(b, { dash: 1 }, s.cue('تنفيذ'), 0.45);
  K.sparks(s, { x: 540, y: 830, n: 10, color: C.good, at: s.cue('مناسب'), r: 150 });
  K.cam(s, 'push', 0.04);
});

/* 6 — The graphics pipeline rebuilds the visible interface. */
MF.scene({ lines: ['render1', 'render2'] }, (s, K) => {
  K.bg(s, 'particles', { c1: C.good, c2: C.primary, base: C.bg });
  K.light(s, { x: 540, y: 780, r: 900, color: C.good, a: 0.25 });
  const monitor = K.glass(s, { x: 540, y: 780, w: 820, h: 650, radius: 46 });
  K.in(s, monitor, 'zoom', 0.05, 0.7); K.float(s, monitor, { amp: 5, speed: 1.2 });
  const pixels = [];
  const colors = [C.primary, C.accent, C.good, C.text];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 6; col++) {
    const p = K.shape(s, 'rect', { x: 340 + col * 80, y: 590 + row * 78, size: 54, fill: colors[(row + col) % colors.length] });
    pixels.push(p);
  }
  s.stagger(pixels, (el, at, i) => {
    s.fromTo(el, { s: 0.15, o: 0 }, { s: 1, o: 0.92 }, at, 0.42, 'overshoot');
    s.to(el, { bright: 1.4 }, at + 0.4, 0.25, 'smooth');
  }, s.cue('الصورة'), 0.035);
  const gpu = K.iconBadge(s, 'monitor', { x: 540, y: 1260, size: 140, fill: chipFill });
  K.reveal(s, gpu, 'flicker', s.cue('وحدة الرسوم'), 0.65, { color: C.good }); K.float(s, gpu, { amp: 7, speed: 1.5 });
  const beam = K.path(s, 'M540,1100 C400,1180 680,1180 540,1260', { color: C.good, width: 8, dash: 0 });
  s.to(beam, { dash: 1 }, s.cue('عرض'), 0.7, 'smooth');
  K.cam(s, 'pull', 0.045);
});

/* 7 — The complete journey resolves into one touch. */
MF.scene({ lines: ['end1', 'end2'] }, (s, K) => {
  K.bg(s, 'rings', { c1: C.primary, c2: C.accent, base: C.bg });
  K.light(s, { x: 540, y: 850, r: 850, color: C.primary, a: 0.34 });
  const phone = K.phone(s, { x: 540, y: 790, w: 390 });
  K.in(s, phone, 'rise', 0.05, 0.75); K.float(s, phone, { amp: 8, speed: 1.15 });
  const stages = [
    ['fingerprint', 220, 460],
    ['scan', 430, 460],
    ['cpu', 650, 460],
    ['layers', 860, 460]
  ];
  stages.forEach(([name, x, y], i) => {
    const item = K.iconBadge(s, name, { x, y, size: 92, shape: 'circle', fill: chipFill });
    K.reveal(s, item, ['draw', 'burst', 'flicker', 'scan'][i], s.cue('سريعة') + i * 0.12, 0.55, { color: C.primary });
    K.float(s, item, { amp: 6, speed: 1.3 + i * 0.1, phase: i });
  });
  const line = K.path(s, 'M220,580 L860,580', { color: C.primary, width: 7, dash: 0 });
  s.to(line, { dash: 1 }, s.cue('متناسقة'), 0.8, 'smooth');
  const finalPulse = K.shape(s, 'ring', { x: 540, y: 790, size: 230, stroke: C.accent, sw: 8, fill: 'transparent' });
  K.reveal(s, finalPulse, 'burst', s.cue('كل'), 0.7, { color: C.accent });
  K.kinetic(s, { words: [{ w: 'رحلة' }, { w: 'كاملة' }], from: 'mask', x: 540, y: 1300, size: 108, color: C.accent, hi: [1], hiColor: C.text, at: s.cue('رحلة'), gap: 0.25 });
  K.cam(s, 'drift', 0.04);
});

/* Finishing: one cinematic grade, mixed continuous and editorial transitions. */
K.post({ vignette: 0.48, grain: 0.045, tint: '#071014' });
K.link('zoom', 1, 0.8);
K.transition('blinds', MF.sceneStart(2), 0.55, { dir: 'l', color: C.primary });
K.link('push', 3, 0.8, { dir: 'r' });
K.transition('stripes', MF.sceneStart(4), 0.55, { dir: 'l', color: C.accent });
K.link('rise', 5, 0.85);
K.transition('iris', MF.sceneStart(6), 0.6, { color: C.bg });
K.subtitles({ y: 1600, size: 42, maxWords: 7 });
K.progressBar({ y: 0 });