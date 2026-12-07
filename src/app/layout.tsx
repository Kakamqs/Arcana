import type { Metadata, Viewport } from 'next';
import { Cinzel, Inter } from 'next/font/google';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { PwaProvider } from '@/components/pwa/PwaProvider';
import { FeedbackProvider } from '@/components/ui/feedback-provider';
import { ThemeProvider } from '@/components/ui/theme-provider';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-cinzel',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ARCANA — Oráculo da Lua',
  description:
    'Cartomancia digital 100% local-first e privada em preto e azul com o Tarot Rider-Waite-Smith (78 cartas), sem login.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ARCANA',
  },
  icons: {
    shortcut: '/favicon.ico',
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#090B10',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${inter.variable}`}>
      <body>
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <FeedbackProvider>
              <PwaProvider>
                <AppShell>{children}</AppShell>
              </PwaProvider>
            </FeedbackProvider>
          </ThemeProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
