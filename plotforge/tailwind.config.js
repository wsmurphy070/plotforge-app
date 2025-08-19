/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#1a365d',
        silver: '#e2e8f0',
        pulseBlue: '#3b82f6',
        pulseGreen: '#10b981',
        pulseYellow: '#f59e0b',
        pulseRed: '#ef4444',
      },
      boxShadow: {
        premium: '0 10px 30px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
}

