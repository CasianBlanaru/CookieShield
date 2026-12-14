import './globals.css';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import type { Metadata, Viewport } from 'next';
import { FirebaseProvider } from './components/FirebaseProvider';
import ErrorBoundary from './components/ErrorBoundary';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = process.env.APP_URL || 'https://cookieshield.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'CookieShield — 100% BITV & DSGVO Consent Studio',
    template: '%s | CookieShield',
  },
  description:
    'Design, translate, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners with live WCAG contrast verification and Firestore cloud sync.',
  keywords: [
    'Cookie Banner',
    'DSGVO',
    'GDPR',
    'BITV 2.0',
    'WCAG 2.1',
    'Cookie Consent',
    'TDDDG',
    'Casian Blanaru',
    'CookieShield',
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
    locale: 'de_DE',
    alternateLocale: ['en_US', 'fr_FR'],
    url: '/',
    siteName: 'CookieShield',
    title: 'CookieShield — 100% BITV & DSGVO Consent Studio',
    description:
      'Design, translate, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners with zero-dependency website integration.',
    images: [
      {
        url: '/favicon/web-app-manifest-512x512.png',
        width: 512,
        height: 512,
        alt: 'CookieShield Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CookieShield — 100% BITV & DSGVO Consent Studio',
    description:
      'Design, translate, and export 100% BITV 2.0 and GDPR/DSGVO compliant cookie consent banners.',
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
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CookieShield',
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
      lang="de"
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-[#f5f6f8] text-[#0f1115] selection:bg-[#1d4ed8]/15 selection:text-[#1e40af]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
