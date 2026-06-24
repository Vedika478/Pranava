/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary - Deep Forest -> PRANAVA Vibrant Green
        primary: {
          DEFAULT: '#6bb315',
          dim: '#528e0f',
          light: '#88c928',
          container: '#e6f4d0',
          fixed: '#88c928',
          'fixed-dim': '#6bb315',
        },
        // Surface - Tonal Depth
        surface: {
          DEFAULT: '#f8faf9',
          low: '#eef3f1',
          high: '#e3ebe8',
          container: {
            DEFAULT: '#e8f0ed',
            low: '#eef3f1',
            high: '#e3ebe8',
            highest: '#d8e4e1',
            lowest: '#ffffff',
          },
          bright: '#f8faf9',
          dim: '#d2dcd9',
          variant: '#dae5e2',
        },
        // Tertiary - Amber Alert
        tertiary: {
          DEFAULT: '#c4941c',
          dim: '#8b6912',
          container: '#f5e6c4',
          fixed: '#f5e6c4',
          'fixed-dim': '#e0cc99',
        },
        // Error - Traffic Red
        error: {
          DEFAULT: '#b93a2f',
          dim: '#8b2a22',
          container: '#f5d4d1',
        },
        // Text Colors
        'on-surface': {
          DEFAULT: '#1a211f',
          variant: '#57615f',
        },
        'on-primary': {
          DEFAULT: '#eafff2',
          container: '#124029',
        },
        'on-tertiary': {
          DEFAULT: '#1a1505',
          container: '#5c4509',
        },
        'on-error': {
          DEFAULT: '#fff7f6',
          container: '#5c1a14',
        },
        // Outline
        outline: {
          DEFAULT: '#727d7b',
          variant: 'rgba(169, 180, 178, 0.2)',
        },
        // AQI Colors
        aqi: {
          good: '#2d8f5a',
          moderate: '#c4941c',
          unhealthy: '#b93a2f',
          hazardous: '#7c1a1a',
        },
      },
      fontFamily: {
        display: ['Manrope', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '800' }],
        'display-md': ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-md': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-sm': ['1.25rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'title-lg': ['1.125rem', { lineHeight: '1.4', fontWeight: '600' }],
        'title-md': ['1rem', { lineHeight: '1.5', fontWeight: '600' }],
        'title-sm': ['1rem', { lineHeight: '1.5', fontWeight: '500' }],
        'body-lg': ['1rem', { lineHeight: '1.6' }],
        'body-md': ['1rem', { lineHeight: '1.6' }],
        'body-sm': ['1rem', { lineHeight: '1.6' }],
        'label-lg': ['0.875rem', { lineHeight: '1.25', fontWeight: '500', letterSpacing: '0.025em' }],
        'label-md': ['0.875rem', { lineHeight: '1.3', fontWeight: '500', letterSpacing: '0.025em' }],
        'label-sm': ['0.875rem', { lineHeight: '1.3', fontWeight: '500', letterSpacing: '0.05em' }],
      },
      borderRadius: {
        'none': '0',
        'sm': '0.5rem',
        'md': '0.75rem',
        'lg': '1rem',
        'xl': '1.5rem',
        'full': '9999px',
      },
      boxShadow: {
        'ambient': '0 12px 32px rgba(26, 33, 31, 0.06)',
        'ambient-lg': '0 20px 48px rgba(26, 33, 31, 0.08)',
        'inner-soft': 'inset 0 2px 4px rgba(26, 33, 31, 0.04)',
      },
      backdropBlur: {
        'glass': '20px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'marquee': 'marquee 20s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
