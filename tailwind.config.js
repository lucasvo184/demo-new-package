/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '500',
        bold: '500',
        extrabold: '500',
      },
      colors: {
        primary: '#1D9E75',
        'on-tertiary-fixed': '#410003',
        'on-tertiary': '#ffffff',
        surface: '#ffffff',
        secondary: '#3e6655',
        'on-secondary-fixed': '#002115',
        'primary-fixed-dim': '#68dbae',
        'on-primary': '#ffffff',
        'surface-tint': '#006c4e',
        'secondary-fixed': '#c0ecd6',
        'on-primary-fixed-variant': '#00513a',
        tertiary: '#993f3a',
        'surface-dim': '#c0dfee',
        'inverse-primary': '#68dbae',
        outline: '#D1D1CF',
        'on-secondary-fixed-variant': '#264e3e',
        'on-background': '#001f2a',
        'surface-container-high': '#E1F5EE',
        'on-surface-variant': '#5F5E5A',
        'tertiary-container': '#b85751',
        'secondary-fixed-dim': '#a5d0ba',
        'inverse-on-surface': '#e0f4ff',
        'surface-container-lowest': '#ffffff',
        'on-error': '#ffffff',
        'tertiary-fixed': '#ffdad6',
        'on-primary-fixed': '#002115',
        'surface-container': '#d9f2ff',
        'surface-container-highest': '#E1F5EE',
        'on-secondary-container': '#426b59',
        'surface-bright': '#ffffff',
        'primary-fixed': '#86f8c9',
        'on-tertiary-container': '#fffbff',
        'primary-container': '#008560',
        'tertiary-fixed-dim': '#ffb3ad',
        'surface-container-low': '#F9F9F8',
        'on-error-container': '#93000a',
        'secondary-container': '#bdead3',
        error: '#ba1a1a',
        'surface-variant': '#c9e7f7',
        'inverse-surface': '#163440',
        'outline-variant': '#E5E5E3',
        'on-secondary': '#ffffff',
        background: '#ffffff',
        'on-surface': '#001f2a',
        'on-primary-container': '#f5fff7',
        'on-tertiary-fixed-variant': '#7e2a27',
        'surface-container-highest': '#E1F5EE',
      },
      fontFamily: {
        headline: ['Inter'],
        body: ['Inter'],
        label: ['Inter']
      },
      borderRadius: {
        DEFAULT: '0.125rem',
        lg: '0.25rem',
        xl: '0.5rem',
        full: '0.75rem'
      }
    }
  }
};

