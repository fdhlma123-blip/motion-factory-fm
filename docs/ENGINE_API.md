# ENGINE API — مرجع كتابة `scenes.js`

`scenes.js` سكربت عادي (ليس module). المتاحات عالميًا: `MF`, `K` (= MF.K), `C` (= K.c الألوان من brief.palette).
اللوحة 1080×1920 (`MF.W`,`MF.H`). الإحداثيات بالبكسل، و**المرتكز الافتراضي للعنصر في مركزه** (x,y = مركز العنصر).
الأزمنة داخل المشهد **نسبية لبداية المشهد** (ثوانٍ).

## المشهد
```js
MF.scene({ line:'id' }, (s, K) => { ... });      // أو { lines:['a','b'] }
```
`s.dur` مدة المشهد · `s.words[{w,start,end}]` كلمات المشهد (أزمنة نسبية) · `s.cam` الكاميرا (حرّكها: `s.to(s.cam,{s:1.1},0,s.dur,'inOutSine')`) · `s.root`.
`s.cue('كلمة', n=0)` زمن نطق الكلمة (مطابقة جزئية بلا تشكيل) · `s.cue(3)` زمن الكلمة ذات الفهرس · `s.cueEnd('كلمة')`.
`s.sfx('pop'|'whoosh'|'hit'|'ding'|'tick'|'click'|'glitch'|'riser', at, gain)`.

## العناصر
```js
s.el('div', {x,y,w,h,s,r,o,anchor:[.5,.5],parent,css:{...},text,html,cls,qa:false,flow})
s.svg(vbW, vbH, '<path .../>', {x,y,w,h,...})
```
حالات قابلة للتحريك: `x y s sx sy r o blur rx ry w h dash skew bright`.
`dash` (0→1) يرسم خطوط SVG تدريجيًا. `qa:false` لعناصر خلفية/زخرفة تتجاوز الشاشة عمدًا.

## الحركة
```js
s.to(el, {x:200,o:1}, at, dur, ease)        // إلى قيمة
s.from(el, {y:80,o:0}, at, dur, ease)       // من قيمة إلى الحالة الحالية (العنصر مخفي قبل at)
s.fromTo(el, {...}, {...}, at, dur, ease)
s.set(el, {...})  s.stagger(list,(el,at,i)=>..., at, gap)
s.custom(p=>{...}, at, dur, ease)           // p من 0 إلى 1 (دالة نقية فقط)
s.tick((lt,t)=>{...})  s.drive(el, lt=>({x:..,y:..}))   // حركة مستمرة كدالة في الزمن
```
Easing: `linear inQuad outQuad inOutQuad inCubic outCubic inOutCubic outQuart inOutQuart outExpo inExpo outBack outBackSoft outBackHard inBack inOutSine outSine outElastic outBounce spring`.

## K — عناصر البناء
**دخول/خروج**: `K.in(s,el,kind,at,dur)` kinds: `pop popHard rise fall slideL slideR fade blur zoom flip spin elastic wipeX wipeY draw` · `K.out(s,el,kind,at,dur)` kinds: `fade shrink sink lift slideL slideR blur zoom`.
**نص**: `K.text(s,'نص',{x,y,size,color,weight,width,align,nowrap})` (حدّد `width` للنص متعدد الأسطر) · `K.kinetic(s,{sync:true|text|words,x,y,width,size,from,hi:[idx],hiColor,at,gap})` كلمات تظهر مع النطق · `K.counter(s,el,from,to,at,dur,{dec,ar,prefix,suffix})`.
**أيقونات**: `K.icon(s,'wifi',{x,y,size,color,stroke,glow})` (Lucide بالاسم) · `K.iconBadge(s,'zap',{x,y,size,shape:'circle|squircle|square',fill})`.
**أشكال**: `K.shape(s,kind,{x,y,size,fill,stroke,sw,seed})` kinds: `circle ring rect pill tri diamond hex pent star burst cross blob` · `K.path(s,'M..',{color,width,dash:0})` ثم `s.to(p,{dash:1},...)` · `K.connector(ax,ay,bx,by,curve)` يعطي مسارًا منحنيًا · `K.pulse(s,{x,y,size,color,at})`.
**واجهات**: `K.card(s,{x,y,w,h,radius,fill})` · `K.phone(s,{x,y,w})` ثم `parent: phone.screen` · `K.browser(s,{x,y,w,h,url})` ثم `parent: b.content`.
**بيانات**: `K.bars(s,{values,labels,w,h,at})` · `K.lineChart(s,{values,color,at,dur})` · `K.donut(s,{pct,color,at})`.
**مرئيات مركّبة**: `K.network(s,{nodes,seed,cutAt,color})` (نبضات بيانات، وانقطاع عند `cutAt`) · `K.globe` · `K.orbit(s,[icons],{r,tilt,speed})`.
**خلفيات**: `K.bg(s,kind,opts)` kinds: `gradient grid particles rings waves beams hex` (+`c1,c2,base`).
**انتقالات** (بين المشاهد، بعد تعريفها جميعًا): `K.transition(kind, MF.sceneStart(i), dur, {dir,color,color2})` kinds: `wipe stripes blinds iris flash glitch`.
**عام**: `K.subtitles({y,size,maxWords})` ترجمة متزامنة (استدعِها مرة واحدة في النهاية) · `K.progressBar()` · `K.rng(seed)` عشوائي حتمي · `K.hexA(hex,alpha)` · `K.ar(n)` أرقام عربية · `K.safe`.

## ربط المشاهد بحركة متصلة (v2)
```js
K.link('push'|'zoom'|'fade'|'rise'|'flip', i, dur, {dir})   // المشهد i-1 والمشهد i يتحركان معًا (بدون لوح تغطية)
K.transition(...)                                            // لوح فوق المشهدين (علامة ترقيم) — للتنويع فقط
```
استدعِ هذه بعد تعريف كل المشاهد. `i` = فهرس المشهد الداخل (يبدأ من 1). **اجعل نصف الحدود على الأقل `K.link`** لإحساس فيديو واحد متصل.
حركة تبدأ قبل الحد: ابدأ حركة خروج العناصر في آخر `0.4s` من المشهد (`K.out`) وادخل العناصر الجديدة بعد بداية المشهد التالي بـ`0.1s`.

## ظهور العناصر (v2)
`K.reveal(s,el,kind,at,dur,{color})` kinds: `draw` (الأيقونة ترسم نفسها) · `scan` (كشف بمسح) · `flicker` (إضاءة نيون متقطعة) · `burst` (ظهور + حلقة + شرارات).
`K.sparks(s,{x,y,n,color,at,r})` · `K.float(s,el,{amp,speed,rot,axis})` حركة طفو مستمرة تمنع الجمود · `K.in` kinds تشمل الآن `draw`.
`K.kinetic(..., from:'mask')` كلمات تصعد من خلف قناع (مظهر احترافي للعناوين).

## كاميرا وتخطيط (v2)
`K.cam(s,'push'|'pull'|'panL'|'panR'|'drift', amt)` · `K.pos.row(n,{x,y,w})` · `K.pos.col(n,{x,y,h})` · `K.pos.grid(n,{cols,x,y,w,h})` ترجع `[{x,y}]` لتوزيع عناصر بدون حساب يدوي.
**عنصر يمتد عبر المشاهد**: أنشئه على `MF.G` (مثلًا `K.shape(MF.G,'circle',{...})`) وحرّكه بأزمنة مطلقة `MF.G.to(el,{x,y},absTime,dur)`؛ استخدم `MF.sceneStart(i)` لمعرفة الحدود.

## المظهر والعمق والإيقاع (v4) — هذا ما يصنع الفرق الاحترافي
`K.post({vignette,grain,tint})` طبقة ختامية (تظليل أطراف + حبيبات فيلم): **استدعِها مرة واحدة بعد تعريف المشاهد وقبل الانتقالات والترجمة**.
`K.light(s,{x,y,r,color,a})` توهج إضاءة خلف العنصر الرئيسي · `K.glass(s,{x,y,w,h})` بطاقة زجاجية · `K.shake(s,at,dur,amp)` اهتزاز كاميرا مع صوت عند الحدث الحاسم · `K.parallax(s,[{el,z}])` عمق (z<1 بعيد، z>1 قريب) مع `K.cam('panL'|'panR'|'drift')`.
`K.link('whip', i, dur, {dir})` سحب سريع مع طمس اتجاهي · `push` الآن مع طمس اتجاهي أيضًا · خصائص الحالة `bx` و`by` للطمس الاتجاهي.
منحنيات: `'snap'` (خروج سريع ناعم، الأفضل للظهور) · `'smooth'` · `'swift'` · `'overshoot'` · `'anticip'` · أو مصفوفة bezier مثل `[0.16,1,0.3,1]`.

## أنماط مهمة
```js
const t = s.cue('الإنترنت');                       // زمن نطق الكلمة
const b = K.iconBadge(s,'wifi-off',{x:540,y:700}); // لا تضع o:0 هنا
K.in(s,b,'popHard',t,0.6); s.sfx('hit',t);         // يظهر لحظة النطق
s.stagger(items,(el,at)=>K.in(s,el,'rise',at),t,0.15);
```
## أخطاء يكشفها QA
اسم أيقونة غير موجود · نص يخرج من الشاشة · نصوص متداخلة · مشهد فارغ/ساكن · `from-noop` · API ممنوع · خطأ JS.


## دوال الفيزياء والهوية والانتقالات المتقدمة (v5)
**الهوية** (من `brief.look`): `K.look` · `K.persona` (شخصية الحركة: snappy/smooth/bouncy/sharp/floaty/mechanical) · `K.radius` (لغة الأشكال: round/sharp/pill/organic). الخطوط تأتي من `brief.fonts` (`var(--font-display)`/`var(--font-body)`) وتُحمَّل تلقائيًا.
**خلفيات مولَّدة**: `K.world(s,style,{seed,colors})` styles: `aurora flowfield blueprint topographic halftone sunburst glass weave nocturne paper` · `K.worldAuto(s)` يختار من `look.world` حسب فهرس المشهد · طبقات منفردة: `K.mesh K.flow K.topo K.dots K.lines K.rays K.shapesField K.flatgrid` · `K.texture(s,{kind:'paper'|'grain'|'linen'})`.
**ضوء وعمق موحّد**: `K.shadow(depth)` (يُستعمل داخل css `boxShadow`، كل الظلال بنفس الزاوية `look.light.angle`) · `K.light` · `K.glass` · `K.parallax`.
**فيزياء حتمية**: `K.drop(s,el,at,{height})` سقوط + squash + follow-through · `K.squash(s,el,at,amt)` · `K.settle(s,el,at,{amp,freq,decay})` تمايل بعد الحركة · `K.sim(s,items,{gravity,floor,...})` محاكاة دوائر صلبة (جاذبية/تصادم) من بذرة · `K.cause(s,t,causeFn,effects[])` السبب قبل النتيجة دائمًا.
**Trim Paths**: `K.trim(s,el,{from:[0,0],to:[0,1],at,dur})`.
**انتقالات من المحتوى**: `K.link('match',i,dur,{x,y,zoom})` (قطع مطابق بتكبير نحو نقطة) · `K.carry({from,to,icon,at,dur})` عنصر ينتقل عبر حد المشهد · `K.transitionMask('hex'|'star'|'diamond'|'tri'|'circle', at, dur, {cx,cy,color})` قناع شكلي.
**علامة العنصر الرئيسي**: `s.hero(el)` يرجع العنصر نفسه.
