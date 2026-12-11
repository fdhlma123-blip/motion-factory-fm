// Generate a harmonious, distinct palette from a seed. Usage: node scripts/palette.mjs <seed> <dark|light> [analogous|triad|split|mono]
const seed = parseInt(process.argv[2] || '1', 10), mode = process.argv[3] || 'dark', scheme = process.argv[4] || ['analogous', 'triad', 'split', 'mono'][seed % 4];
const rng = (() => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
const h0 = Math.floor(rng() * 360), off = { analogous: [30, -30], triad: [120, 240], split: [150, 210], mono: [0, 15] }[scheme];
const dark = mode !== 'light';
const p = dark
  ? { bg: hsl(h0, 40, 6), bg2: hsl(h0, 32, 12), primary: hsl(h0, 85, 58), accent: hsl(h0 + off[0], 92, 60), text: hsl(h0, 30, 96), muted: hsl(h0, 18, 66), good: hsl(150, 70, 55), bad: hsl(352, 85, 62) }
  : { bg: hsl(h0 + off[1], 35, 95), bg2: hsl(h0 + off[1], 30, 88), primary: hsl(h0, 78, 46), accent: hsl(h0 + off[0], 88, 52), text: hsl(h0, 40, 12), muted: hsl(h0, 18, 38), good: hsl(150, 60, 38), bad: hsl(352, 75, 48) };
console.log(JSON.stringify({ scheme, mode, hue: h0, palette: p }, null, 2));
