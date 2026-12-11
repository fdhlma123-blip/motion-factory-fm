// Build one project: validate -> voice -> page -> audio mix -> frame capture -> mp4.
// Usage: node scripts/build.mjs <id> [--format 9x16|16x9|1x1] [--silent] [--preview] [--motionblur 3]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { validate } from './validate.mjs';
import { layoutVoice, mixAudio, sh } from '../engine/audio/audio.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2), id = argv[0];
const flag = (n) => argv.includes('--' + n), opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
if (!id) { console.error('usage: build.mjs <id> [--format 9x16] [--silent] [--preview]'); process.exit(2); }
const FORMATS = { '9x16': [1080, 1920], '16x9': [1920, 1080], '1x1': [1080, 1080] };
const fmt = opt('format', '9x16'); if (!FORMATS[fmt]) { console.error('bad --format'); process.exit(2); }
const [W, H] = FORMATS[fmt], FPS = 30, preview = flag('preview'), silent = flag('silent');
const mbArg = opt('motionblur', '1'); let MB = 1; // sub-frames per frame (temporal blur); 'auto' picks by duration
const dir = path.join(root, 'projects', id), bdir = path.join(dir, '.build'), qdir = path.join(dir, 'qa'), odir = path.join(dir, 'output');
for (const d of [bdir, qdir, odir]) fs.mkdirSync(d, { recursive: true });

const v = validate(id);
v.warnings.forEach((w) => console.log('WARN  ' + w)); v.errors.forEach((e) => console.log('ERROR ' + e));
if (v.errors.length) { console.error('validation failed'); process.exit(1); }
const { brief, script } = v;

/* ---- 1. voice + real timings ---- */
let timing;
const vt = path.join(dir, 'voice', 'timing.json');
if (script.external_audio && fs.existsSync(vt) && fs.existsSync(path.join(dir, 'voice', 'voice.wav'))) { timing = JSON.parse(fs.readFileSync(vt, 'utf8')); console.log('using external voice + timing'); }
else {
  let raw = null;
  if (!silent) {
    console.log('TTS …');
    try { sh('python3', [path.join(root, 'engine/audio/tts.py'), dir]); raw = JSON.parse(fs.readFileSync(path.join(dir, 'voice', 'raw.json'), 'utf8')); }
    catch (e) { console.error('TTS failed:', e.message); process.exit(3); }
  }
  timing = layoutVoice(dir, script, raw, { silent });
}
MB = mbArg === 'auto' ? (timing.total <= 60 ? 3 : timing.total <= 100 ? 2 : 1) : Math.max(1, Math.min(6, parseInt(mbArg, 10) || 1));
console.log(`motion blur sub-frames: ${MB}`);
console.log(`voice ready: ${timing.total}s, ${timing.words.length} words${timing.silent ? ' (SILENT preview)' : ''}`);

/* ---- 2a. fonts (per-video typography from @fontsource, installed on demand) ---- */
const fontsCat = JSON.parse(fs.readFileSync(path.join(root, 'engine', 'fonts.json'), 'utf8'));
const FB = "'Cairo','Noto Sans Arabic','Noto Naskh Arabic','Inter',sans-serif";
let fontCss = '', fontLoads = []; const fontWarn = [];
for (const key of [...new Set([brief.fonts?.display, brief.fonts?.body].filter(Boolean))]) {
  const f = fontsCat[key]; if (!f) { fontWarn.push(`unknown font "${key}"`); continue; }
  // fonts live in their own cache (.fontcache) so installing one never prunes another (npm --no-save prunes!)
  const cacheDir = path.join(root, '.fontcache'), rel = `.fontcache/node_modules/@fontsource/${f.pkg}/files`, fdir = path.join(root, rel);
  if (!fs.existsSync(fdir) && !process.env.MF_NO_FONT_INSTALL) {
    fs.mkdirSync(cacheDir, { recursive: true }); if (!fs.existsSync(path.join(cacheDir, 'package.json'))) fs.writeFileSync(path.join(cacheDir, 'package.json'), '{"name":"fontcache","private":true}');
    try { execSync(`npm install --prefix "${cacheDir}" --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000 @fontsource/${f.pkg}`, { cwd: root, stdio: 'inherit', timeout: 120000 }); } catch { /* handled below */ }
  }
  if (!fs.existsSync(fdir)) { fontWarn.push(`font "${key}" not installed (fallback used)`); continue; }
  const rng = { arabic: 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122' };
  let n = 0;
  for (const file of fs.readdirSync(fdir)) {
    const m = /^(.+)-(arabic|latin)-(\d+)-normal\.woff2$/.exec(file); if (!m) continue; n++;
    fontCss += `@font-face{font-family:'mf-${key}';font-weight:${m[3]};font-style:normal;font-display:block;src:url('../../../${rel}/${file}') format('woff2');unicode-range:${rng[m[2]]};}\n`;
    fontLoads.push(`${m[3]} 40px "mf-${key}"`);
  }
  if (!n) fontWarn.push(`font "${key}": no woff2 files found`);
}
const fam = (k) => (k && fontsCat[k] ? `'mf-${k}',${FB}` : FB);
fontCss += `:root{--font-display:${fam(brief.fonts?.display)};--font-body:${fam(brief.fonts?.body)};}`;
fontWarn.forEach((w) => console.warn('FONT WARN ' + w));

/* ---- 2. page ---- */
fs.writeFileSync(path.join(bdir, 'data.js'), 'window.MF_DATA = ' + JSON.stringify({ config: { w: W, h: H, fps: FPS, palette: brief.palette, brief, id, fontLoads }, timing }) + ';\n');
const css = fs.existsSync(path.join(dir, 'style.css')) ? '<link rel="stylesheet" href="../style.css">' : '';
fs.writeFileSync(path.join(bdir, 'index.html'), `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;background:#000;overflow:hidden}
${fontCss}\n#stage{position:relative;overflow:hidden;font-family:var(--font-body);color:#f4f6ff;direction:rtl;-webkit-font-smoothing:antialiased}
.mf-scene{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden}
</style>${css}</head><body><div id="stage"></div>
<script src="data.js"></script><script src="../../../engine/runtime/runtime.js"></script><script src="../../../engine/runtime/icons.generated.js"></script><script src="../../../engine/runtime/kit.js"></script>
<script>const K = MF.K, C = K.c;</script><script src="../scenes.js"></script><script>MF.start();</script></body></html>`);

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb', '--hide-scrollbars', '--allow-file-access-from-files'] });
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: preview ? 0.5 : 1 })).newPage();
const pageErrors = [];
page.on('pageerror', (e) => { pageErrors.push(String(e)); console.error('PAGE ERROR', e); });
page.on('console', (m) => { if (m.type() === 'error') console.error('console.error:', m.text()); });
await page.goto(pathToFileURL(path.join(bdir, 'index.html')).href);
await page.waitForFunction('window.__ready===true', null, { timeout: 60000 });
const info = await page.evaluate(() => ({ cues: MF.sfxCues, usage: MF.usage, warnings: MF.warnings, scenes: MF.scenes.map((s) => ({ id: s.id, start: s.start, end: s.end })), beats: MF.beatInfo(), firstBeat: MF.firstBeat(), total: MF.total }));

/* ---- 3. layout QA at sample times ---- */
const layout = [];
for (const s of info.scenes) for (const f of [0.45, 0.88]) {
  const t = s.start + (s.end - s.start) * f;
  const issues = await page.evaluate((tt) => { MF.seek(tt); return MF.qa(); }, t);
  if (issues.length) layout.push({ t: +t.toFixed(2), scene: s.id, issues });
}
fs.writeFileSync(path.join(qdir, 'build.json'), JSON.stringify({ id, fmt, W, H, FPS, preview, total: timing.total, silent: !!timing.silent, scenes: info.scenes, beats: info.beats, firstBeat: info.firstBeat, fontWarn, warnings: info.warnings, usage: info.usage, layout, pageErrors, sfx: info.cues.length, estimatedLines: timing.lines.filter((l) => l.estimated).map((l) => l.id) }, null, 1));
fs.writeFileSync(path.join(qdir, 'timing.json'), JSON.stringify(timing, null, 1));

/* ---- 4. audio ---- */
const mix = path.join(bdir, 'mix.wav');
mixAudio(dir, info.cues, brief, timing.total, mix);

/* ---- 5. frames -> mp4 ---- */
const out = path.join(odir, `${id}-${fmt}${preview ? '-preview' : ''}.mp4`);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS * MB), '-c:v', 'mjpeg', '-i', '-', '-i', mix, '-map', '0:v', '-map', '1:a', ...(MB > 1 ? ['-vf', `tmix=frames=${MB},select='eq(mod(n,${MB}),${MB - 1})'`] : []), '-c:v', 'libx264', '-preset', preview ? 'veryfast' : 'medium', '-crf', preview ? '28' : '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(timing.total), out], { stdio: ['pipe', 'inherit', 'inherit'] });
let ffClosed = false, ffCode = null;
const closedP = new Promise((res) => ff.on('close', (c) => { ffClosed = true; ffCode = c; res(); }));
ff.stdin.on('error', () => {});
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + ms + 'ms: ' + what)), ms))]);
const N = Math.ceil(timing.total * FPS) * MB, t0 = Date.now();
try {
  for (let i = 0; i < N; i++) {
    if (ffClosed) throw new Error(`ffmpeg exited early (code ${ffCode}) at frame ${i}/${N}`);
    const tt = i / (FPS * MB);
    await withTimeout(page.evaluate((t) => MF.seek(t), tt), 60000, `seek t=${tt.toFixed(2)}`);
    const buf = await withTimeout(page.screenshot({ type: 'jpeg', quality: 95 }), 60000, `screenshot t=${tt.toFixed(2)}`);
    if (!ff.stdin.write(buf)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), closedP]);
    if (i % (90 * MB) === 0) console.log(`frame ${i}/${N}  t=${tt.toFixed(1)}s  ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed`);
  }
  ff.stdin.end(); await closedP;
  if (ffCode !== 0) throw new Error('ffmpeg exit ' + ffCode);
} catch (e) {
  console.error('RENDER FAILED:', e.message); try { ff.kill('SIGKILL'); } catch {} try { await browser.close(); } catch {} process.exit(1);
}
await browser.close();
console.log('✓ rendered', path.relative(root, out), ((Date.now() - t0) / 1000).toFixed(0) + 's');
if (pageErrors.length) process.exit(1);
