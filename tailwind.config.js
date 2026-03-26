/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: "#C05BAE", // Pink/Purple to match dashboard
        secondary: "#E96FFB",
        accent: "#6B3A5A",
        "soft-pink": "#FDE3F3",
        "soft-purple": "#F3E8F5",
        "background-light": "#F8F0F4",
        "background-dark": "#1F1B24",
        "surface-light": "#FAF5F8",
        "surface-dark": "#2D2633",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "serif"],
        body: ["var(--font-jakarta)", "sans-serif"],
      },
      boxShadow: {
        'neumorphic-sm': '5px 5px 10px #d1d9e6, -5px -5px 10px #ffffff',
        'neumorphic-md': '8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff',
        'neumorphic-lg': '12px 12px 24px #d1d9e6, -12px -12px 24px #ffffff',
        'neumorphic-btn': '6px 6px 12px #b0bec5, -6px -6px 12px #ffffff',
        'neumorphic-inset': 'inset 5px 5px 10px #d1d9e6, inset -5px -5px 10px #ffffff',
        'neumorphic-dark-md': '8px 8px 16px #0f172a, -8px -8px 16px #2e3b4e',
        'glow': '0 0 15px rgba(91, 192, 190, 0.5)',
      },
      backgroundImage: {
        'hero-pattern': "url('https://www.transparenttextures.com/patterns/cubes.png')",
      }
    },
  },
  plugins: [],
}