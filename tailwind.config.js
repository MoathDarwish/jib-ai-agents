/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'black-950': '#0a0a0a',
        'black-400': '#737373',
      },
      animation: {
        'floating-animation': 'floating 3s ease-in-out infinite',
        'start-call-button-animation': 'startCallButton 4s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'shine': 'shine 14s linear infinite',
      },
      keyframes: {
        floating: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        startCallButton: {
          '0%, 100%': {
            backgroundPosition: '0% 50%',
            boxShadow: '0 0 45px var(--start-call-button-shadow-color-from, rgba(151,222,0,0.7))'
          },
          '50%': {
            backgroundPosition: '100% 50%',
            boxShadow: '0 0 45px var(--start-call-button-shadow-color-to, rgba(151,222,0,0.3))'
          },
        },
        shine: {
          '0%': { backgroundPosition: '0% 0%' },
          '50%': { backgroundPosition: '100% 100%' },
          '100%': { backgroundPosition: '0% 0%' },
        },
      },
    },
  },
  plugins: [],
}
