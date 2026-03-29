/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cargo: {
          red: '#E60000',
          muted: '#64748b',
          surface: '#f1f5f9',
          ink: '#0f172a',
          border: '#e2e8f0',
          white: '#ffffff',
          slateBg: '#f1f5f9',
        },
      },
    },
  },
  plugins: [],
};
