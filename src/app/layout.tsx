import { ReactNode } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';
import { AlertProvider } from '../contexts/AlertContext';

export const viewport = {
  themeColor: '#020617',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.rejuyanul-haque-rifat.bro.bd'),
  title: {
    default: 'Rejuyanul Haque Rifat | Electrical, Robotics & Tech Innovator',
    template: '%s | Rejuyanul Haque Rifat',
  },
  description:
    'Electrical, Electronics, Robotics, Mechatronics ও IoT থেকে শুরু করে ইনোভেশন, মডার্ন টেক, ওয়েব টুলস, অ্যাপ, ওয়েবসাইট ও ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা—Rejuyanul Haque Rifat-এর অফিশিয়াল পোর্টফোলিও।',
  icons: {
    icon: [
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  keywords:
    'Rejuyanul Haque Rifat, Electrical Engineer Bogura, Electronics Robotics Bangladesh, Mechatronics IoT Innovator, RoboForce Innovation Hub, BPI Blood Finder, Portfolio',
  authors: [{ name: 'Rejuyanul Haque Rifat' }],
  manifest: '/site.webmanifest',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Rejuyanul Haque Rifat | Electrical, Robotics & Tech Innovator',
    description:
      'Electrical, Electronics, Robotics, Mechatronics ও IoT থেকে মডার্ন টেক সিস্টেম নির্মাণ ও ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা।',
    url: '/',
    siteName: 'Rejuyanul Haque Rifat Portfolio',
    images: [
      {
        url: '/og-cover.png',
        width: 1200,
        height: 630,
        alt: 'Rejuyanul Haque Rifat — Electrical, Robotics & Tech Portfolio',
      },
    ],
    locale: 'bn_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rejuyanul Haque Rifat | Electrical, Robotics & Tech Innovator',
    description:
      'Electrical, Electronics, Robotics, Mechatronics ও IoT থেকে মডার্ন টেক সিস্টেম নির্মাণ ও ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা।',
    images: ['/og-cover.png'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" dir="ltr" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=window.location.pathname;if(p.indexOf('/payment')===0||p.indexOf('/admin')===0){var t=localStorage.getItem('payment_theme')||'light';var h=document.documentElement;if(t==='dark'){h.classList.add('dark');h.classList.remove('light');}else{h.classList.remove('dark');h.classList.add('light');}}}catch(e){}})();`
          }}
        />
        <meta name="google-site-verification" content="ISyCx1WlVgg780N2ixKIof2gfRdD5zyUWHZjkxeG7eM" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/anek-bangla-latin-800.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/anek-bangla-bengali-800.woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Rejuyanul Haque Rifat",
              "url": "https://www.rejuyanul-haque-rifat.bro.bd/",
              "image": "https://www.rejuyanul-haque-rifat.bro.bd/og-cover.png",
              "jobTitle": "Electrical Engineer, Robotics & Tech Innovator",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Bogura",
                "addressCountry": "Bangladesh"
              },
              "alumniOf": "Bogura Polytechnic Institute",
              "sameAs": [
                "https://github.com/rejuyanul-haque-rifat",
                "https://facebook.com/rejuyanul.haque.rifat.r"
              ]
            })
          }}
        />
      </head>
      <body className="bg-slate-50 dark:bg-[#00020a] text-slate-900 dark:text-slate-100 antialiased selection:bg-neon selection:text-white dark:selection:text-black font-sans overflow-x-hidden transition-colors duration-500">
        <AlertProvider>
          {children}
          <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js" strategy="beforeInteractive" />
          <Script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js" strategy="beforeInteractive" />
          <Script src="https://unpkg.com/typed.js@2.0.16/dist/typed.umd.js" strategy="beforeInteractive" />
        </AlertProvider>
      </body>
    </html>
  );
}
