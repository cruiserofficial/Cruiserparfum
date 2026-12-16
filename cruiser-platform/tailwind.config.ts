import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Theme colors are CSS variables (see globals.css): light by default,
        // dark inside any element with the `dark-section` class.
        gold: {
          DEFAULT: 'rgb(var(--c-gold) / <alpha-value>)',
          light: 'rgb(var(--c-gold-light) / <alpha-value>)',
          dim: 'rgb(var(--c-gold) / 0.25)',
          glow: 'rgb(var(--c-gold) / 0.12)',
        },
        // "cream" = main text/ink color, "obsidian" = surfaces.
        cream: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          dim: 'rgb(var(--c-ink) / 0.65)',
          faint: 'rgb(var(--c-ink) / 0.25)',
        },
        obsidian: {
          DEFAULT: 'rgb(var(--c-surface) / <alpha-value>)',
          '2': 'rgb(var(--c-surface-2) / <alpha-value>)',
          '3': 'rgb(var(--c-surface-3) / <alpha-value>)',
          '4': 'rgb(var(--c-surface-4) / <alpha-value>)',
        },
        // Fixed colors that never flip with the theme.
        ink: '#15120E',
        ivory: '#FBF8F3',
        eternity: '#8B9E6A',
        noctis: '#7A1A45',
        liberea: '#1A5F8A',
      },
      boxShadow: {
        card: '0 1px 2px rgba(21,18,14,0.04), 0 8px 24px -12px rgba(21,18,14,0.12)',
        'card-hover': '0 2px 4px rgba(21,18,14,0.05), 0 24px 48px -20px rgba(21,18,14,0.25)',
      },
      fontFamily: {
        // Brand wordmark (CRUISER logo) keeps the classic serif
        logo: ['var(--font-playfair)', 'Georgia', 'serif'],
        // Everything else uses one natural, modern sans
        display: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'gold-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,168,76,0)' },
          '50%': { boxShadow: '0 0 20px 4px rgba(201,168,76,0.3)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      animation: {
        marquee: 'marquee 35s linear infinite',
        'fade-in': 'fade-in 0.8s ease-out both',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        shimmer: 'shimmer 2s linear infinite',
        'fade-up': 'fade-up 0.6s ease-out',
        'gold-pulse': 'gold-pulse 2s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
      },
      backgroundImage: {
        'gold-gradient':
          'linear-gradient(135deg, #C9A84C 0%, #E8C96A 50%, #C9A84C 100%)',
        'dark-gradient':
          'linear-gradient(180deg, #080808 0%, #0e0e0e 100%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
