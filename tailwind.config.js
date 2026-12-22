/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        mission: {
          bg: '#0B0F17',
          surface: '#111827',
          border: '#1E293B',
          accent: '#38BDF8',
          text: '#F8FAFC',
          muted: '#94A3B8',
          status: '#22C55E',
        },
        silicon: {
          bg: '#0B0E14',
          surface: '#121722',
          border: '#242C3D',
          accent: '#D4AF37',
          copper: '#B87333',
          silkscreen: '#E2E8F0',
          muted: '#94A3B8',
        },
        bench: {
          bg: '#0E1113',
          surface: '#14191D',
          border: '#262F36',
          ch1: '#4ADE80',
          ch2: '#FBBF24',
          ch3: '#22D3EE',
          text: '#F1F5F9',
          muted: '#94A3B8',
        },
        datasheet: {
          bg: '#F4F4F0',
          surface: '#FFFFFF',
          border: '#111111',
          accent: '#FF4F00',
          text: '#111111',
          muted: '#525252',
        },
        cork: {
          bg: '#2A241E',
          light: '#C8A97E',
          peg: '#1F1A15',
          pegLight: '#B59467',
          paper: '#FAF6EE',
          sticky: '#FDE68A',
          blueprint: '#1E3A5F',
          accent: '#D97706',
        },
      },
      letterSpacing: {
        tightest: '-0.03em',
        display: '-0.02em',
      },
      lineHeight: {
        body: '1.6',
      },
      backdropBlur: {
        nav: '12px',
      },
    },
  },
  plugins: [],
};
