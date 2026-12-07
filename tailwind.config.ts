import type { Config } from 'tailwindcss';

// Every color comes from a CSS variable so the theme switcher can repaint the whole site.
const v = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // side-by-side hero only on screens that are wide AND landscape (not portrait tablets)
      screens: { desk: { raw: '(min-width: 1024px) and (min-aspect-ratio: 5/4)' } },
      colors: {
        ink: v('ink'),
        panel: v('panel'),
        line: v('line'),
        mute: v('mute'),
        mint: v('mint'),
        blue: v('blue'),
        onaccent: v('onaccent'),
        white: v('fg'), // "white" text/borders follow the theme's foreground
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Inter Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
