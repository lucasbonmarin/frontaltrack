import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FrontalTrack — Suivi télétravail frontaliers France-Suisse',
  description: 'Conformité AFC simplifiée. Suivez les jours de télétravail de vos frontaliers français et exportez automatiquement le rapport pour l\'AFC.',
  keywords: ['frontaliers', 'télétravail', 'AFC', 'suisse', 'france', 'conformité', 'CDI 2026'],
  openGraph: {
    title: 'FrontalTrack — Suivi télétravail frontaliers',
    description: 'Conformité AFC automatique pour vos employés frontaliers français',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`${geist.className} antialiased bg-gray-50`}>
        {children}
      </body>
    </html>
  )
}
