/* Original explainer: build an Android app using only a phone + cloud CI. */
MF.scene({ line: 'hook' }, (s, K) => {
  K.bg(s, 'beams', { c1: C.primary, c2: C.accent, base: C.bg });
  const phone = K.phone(s, { x: 540, y: 790, w: 430 });
  K.in(s, phone, 'zoom', 0.05, 0.85);
  const screen = phone.screen;
  const terminal = K.iconBadge(s, 'terminal', { parent: screen, x: 215, y: 330, size: 170, fill: C.bg2 });
  K.in(s, terminal, 'pop', s.cue('هاتفك'), 0.45);
  const cloud = K.iconBadge(s, 'cloud', { x: 850, y: 560, size: 150, fill: C.bg2 });
  const code = K.iconBadge(s, 'code-2', { x: 230, y: 590, size: 132, fill: C.bg2 });
  K.in(s, cloud, 'slideL', s.cue('تطبيق'), 0.55);
  K.in(s, code, 'slideR', s.cue('كاملًا'), 0.55);
  K.orbit(s, ['terminal', 'code-2', 'git-branch', 'cloud', 'smartphone'], { x: 540, y: 790, r: 510, tilt: 0.35, speed: 0.32 });
  const title = K.text(s, 'استوديو تطوير في جيبك', { x: 540, y: 1370, size: 68, color: C.accent, weight: 900, width: 960 });
  K.in(s, title, 'rise', s.cue('هاتفك'), 0.6);
  s.to(s.cam, { s: 1.045 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'termux' }, (s, K) => {
  K.bg(s, 'hex', { c1: C.accent, c2: C.primary, base: C.bg });
  const panel = K.card(s, { x: 540, y: 790, w: 900, h: 990, radius: 42, fill: '#111827' });
  K.icon(s, 'terminal', { parent: panel, x: 95, y: 90, size: 66, color: C.accent });
  K.text(s, 'TERMUX  /  ~/project', { parent: panel, x: 500, y: 90, size: 38, color: C.text, weight: 800, width: 680, align: 'left', css: { direction: 'ltr' } });
  const rows = [
    '$ pkg update',
    '$ pkg install git',
    '$ git clone project',
    '$ cd android-app',
    '$ nano README.md'
  ];
  const items = rows.map((txt, i) => K.text(s, txt, { parent: panel, x: 455, y: 260 + i * 132, size: 42, color: i === 2 ? C.accent : C.text, weight: 700, width: 720, align: 'left', css: { direction: 'ltr', fontFamily: 'monospace' } }));
  s.stagger(items, (el, at) => K.in(s, el, 'slideR', at, 0.38), s.cue('تيرمكس'), 0.18);
  const folder = K.iconBadge(s, 'folder-code', { x: 540, y: 1450, size: 138, fill: C.bg2 });
  K.in(s, folder, 'pop', s.cue('الملفات'), 0.4);
  s.to(s.cam, { s: 1.035, y: 24 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'ai' }, (s, K) => {
  K.bg(s, 'particles', { c1: C.primary, c2: C.accent, base: C.bg });
  const brain = K.iconBadge(s, 'brain-circuit', { x: 540, y: 620, size: 250, fill: C.bg2 });
  K.in(s, brain, 'elastic', s.cue('الذكاء'), 0.65);
  const prompt = K.card(s, { x: 540, y: 1010, w: 850, h: 210, radius: 34, fill: '#27324B' });
  K.icon(s, 'message-square', { parent: prompt, x: 95, y: 105, size: 62, color: C.accent });
  K.text(s, 'حوّل فكرتي إلى تطبيق', { parent: prompt, x: 475, y: 105, size: 49, color: C.text, weight: 800, width: 650 });
  K.in(s, prompt, 'rise', s.cue('فكرتك'), 0.55);
  const labels = [
    ['list-checks', 'خطة'],
    ['smartphone', 'واجهات'],
    ['code-2', 'كود'],
    ['test-tube', 'اختبارات']
  ];
  const cards = labels.map(([ic, tx], i) => {
    const x = 155 + i * 260;
    const card = K.card(s, { x, y: 1390, w: 220, h: 180, radius: 28, fill: '#202B43' });
    K.icon(s, ic, { parent: card, x: 110, y: 58, size: 62, color: i === 3 ? C.good : C.accent });
    K.text(s, tx, { parent: card, x: 110, y: 132, size: 34, color: C.text, weight: 800 });
    return card;
  });
  s.stagger(cards, (el, at) => K.in(s, el, 'pop', at, 0.42), s.cue('خطة'), 0.16);
  const review = K.iconBadge(s, 'scan-eye', { x: 540, y: 1700, size: 105, fill: C.bg2 });
  K.in(s, review, 'pop', s.cue('راجع'), 0.35);
  s.to(s.cam, { s: 1.04 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'app' }, (s, K) => {
  K.bg(s, 'gradient', { c1: C.primary, c2: C.accent, base: C.bg });
  const phone = K.phone(s, { x: 540, y: 880, w: 470 });
  K.in(s, phone, 'rise', 0.08, 0.75);
  const sc = phone.screen;
  K.text(s, 'رقيب — حالة الجهاز', { parent: sc, x: 235, y: 115, size: 38, color: C.text, weight: 900, width: 370 });
  const ring = K.shape(s, 'ring', { parent: sc, x: 235, y: 390, size: 250, stroke: C.accent, sw: 22 });
  K.in(s, ring, 'draw', s.cue('الذاكرة'), 0.65);
  const pct = K.text(s, '٦٨٪', { parent: sc, x: 235, y: 390, size: 74, color: C.text, weight: 900 });
  K.in(s, pct, 'pop', s.cue('استهلاك'), 0.35);
  const bars = [
    ['RAM', 0.68, C.accent],
    ['CPU', 0.42, C.primary],
    ['STORAGE', 0.81, C.good]
  ];
  bars.forEach(([label, value, color], i) => {
    const y = 620 + i * 130;
    K.text(s, label, { parent: sc, x: 95, y, size: 28, color: C.muted, weight: 800, align: 'left', css: { direction: 'ltr' } });
    const track = s.el('div', { parent: sc, x: 235, y: y + 48, w: 350, h: 24, qa: false, css: { borderRadius: '99px', background: '#35415A' } });
    const fill = s.el('div', { parent: sc, x: 235 - (350 * (1 - value)) / 2, y: y + 48, w: 350 * value, h: 24, qa: false, css: { borderRadius: '99px', background: color } });
    K.in(s, fill, 'slideL', s.cue('شاشاته') + i * 0.12, 0.5);
  });
  const chip = K.iconBadge(s, 'activity', { x: 870, y: 510, size: 130, fill: C.bg2 });
  K.in(s, chip, 'pop', s.cue('تطبيق'), 0.5);
  s.to(s.cam, { s: 1.035 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'git' }, (s, K) => {
  K.bg(s, 'rings', { c1: C.primary, c2: C.accent, base: C.bg });
  const mobile = K.iconBadge(s, 'smartphone', { x: 190, y: 770, size: 180, fill: C.bg2 });
  const repo = K.iconBadge(s, 'git-branch', { x: 865, y: 770, size: 200, fill: C.bg2 });
  K.in(s, mobile, 'slideR', s.cue('المشروع'), 0.5);
  K.in(s, repo, 'slideL', s.cue('GitHub'), 0.5);
  const path = K.path(s, 'M290,770 C420,500 650,500 770,770', { color: C.accent, width: 12, dash: 0 });
  s.to(path, { dash: 1 }, s.cue('أرسل'), 1.05, 'inOutCubic');
  const commit = K.card(s, { x: 540, y: 1110, w: 760, h: 230, radius: 34, fill: '#202B43' });
  K.icon(s, 'git-commit-horizontal', { parent: commit, x: 95, y: 112, size: 78, color: C.accent });
  K.text(s, 'commit  •  update  •  push', { parent: commit, x: 445, y: 112, size: 40, color: C.text, weight: 800, width: 590, align: 'left', css: { direction: 'ltr' } });
  K.in(s, commit, 'rise', s.cue('تحديثاتك'), 0.5);
  const branch = K.path(s, 'M540,1340 C540,1470 320,1450 320,1600 M540,1470 C540,1600 760,1550 760,1660', { color: C.primary, width: 8, dash: 0 });
  s.to(branch, { dash: 1 }, s.cue('نسخة'), 0.9);
  s.to(s.cam, { s: 1.045, x: -12 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'actions' }, (s, K) => {
  K.bg(s, 'beams', { c1: C.accent, c2: C.primary, base: C.bg });
  const cloud = K.iconBadge(s, 'cloud-cog', { x: 540, y: 450, size: 230, fill: C.bg2 });
  K.in(s, cloud, 'zoom', s.cue('سحابي'), 0.65);
  const stages = [
    ['download-cloud', 'CHECKOUT'],
    ['settings', 'GRADLE'],
    ['shield-check', 'TESTS'],
    ['package-check', 'ASSEMBLE']
  ];
  const nodes = stages.map(([ic, label], i) => {
    const x = 150 + i * 260;
    const card = K.card(s, { x, y: 1000, w: 220, h: 270, radius: 30, fill: '#202B43' });
    K.icon(s, ic, { parent: card, x: 110, y: 86, size: 72, color: i === 3 ? C.good : C.accent });
    K.text(s, label, { parent: card, x: 110, y: 190, size: 29, color: C.text, weight: 900, width: 190, align: 'center', css: { direction: 'ltr' } });
    return card;
  });
  s.stagger(nodes, (el, at) => K.in(s, el, 'rise', at, 0.48), s.cue('Gradle'), 0.2);
  const line = K.path(s, 'M150,1380 L930,1380', { color: C.accent, width: 10, dash: 0 });
  s.to(line, { dash: 1 }, s.cue('البناء'), 1.2);
  const server = K.iconBadge(s, 'server', { x: 540, y: 1580, size: 130, fill: C.bg2 });
  K.in(s, server, 'pop', s.cue('هاتفك'), 0.45);
  s.to(s.cam, { s: 1.04 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'apk' }, (s, K) => {
  K.bg(s, 'hex', { c1: C.good, c2: C.primary, base: C.bg });
  const cloud = K.iconBadge(s, 'cloud', { x: 540, y: 500, size: 205, fill: C.bg2 });
  K.in(s, cloud, 'pop', s.cue('نجاح'), 0.55);
  const pkg = K.card(s, { x: 540, y: 930, w: 610, h: 310, radius: 38, fill: '#26344D' });
  K.icon(s, 'package-check', { parent: pkg, x: 110, y: 150, size: 110, color: C.good });
  K.text(s, 'APP-DEBUG.APK', { parent: pkg, x: 390, y: 150, size: 42, color: C.text, weight: 900, width: 390, align: 'left', css: { direction: 'ltr' } });
  K.in(s, pkg, 'zoom', s.cue('APK'), 0.55);
  const trail = K.path(s, 'M540,1240 C540,1380 540,1420 540,1510', { color: C.accent, width: 12, dash: 0 });
  s.to(trail, { dash: 1 }, s.cue('نزّل'), 0.8);
  const phone = K.phone(s, { x: 540, y: 1650, w: 300 });
  K.in(s, phone, 'rise', s.cue('ثبّته'), 0.55);
  K.icon(s, 'check-circle-2', { parent: phone.screen, x: 150, y: 300, size: 100, color: C.good });
  s.sfx('ding', s.cue('اختبره'), 0.7);
  s.to(s.cam, { s: 1.03 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'close' }, (s, K) => {
  K.bg(s, 'particles', { c1: C.primary, c2: C.good, base: C.bg });
  const phone = K.phone(s, { x: 540, y: 820, w: 360 });
  K.in(s, phone, 'elastic', s.cue('الهاتف'), 0.65);
  const route = K.path(s, 'M540,250 C820,430 820,680 540,820 C260,960 260,1210 540,1410', { color: C.accent, width: 9, dash: 0 });
  s.to(route, { dash: 1 }, s.cue('السحاب'), 1.5, 'inOutCubic');
  K.orbit(s, ['terminal', 'brain-circuit', 'git-branch', 'cloud', 'package-check'], { x: 540, y: 820, r: 470, tilt: 0.4, speed: 0.25 });
  const title = K.text(s, 'فكرتك تبدأ من هاتفك', { x: 540, y: 1370, size: 74, color: C.accent, weight: 900, width: 980 });
  K.in(s, title, 'blur', s.cue('تكتب'), 0.7);
  const note = K.text(s, 'اختبر جيدًا قبل النشر', { x: 540, y: 1480, size: 48, color: C.text, weight: 800, width: 900 });
  K.in(s, note, 'rise', s.cue('اختبارات'), 0.5);
  s.sfx('ding', s.cue('النشر'), 0.65);
  s.to(s.cam, { s: 1.045 }, 0, s.dur, 'inOutSine');
});

/* Purposeful transitions: every boundary has a distinct visual cue. */
K.transition('stripes', MF.sceneStart(1), 0.65, { dir: 'l', color: C.primary, color2: C.accent });
K.transition('blinds', MF.sceneStart(2), 0.7, { color: C.bg2 });
K.transition('flash', MF.sceneStart(3), 0.45, { color: C.accent });
K.transition('wipe', MF.sceneStart(4), 0.65, { dir: 'r', color: C.primary });
K.transition('glitch', MF.sceneStart(5), 0.5);
K.transition('iris', MF.sceneStart(6), 0.75, { color: C.good });
K.transition('stripes', MF.sceneStart(7), 0.6, { dir: 'u', color: C.bg2, color2: C.accent });
K.subtitles({ y: 1600, size: 42, maxWords: 7 });
K.progressBar({ y: 0 });
