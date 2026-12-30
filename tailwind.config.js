/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#20212B',
        slateDeep: '#2D4354',
        sage: '#73766A',
        champagne: '#FED7A5',
        copper: '#9E6752',
        umber: '#534145',
        ink: '#F4EDE2',
        mute: 'rgba(244, 237, 226, 0.62)',
        hair: 'rgba(158, 178, 190, 0.14)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        silk: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        handover: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
  },
  plugins: [],
};
