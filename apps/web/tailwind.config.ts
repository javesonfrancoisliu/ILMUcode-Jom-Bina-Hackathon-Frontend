import type { Config } from 'tailwindcss'

const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand colours
        'brand': {
          'navy': '#173B65',
          'blue': '#3478C8',
          'teal': '#168F83',
          'amber': '#F2B544',
        },
        // Background colours
        'bg': {
          'main': '#F5F7FA',
          'pale-blue': '#EAF2FC',
          'soft-teal': '#E5F5F2',
          'warm-cream': '#FFF7E8',
        },
        // Text colours
        'text': {
          'primary': '#172B43',
          'secondary': '#64748B',
          'muted': '#94A3B8',
        },
        // Semantic colours
        'semantic': {
          'success': '#16845B',
          'warning': '#B7791F',
          'error': '#D64545',
          'info': '#2563EB',
        },
        // Border
        'border': '#E2E8F0',
      },
      fontFamily: {
        'display': ['Manrope', 'sans-serif'],
        'sans': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'display': ['32px', { lineHeight: '1.2' }],
        'h1': ['28px', { lineHeight: '1.2' }],
        'h2': ['24px', { lineHeight: '1.2' }],
        'h3': ['18px', { lineHeight: '1.2' }],
        'h4': ['16px', { lineHeight: '1.2' }],
        'body': ['16px', { lineHeight: '1.5' }],
        'body-sm': ['14px', { lineHeight: '1.5' }],
        'caption': ['12px', { lineHeight: '1.4' }],
        'label': ['14px', { lineHeight: '1.4', fontWeight: '500' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
      },
      borderRadius: {
        'sm': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '16px',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(23, 59, 101, 0.05)',
        'md': '0 4px 6px -1px rgba(23, 59, 101, 0.1)',
        'lg': '0 10px 15px -3px rgba(23, 59, 101, 0.1)',
      },
    },
  },
  plugins: [],
} satisfies Config

export default config
