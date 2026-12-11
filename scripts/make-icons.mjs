// Builds engine/runtime/icons.generated.js from lucide-static (ISC license) -> 1500+ icons by name.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'node_modules', 'lucide-static', 'icons');
const out = path.join(root, 'engine', 'runtime', 'icons.generated.js');
if (!fs.existsSync(src)) { console.warn('lucide-static not installed: using built-in icon subset'); if (!fs.existsSync(out)) fs.writeFileSync(out, 'window.MF_ICONS = {};\n'); process.exit(0); }
const map = {};
for (const f of fs.readdirSync(src)) {
  if (!f.endsWith('.svg')) continue;
  const m = /<svg[^>]*>([\s\S]*?)<\/svg>/.exec(fs.readFileSync(path.join(src, f), 'utf8'));
  if (m) map[f.slice(0, -4)] = m[1].replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim();
}
fs.writeFileSync(out, 'window.MF_ICONS = ' + JSON.stringify(map) + ';\n');
fs.writeFileSync(path.join(root, 'engine', 'runtime', 'icon-names.txt'), Object.keys(map).sort().join('\n') + '\n');
console.log('icons:', Object.keys(map).length);
