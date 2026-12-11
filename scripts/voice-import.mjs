// Use a HUMAN voice recording instead of TTS.
// Usage: node scripts/voice-import.mjs <project-id> <recording.(wav|mp3|m4a)>
// Splits the recording into the script lines by detecting the (n-1) longest silences, writes voice/voice.wav + voice/timing.json,
// and sets "external_audio": true in script.json. Word timings inside a line are estimated (no forced alignment offline).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id, file] = process.argv.slice(2);
if (!id || !file) { console.error('usage: voice-import.mjs <id> <audio>'); process.exit(2); }
const dir = path.join(root, 'projects', id), sp = path.join(dir, 'script.json'), script = JSON.parse(fs.readFileSync(sp, 'utf8')), n = script.lines.length;
fs.mkdirSync(path.join(dir, 'voice'), { recursive: true });
const out = path.join(dir, 'voice', 'voice.wav'), lead = 0.35;
let r = spawnSync('ffmpeg', ['-y', '-i', file, '-ar', '44100', '-ac', '1', out], { encoding: 'utf8' }); if (r.status) { console.error(r.stderr.slice(-600)); process.exit(1); }
const dur = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout);
const sd = spawnSync('ffmpeg', ['-i', out, '-af', 'silencedetect=noise=-38dB:d=0.28', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const st = [...sd.matchAll(/silence_start:\s*([\d.]+)/g)].map((m) => +m[1]), en = [...sd.matchAll(/silence_end:\s*([\d.]+)/g)].map((m) => +m[1]);
const sil = st.map((a, i) => ({ a, b: en[i] == null ? dur : en[i] })).filter((x) => x.a > 0.2 && x.b < dur - 0.2).sort((x, y) => (y.b - y.a) - (x.b - x.a)).slice(0, n - 1).sort((x, y) => x.a - y.a);
if (sil.length < n - 1) console.warn(`WARN: found ${sil.length} pauses for ${n} lines; timings approximate`);
const bounds = [0.1, ...sil.flatMap((x) => [x.a, x.b]), dur - 0.1], lines = [], words = [];
for (let i = 0; i < n; i++) { const a = bounds[i * 2] ?? dur * (i / n), b = bounds[i * 2 + 1] ?? dur * ((i + 1) / n), ln = script.lines[i], ws = ln.text.split(/\s+/).filter(Boolean), wt = ws.map((w) => w.length + 0.6), tot = wt.reduce((x, y) => x + y, 0); let t = a; lines.push({ id: ln.id, text: ln.text, start: a, end: b, estimated: true }); ws.forEach((w, k) => { const d = ((b - a) * wt[k]) / tot; words.push({ w, start: t, end: t + d * 0.94, line: ln.id, i: k }); t += d; }); }
fs.writeFileSync(path.join(dir, 'voice', 'timing.json'), JSON.stringify({ total: +(dur + 0.6).toFixed(3), lines, words, silent: false }, null, 1));
script.external_audio = true; fs.writeFileSync(sp, JSON.stringify(script, null, 2));
console.log(`✓ ${n} lines mapped on ${dur.toFixed(1)}s of human voice. Check voice/timing.json, then build as usual.`);
