import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'leash-bg': '#050505',
        'leash-border': '#1A1A1A',
        'leash-accent': '#00ff88',
        'leash-red': '#ff3333',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'neon': '0 0 10px #00ff88, 0 0 20px #00ff88',
        'neon-red': '0 0 10px #ff3333, 0 0 20px #ff3333',
      }
    },
  },
  plugins: [],
}
export default config
