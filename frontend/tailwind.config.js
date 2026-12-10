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
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          dark: 'rgb(var(--rgb-primary-dark) / <alpha-value>)',
          light: 'rgb(var(--rgb-primary-light) / <alpha-value>)',
          subtle: 'rgb(var(--rgb-primary-subtle) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--rgb-secondary) / <alpha-value>)',
        },
        energy: {
          DEFAULT: 'rgb(var(--rgb-energy) / <alpha-value>)',
          dark: 'rgb(var(--rgb-energy-dark) / <alpha-value>)',
          light: 'rgb(var(--rgb-energy-light) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          hover: 'rgb(var(--rgb-accent-hover) / <alpha-value>)',
          light: 'rgb(var(--rgb-accent-light) / <alpha-value>)',
        },
        wood: {
          DEFAULT: 'rgb(var(--rgb-wood) / <alpha-value>)',
          light: 'rgb(var(--rgb-wood-light) / <alpha-value>)',
          dark: 'rgb(var(--rgb-wood-dark) / <alpha-value>)',
        },
        surface: {
          DEFAULT: 'rgb(var(--rgb-surface) / <alpha-value>)',
        },
        background: {
          DEFAULT: 'rgb(var(--rgb-background) / <alpha-value>)',
          alt: 'rgb(var(--rgb-background-alt) / <alpha-value>)',
        },
        foreground: {
          DEFAULT: 'rgb(var(--rgb-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--rgb-muted) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--rgb-border) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--rgb-destructive) / <alpha-value>)',
          light: 'rgb(var(--rgb-destructive-light) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'rgb(var(--rgb-warning) / <alpha-value>)',
          light: 'rgb(var(--rgb-warning-light) / <alpha-value>)',
        },
        // Traditional Chinese mineral pigments for HSK Levels
        hsk: {
          1: '#4E8B6F', // Trà xanh / Celadon
          2: '#3B6E8C', // Thanh hoa / Indigo porcelain
          3: '#7B5B8C', // Tử đằng / Wisteria
          4: '#C28222', // Hổ phách / Amber gold
          5: '#B82925', // Chu sa / Vermilion
          6: '#4A403A', // Mặc thạch / Inkstone
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        chinese: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
        calligraphy: ['"Ma Shan Zheng"', '"KaiTi"', '"STKaiti"', '"Noto Sans SC"', 'serif'],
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
        sm: '0 1px 2px 0 rgb(61 30 15 / 0.06)',
        card: '0 2px 10px -2px rgb(61 30 15 / 0.08), 0 1px 2px -1px rgb(61 30 15 / 0.05)',
        md: '0 8px 18px -4px rgb(61 30 15 / 0.11), 0 2px 4px -2px rgb(61 30 15 / 0.05)',
        lg: '0 14px 28px -6px rgb(61 30 15 / 0.15), 0 4px 8px -4px rgb(61 30 15 / 0.06)',
        xl: '0 22px 38px -8px rgb(61 30 15 / 0.18)',
        primary: '0 8px 22px -4px rgb(184 41 37 / 0.30)',
        energy: '0 8px 22px -4px rgb(200 138 30 / 0.32)',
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
        'lantern-sway': 'lanternSway 4.2s ease-in-out infinite',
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
        lanternSway: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
