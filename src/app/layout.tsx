import { ReactNode } from 'react';
import './globals.css';
import Script from 'next/script';
import { AlertProvider } from '../contexts/AlertContext';

export const viewport = {
  themeColor: '#020617',
};

export const metadata = {
  title: 'Rejuyanul Haque Rifat | Full-Stack Developer & IoT Innovator',
  description: 'Portfolio of Rejuyanul Haque Rifat, a Full-Stack Developer and IoT Innovator based in Bogura, Bangladesh, specializing in Embedded Systems, PWA, and Smart Automation.',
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
  keywords: 'Rejuyanul Haque Rifat, Web Developer Bogura, Full-Stack Developer Bangladesh, IoT Innovator, Embedded Systems, Robotics, PWA, Portfolio',
  authors: [{ name: 'Rejuyanul Haque Rifat' }],
  manifest: '/site.webmanifest',
  alternates: {
    canonical: 'https://www.rejuyanul-haque-rifat.bro.bd/',
  },
  openGraph: {
    title: 'Rejuyanul Haque Rifat | Full-Stack Developer & IoT Innovator',
    description: 'Portfolio of Rejuyanul Haque Rifat, a Full-Stack Developer and IoT Innovator based in Bogura, Bangladesh, specializing in Embedded Systems, PWA, and Smart Automation.',
    url: 'https://www.rejuyanul-haque-rifat.bro.bd/',
    siteName: 'Rejuyanul Haque Rifat Portfolio',
    images: [
      {
        url: 'https://www.rejuyanul-haque-rifat.bro.bd/rifat.jpg',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'bn_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rejuyanul Haque Rifat | Full-Stack Developer & IoT Innovator',
    description: 'Portfolio of Rejuyanul Haque Rifat, a Full-Stack Developer and IoT Innovator based in Bogura, Bangladesh, specializing in Embedded Systems, PWA, and Smart Automation.',
    images: ['https://www.rejuyanul-haque-rifat.bro.bd/rifat.jpg'],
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Rejuyanul Haque Rifat",
              "url": "https://www.rejuyanul-haque-rifat.bro.bd/",
              "image": "https://www.rejuyanul-haque-rifat.bro.bd/rifat.jpg",
              "jobTitle": "Full-Stack Developer & IoT Innovator",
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
