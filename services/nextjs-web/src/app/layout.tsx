import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import type { Metadata } from 'next'
import BootstrapClient from '@/components/BootstrapClient'

export const metadata: Metadata = {
  title: 'Space Dashboard - Next.js',
  description: 'Dashboard космических данных на Next.js + Bootstrap',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>
        <nav className="navbar navbar-expand-lg bg-body-tertiary mb-3">
          <div className="container">
            <a className="navbar-brand" href="/dashboard">Dashboard</a>
            <div className="navbar-nav">
              <a className="nav-link" href="/dashboard">ISS</a>
              <a className="nav-link" href="/osdr">OSDR</a>
            </div>
          </div>
        </nav>
        {children}
        <BootstrapClient />
      </body>
    </html>
  )
}
