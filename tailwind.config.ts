import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // 실험실 톤의 어두운 베이스. 컴포넌트에서 `bg-lab-bg` 처럼 쓸 수 있습니다.
        lab: {
          bg: '#07080c',
          panel: 'rgba(14, 16, 22, 0.72)',
          text: '#e7e9f3',
          sub: '#8b90a3',
          accent: '#8cc5ff',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
