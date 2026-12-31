module.exports = {
  content: ['./index.html', './index.tsx', './App.tsx', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'cyber-lime': '#C7E7A2',
        'electric-cyan': '#9BDcff'
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        mono: ['JetBrains Mono', 'IBM Plex Mono', 'monospace']
      }
    }
  },
  plugins: []
};
