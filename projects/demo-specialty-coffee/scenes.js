/* Demo 2 — a completely different FEEL: light paper world, pill shapes, bouncy physics, warm grade, display font Lalezar.
   Same engine, different art direction. */

const bean = (s, K, i, x, y) => K.shape(s, 'blob', { x, y, size: 92 + (i % 3) * 14, fill: i % 2 ? '#5b3320' : '#7a4528', seed: i + 3, stroke: 'none', qa: false });

/* ---------- 1. hook ---------- */
MF.scene({ line: 'hook' }, (s, K) => {
  K.world(s, 'sunburst', { color: C.accent, colors: [C.accent, C.primary, C.good] });
  K.texture(s, { kind: 'paper' });
  K.light(s, { x: 540, y: 760, r: 700, color: '#fff3d6', a: 0.7 });
  const cup = s.hero(K.icon(s, 'coffee', { x: 540, y: 780, size: 560, color: C.primary, stroke: 1.6 }));
  const t = s.cue('قهوة');
  K.drop(s, cup, t + 0.05, { height: 800, squash: 0.16 });
  K.cause(s, s.cue('ثلاثة'), (tt) => { const n = K.text(s, '٣', { x: 540, y: 1220, size: 360, color: C.accent, weight: 900 }); K.in(s, n, 'popHard', tt, 0.6); K.sparks(s, { x: 540, y: 1220, color: C.accent, at: tt, r: 300 }); },
    [(tt) => s.sfx('ding', tt, 0.7)], { delay: 0.05 });
  const dots = K.pos.row(3, { y: 1500, w: 360 });
  dots.forEach((p, i) => { const d = K.shape(s, 'circle', { x: p.x, y: p.y, size: 54, fill: [C.primary, C.accent, C.good][i] }); K.in(s, d, 'anticip', s.cue('أسرار') + i * 0.14, 0.6); });
  K.cam(s, 'push', 0.05);
});

/* ---------- 2. beans -> grind -> water ---------- */
MF.scene({ lines: ['a1', 'a2'] }, (s, K) => {
  K.world(s, 'paper', { colors: [C.accent, C.primary] });
  K.texture(s, { kind: 'paper', alpha: 0.18 });
  const jar = s.hero(K.glass(s, { x: 540, y: 840, w: 700, h: 720, radius: 80 }));
  s.from(jar, { sy: 0.6, o: 0 }, 0.05, 0.7, 'overshoot');
  const cH = s.cue('الحبوب');
  const beans = Array.from({ length: 12 }, (_, i) => { const b = bean(s, K, i, 340 + (i % 4) * 130, 330 - Math.floor(i / 4) * 140); b._init.o = 1; return { el: b, x: 340 + (i % 4) * 130, y: 330 - Math.floor(i / 4) * 140, r: 52 }; });
  beans.forEach((b) => s.from(b.el, { o: 0 }, cH, 0.01, 'linear'));
  K.sim(s, beans, { at: cH, dur: 1.9, floor: 1170, left: 215, right: 865, bounce: 0.42, seed: 5 });
  const g = s.cue('تُطحن'), grind = K.shape(s, 'circle', { x: 540, y: 1120, size: 20, fill: '#4a2a18', qa: false }); s.to(grind, { s: 28 }, g, 0.9, 'snap');
  beans.forEach((b) => s.to(b.el, { s: 0, o: 0 }, g, 0.5, 'inCubic')); K.shake(s, g, 0.35, 12);
  const drop = K.icon(s, 'droplet', { x: 540, y: 560, size: 180, color: '#3b82c4', glow: '#3b82c4' });
  K.drop(s, drop, s.cue('الماء'), { height: 520, squash: 0.22 });
  [0, 1, 2].forEach((i) => K.pulse(s, { x: 540, y: 560, size: 200, color: '#3b82c4', at: s.cue('الماء') + 0.55 + i * 0.22, dur: 1 }));
  K.kinetic(s, { words: [{ w: 'حبوب' }, { w: 'ثم' }, { w: 'ماء' }], from: 'mask', x: 540, y: 1430, size: 110, color: C.primary, hi: [2], hiColor: C.accent, at: s.cue('ثم'), gap: 0.28 });
  K.cam(s, 'drift', 0.03);
});

/* ---------- 3. heat + time ---------- */
MF.scene({ lines: ['b1', 'b2'] }, (s, K) => {
  K.world(s, 'weave', { color: C.primary, color2: C.accent });
  K.light(s, { x: 540, y: 700, r: 750, color: '#ffd9a8', a: 0.5 });
  const ring = s.hero(K.donut(s, { x: 540, y: 700, size: 660, pct: 0.93, label: false, color: C.accent, at: s.cue('تسعين'), dur: 1.6 }));
  s.from(ring, { s: 0.4, o: 0 }, 0.05, 0.7, 'overshoot');
  const num = K.text(s, '٠', { x: 540, y: 690, size: 210, color: C.primary, weight: 900 }); K.counter(s, num, 0, 93, s.cue('تسعين'), 1.7, { ar: true, suffix: '°' });
  K.in(s, K.text(s, 'درجة مئوية', { x: 540, y: 870, size: 54, color: C.muted, weight: 700 }), 'rise', s.cue('درجة'));
  const steam = [0, 1, 2].map((i) => { const x = 380 + i * 160, p = K.path(s, `M${x},1250 C${x - 60},1170 ${x + 60},1090 ${x},1010`, { color: C.primary, width: 14 }); K.trim(s, p, { from: [0, 0], to: [0, 1], at: s.cue('وأخيرا') + 0.3 + i * 0.2, dur: 0.9 }); return p; });
  const tm = K.iconBadge(s, 'timer', { x: 540, y: 1330, size: 190 }); K.reveal(s, tm, 'burst', s.cue('استخلاص'), 0.8, { color: C.accent }); K.settle(s, tm, s.cue('استخلاص') + 0.4, { amp: 8 });
  K.cam(s, 'push', 0.05);
});

/* ---------- 4. end ---------- */
MF.scene({ line: 'end' }, (s, K) => {
  K.world(s, 'sunburst', { color: C.good, colors: [C.good, C.accent] });
  K.texture(s, { kind: 'paper' });
  K.light(s, { x: 540, y: 740, r: 700, color: '#fff3d6', a: 0.6 });
  const cup = s.hero(K.icon(s, 'coffee', { x: 540, y: 760, size: 560, color: C.primary, stroke: 1.6 }));
  K.in(s, cup, 'anticip', 0.05, 0.8); K.float(s, cup, { amp: 10, speed: 1.3 }); K.settle(s, cup, 0.9, { amp: 4 });
  [0, 1].forEach((i) => { const x = 470 + i * 140, p = K.path(s, `M${x},500 C${x - 50},430 ${x + 50},370 ${x},300`, { color: C.accent, width: 12 }); K.trim(s, p, { from: [0, 0], to: [0, 1], at: 0.5 + i * 0.25, dur: 1.0 }); });
  K.kinetic(s, { words: [{ w: 'كوب' }, { w: 'مختلف' }], from: 'mask', x: 540, y: 1260, size: 150, color: C.primary, hi: [1], hiColor: C.accent, at: s.cue('مختلفا'), gap: 0.25 });
  K.sparks(s, { x: 540, y: 1260, color: C.accent, at: s.cue('مختلفا'), r: 380 }); s.sfx('ding', s.cue('مختلفا'), 0.8);
  K.cam(s, 'pull', 0.05);
});

K.post({ vignette: 0.28, grain: 0.1 });
K.transitionMask('hex', MF.sceneStart(1), 0.9, { color: C.accent, cx: 540, cy: 780, cx2: 540, cy2: 840 });
K.link('flip', 2, 0.9);
K.transition('stripes', MF.sceneStart(3), 0.7, { color: C.primary, color2: C.accent });
K.subtitles({ y: 1620, size: 62 });
K.progressBar({ y: 0, color: C.accent });
