/**
 * Tailwind theme for Club Desk.
 *
 * The palette mirrors Apple system materials: neutral surfaces with one blue
 * accent and semantic status colors. Colors reference CSS variables in
 * `src/index.css` so light and dark mode stay perfectly in sync.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-secondary': 'rgb(var(--surface-secondary) / <alpha-value>)',
        'surface-tertiary': 'rgb(var(--surface-tertiary) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        hairline: 'var(--hairline)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-strong': 'rgb(var(--accent-strong) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
        'success-strong': 'rgb(var(--success-strong) / <alpha-value>)',
        'success-soft': 'rgb(var(--success-soft) / <alpha-value>)',
        warning: 'rgb(var(--warning) / <alpha-value>)',
        'warning-strong': 'rgb(var(--warning-strong) / <alpha-value>)',
        'warning-soft': 'rgb(var(--warning-soft) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'danger-strong': 'rgb(var(--danger-strong) / <alpha-value>)',
        'danger-soft': 'rgb(var(--danger-soft) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        raised: 'var(--shadow-raised)',
        popover: 'var(--shadow-popover)',
      },
      borderRadius: {
        '2.5xl': '1.25rem',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          from: { transform: 'translateX(24px)', opacity: '0.4' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        'slide-in-left': {
          from: { transform: 'translateX(-18px)', opacity: '0.4' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        'sheet-in': {
          from: { transform: 'translateY(12px) scale(0.985)', opacity: '0' },
          to: { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
        'toast-in': {
          from: { transform: 'translateY(8px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 180ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'fade-up': 'fade-up 220ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'slide-in': 'slide-in 240ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'slide-in-left': 'slide-in-left 240ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'sheet-in': 'sheet-in 220ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
        'toast-in': 'toast-in 200ms cubic-bezier(0.25, 0.1, 0.25, 1) both',
      },
    },
  },
  plugins: [],
}
