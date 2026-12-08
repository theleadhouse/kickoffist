import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        inter: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        barlow: ['var(--font-barlow)', 'system-ui', 'sans-serif'],
      },
      colors: {
        orange: {
          DEFAULT: '#FF6B00',
          light: '#FF8C33',
        },
        navy: {
          DEFAULT: '#0D1B2A',
          mid: '#122236',
          light: '#1A3A5C',
        },
        green: {
          DEFAULT: '#00875A',
          light: '#00A36C',
        },
      },
      fontWeight: {
        '500': '500',
        '600': '600',
        '700': '700',
        '800': '800',
        '900': '900',
      },
    },
  },
  plugins: [],
}

export default config
