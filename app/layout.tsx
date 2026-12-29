import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Rubik, Russo_One } from 'next/font/google'
import Script from 'next/script'
import { SplashScreen } from '@/components/game/splash-screen'
import { TmaProvider } from '@/components/tma-provider'
import './globals.css'
const rubik = Rubik({ subsets: ['latin', 'cyrillic'], variable: '--font-rubik' })
const russo = Russo_One({ subsets: ['latin', 'cyrillic'], weight: '400', variable: '--font-russo' })
export const metadata: Metadata = {
title: 'Chaos Chess — шахматы с картами хаоса',
description: 'Локальная игра на двоих: классические шахматы, где после 10 полуходов открывается хаос и в бой вступают 31 карта в стиле Clash Royale.',
generator: 'v0.app',
icons: { icon: [ { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' }, { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' }, { url: '/icon.svg', type: 'image/svg+xml' } ], apple: '/apple-icon.png' },
}
export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0b1628' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
return (
<html lang="ru" className={`${rubik.variable} ${russo.variable} bg-background`}>
<body className="antialiased">
<Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
<TmaProvider />
<SplashScreen />
{children}
{process.env.NODE_ENV === 'production' && <Analytics />}
</body>
</html>
)
}
