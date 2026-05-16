import type { Metadata, Viewport } from 'next'

import './globals.css'

export const metadata: Metadata = {
  title: 'AquaCondo – Insight | Residencial Las Palmas',
  description: 'Sistema de monitoreo y facturación de agua — Condominio Residencial Las Palmas',
}

export const viewport: Viewport = {
  themeColor: '#0a0f1a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
