import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'react-hot-toast'
import Script from 'next/script'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { PopupBanner } from '@/components/PopupBanner'
import { Providers } from '@/components/Providers'
import { SITE } from '@/lib/constants'
import { getActiveProducts, toLinks } from '@/lib/products'
import './globals.css'

// Brand wordmark only (the CRUISER logo).
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

// Body, headings and UI: a clean, modern sans that reads naturally in Bahasa Indonesia.
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#FBF8F3',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    'cruiser parfum',
    'parfum mewah',
    'extrait de parfum',
    'luxury perfume indonesia',
    'eternity parfum',
    'noctis parfum',
    'liberea parfum',
    'cruiser official',
  ],
  authors: [{ name: 'CRUISER', url: SITE.url }],
  creator: 'CRUISER',
  publisher: 'CRUISER',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: `${SITE.name} — ${SITE.tagline}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ['/og-image.jpg'],
    creator: '@cruiserofficial',
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export const revalidate = 60

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const productLinks = toLinks(await getActiveProducts())

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${playfair.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen bg-obsidian text-cream font-sans antialiased">
        <Providers>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light">
          <Navbar products={productLinks} />
          <main>{children}</main>
          <Footer products={productLinks} />
          <CartDrawer />
          <PopupBanner />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#15120E',
                color: '#FBF8F3',
                border: '1px solid rgba(201,168,76,0.35)',
                borderRadius: '999px',
                padding: '10px 18px',
                fontFamily: 'var(--font-jakarta)',
                fontSize: '13px',
              },
            }}
          />
        </ThemeProvider>
        </Providers>
        <Script id="chaport-live-chat" strategy="afterInteractive">
          {`
            (function(w,d,v3){
              w.chaportConfig = { appId: '6a3575a19cf653e38146f3d8' };
              if(w.chaport)return;v3=w.chaport={};v3._q=[];v3._l={};
              v3.q=function(){v3._q.push(arguments)};
              v3.on=function(e,fn){if(!v3._l[e])v3._l[e]=[];v3._l[e].push(fn)};
              var s=d.createElement('script');s.type='text/javascript';s.async=true;
              s.src='https://app.chaport.com/javascripts/insert.js';
              var ss=d.getElementsByTagName('script')[0];ss.parentNode.insertBefore(s,ss)
            })(window, document);
          `}
        </Script>
      </body>
    </html>
  )
}
