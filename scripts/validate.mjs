// Fast static validation (no browser). Usage: node scripts/validate.mjs <project-id>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJ = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const flat = (b) => [...(b.techniques?.backgrounds || []), ...(b.techniques?.transitions || []), ...(b.techniques?.motions || []), ...(b.signature_motifs || [])].map((x) => String(x).toLowerCase());

export function validate(id) {
  const errors = [], warnings = [], dir = path.join(root, 'projects', id);
  if (!fs.existsSync(dir)) return { errors: [`projects/${id} not found`], warnings };
  const need = ['brief.json', 'script.json', 'scenes.js'];
  for (const f of need) if (!fs.existsSync(path.join(dir, f))) errors.push(`missing ${f}`);
  if (errors.length) return { errors, warnings };
  let brief, script;
  try { brief = readJ(path.join(dir, 'brief.json')); } catch (e) { return { errors: ['brief.json: invalid JSON ' + e.message], warnings }; }
  try { script = readJ(path.join(dir, 'script.json')); } catch (e) { return { errors: ['script.json: invalid JSON ' + e.message], warnings }; }
  for (const k of ['title', 'topic', 'type', 'visual_concept']) if (!brief[k]) errors.push(`brief.${k} required`);
  const p = brief.palette || {};
  for (const k of ['bg', 'bg2', 'primary', 'accent', 'text']) if (!/^#[0-9a-f]{6}$/i.test(p[k] || '')) errors.push(`brief.palette.${k} must be #rrggbb`);
  const t = brief.techniques || {};
  if (!Array.isArray(t.backgrounds) || !t.backgrounds.length) errors.push('brief.techniques.backgrounds[] required');
  if (!Array.isArray(t.transitions) || !t.transitions.length) errors.push('brief.techniques.transitions[] required');
  if (!Array.isArray(script.lines) || !script.lines.length) errors.push('script.lines[] required');
  const ids = new Set(); let nw = 0;
  for (const l of script.lines || []) {
    if (!l.id || !l.text) errors.push('every line needs id + text');
    if (ids.has(l.id)) errors.push('duplicate line id ' + l.id); ids.add(l.id);
    nw += String(l.text || '').split(/\s+/).length;
  }
  if (nw > 330) warnings.push(`script is ${nw} words (~${Math.round(nw / 2.6)}s): keep videos <= 120s`);
  const sc = path.join(dir, 'scenes.js'), src = fs.readFileSync(sc, 'utf8');
  const chk = spawnSync(process.execPath, ['--check', sc], { encoding: 'utf8' });
  if (chk.status !== 0) errors.push('scenes.js syntax error: ' + chk.stderr.split('\n').slice(0, 4).join(' '));
  const used = new Set();
  for (const m of src.matchAll(/line:\s*['"]([^'"]+)['"]/g)) used.add(m[1]);
  for (const m of src.matchAll(/lines:\s*\[([^\]]*)\]/g)) for (const x of m[1].matchAll(/['"]([^'"]+)['"]/g)) used.add(x[1]);
  for (const u of used) if (!ids.has(u)) errors.push(`scenes.js references unknown line "${u}"`);
  for (const i of ids) if (!used.has(i)) errors.push(`script line "${i}" is not covered by any scene`);
  const nScenes = (src.match(/MF\.scene\(/g) || []).length;
  if (nScenes < 3) warnings.push('fewer than 3 scenes');
  if (!/K\.subtitles\(/.test(src)) warnings.push('no K.subtitles() call');
  if (!/K\.transition\(/.test(src)) warnings.push('no K.transition() calls');
  if (!/K\.bg\(/.test(src)) warnings.push('no K.bg() background');
  if (/Math\.random|Date\.now|new Date|requestAnimationFrame|setTimeout|setInterval|@keyframes|animation:/.test(src)) errors.push('forbidden non-deterministic/CSS-animation API in scenes.js (use s.to / K.rng)');
  // anti-repetition vs other projects
  const mine = new Set(flat(brief)), h = crypto.createHash('sha1').update(src).digest('hex');
  for (const o of fs.readdirSync(path.join(root, 'projects'))) {
    if (o === id || o.startsWith('_') || !fs.existsSync(path.join(root, 'projects', o, 'brief.json'))) continue;
    try {
      const ob = readJ(path.join(root, 'projects', o, 'brief.json')), os = path.join(root, 'projects', o, 'scenes.js');
      if (ob.title === brief.title) errors.push(`same title as project ${o}`);
      if (fs.existsSync(os) && crypto.createHash('sha1').update(fs.readFileSync(os, 'utf8')).digest('hex') === h) errors.push(`scenes.js identical to ${o}`);
      const theirs = new Set(flat(ob)), inter = [...mine].filter((x) => theirs.has(x)).length, uni = new Set([...mine, ...theirs]).size || 1;
      if (inter / uni > 0.6) warnings.push(`techniques overlap ${Math.round((100 * inter) / uni)}% with ${o}: choose different backgrounds/transitions/motifs`);
      if (ob.palette && p.primary && ob.palette.primary === p.primary && ob.palette.bg === p.bg) warnings.push(`same palette as ${o}`);
    } catch { /* ignore */ }
  }
  return { errors, warnings, brief, script };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2]; if (!id) { console.error('usage: validate.mjs <id>'); process.exit(2); }
  const r = validate(id);
  r.warnings.forEach((w) => console.log('WARN  ' + w)); r.errors.forEach((e) => console.log('ERROR ' + e));
  console.log(r.errors.length ? `✗ ${r.errors.length} error(s)` : '✓ validation passed');
  process.exit(r.errors.length ? 1 : 0);
}
