/* Why we sleep — original nocturnal neural observatory explainer. */

MF.scene({ line: 'hook' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#39264D', c2: '#171326', base: '#21172E' });
  K.shape(s, 'ring', { x: 540, y: 700, size: 680, stroke: '#6ED6C1', sw: 5, fill: 'transparent' });
  const brain = K.iconBadge(s, 'brain', { x: 540, y: 700, size: 300, shape: 'squircle', fill: '#6B5294' });
  K.in(s, brain, 'zoom', 0.12, 0.8);
  [[300,520],[780,510],[300,900],[780,900],[540,370],[540,1030]].forEach(([x,y],i) => {
    const n = K.shape(s, 'circle', { x, y, size: 22 + (i%2)*10, fill: i%2 ? C.accent : C.good });
    K.in(s, n, 'pop', s.cue('يتوقف') + i*0.08, 0.3);
  });
  const trace = K.path(s, 'M300,520 Q410,390 540,370 T780,510 M300,900 Q420,1060 540,1030 T780,900', { color: C.primary, width: 6, dash: 0 });
  s.to(trace, { dash: 1 }, s.cue('لا يتوقف'), 1.2, 'inOutCubic');
  const title = K.text(s, 'دماغك يعمل ليلًا', { x: 540, y: 1280, size: 82, color: C.accent, weight: 900, width: 950 });
  K.in(s, title, 'rise', s.cue('دماغك'), 0.55);
  s.to(s.cam, { s: 1.06 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'clock' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#56416F', c2: '#21172E', base: '#241A32' });
  K.shape(s, 'circle', { x: 540, y: 720, size: 550, fill: '#342746', stroke: '#B6A0F7', sw: 8 });
  K.shape(s, 'circle', { x: 540, y: 720, size: 390, fill: '#21172E', stroke: '#6ED6C1', sw: 4 });
  const sun = K.iconBadge(s, 'sun', { x: 330, y: 490, size: 116, shape: 'circle', fill: '#D58A45' });
  const moon = K.iconBadge(s, 'moon-star', { x: 750, y: 930, size: 116, shape: 'circle', fill: '#6B5294' });
  K.in(s, sun, 'pop', s.cue('بالضوء'), 0.45);
  K.in(s, moon, 'pop', s.cue('النوم'), 0.45);
  const hand = K.path(s, 'M540,720 L540,475', { color: C.accent, width: 14, dash: 1 });
  s.to(hand, { r: 180 }, s.cue('البيولوجية'), 1.2, 'inOutSine');
  const label = K.text(s, 'ضغط النوم', { x: 540, y: 1190, size: 64, color: C.good, weight: 900 });
  K.in(s, label, 'rise', s.cue('يتراكم'), 0.5);
  const dots = [];
  for (let i=0;i<6;i++) {
    const d=K.shape(s,'circle',{x:300+i*96,y:1370,size:24,fill:C.accent});
    dots.push(d); K.in(s,d,'pop',s.cue('يقظتك')+i*0.1,0.25);
  }
  s.stagger(dots,(el,at)=>s.to(el,{s:1.35},at,0.25,'outBack'),s.cue('يقظتك'),0.12);
  s.to(s.cam, { s: 1.045 }, 0, s.dur, 'inOutSine');
});

MF.scene({ line: 'chemistry' }, (s, K) => {
  K.bg(s, 'waves', { c1: '#49345F', c2: '#20243B', base: '#21172E', level: 0.62 });
  const eye = K.iconBadge(s, 'eye', { x: 240, y: 560, size: 132, shape: 'circle', fill: '#6B5294' });
  const gland = K.iconBadge(s, 'sparkles', { x: 540, y: 760, size: 150, shape: 'squircle', fill: '#B87949' });
  const brain = K.iconBadge(s, 'brain', { x: 840, y: 560, size: 132, shape: 'circle', fill: '#6B5294' });
  [eye,gland,brain].forEach((el,i)=>K.in(s,el,'pop',s.cue(i===0?'الظلام':'الميلاتونين')+i*0.16,0.5));
  const p1=K.path(s,'M300,560 Q420,520 470,700',{color:C.accent,width:7,dash:0});
  const p2=K.path(s,'M610,700 Q720,560 780,560',{color:C.good,width:7,dash:0});
  s.to(p1,{dash:1},s.cue('الظلام'),0.8,'outCubic');
  s.to(p2,{dash:1},s.cue('التوقيت'),0.8,'outCubic');
  const mol1=K.card(s,{x:350,y:1110,w:330,h:150,radius:34,fill:'#5C4778'});
  const mol2=K.card(s,{x:730,y:1110,w:330,h:150,radius:34,fill:'#276E68'});
  K.text(s,'ميلاتونين',{parent:mol1,x:165,y:75,size:42,color:'#FFF',weight:900});
  K.text(s,'أدينوسين',{parent:mol2,x:165,y:75,size:42,color:'#FFF',weight:900});
  K.in(s,mol1,'slideL',s.cue('الميلاتونين'),0.55);
  K.in(s,mol2,'slideR',s.cue('الأدينوسين'),0.55);
  const note=K.text(s,'توقيت النوم  •  ضغط النعاس',{x:540,y:1400,size:38,color:C.muted,weight:800,width:900});
  K.in(s,note,'fade',s.cue('النعاس'),0.45);
  s.to(s.cam,{s:1.04},0,s.dur,'inOutSine');
});

MF.scene({ line: 'stages' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#312244', c2: '#172C38', base: '#21172E' });
  const track=K.path(s,'M150,780 C300,430 440,430 540,780 S790,1130 930,780',{color:C.primary,width:10,dash:0});
  s.to(track,{dash:1},0.2,1.5,'inOutCubic');
  const nrem=K.card(s,{x:330,y:610,w:330,h:260,radius:32,fill:'#4A3765'});
  const rem=K.card(s,{x:760,y:900,w:330,h:260,radius:32,fill:'#236D68'});
  K.icon(s,'activity',{parent:nrem,x:165,y:80,size:70,color:C.accent});
  K.text(s,'نوم غير حالم',{parent:nrem,x:165,y:175,size:38,color:'#FFF',weight:900});
  K.icon(s,'eye',{parent:rem,x:165,y:80,size:70,color:C.good});
  K.text(s,'حركة العين السريعة',{parent:rem,x:165,y:175,size:34,color:'#FFF',weight:900,width:300});
  K.in(s,nrem,'rise',s.cue('غير الحالم'),0.55);
  K.in(s,rem,'rise',s.cue('العين السريعة'),0.55);
  const wave1=K.path(s,'M120,1270 Q180,1210 240,1270 T360,1270 T480,1270',{color:C.accent,width:7,dash:0});
  const wave2=K.path(s,'M600,1270 L630,1215 L660,1320 L690,1215 L720,1320 L750,1270 L960,1270',{color:C.good,width:7,dash:0});
  s.to(wave1,{dash:1},s.cue('النوم'),0.8);
  s.to(wave2,{dash:1},s.cue('السريعة'),0.8);
  K.text(s,'يتناوب النمطان طوال الليل',{x:540,y:1450,size:42,color:C.text,weight:800});
  s.to(s.cam,{s:1.05},0,s.dur,'inOutSine');
});

MF.scene({ line: 'deep' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#3B315A', c2: '#192A38', base: '#21172E' });
  const hip=K.iconBadge(s,'brain',{x:260,y:720,size:170,shape:'squircle',fill:'#795D9C'});
  const cortex=K.shape(s,'blob',{x:820,y:720,size:330,fill:'#315F69',stroke:C.good,sw:5});
  K.text(s,'الحُصين',{x:260,y:880,size:40,color:C.accent,weight:900});
  K.text(s,'القشرة المخية',{x:820,y:960,size:42,color:C.good,weight:900});
  K.in(s,hip,'pop',s.cue('التعلم'),0.5);
  K.in(s,cortex,'zoom',s.cue('الذكريات'),0.65);
  const path=K.path(s,'M350,720 C470,480 610,480 730,720',{color:C.accent,width:9,dash:0});
  s.to(path,{dash:1},s.cue('إعادة تنشيط'),1.1,'inOutCubic');
  for(let i=0;i<4;i++){
    const b=K.card(s,{x:420+i*82,y:600-i*32,w:58,h:72,radius:12,fill:i%2?C.good:C.accent});
    K.in(s,b,'pop',s.cue('التعلم')+i*0.12,0.25);
    s.to(b,{x:650+i*34,y:620+i*20},s.cue('لتثبيت')+i*0.1,0.75,'inOutCubic');
  }
  const waves=K.path(s,'M170,1170 Q230,1090 290,1170 T410,1170 T530,1170 T650,1170',{color:C.primary,width:8,dash:0});
  s.to(waves,{dash:1},s.cue('موجات بطيئة'),1.0,'inOutSine');
  K.text(s,'إعادة تشغيل آثار التعلم',{x:540,y:1400,size:48,color:C.text,weight:900});
  s.to(s.cam,{s:1.055},0,s.dur,'inOutSine');
});

MF.scene({ line: 'rem' }, (s, K) => {
  K.bg(s, 'waves', { c1: '#49345F', c2: '#1A3541', base: '#21172E', level: 0.45 });
  const window=K.card(s,{x:540,y:700,w:760,h:650,radius:52,fill:'#302342',stroke:C.primary,sw:5});
  const dream=K.shape(s,'blob',{parent:window,x:380,y:280,size:300,fill:'#66518A'});
  const moon=K.iconBadge(s,'moon-star',{parent:window,x:560,y:190,size:110,shape:'circle',fill:'#B87949'});
  const cloud=K.icon(s,'cloud',{parent:window,x:220,y:400,size:115,color:C.good});
  K.in(s,window,'zoom',s.cue('الأحلام'),0.6);
  K.in(s,dream,'pop',s.cue('ينشط'),0.55);
  K.in(s,moon,'rise',s.cue('الأحلام'),0.5);
  K.in(s,cloud,'slideL',s.cue('الأحلام'),0.55);
  const eye=K.iconBadge(s,'eye',{x:260,y:1190,size:120,shape:'circle',fill:'#6B5294'});
  const muscle=K.iconBadge(s,'activity',{x:820,y:1190,size:120,shape:'circle',fill:'#276E68'});
  K.in(s,eye,'pop',s.cue('العين'),0.4);
  K.in(s,muscle,'pop',s.cue('العضلات'),0.4);
  const slash=K.path(s,'M760,1120 L880,1260',{color:C.bad,width:10,dash:0});
  s.to(slash,{dash:1},s.cue('تُثبَّط'),0.5);
  K.text(s,'الدماغ نشط… والجسم ساكن',{x:540,y:1450,size:48,color:C.accent,weight:900,width:940});
  s.to(s.cam,{s:1.045},0,s.dur,'inOutSine');
});

MF.scene({ line: 'balance' }, (s, K) => {
  K.bg(s, 'gradient', { c1: '#302345', c2: '#203B43', base: '#21172E' });
  const center=K.iconBadge(s,'brain',{x:540,y:700,size:230,shape:'squircle',fill:'#6B5294'});
  K.in(s,center,'elastic',s.cue('مراحل النوم'),0.65);
  const left=K.card(s,{x:260,y:1120,w:300,h:170,radius:28,fill:'#51406D'});
  const right=K.card(s,{x:820,y:1120,w:300,h:170,radius:28,fill:'#276E68'});
  K.icon(s,'book-open',{parent:left,x:150,y:60,size:60,color:C.accent});
  K.icon(s,'heart',{parent:right,x:150,y:60,size:60,color:C.good});
  K.text(s,'الذكريات',{parent:left,x:150,y:125,size:38,color:'#FFF',weight:900});
  K.text(s,'الانفعالات',{parent:right,x:150,y:125,size:38,color:'#FFF',weight:900});
  K.in(s,left,'slideR',s.cue('الذكريات'),0.5);
  K.in(s,right,'slideL',s.cue('الانفعالات'),0.5);
  const link1=K.path(s,'M430,850 Q330,960 260,1030',{color:C.accent,width:7,dash:0});
  const link2=K.path(s,'M650,850 Q750,960 820,1030',{color:C.good,width:7,dash:0});
  s.to(link1,{dash:1},s.cue('تتعاون'),0.7);
  s.to(link2,{dash:1},s.cue('توازن'),0.7);
  const dots=[];
  for(let i=0;i<7;i++){const d=K.shape(s,'circle',{x:240+i*100,y:1400,size:18,fill:i%2?C.good:C.accent});dots.push(d);}
  s.stagger(dots,(el,at)=>K.in(s,el,'pop',at,0.25),s.cue('الوصلات'),0.12);
  K.text(s,'تنظيم… لا إيقاف',{x:540,y:1510,size:52,color:C.text,weight:900});
  s.to(s.cam,{s:1.04},0,s.dur,'inOutSine');
});

MF.scene({ line: 'end' }, (s, K) => {
  K.bg(s, 'beams', { c1: '#5B4776', c2: '#263B42', base: '#21172E' });
  const brain=K.iconBadge(s,'brain',{x:540,y:640,size:280,shape:'squircle',fill:'#6B5294'});
  K.in(s,brain,'zoom',s.cue('دماغك'),0.7);
  for(let i=0;i<8;i++){
    const a=(Math.PI*2*i)/8, x=540+Math.cos(a)*250, y=640+Math.sin(a)*250;
    const p=K.path(s,'M540,640 L'+x+','+y,{color:i%2?C.good:C.accent,width:6,dash:0});
    s.to(p,{dash:1},s.cue('يستعد')+i*0.06,0.55,'outCubic');
  }
  const sunrise=K.iconBadge(s,'sunrise',{x:540,y:1080,size:160,shape:'circle',fill:'#B87949'});
  K.in(sunrise,'rise',s.cue('يوم جديد'),0.6);
  const title=K.text(s,'النوم عملٌ أساسي',{x:540,y:1320,size:82,color:C.accent,weight:900,width:950});
  K.in(s,title,'blur',s.cue('لا ينام'),0.65);
  const sub=K.text(s,'دماغك يعالج… ثم يستعد',{x:540,y:1440,size:46,color:C.text,weight:800,width:950});
  K.in(s,sub,'rise',s.cue('ليوم جديد'),0.55);
  s.sfx('ding',s.cue('يوم جديد'),0.7);
  s.to(s.cam,{s:1.05},0,s.dur,'inOutSine');
});

K.transition('blinds', MF.sceneStart(1), 0.62, { color: '#B6A0F7' });
K.transition('flash', MF.sceneStart(2), 0.42, { color: '#FFC36B' });
K.transition('stripes', MF.sceneStart(3), 0.58, { color: '#6ED6C1', color2: '#B6A0F7' });
K.transition('blinds', MF.sceneStart(4), 0.62, { color: '#49345F' });
K.transition('flash', MF.sceneStart(5), 0.42, { color: '#6ED6C1' });
K.transition('stripes', MF.sceneStart(6), 0.58, { color: '#FFC36B', color2: '#6ED6C1' });
K.transition('blinds', MF.sceneStart(7), 0.62, { color: '#B6A0F7' });
K.subtitles({ y: 1600, size: 42, maxWords: 7 });
K.progressBar({ y: 0 });