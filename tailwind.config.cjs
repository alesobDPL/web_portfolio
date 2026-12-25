/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        wall: '#eef0f1',
        mat: '#fafbfb',
        ink: '#111214',
        'ink-2': '#53575d',
        line: '#c9ccd0',
        room: {
          DEFAULT: '#111214',
          raised: '#1a1b1e',
          line: '#34373c',
          field: '#7b8087',
          muted: '#a3a8ae',
        },
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      maxWidth: {
        page: '84rem',
        measure: '68ch',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
