/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-syne)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-ibm-plex-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-ibm-plex-mono)', 'Consolas', 'monospace'],
      },
      colors: {
        terminal: {
          bg: {
            primary: '#07070a',
            secondary: '#0d0d12',
            tertiary: '#13131a',
            elevated: '#1a1a24',
          },
          accent: {
            gold: '#f59e0b',
            'gold-dim': '#b45309',
            cyan: '#06b6d4',
            'cyan-dim': '#0891b2',
            emerald: '#10b981',
            rose: '#f43f5e',
          },
          text: {
            primary: '#fafaf9',
            secondary: '#c4c4c4',
            muted: '#8a8a8a',
            dim: '#5a5a5a',
          },
        },
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '24px',
      },
      boxShadow: {
        'soft': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'elevated': '0 12px 48px rgba(0, 0, 0, 0.6)',
        'glow-gold': '0 0 60px rgba(245, 158, 11, 0.2)',
        'glow-cyan': '0 0 60px rgba(6, 182, 212, 0.15)',
        'glow-sm-gold': '0 0 20px rgba(245, 158, 11, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'grid-pattern': `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                         linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid': '60px 60px',
      },
    },
  },
  plugins: [],
};
