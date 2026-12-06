/* Makhzani commercial — warm shop-to-app transformation; all UI figures are illustrative. */

MF.scene({ line: 'hook' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#FFF4E8', c2: '#F7DCC8', base: '#FFF4E8' });
  const book = K.card(s, { x: 540, y: 760, w: 620, h: 760, radius: 38, fill: '#FFFDF8' });
  K.in(s, book, 'rise', 0.1, 0.8);
  const spine = s.el('div', { parent: book, x: 55, y: 380, w: 12, h: 650, css: { background: '#E8B89D', borderRadius: '8px' } });
  const slipA = K.card(s, { x: 285, y: 510, w: 250, h: 150, radius: 14, fill: '#F9C9A9' });
  const slipB = K.card(s, { x: 760, y: 620, w: 240, h: 160, radius: 14, fill: '#BCE2D9' });
  K.text(s, 'دفتر الديون', { x: 540, y: 350, size: 64, color: C.text, weight: 900 });
  K.text(s, 'فاتورة  •  حساب  •  صنف', { parent: slipA, x: 125, y: 76, size: 28, color: '#633F32', weight: 800 });
  K.text(s, 'أين سجلته؟', { parent: slipB, x: 120, y: 80, size: 30, color: '#176E65', weight: 800 });
  K.in(s, slipA, 'slideL', s.cue('دفترك'), 0.5);
  K.in(s, slipB, 'slideR', s.cue('تبحث'), 0.5);
  s.to(slipA, { x: 210, y: 430, r: -12 }, s.cue('دين'), 0.7, 'outBack');
  const question = K.text(s, 'حساباتك وين؟', { x: 540, y: 1320, size: 76, color: C.primary, weight: 900 });
  K.in(s, question, 'pop', s.cue('ولم'), 0.55);
  s.to(s.cam, { s: 1.045 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'problem' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#F5D6BE', c2: '#FFF5E9', base: '#FFF0E3' });
  const pile = [];
  for (let i = 0; i < 5; i++) {
    const c = K.card(s, { x: 540 + (i - 2) * 38, y: 650 + i * 26, w: 610, h: 128, radius: 20, fill: i % 2 ? '#F8C5A8' : '#FFFCF5' });
    K.text(s, ['فاتورة شراء', 'حساب عميل', 'قائمة أصناف', 'ملاحظة جرد', 'دفتر يومية'][i], { parent: c, x: 305, y: 64, size: 38, color: '#5B4035', weight: 800 });
    pile.push(c);
  }
  s.stagger(pile, (el, at, i) => K.in(s, el, i % 2 ? 'slideL' : 'slideR', at, 0.48), s.cue('متفرقة'), 0.12);
  const clock = K.iconBadge(s, 'clock-3', { x: 540, y: 1160, size: 170, shape: 'squircle', fill: '#168F83' });
  K.in(s, clock, 'popHard', s.cue('وقتَك'), 0.55);
  const caption = K.text(s, 'وقت أقل للحسابات', { x: 540, y: 1390, size: 58, color: C.primary, weight: 900 });
  K.in(s, caption, 'rise', s.cue('المحل'), 0.6);
  s.to(s.cam, { s: 1.04, y: MF.H / 2 - 18 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'solution' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#FFE9D6', c2: '#D5EEE6', base: '#FFF4E8' });
  const phone = K.phone(s, { x: 540, y: 850, w: 440 });
  K.in(s, phone, 'rise', s.cue('مخزني'), 0.65);
  const screen = phone.screen;
  const head = K.card(s, { parent: screen, x: 220, y: 135, w: 340, h: 120, radius: 24, fill: '#F06445' });
  K.text(s, 'مخزني', { parent: head, x: 170, y: 60, size: 48, color: '#FFFFFF', weight: 900 });
  const tile1 = K.card(s, { parent: screen, x: 220, y: 330, w: 340, h: 150, radius: 22, fill: '#E5F4EF' });
  const tile2 = K.card(s, { parent: screen, x: 220, y: 520, w: 340, h: 150, radius: 22, fill: '#FFF0E5' });
  K.icon(s, 'shopping-bag', { parent: tile1, x: 65, y: 75, size: 58, color: '#168F83' });
  K.text(s, 'المبيعات', { parent: tile1, x: 220, y: 75, size: 36, color: '#285B53', weight: 800 });
  K.icon(s, 'boxes', { parent: tile2, x: 65, y: 75, size: 58, color: C.primary });
  K.text(s, 'المخزون', { parent: tile2, x: 220, y: 75, size: 36, color: '#8A4937', weight: 800 });
  K.in(s, tile1, 'slideR', s.cue('هاتفك'), 0.5);
  K.in(s, tile2, 'slideL', s.cue('واحد'), 0.5);
  const label = K.text(s, 'كل شيء في مكان واحد', { x: 540, y: 1430, size: 60, color: C.good, weight: 900 });
  K.in(s, label, 'blur', s.cue('واضح'), 0.55);
  s.to(s.cam, { s: 1.055 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'sale' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#FFE1CC', c2: '#F8F0E5', base: '#FFF5EA' });
  const phone = K.phone(s, { x: 540, y: 850, w: 430 });
  K.in(s, phone, 'zoom', 0.1, 0.65);
  const product = K.card(s, { parent: phone.screen, x: 215, y: 280, w: 330, h: 170, radius: 22, fill: '#FFF0E4' });
  K.icon(s, 'package', { parent: product, x: 72, y: 82, size: 64, color: C.primary });
  K.text(s, 'قهوة عربية', { parent: product, x: 215, y: 82, size: 34, color: C.text, weight: 800 });
  const button = K.card(s, { parent: phone.screen, x: 215, y: 520, w: 330, h: 110, radius: 24, fill: '#168F83' });
  K.text(s, 'تسجيل البيع', { parent: button, x: 165, y: 55, size: 38, color: '#FFFFFF', weight: 900 });
  const stock = K.text(s, 'المتوفر: ٢٤', { parent: phone.screen, x: 215, y: 700, size: 34, color: '#28786D', weight: 800 });
  K.in(s, product, 'slideR', s.cue('عملية'), 0.5);
  K.in(s, button, 'popHard', s.cue('بلمسة'), 0.45);
  s.to(button, { s: 0.94 }, s.cue('بلمسة') + 0.45, 0.16, 'outQuad');
  s.to(button, { s: 1 }, s.cue('بلمسة') + 0.62, 0.2, 'outBack');
  K.in(s, stock, 'rise', s.cue('فورًا'), 0.45);
  const count = K.text(s, '٢٤', { x: 840, y: 560, size: 112, color: C.primary, weight: 900 });
  K.counter(s, count, 20, 24, s.cue('الكمية'), 1.1, { ar: true });
  K.text(s, 'مثال توضيحي', { x: 840, y: 650, size: 27, color: C.muted, weight: 700 });
  s.to(s.cam, { s: 1.045 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'stock' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#E5F2E9', c2: '#FFF0E2', base: '#F5F3E9' });
  const phone = K.phone(s, { x: 540, y: 850, w: 430 });
  K.in(s, phone, 'rise', 0.12, 0.65);
  const rows = [];
  [['زيت زيتون', '٠٦'], ['أرز', '١٨'], ['سكر', '٠٣']].forEach((item, i) => {
    const row = K.card(s, { parent: phone.screen, x: 215, y: 265 + i * 145, w: 330, h: 112, radius: 18, fill: i === 2 ? '#FBE1D4' : '#E6F3EE' });
    K.text(s, item[0], { parent: row, x: 210, y: 56, size: 32, color: C.text, weight: 800 });
    K.text(s, item[1], { parent: row, x: 65, y: 56, size: 34, color: i === 2 ? C.primary : C.good, weight: 900 });
    rows.push(row);
  });
  s.stagger(rows, (el, at) => K.in(s, el, 'slideR', at, 0.42), s.cue('صنف'), 0.18);
  const alert = K.iconBadge(s, 'bell-ring', { x: 840, y: 580, size: 150, shape: 'circle', fill: C.primary });
  K.in(s, alert, 'popHard', s.cue('ينبهك'), 0.5); s.sfx('ding', s.cue('ينبهك'), 0.55);
  const chart = K.bars(s, { values: [8, 5, 2, 7, 4], labels: ['أ', 'ب', 'ج', 'د', 'هـ'], w: 700, h: 260, at: s.cue('النفاد') });
  K.text(s, 'مستويات المخزون', { x: 540, y: 1370, size: 48, color: C.good, weight: 800 });
  s.to(s.cam, { s: 1.05 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'debt' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#F8DCCB', c2: '#E1F0E9', base: '#FFF4E8' });
  const phone = K.phone(s, { x: 540, y: 850, w: 430 });
  K.in(s, phone, 'zoom', 0.1, 0.65);
  const clients = [];
  ['أحمد — ١٢٠', 'سالم — ٨٠', 'منى — ٤٥'].forEach((name, i) => {
    const card = K.card(s, { parent: phone.screen, x: 215, y: 270 + i * 150, w: 330, h: 116, radius: 20, fill: i === 0 ? '#E2F1EB' : '#FFF0E4' });
    K.icon(s, 'user-round', { parent: card, x: 55, y: 58, size: 44, color: C.good });
    K.text(s, name, { parent: card, x: 205, y: 58, size: 30, color: C.text, weight: 800 });
    clients.push(card);
  });
  s.stagger(clients, (el, at) => K.in(s, el, 'rise', at, 0.45), s.cue('سجل'), 0.2);
  const total = K.text(s, '٢٤٥', { x: 830, y: 560, size: 108, color: C.primary, weight: 900 });
  K.counter(s, total, 0, 245, s.cue('ما لك'), 1.3, { ar: true });
  K.text(s, 'رصيد تجريبي', { x: 830, y: 660, size: 30, color: C.muted, weight: 700 });
  const check = K.iconBadge(s, 'check-check', { x: 830, y: 890, size: 130, shape: 'squircle', fill: C.good });
  K.in(s, check, 'elastic', s.cue('عليك'), 0.55);
  K.text(s, 'سجل مرتب لكل عميل', { x: 540, y: 1410, size: 52, color: C.good, weight: 900 });
  s.to(s.cam, { s: 1.04 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'offline' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#FCE7D6', c2: '#D9EEE7', base: '#FFF5EA' });
  const phone = K.phone(s, { x: 540, y: 850, w: 430 });
  K.in(s, phone, 'rise', 0.1, 0.65);
  const off = K.iconBadge(s, 'wifi-off', { x: 540, y: 510, size: 150, shape: 'circle', fill: C.primary });
  K.in(s, off, 'popHard', s.cue('دون إنترنت'), 0.55);
  const saved = K.card(s, { parent: phone.screen, x: 215, y: 290, w: 330, h: 130, radius: 22, fill: '#DFF1E9' });
  K.icon(s, 'cloud-off', { parent: saved, x: 65, y: 65, size: 54, color: C.good });
  K.text(s, 'البيانات محفوظة', { parent: saved, x: 210, y: 65, size: 31, color: '#24685F', weight: 800 });
  const itemA = K.card(s, { parent: phone.screen, x: 215, y: 480, w: 330, h: 100, radius: 18, fill: '#FFF0E4' });
  const itemB = K.card(s, { parent: phone.screen, x: 215, y: 610, w: 330, h: 100, radius: 18, fill: '#FFF0E4' });
  K.text(s, 'مبيعات اليوم', { parent: itemA, x: 165, y: 50, size: 32, color: C.text, weight: 800 });
  K.text(s, 'حركة المخزون', { parent: itemB, x: 165, y: 50, size: 32, color: C.text, weight: 800 });
  K.in(s, saved, 'slideL', s.cue('يعمل'), 0.45);
  K.in(s, itemA, 'slideR', s.cue('تواصل'), 0.45);
  K.in(s, itemB, 'slideL', s.cue('إدارة'), 0.45);
  const stamp = K.text(s, 'متاح دون اتصال', { x: 540, y: 1400, size: 62, color: C.good, weight: 900 });
  K.in(s, stamp, 'pop', s.cue('انقطاع'), 0.55);
  s.to(s.cam, { s: 1.05 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'cta' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#FFE1CB', c2: '#D8EEE6', base: '#FFF4E8' });
  const phone = K.phone(s, { x: 540, y: 800, w: 390 });
  K.in(s, phone, 'zoom', s.cue('مخزني'), 0.6);
  const logo = K.iconBadge(s, 'store', { x: 540, y: 420, size: 170, shape: 'squircle', fill: C.primary });
  K.in(s, logo, 'elastic', s.cue('مخزني'), 0.7);
  const sales = K.iconBadge(s, 'shopping-bag', { x: 210, y: 1060, size: 116, shape: 'circle', fill: C.good });
  const stock = K.iconBadge(s, 'boxes', { x: 540, y: 1160, size: 116, shape: 'circle', fill: C.primary });
  const debts = K.iconBadge(s, 'book-user', { x: 870, y: 1060, size: 116, shape: 'circle', fill: '#D68A4E' });
  [sales, stock, debts].forEach((el, i) => K.in(s, el, 'pop', s.cue('تنظيم') + i * 0.12, 0.5));
  const name = K.text(s, 'مخزني', { x: 540, y: 1350, size: 112, color: C.primary, weight: 900 });
  K.in(s, name, 'rise', s.cue('مخزني'), 0.6);
  const tagline = K.text(s, 'محلك مرتب… وحسابك واضح', { x: 540, y: 1480, size: 48, color: C.good, weight: 800 });
  K.in(s, tagline, 'fade', s.cue('دائمًا'), 0.6);
  s.sfx('ding', s.cue('ابدأ'), 0.7);
  s.to(s.cam, { s: 1.035 }, 0, s.dur, 'inOutSine');
});

K.transition('stripes', MF.sceneStart(1), 0.55, { color: C.primary, color2: C.accent });
K.transition('blinds', MF.sceneStart(2), 0.62, { color: '#168F83' });
K.transition('flash', MF.sceneStart(3), 0.42, { color: '#FFF4E8' });
K.transition('stripes', MF.sceneStart(4), 0.55, { color: '#F06445', color2: '#168F83' });
K.transition('blinds', MF.sceneStart(5), 0.62, { color: '#F4C6A9' });
K.transition('flash', MF.sceneStart(6), 0.42, { color: '#DDF0E8' });
K.transition('stripes', MF.sceneStart(7), 0.55, { color: C.primary, color2: C.good });
K.subtitles({ y: 1600, size: 42, maxWords: 7 });
K.progressBar({ y: 0 });