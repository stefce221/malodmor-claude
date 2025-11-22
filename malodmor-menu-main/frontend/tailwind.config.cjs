/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Custom color palette - elegant restaurant theme
      colors: {
        // Primary brand colors - warm amber/gold tones
        brand: {
          50: '#fefcf7',
          100: '#fdf8eb',
          200: '#f9edcc',
          300: '#f4dead',
          400: '#e9c06d',
          500: '#dda336',
          600: '#c78a25',
          700: '#a66d1e',
          800: '#87561f',
          900: '#6f471d',
          950: '#3f250e',
        },
        // Rich espresso/mahogany browns
        espresso: {
          50: '#faf8f6',
          100: '#f2ece6',
          200: '#e3d7cb',
          300: '#d1bba8',
          400: '#bc9980',
          500: '#ab7f63',
          600: '#9e6e56',
          700: '#845949',
          800: '#6c4a40',
          900: '#593e36',
          950: '#2f1f1b',
        },
        // Cream/ivory for backgrounds
        cream: {
          50: '#fefefe',
          100: '#fdfcfa',
          200: '#faf7f2',
          300: '#f5f0e8',
          400: '#ede4d6',
          500: '#e3d5c3',
          600: '#d4c0a5',
          700: '#c0a580',
          800: '#a38965',
          900: '#846e50',
          950: '#463929',
        },
        // Accent - warm terracotta
        terracotta: {
          50: '#fdf6f4',
          100: '#fceae5',
          200: '#fad9cf',
          300: '#f5bfae',
          400: '#ee9a7f',
          500: '#e37453',
          600: '#cf5837',
          700: '#ad462b',
          800: '#903c29',
          900: '#773627',
          950: '#411911',
        },
        // Deep forest green for contrast
        forest: {
          50: '#f4f8f4',
          100: '#e4efe5',
          200: '#cbdfcc',
          300: '#a4c7a7',
          400: '#76a87b',
          500: '#548a59',
          600: '#416f46',
          700: '#35593a',
          800: '#2d4831',
          900: '#263c2a',
          950: '#122015',
        },
      },
      // Typography
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        body: ['Source Sans Pro', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
        'display-lg': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-md': ['2.75rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'display-sm': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      },
      // Custom spacing
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      // Shadows - elegant and soft
      boxShadow: {
        'soft-xs': '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'soft-sm': '0 2px 4px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'soft': '0 4px 8px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
        'soft-md': '0 6px 16px -2px rgba(0, 0, 0, 0.08), 0 3px 6px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 12px 28px -4px rgba(0, 0, 0, 0.1), 0 4px 12px -2px rgba(0, 0, 0, 0.05)',
        'soft-xl': '0 20px 40px -6px rgba(0, 0, 0, 0.12), 0 8px 20px -4px rgba(0, 0, 0, 0.06)',
        'soft-2xl': '0 32px 64px -8px rgba(0, 0, 0, 0.15), 0 16px 32px -6px rgba(0, 0, 0, 0.08)',
        'inner-soft': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.04)',
        'glow-amber': '0 0 20px rgba(221, 163, 54, 0.3)',
        'glow-terracotta': '0 0 20px rgba(227, 116, 83, 0.25)',
        'card': '0 2px 8px -2px rgba(47, 31, 27, 0.1), 0 6px 20px -4px rgba(47, 31, 27, 0.08)',
        'card-hover': '0 8px 24px -4px rgba(47, 31, 27, 0.15), 0 12px 32px -6px rgba(47, 31, 27, 0.1)',
        'elevated': '0 4px 6px -1px rgba(47, 31, 27, 0.08), 0 10px 20px -2px rgba(47, 31, 27, 0.12)',
      },
      // Border radius
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      // Backdrop blur
      backdropBlur: {
        xs: '2px',
      },
      // Animations
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'fade-in-up': 'fadeInUp 0.5s ease-out',
        'fade-in-down': 'fadeInDown 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'bounce-soft': 'bounceSoft 0.6s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.02)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(221, 163, 54, 0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(221, 163, 54, 0.5)' },
        },
      },
      // Transitions
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
      },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      // Background image
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-gradient': 'linear-gradient(135deg, var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
