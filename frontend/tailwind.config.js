/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: { DEFAULT: '#0B5BD3', light: '#1E9BFF', dark: '#0A3A9E' },
          navy: '#0F1F5C',
          orange: { DEFAULT: '#FF8A00', light: '#FFC107' },
          pink: '#E8287A',
          purple: '#8E3FB8',
          green: '#3FA535',
          teal: '#14919B',
          mist: '#F5F7FD',
        },
      },
      fontFamily: {
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-warm': 'linear-gradient(135deg,#FFC107 0%,#FF8A00 38%,#E8287A 72%,#8E3FB8 100%)',
        'brand-cool': 'linear-gradient(135deg,#1E9BFF 0%,#0B5BD3 55%,#0A3A9E 100%)',
      },
      boxShadow: {
        soft: '0 12px 32px -14px rgba(15,31,92,0.28)',
        glow: '0 14px 30px -10px rgba(232,40,122,0.45)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        'fade-up': 'fadeUp .6s ease-out both',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};