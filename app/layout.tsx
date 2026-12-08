import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'

export const metadata: Metadata = {
  title: 'KickoffIST — India\'s Football & Racing Hub',
  description: 'Live EPL scores, fixtures, standings and Indian horse racing results — all in Indian Standard Time.',
  keywords: 'EPL, Premier League, football India, IST, horse racing India, Mumbai races',
  openGraph: {
    title: 'KickoffIST',
    description: 'India\'s home for Premier League & horse racing',
    url: 'https://kickoffist.com',
    siteName: 'KickoffIST',
    locale: 'en_IN',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#0D1B2A] text-white min-h-screen antialiased">
        <Header />
        <main className="pb-20 md:pb-0">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  )
}
