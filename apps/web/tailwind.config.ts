import type { Config } from 'tailwindcss'

const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand colours (matches rentaja_ui_student design system)
        'primary': '#066E73', // Teal — primary actions
        'on-primary': '#FFFFFF',
        'teal': '#087E83',
        'charcoal': '#17243D',
        'on-charcoal': '#FFFFFF',
        'coral': '#FF5364',
        'brand-red': '#CE283B', // editorial accents ("Aja", key words)
        'mint': '#C9EBE4', // secondary buttons, positive badges
        'mint-hover': '#A8DDD3',
        'on-mint': '#17243D',
        // Aliases used by existing components
        'secondary': '#087E83',
        'on-secondary': '#FFFFFF',
        'accent': '#C9EBE4',
        'on-accent': '#17243D',
        
        // Surface & Text
        'surface': '#F6F3EE', // Warm page bg
        'on-surface': '#17243D', // Charcoal text
        'surface-elevated': '#FFFFFF', // White cards
        'on-surface-elevated': '#17243D',
        'surface-variant': '#EBE7E0',
        'on-surface-variant': '#47546B',
        
        // Borders & Outlines
        'outline': '#DCE3E8',
        'outline-variant': '#EAECEF',
        
        // Semantic
        'success': '#087E83', // Teal for success
        'warning': '#9A6700', // readable warning text
        'warning-accent': '#F5A623',
        'warning-container': '#FEF3C7',
        'on-warning-container': '#4A2E00',
        'error': '#BA1A1A',
        'on-error': '#FFFFFF',
        'error-container': '#FFDDDA',
        'on-error-container': '#410002',
        'info': '#087E83',
        
        // Legacy (for compatibility)
        'border': '#DCE3E8',
      },
      fontFamily: {
        'display': ['DM Serif Display', 'serif'],
        'sans': ['Inter', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['52px', { lineHeight: '58px', letterSpacing: '-0.5px', fontWeight: '400' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.25px', fontWeight: '400' }],
        'display-md': ['40px', { lineHeight: '46px', letterSpacing: '-0.25px', fontWeight: '400' }],
        'display-md-mobile': ['28px', { lineHeight: '34px', letterSpacing: '-0.2px', fontWeight: '400' }],
        'headline-lg': ['32px', { lineHeight: '38px', letterSpacing: '0px', fontWeight: '400' }],
        'headline-lg-mobile': ['24px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '400' }],
        'headline-sm': ['20px', { lineHeight: '28px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'title-lg': ['18px', { lineHeight: '26px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.3px', fontWeight: '600' }],
        'stat-lg': ['36px', { lineHeight: '40px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'stat-lg-mobile': ['28px', { lineHeight: '32px', letterSpacing: '-0.4px', fontWeight: '800' }],
        'stat-md': ['22px', { lineHeight: '26px', letterSpacing: '-0.3px', fontWeight: '800' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        '2xl': '24px',
        '3xl': '32px',
        '4xl': '48px',
        '5xl': '64px',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '14px',
        'xl': '20px',
        'full': '9999px',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(23, 36, 61, 0.05)',
        'md': '0 4px 6px -1px rgba(23, 36, 61, 0.1)',
        'lg': '0 10px 15px -3px rgba(23, 36, 61, 0.1)',
        'card': '0 4px 20px rgba(23, 36, 61, 0.06)',
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '250ms',
        'surface-exit': '150ms',
      },
    },
  },
  plugins: [],
} satisfies Config

export default config
