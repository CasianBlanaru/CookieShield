import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { FirebaseProvider } from './components/FirebaseProvider';
import { LanguageProvider } from './components/LanguageProvider';
import { ThemeProvider } from './components/ThemeProvider';
import ErrorBoundary from './components/ErrorBoundary';
import AppPreloader from './components/AppPreloader';
import RouteTransitionProvider from './components/RouteTransitionProvider';

const displayFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const sansFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = process.env.APP_URL || 'https://shield.pixelcoda.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'PixelCoda Shield — 100% BITV & GDPR Consent Studio',
    template: '%s | PixelCoda Shield',
  },
  description:
    'Design, localize, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners with live WCAG contrast verification and Firestore cloud sync.',
  keywords: [
    'Cookie Banner',
    'GDPR',
    'DSGVO',
    'BITV 2.0',
    'WCAG 2.1',
    'Cookie Consent',
    'TDDDG',
    'Casian Blanaru',
    'PixelCoda',
    'PixelCoda Shield',
  ],
  authors: [{ name: 'Casian Blanaru' }],
  creator: 'Casian Blanaru',
  publisher: 'Casian Blanaru · PixelCoda',
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['de_DE', 'fr_FR'],
    url: '/',
    siteName: 'PixelCoda Shield',
    title: 'PixelCoda Shield — 100% BITV & GDPR Consent Studio',
    description:
      'Design, localize, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners with zero-dependency website integration.',
    images: [
      {
        url: '/favicon/web-app-manifest-512x512.png',
        width: 512,
        height: 512,
        alt: 'PixelCoda Shield Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PixelCoda Shield — 100% BITV & GDPR Consent Studio',
    description:
      'Design, localize, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners.',
    images: ['/favicon/web-app-manifest-512x512.png'],
  },
  icons: [
    { rel: 'icon', url: '/favicon/favicon.ico' },
    { rel: 'apple-touch-icon', url: '/favicon/apple-touch-icon.png' },
  ],
};

export const viewport: Viewport = {
  themeColor: '#0f1115',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'PixelCoda Shield',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  description:
    '100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banner studio with multi-user Firestore sync and zero-dependency website exports.',
  author: {
    '@type': 'Person',
    name: 'Casian Blanaru',
  },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'EUR',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="font-sans antialiased bg-[#f5f6f8] text-[#0f1115] dark:bg-[#090b10] dark:text-white selection:bg-[#1d4ed8]/15 selection:text-[#1e40af] dark:selection:bg-[#60a5fa]/25 dark:selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <LanguageProvider>
            <AppPreloader variant="splash" />
            <ErrorBoundary>
              <FirebaseProvider>
                <RouteTransitionProvider>{children}</RouteTransitionProvider>
              </FirebaseProvider>
            </ErrorBoundary>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
