import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Analytics } from '../components/Analytics';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { site } from '../content/site';
import { withBasePath } from '../lib/base-path';
import { THEME_SCRIPT } from '../lib/theme-script';
import '../styles/tokens.css';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.metadata.title,
  description: site.metadata.description,
  // Setting icons replaces the app/icon.svg file convention, so both are
  // listed here, with the base path that the convention would have added.
  icons: {
    icon: {
      url: withBasePath('/icon.svg'),
      type: 'image/svg+xml',
      sizes: 'any',
    },
    apple: withBasePath('/apple-icon.png'),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head script adds classes to <html> before hydration.
    // data-scroll-behavior tells Next to turn smooth scrolling off during
    // route changes, so only in-page jumps scroll smoothly.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Analytics
          measurementId={site.analytics.measurementId}
          hosts={site.analytics.hosts}
          enabled={process.env.NODE_ENV === 'production'}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {site.skipLink}
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
