import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:             'var(--bg)',
        surface:        'var(--surface)',
        sidebar:        'var(--sidebar)',
        'sidebar-hover':'var(--sidebar-hover)',
        'sidebar-active':'var(--sidebar-active)',
        ink:            'var(--ink)',
        'ink-2':        'var(--ink-2)',
        'ink-3':        'var(--ink-3)',
        'ink-4':        'var(--ink-4)',
        line:           'var(--line)',
        'line-strong':  'var(--line-strong)',
        'line-dark':    'var(--line-dark)',
        accent:         'var(--accent)',
        'accent-dim':   'var(--accent-dim)',
        'accent-ghost': 'var(--accent-ghost)',
        danger:         'var(--danger)',
        'danger-ghost': 'var(--danger-ghost)',
      },
      fontFamily: {
        sans:    ['ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Georgia', "'Times New Roman'", 'serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.05)',
      },
      borderColor: {
        DEFAULT: 'var(--line)',
      },
    },
  },
  plugins: [],
};

export default config;
