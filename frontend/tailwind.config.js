/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          light: '#E6F7F5',
          subtle: '#F0FDFA',
        },
        secondary: {
          DEFAULT: '#14B8A6',
        },
        energy: {
          DEFAULT: '#F97316',
          dark: '#EA580C',
          light: '#FFF3E8',
        },
        accent: {
          DEFAULT: '#16A34A',
          hover: '#15803D',
          light: '#DCFCE7',
        },
        surface: {
          DEFAULT: '#FFFFFF',
        },
        background: {
          DEFAULT: '#FAF8F5',
          alt: '#F3EFE8',
        },
        foreground: {
          DEFAULT: '#1C1917',
        },
        muted: {
          DEFAULT: '#6B655E',
        },
        border: {
          DEFAULT: '#E7E1D7',
        },
        destructive: {
          DEFAULT: '#DC2626',
          light: '#FEE2E2',
        },
        warning: {
          DEFAULT: '#D97706',
          light: '#FEF3C7',
        },
        // HSK Level Colors
        hsk: {
          1: '#0D9488', // Jade Teal - Beginner
          2: '#0284C7', // Sky Blue - Elementary
          3: '#7C3AED', // Violet - Intermediate
          4: '#D97706', // Amber - Upper Intermediate
          5: '#E11D48', // Crimson - Advanced
          6: '#334155', // Slate Ink - Proficient
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        chinese: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.1rem' }],
        sm: ['0.875rem', { lineHeight: '1.35rem' }],
        base: ['1rem', { lineHeight: '1.55rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.8rem' }],
        '2xl': ['1.5rem', { lineHeight: '2.05rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.35rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.65rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.625rem',
        lg: '0.875rem',
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(28 25 23 / 0.04)',
        card: '0 2px 8px -2px rgb(28 25 23 / 0.06), 0 1px 2px -1px rgb(28 25 23 / 0.04)',
        md: '0 6px 16px -4px rgb(28 25 23 / 0.08), 0 2px 4px -2px rgb(28 25 23 / 0.04)',
        lg: '0 12px 28px -6px rgb(28 25 23 / 0.12), 0 4px 8px -4px rgb(28 25 23 / 0.05)',
        xl: '0 20px 36px -8px rgb(28 25 23 / 0.14)',
        primary: '0 8px 20px -4px rgb(13 148 136 / 0.30)',
        energy: '0 8px 20px -4px rgb(249 115 22 / 0.32)',
      },
      transitionDuration: {
        '150': '150ms',
        '300': '300ms',
        '600': '600ms',
      },
      transitionTimingFunction: {
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.28s ease-out',
        'slide-up': 'slideUp 0.32s ease-out',
        'bounce-in': 'bounceIn 0.35s ease-out',
        'shake': 'shake 0.3s ease-in-out',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.94)', opacity: '0' },
          '60%': { transform: 'scale(1.015)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        pulseSoft: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.04)', opacity: '0.88' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
