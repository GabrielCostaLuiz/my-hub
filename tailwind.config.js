/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,tsx}',
    './features/**/*.{js,ts,tsx}',
    './core/**/*.{js,ts,tsx}',
  ],

  presets: [require('nativewind/preset')],

  theme: {
    extend: {
      colors: {
        // Backgrounds
        'bg-primary': '#FFFFFF',
        'bg-secondary': '#F5F5F3',
        'bg-tertiary': '#EBEBEA',

        // Text
        'text-primary': '#1A1A18',
        'text-secondary': '#6B6B66',
        'text-tertiary': '#9B9B96',

        // Brand
        accent: '#1A1A18',
        'accent-soft': '#EBEBEA',

        // Modules
        diet: '#2D7D52',
        'diet-bg': '#EAF3DE',
        shop: '#0F6E56',
        'shop-bg': '#E1F5EE',
        bills: '#854F0B',
        'bills-bg': '#FAEEDA',
        workout: '#533AB7',
        'workout-bg': '#EEEDFE',

        // Semantic
        success: '#2D7D52',
        'success-bg': '#EAF3DE',
        warning: '#BA7517',
        'warning-bg': '#FAEEDA',
        danger: '#A32D2D',
        'danger-bg': '#FCEBEB',
        info: '#185FA5',
        'info-bg': '#E6F1FB',

        // Surface (Material-inspired)
        surface: '#F9F9FF',
        'surface-dim': '#D3DAEF',
        'surface-container': '#E9EDFF',
        'surface-container-low': '#F1F3FF',
        'surface-container-high': '#E1E8FD',
        'surface-container-highest': '#DCE2F7',
        'inverse-surface': '#293040',

        // Stock
        'stock-ok': '#2D7D52',
        'stock-medium': '#BA7517',
        'stock-low': '#E24B4A',
        'stock-empty': '#A32D2D',

        // Border
        border: 'rgba(0,0,0,0.08)',
        'border-medium': 'rgba(0,0,0,0.15)',
      },

      fontFamily: {
        sans: ['Inter'],
      },

      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
    },
  },

  plugins: [],
};
