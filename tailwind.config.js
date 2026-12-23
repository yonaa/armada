/** @type {import('tailwindcss').Config} */
// Design tokens (dark and light) live as CSS variables in src/app/style.css; Tailwind only maps names to them.
const c = (variable) => `rgb(var(--${variable}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        ui: {
          base: c('ui-base'), bg: c('ui-bg'), elevated: c('ui-bg-elevated'), accented: c('ui-bg-accented'),
          border: c('ui-border'), 'border-accented': c('ui-border-accented'),
          hi: c('ui-text-highlighted'), text: c('ui-text'), muted: c('ui-text-muted'), dimmed: c('ui-text-dimmed'),
          primary: c('ui-primary'), 'primary-ink': c('ui-primary-ink'), warning: c('ui-warning'), secondary: c('ui-secondary'), success: c('ui-success'), error: c('ui-error'), info: c('ui-info'),
          group: c('ui-group'), 'on-primary': c('ui-on-primary'),
        },
      },
      fontFamily: { sans: ['"Libre Franklin"', 'system-ui', 'sans-serif'] },
      fontSize: {
        xs: ['12px', { lineHeight: '16px', letterSpacing: '-0.12px' }],
        sm: ['14px', { lineHeight: '20px', letterSpacing: '-0.14px' }],
        base: ['16px', { lineHeight: '24px', letterSpacing: '-0.16px' }],
        xl: ['20px', { lineHeight: '28px', letterSpacing: '-0.2px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
      },
      borderRadius: { DEFAULT: 'var(--ui-radius)', card: 'var(--ui-radius-card)' },
    },
  },
  plugins: [],
}
