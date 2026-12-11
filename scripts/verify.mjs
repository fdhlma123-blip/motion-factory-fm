// Technical + visual QA of a rendered project. Usage: node scripts/verify.mjs <id> [--format 9x16] [--preview]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validate } from './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2), id = argv[0];
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const fmt = opt('format', '9x16'), preview = argv.includes('--preview');
const dir = path.join(root, 'projects', id), qdir = path.join(dir, 'qa');
const video = path.join(dir, 'output', `${id}-${fmt}${preview ? '-preview' : ''}.mp4`);
const errors = [], warns = [], ok = [];
const E = (m) => errors.push(m), Wn = (m) => warns.push(m), O = (m) => ok.push(m);
if (!fs.existsSync(video)) { console.error('no video: ' + video); process.exit(1); }
const B = JSON.parse(fs.readFileSync(path.join(qdir, 'build.json'), 'utf8'));
const run = (cmd, args, enc = 'utf8') => spawnSync(cmd, args, { encoding: enc, maxBuffer: 1 << 28 });

/* container / codec */
const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', video]).stdout);
const vs = pr.streams.find((s) => s.codec_type === 'video'), as = pr.streams.find((s) => s.codec_type === 'audio'), dur = parseFloat(pr.format.duration);
const expW = preview ? B.W / 2 : B.W, expH = preview ? B.H / 2 : B.H;
if (!vs) E('no video stream'); else {
  vs.width === expW && vs.height === expH ? O(`resolution ${vs.width}x${vs.height}`) : E(`resolution ${vs.width}x${vs.height}, expected ${expW}x${expH}`);
  const [a, b] = vs.r_frame_rate.split('/').map(Number); Math.abs(a / b - 30) < 0.1 ? O('30 fps') : E('fps ' + a / b);
  vs.codec_name === 'h264' ? O('H.264') : E('codec ' + vs.codec_name); vs.pix_fmt === 'yuv420p' ? O('yuv420p') : Wn('pix_fmt ' + vs.pix_fmt);
}
!as ? E('no audio stream') : as.codec_name === 'aac' ? O('AAC audio') : E('audio codec ' + as.codec_name);
Math.abs(dur - B.total) < 0.7 ? O(`duration ${dur.toFixed(1)}s`) : E(`duration ${dur.toFixed(1)}s vs expected ${B.total}s`);
const nbf = parseInt(vs && vs.nb_frames, 10), expF = Math.ceil(B.total * 30);
if (!Number.isNaN(nbf)) Math.abs(nbf - expF) <= 4 ? O(`frames ${nbf}`) : E(`frame count ${nbf}, expected ~${expF} (timeline/motion-blur bug?)`);
if (dur > 125) Wn('longer than 120s');

/* audio level */
const vd = run('ffmpeg', ['-i', video, '-af', 'volumedetect', '-vn', '-f', 'null', '-']).stderr;
const mean = parseFloat((/mean_volume:\s*(-?[\d.]+)/.exec(vd) || [])[1]), max = parseFloat((/max_volume:\s*(-?[\d.]+)/.exec(vd) || [])[1]);
if (Number.isNaN(mean)) Wn('could not measure audio'); else if (B.silent) Wn('SILENT preview voice (no TTS)'); else if (mean < -40 || max < -20) E(`audio too quiet (mean ${mean} dB, max ${max} dB)`); else if (max > -0.1) Wn('audio clipping'); else O(`audio level ok (mean ${mean} dB)`);
const eb = run('ffmpeg', ['-nostats', '-i', video, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-']).stderr, lm = [...eb.matchAll(/I:\s*(-?[\d.]+)\s*LUFS/g)].pop();
if (lm && !B.silent) { const L = parseFloat(lm[1]); Math.abs(L + 14) <= 1.6 ? O(`loudness ${L} LUFS (target -14)`) : (Math.abs(L + 14) <= 3 ? Wn(`loudness ${L} LUFS (target -14)`) : E(`loudness ${L} LUFS, target -14`)); }
if (B.estimatedLines.length && !B.silent) Wn('word timing estimated (no word boundaries) for: ' + B.estimatedLines.join(', '));

/* build-time findings */
(B.fontWarn || []).forEach((w) => Wn('font: ' + w));
B.pageErrors.forEach((e) => E('page error: ' + e));
B.warnings.forEach((w) => (/^(missing-icon|scene|unknown)/.test(w) ? E(w) : Wn(w)));
const seenL = new Set();
const noHero = {}; for (const l of B.layout) for (const i of l.issues) if (i.type === 'no-hero') noHero[i.scene] = (noHero[i.scene] || 0) + 1;
for (const l of B.layout) for (const i of l.issues) { if (i.type === 'no-hero' && noHero[i.scene] < 2) continue; const key = i.type + (i.el || i.a || i.scene || ''); if (seenL.has(key)) continue; seenL.add(key); (['overflow', 'small-text', 'safe-margin'].includes(i.type) ? E : Wn)(`layout ${i.type} @${l.t}s [${l.scene}] ${i.el || (i.a ? i.a + ' × ' + i.b : '') || (i.cover ? 'hero cover ' + i.cover : '')}`); }

const gray = (t) => { const r = run('ffmpeg', ['-v', 'error', '-ss', String(Math.max(0, t)), '-i', video, '-frames:v', '1', '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], 'buffer'); return r.stdout; };
const stat = (b) => { let m = 0; for (const x of b) m += x; m /= b.length || 1; let v = 0; for (const x of b) v += (x - m) ** 2; return { mean: m, std: Math.sqrt(v / (b.length || 1)) }; };
const diff = (a, b) => { let d = 0; const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) d += Math.abs(a[i] - b[i]); return d / (n * 255 || 1); };
/* hook: something must visibly happen in the first 1.5s */
{ const h0 = gray(0.1), h1 = gray(0.8), h2 = gray(1.4); if (h0 && h2 && h0.length) { const m = Math.max(diff(h0, h1), diff(h1, h2), diff(h0, h2)); m < 0.012 ? E(`weak hook: almost no visual change in the first 1.5s (${m.toFixed(4)})`) : O(`hook motion ${m.toFixed(3)}`); } }
/* hook: something must move within 1.5s */
if (B.firstBeat == null) E('no animation found in the first scene'); else B.firstBeat <= 1.5 ? O(`hook: first visual beat at ${B.firstBeat}s`) : E(`weak hook: first visual beat at ${B.firstBeat}s (must be <= 1.5s)`);

/* rhythm: slideshow detector (a new visual beat at least every ~1.6s) */
for (const b of B.beats || []) { const need = Math.ceil(b.dur / 1.6); b.beats < need ? Wn(`slideshow-like scene "${b.id}": ${b.beats} visual beats in ${b.dur}s (need >= ${need}); add timed beats on spoken words`) : O(`rhythm ${b.id}: ${b.beats} beats`); }

/* visual: blank / static scenes + contact sheet */
const cdir = path.join(qdir, 'contact'); fs.rmSync(cdir, { recursive: true, force: true }); fs.mkdirSync(cdir, { recursive: true });
let k = 0;
for (const s of B.scenes) {
  const d = s.end - s.start, ts = [0.2, 0.5, 0.8].map((f) => s.start + d * f), g = ts.map(gray);
  if (g.some((x) => !x || !x.length)) { Wn(`could not sample scene ${s.id}`); continue; }
  const st = stat(g[1]);
  if (st.std < 4) E(`blank/flat scene "${s.id}" (std ${st.std.toFixed(1)})`);
  const mo = Math.max(diff(g[0], g[1]), diff(g[1], g[2]), diff(g[0], g[2]));
  if (mo < 0.002) E(`static scene "${s.id}" (motion ${mo.toFixed(4)})`); else if (mo < 0.01) Wn(`low motion in "${s.id}" (${mo.toFixed(4)})`);
  run('ffmpeg', ['-v', 'error', '-y', '-ss', String(ts[1]), '-i', video, '-frames:v', '1', '-vf', 'scale=270:480', path.join(cdir, `f${String(++k).padStart(2, '0')}.png`)]);
}
if (k) { const cols = Math.min(6, k), rows = Math.ceil(k / cols); run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(cdir, 'f%02d.png'), '-vf', `tile=${cols}x${rows}`, '-frames:v', '1', path.join(qdir, 'contact.jpg')]); O('contact sheet created'); }

/* repetition vs other projects */
const v = validate(id); v.warnings.filter((w) => /overlap|palette/.test(w)).forEach(Wn);

const md = ['# QA report — ' + id, '', `Result: **${errors.length ? 'FAIL' : 'PASS'}** (${errors.length} errors, ${warns.length} warnings)`, '', '## Errors', ...(errors.length ? errors.map((e) => '- ❌ ' + e) : ['- none']), '', '## Warnings', ...(warns.length ? warns.map((e) => '- ⚠️ ' + e) : ['- none']), '', '## Passed', ...ok.map((e) => '- ✅ ' + e), '', '## Techniques used', '```json', JSON.stringify(B.usage, null, 1), '```', '', 'Visual review is still required: open `contact.jpg` and the video before accepting.'].join('\n');
fs.writeFileSync(path.join(qdir, 'report.md'), md); fs.writeFileSync(path.join(qdir, 'report.json'), JSON.stringify({ errors, warns, ok }, null, 1));
console.log(md.split('\n').slice(0, 40).join('\n'));
process.exit(errors.length ? 1 : 0);
