// Color themes. Each value is an "R G B" triplet so Tailwind can add opacity (e.g. bg-mint/20).
// `mint` is the main accent and `blue` the second accent; names kept for short class names.
export type ThemeId = 'aurora' | 'sunset' | 'ocean' | 'neon' | 'daylight';
export const themes: { id: ThemeId; name: string; vars: Record<string, string> }[] = [
  { id: 'aurora', name: 'Aurora', vars: { ink: '7 9 15', panel: '15 20 32', line: '30 38 54', mute: '154 164 184', fg: '238 242 250', mint: '94 242 176', blue: '91 140 255', onaccent: '7 9 15', particle: '207 227 255' } },
  { id: 'sunset', name: 'Sunset', vars: { ink: '18 10 14', panel: '33 19 25', line: '60 36 44', mute: '199 164 172', fg: '255 241 236', mint: '255 128 92', blue: '255 196 87', onaccent: '24 10 10', particle: '255 214 200' } },
  { id: 'ocean', name: 'Ocean', vars: { ink: '3 14 22', panel: '8 28 40', line: '20 50 68', mute: '140 180 196', fg: '230 246 252', mint: '56 220 230', blue: '124 116 255', onaccent: '3 14 22', particle: '190 235 245' } },
  { id: 'neon', name: 'Neon', vars: { ink: '10 6 18', panel: '22 14 36', line: '46 32 70', mute: '172 158 198', fg: '246 241 255', mint: '190 255 60', blue: '255 72 180', onaccent: '10 6 18', particle: '230 210 255' } },
  { id: 'daylight', name: 'Daylight', vars: { ink: '246 247 251', panel: '255 255 255', line: '220 225 236', mute: '88 96 116', fg: '14 18 30', mint: '0 140 104', blue: '58 88 226', onaccent: '255 255 255', particle: '110 122 156' } },
];

// CSS for every theme, generated once and placed in <head>.
export const themeCss = themes
  .map((t) => `${t.id === 'aurora' ? ':root,' : ''}:root[data-theme="${t.id}"]{${Object.entries(t.vars).map(([k, v]) => `--c-${k}:${v};`).join('')}color-scheme:${t.id === 'daylight' ? 'light' : 'dark'}}`)
  .join('\n');

// Runs before first paint so the saved theme never flashes.
export const themeBoot = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;
