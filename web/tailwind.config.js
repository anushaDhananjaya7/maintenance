/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      colors: {
        'rm-blue': '#004ea3',
        'rm-blue-light': '#0090c8',
        'rm-orange': '#d95a1e',
        'rm-bg': '#e8edf2',
        'rm-sidebar': '#1e2d40',
        'rm-text': '#1e293b',
      }
    },
  },
  plugins: [],
}
