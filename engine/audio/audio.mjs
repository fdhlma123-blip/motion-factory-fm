// Audio pipeline: voice layout (real timings) -> synthetic SFX + music (no licenses) -> final mix.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SR = 44100;
export const sh = (cmd, args, opt = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opt });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${(r.stderr || '').slice(-1200)}`);
  return r.stdout;
};
export const probeDur = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).trim());
const wsplit = (t) => t.split(/\s+/).filter(Boolean);
const weight = (w) => (w.replace(/[\u064B-\u065F\u0670]/g, '').length || 1) + 0.6;

function spreadWords(display, a, b) {
  const ws = display.map(weight), tot = ws.reduce((x, y) => x + y, 0); let t = a;
  return display.map((w, i) => { const d = ((b - a) * ws[i]) / tot; const o = { w, start: t, end: t + d * 0.94 }; t += d; return o; });
}

/** Build voice.wav + timing.json. raw = parsed voice/raw.json or null (silent/estimated). */
export function layoutVoice(dir, script, raw, { silent = false } = {}) {
  const lead = script.lead ?? 0.35, gapDef = script.gap ?? 0.3, tail = script.tail ?? 0.9;
  const vdir = path.join(dir, 'voice'); fs.mkdirSync(vdir, { recursive: true });
  let t = lead; const lines = [], words = [], inputs = [];
  script.lines.forEach((ln, li) => {
    const disp = wsplit(ln.text), rl = raw && raw.lines.find((r) => r.id === ln.id);
    let dur, spoken = [];
    if (rl && !silent) { dur = probeDur(path.join(dir, rl.file)); spoken = rl.words || []; inputs.push({ file: path.join(dir, rl.file), at: t }); }
    else dur = Math.max(1.2, disp.reduce((a, w) => a + weight(w) * 0.075, 0) + 0.3);
    const start = t, end = t + dur;
    let wl;
    if (spoken.length >= Math.max(1, Math.floor(disp.length * 0.5))) {
      wl = disp.map((w, i) => { const a = spoken[Math.min(spoken.length - 1, Math.floor((i * spoken.length) / disp.length))], b = spoken[Math.min(spoken.length - 1, Math.max(0, Math.ceil(((i + 1) * spoken.length) / disp.length) - 1))]; return { w, start: start + a.s, end: Math.min(end, start + b.e) }; });
    } else wl = spreadWords(disp, start + 0.05, end - 0.05);
    wl.forEach((w, i) => words.push({ ...w, line: ln.id, i }));
    lines.push({ id: ln.id, text: ln.text, start, end, estimated: !(spoken.length >= Math.max(1, Math.floor(disp.length * 0.5))) });
    t = end + (ln.pause ?? gapDef);
  });
  const total = +(lines[lines.length - 1].end + tail).toFixed(3);
  const out = path.join(vdir, 'voice.wav');
  if (!inputs.length) sh('ffmpeg', ['-y', '-f', 'lavfi', '-i', `anullsrc=r=${SR}:cl=mono`, '-t', String(total), out]);
  else {
    const args = ['-y']; inputs.forEach((i) => args.push('-i', i.file));
    const fl = inputs.map((i, k) => `[${k}:a]aresample=${SR},aformat=channel_layouts=mono,adelay=${Math.round(i.at * 1000)}:all=1[a${k}]`);
    const mix = inputs.length > 1 ? `${inputs.map((_, k) => `[a${k}]`).join('')}amix=inputs=${inputs.length}:normalize=0:duration=longest,apad=whole_dur=${total}[o]` : `[a0]apad=whole_dur=${total}[o]`;
    args.push('-filter_complex', [...fl, mix].join(';'), '-map', '[o]', '-t', String(total), '-ar', String(SR), out);
    sh('ffmpeg', args);
  }
  const timing = { total, lines, words, silent: !inputs.length };
  fs.writeFileSync(path.join(vdir, 'timing.json'), JSON.stringify(timing, null, 1));
  return timing;
}

/* ---------- synthetic SFX + music ---------- */
const rngf = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2;
function sfx(kind) {
  const r = rngf(kind.length * 977 + kind.charCodeAt(0)); const mk = (d, f) => { const n = Math.floor(d * SR), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / SR, i, n); return a; };
  switch (kind) {
    case 'whoosh': { let y = 0; return mk(0.6, (t) => { const e = Math.pow(Math.sin((Math.PI * t) / 0.6), 1.6), c = 0.015 + 0.3 * e; y += c * ((r() * 2 - 1) - y); return y * e * 2.4; }); }
    case 'pop': return mk(0.2, (t) => 0.6 * Math.sin(TAU * (900 * t - 1800 * t * t)) * Math.exp(-18 * t));
    case 'tick': return mk(0.06, (t) => 0.4 * Math.sin(TAU * 2200 * t) * Math.exp(-80 * t));
    case 'click': return mk(0.04, (t) => (r() * 2 - 1) * Math.exp(-150 * t) * 0.5);
    case 'ding': return mk(1.0, (t) => 0.35 * (Math.sin(TAU * 1320 * t) + 0.4 * Math.sin(TAU * 1980 * t)) * Math.exp(-5 * t));
    case 'hit': return mk(0.8, (t) => 0.9 * Math.sin(TAU * (80 * t - 120 * t * t)) * Math.exp(-5 * t) + (r() * 2 - 1) * Math.exp(-40 * t) * 0.3);
    case 'glitch': return mk(0.32, (t) => ((Math.floor(t * 60) % 2) ? 1 : 0.2) * (r() * 2 - 1) * Math.exp(-6 * t) * 0.35);
    case 'riser': { let y = 0; return mk(1.4, (t) => { const e = t / 1.4; y += (0.01 + 0.4 * e * e) * ((r() * 2 - 1) - y); return (y * 1.8 + 0.2 * Math.sin(TAU * (200 + 900 * e) * t)) * e * (t > 1.3 ? (1.4 - t) * 10 : 1); }); }
    default: return mk(0.15, (t) => 0.4 * Math.sin(TAU * 600 * t) * Math.exp(-25 * t));
  }
}
const MOODS = { ambient: { chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [7, 10, 14, 17]], pulse: 0.15 }, bright: { chords: [[0, 4, 7, 11], [5, 9, 12, 16], [7, 11, 14, 17], [4, 7, 11, 14]], pulse: 0.3 }, tense: { chords: [[0, 3, 6, 9], [1, 4, 7, 10], [0, 3, 6, 10], [-1, 2, 5, 9]], pulse: 0.5 }, epic: { chords: [[0, 7, 12, 19], [-4, 3, 8, 15], [-2, 5, 10, 17], [-5, 2, 7, 14]], pulse: 0.4 } };
function music(total, mood, seed) {
  const M = MOODS[mood] || MOODS.ambient, n = Math.floor(total * SR), out = new Float32Array(n), root = 110 * Math.pow(2, (seed % 12) / 12), len = 4.0;
  const f = (semi) => root * Math.pow(2, semi / 12);
  for (let i = 0; i < n; i++) {
    const t = i / SR, ci = Math.floor(t / len), ph = (t % len) / len, cur = M.chords[ci % 4], nxt = M.chords[(ci + 1) % 4], x = Math.min(1, Math.max(0, (ph - 0.82) / 0.18)), sm = x * x * (3 - 2 * x);
    let v = 0;
    for (let k = 0; k < 4; k++) { const a = Math.sin(TAU * f(cur[k]) * t) + 0.5 * Math.sin(TAU * f(cur[k]) * 1.004 * t), b = Math.sin(TAU * f(nxt[k]) * t) + 0.5 * Math.sin(TAU * f(nxt[k]) * 1.004 * t); v += a * (1 - sm) + b * sm; }
    v += 1.4 * Math.sin(TAU * f(cur[0] - 12) * t) * (1 - sm) + 1.4 * Math.sin(TAU * f(nxt[0] - 12) * t) * sm;
    const pulse = 1 - M.pulse + M.pulse * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.5 * t), 2);
    out[i] = v * 0.07 * pulse * Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (total - t) / 1.5));
  }
  return out;
}
function writeWav(file, data) {
  const buf = Buffer.alloc(44 + data.length * 2); buf.write('RIFF', 0); buf.writeUInt32LE(36 + data.length * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(data[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(file, buf);
}

/** cues: [{kind,t,gain}] from the page. Returns path of final mix wav. */
export function mixAudio(dir, cues, brief, total, outFile) {
  const vdir = path.join(dir, 'voice'), n = Math.floor(total * SR), sx = new Float32Array(n), cache = {};
  for (const c of cues) { const s = (cache[c.kind] ||= sfx(c.kind)); const o = Math.floor(c.t * SR); for (let i = 0; i < s.length && o + i < n; i++) if (o + i >= 0) sx[o + i] += s[i] * (c.gain ?? 1); }
  for (let i = 0; i < n; i++) sx[i] = Math.tanh(sx[i]);
  const sfxF = path.join(vdir, 'sfx.wav'), musF = path.join(vdir, 'music.wav');
  writeWav(sfxF, sx);
  const m = brief.music || {}; const seed = m.seed ?? [...(brief.title || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const useMusic = m.enabled !== false; writeWav(musF, useMusic ? music(total, m.mood || 'ambient', seed) : new Float32Array(n));
  const fc = '[0:a]asplit=2[va][vb];[2:a]volume=' + (m.volume ?? 0.9) + '[m0];[m0][vb]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=500:makeup=1[md];[1:a]volume=0.85[sx];[va][sx][md]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[out]';
  sh('ffmpeg', ['-y', '-i', path.join(vdir, 'voice.wav'), '-i', sfxF, '-i', musF, '-filter_complex', fc, '-map', '[out]', '-ac', '2', '-t', String(total), outFile]);
  return outFile;
}
