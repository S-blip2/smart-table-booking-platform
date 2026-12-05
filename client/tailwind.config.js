/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        eggplant: {
          50: '#FAF6F8',
          100: '#F4ECF1',
          200: '#E8D8E3',
          300: '#D5BACD',
          400: '#BA94B1',
          500: '#9E7494',
          600: '#825677',
          700: '#6C4663',
          800: '#614051', // Exact Eggplant: #614051 (RGB: 97, 64, 81)
          900: '#4D2F40',
          950: '#321B28',
        },
        beige: {
          50: '#FAF7F3',
          100: '#F2EBE2', // Exact White Beige: #F2EBE2 (RGB: 242, 235, 226)
          200: '#E6DBCF',
          300: '#D6C4B2',
          400: '#C2AA93',
          500: '#A98F76',
          600: '#8C725C',
          700: '#6E5745',
        },
        champagne: {
          100: '#FDF7E7',
          200: '#F8ECC8',
          300: '#EED99E',
          400: '#E0C171',
          500: '#C9A348',
        },
        // Alias brand to eggplant
        brand: {
          50: '#FAF6F8',
          100: '#F4ECF1',
          500: '#825677',
          600: '#614051',
          700: '#4D2F40',
          800: '#321B28',
        }
      }
    },
  },
  plugins: [],
}
