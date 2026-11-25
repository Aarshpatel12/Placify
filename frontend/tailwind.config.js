/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0B0C10',
        'dark-surface': '#1F2833',
        'dark-border': '#2d3748',
        'neon-blue': '#45A29E',
        'neon-cyan': '#66FCF1',
        'neon-purple': '#B388FF',
        'neon-pink': '#FF4081',
      },
      boxShadow: {
        'neon-blue': '0 0 10px rgba(69, 162, 158, 0.5)',
        'neon-cyan': '0 0 10px rgba(102, 252, 241, 0.5)',
        'neon-purple': '0 0 10px rgba(179, 136, 255, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
