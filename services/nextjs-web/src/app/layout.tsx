import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import Link from 'next/link'
import BootstrapClient from '@/components/BootstrapClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Space Dashboard',
  description: 'МКС и космические данные',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru">
      <body>
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm fade-in">
          <div className="container-fluid">
            <Link href="/" className="navbar-brand fw-bold">
              🚀 Space Dashboard
            </Link>
            <button 
              className="navbar-toggler" 
              type="button" 
              data-bs-toggle="collapse" 
              data-bs-target="#navbarNav"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <div className="navbar-nav ms-auto">
                <Link href="/dashboard" className="nav-link">Главная</Link>
                <Link href="/iss" className="nav-link">МКС</Link>
                <Link href="/jwst" className="nav-link">JWST</Link>
                <Link href="/astronomy" className="nav-link">Астрономия</Link>
                <Link href="/osdr" className="nav-link">OSDR</Link>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <BootstrapClient />
      </body>
    </html>
  )
}
