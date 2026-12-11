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
  { const seq = [...src.matchAll(/K\.(?:link|transition)\(\s*['"]([a-zA-Z]+)['"]\s*,\s*(?:MF\.sceneStart\(\s*)?(\d+)/g)].sort((x, y) => +x[2] - +y[2]).map((m) => m[1]);
    for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1]) errors.push(`transition "${seq[i]}" repeated at consecutive boundaries (${i}-${i + 1}); vary them`);
    if (seq.length && new Set(seq).size < Math.min(3, seq.length)) warnings.push('use at least 3 different transition/link kinds (match, morph/mask, iris, wipe, whip, zoom...)'); }
  const nScenes = (src.match(/MF\.scene\(/g) || []).length;
  if (nScenes < 3) warnings.push('fewer than 3 scenes');
  if (!/K\.subtitles\(/.test(src)) warnings.push('no K.subtitles() call');
  if (!/K\.transition\(/.test(src)) warnings.push('no K.transition() calls');
  if (!/K\.(bg|world|worldAuto)\(/.test(src)) warnings.push('no background (K.world / K.bg)');
  if (/Math\.random|Date\.now|new Date|requestAnimationFrame|setTimeout|setInterval|@keyframes|animation:/.test(src)) errors.push('forbidden non-deterministic/CSS-animation API in scenes.js (use s.to / K.rng)');
  // ---- art direction (concept, look, fonts) ----
  const WORLDS = ['aurora', 'blueprint', 'paper', 'topographic', 'halftone', 'nocturne', 'sunburst', 'glass', 'weave', 'flowfield'], GRADES = ['cinematic', 'warm', 'cool', 'noir', 'pastel', 'neon', 'none'], MOT = ['snappy', 'smooth', 'bouncy', 'sharp', 'floaty', 'mechanical'], SHP = ['round', 'sharp', 'pill', 'organic'];
  const fonts = readJ(path.join(root, 'engine', 'fonts.json'));
  if (!Array.isArray(brief.directions) || brief.directions.length !== 3 || brief.directions.some((d) => !d.name || !d.idea)) errors.push('brief.directions: exactly 3 radical directions [{name,idea}] required');
  if (!brief.rejected_obvious || String(brief.rejected_obvious).length < 15) errors.push('brief.rejected_obvious: state the obvious first idea you rejected and why');
  const ch = brief.chosen || {};
  for (const k of ['name', 'character', 'motion', 'depth', 'hook_type']) if (!ch[k]) errors.push(`brief.chosen.${k} required`);
  if (!Array.isArray(ch.metaphors) || ch.metaphors.length < 2) errors.push('brief.chosen.metaphors[] (>=2 metaphors/symbols) required');
  const lk = brief.look || {};
  if (!MOT.includes(lk.motion)) errors.push('brief.look.motion must be one of ' + MOT.join('|'));
  if (!SHP.includes(lk.shape)) errors.push('brief.look.shape must be one of ' + SHP.join('|'));
  if (!['dark', 'light'].includes(lk.mode)) errors.push('brief.look.mode must be dark|light');
  if (!GRADES.includes(lk.grade)) errors.push('brief.look.grade must be one of ' + GRADES.join('|'));
  if (!Array.isArray(lk.world) || !lk.world.length || lk.world.some((w) => !WORLDS.includes(w))) errors.push('brief.look.world[] must use: ' + WORLDS.join('|'));
  for (const k of ['display', 'body']) if (!brief.fonts || !fonts[brief.fonts[k]]) errors.push(`brief.fonts.${k} must be one of: ${Object.keys(fonts).join(', ')}`);
  if (/letterSpacing|\bls\s*:/.test(src)) errors.push('letterSpacing breaks Arabic letter joining: remove it');
  if (/split\(\s*['"`]{2}\s*\)/.test(src)) errors.push('never split Arabic text into letters (breaks shaping): animate by word');
  if (!/K\.post\(/.test(src)) warnings.push('no K.post() finishing layer');
  if ((src.match(/\.hero\(/g) || []).length < nScenes) warnings.push('mark a hero element in every scene: s.hero(el) (main element ~60% of the frame)');
  // ---- storyboard (hook / build / climax / close) ----
  const sbf = path.join(dir, 'storyboard.json');
  if (!fs.existsSync(sbf)) errors.push('missing storyboard.json');
  else {
    try {
      const sb = readJ(sbf), order = ['hook', 'build', 'climax', 'close'], acts = (sb.scenes || []).map((x) => x.act);
      if (!sb.scenes || !sb.scenes.length) errors.push('storyboard.scenes[] required');
      else {
        if (acts[0] !== 'hook') errors.push('storyboard: first scene must be act "hook"');
        if (!sb.scenes[0].hook_visual) errors.push('storyboard.scenes[0].hook_visual: describe what grabs attention within 1.5s');
        for (const a2 of order) if (!acts.includes(a2)) errors.push(`storyboard: missing act "${a2}"`);
        if (acts.some((a2, i) => i && order.indexOf(a2) < order.indexOf(acts[i - 1]))) errors.push('storyboard: acts must progress hook → build → climax → close');
        const cov = new Set(); sb.scenes.forEach((x) => { if (!x.visual) errors.push(`storyboard scene ${x.id}: visual required`); (x.lines || []).forEach((l) => cov.add(l)); });
        for (const i2 of ids) if (!cov.has(i2)) errors.push(`storyboard does not cover line "${i2}"`);
      }
    } catch (e) { errors.push('storyboard.json invalid: ' + e.message); }
  }
  // ---- history.md: documented differences on >= 4 axes ----
  const hf = path.join(root, 'videos', 'history.md');
  if (!fs.existsSync(hf) || !new RegExp('^##\\s+' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'm').test(fs.readFileSync(hf, 'utf8'))) errors.push(`videos/history.md must contain a "## ${id}" section documenting this video's axes`);
  const axes = (b) => { const hue = (hex) => { const n = parseInt((hex || '#000000').slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, bl = (n & 255) / 255, mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - bl) / d) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4; return ((h * 60) + 360) % 360; }; return { concept: String(b.chosen?.name || '').trim().toLowerCase(), palette: (b.look?.mode || '') + ':' + Math.floor(hue(b.palette?.primary) / 40), fonts: (b.fonts?.display || '') + '+' + (b.fonts?.body || ''), motion: b.look?.motion, shape: b.look?.shape, world: [...(b.look?.world || [])].sort().join(','), transitions: [...(b.techniques?.transitions || [])].map((x) => String(x).toLowerCase()).sort().join(','), grade: b.look?.grade, hook: b.chosen?.hook_type, music: b.music?.mood }; };
  const mineAx = axes(brief);
  // anti-repetition vs other projects
  const mine = new Set(flat(brief)), h = crypto.createHash('sha1').update(src).digest('hex');
  for (const o of fs.readdirSync(path.join(root, 'projects'))) {
    if (o === id || o.startsWith('_') || !fs.existsSync(path.join(root, 'projects', o, 'brief.json'))) continue;
    try {
      const ob = readJ(path.join(root, 'projects', o, 'brief.json')), os = path.join(root, 'projects', o, 'scenes.js');
      if (ob.title === brief.title) errors.push(`same title as project ${o}`);
      if (fs.existsSync(os) && crypto.createHash('sha1').update(fs.readFileSync(os, 'utf8')).digest('hex') === h) errors.push(`scenes.js identical to ${o}`);
      const theirs = new Set(flat(ob)), inter = [...mine].filter((x) => theirs.has(x)).length, uni = new Set([...mine, ...theirs]).size || 1;
      const oa = axes(ob), diffAx = Object.keys(mineAx).filter((k) => String(mineAx[k]) !== String(oa[k]));
      if (diffAx.length < 4) errors.push(`too similar to ${o}: only ${diffAx.length} differing axes (${diffAx.join(',') || 'none'}); need >= 4 of: ${Object.keys(mineAx).join(', ')}`);
      if (inter / uni > 0.6) warnings.push(`techniques overlap ${Math.round((100 * inter) / uni)}% with ${o}: choose different backgrounds/transitions/motifs`);
      if (ob.palette && p.primary && ob.palette.primary === p.primary && ob.palette.bg === p.bg) warnings.push(`same palette as ${o}`);
    } catch { /* ignore */ }
  }
  if (id.startsWith('_')) { const keep = errors.filter((e) => !/storyboard|history\.md|too similar/.test(e)); errors.length = 0; errors.push(...keep); warnings.push('scratch project (_): storyboard/history/similarity checks skipped'); }
  return { errors, warnings, brief, script };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2]; if (!id) { console.error('usage: validate.mjs <id>'); process.exit(2); }
  const r = validate(id);
  r.warnings.forEach((w) => console.log('WARN  ' + w)); r.errors.forEach((e) => console.log('ERROR ' + e));
  console.log(r.errors.length ? `✗ ${r.errors.length} error(s)` : '✓ validation passed');
  process.exit(r.errors.length ? 1 : 0);
}
