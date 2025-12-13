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
        <nav className="navbar navbar-expand-lg navbar-dark sticky-top">
          <div className="container-fluid px-4">
            <Link href="/dashboard" className="navbar-brand">
              <span style={{ fontSize: '1.5rem' }}>🚀</span>
              <span className="ms-2">Space Dashboard</span>
            </Link>
            <button 
              className="navbar-toggler border-0" 
              type="button" 
              data-bs-toggle="collapse" 
              data-bs-target="#navbarNav"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <div className="navbar-nav ms-auto gap-2">
                <Link href="/dashboard" className="nav-link px-3">
                  <span className="me-1">🏠</span> Главная
                </Link>
                <Link href="/iss" className="nav-link px-3">
                  <span className="me-1">🛰️</span> МКС
                </Link>
                <Link href="/jwst" className="nav-link px-3">
                  <span className="me-1">🔭</span> JWST
                </Link>
                <Link href="/osdr" className="nav-link px-3">
                  <span className="me-1">📊</span> OSDR
                </Link>
                <Link href="/pascal" className="nav-link px-3">
                  <span className="me-1">📜</span> Pascal
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="min-vh-100">{children}</main>
        <footer className="py-4 mt-5" style={{
          background: 'rgba(15, 23, 42, 0.9)',
          borderTop: '1px solid rgba(139, 92, 246, 0.2)'
        }}>
          <div className="container text-center">
            <p className="text-white-50 mb-0">
              <span className="me-2">🚀</span>
              Space Dashboard © 2024
              <span className="mx-2">·</span>
              Исследуйте космос в режиме реального времени
            </p>
          </div>
        </footer>
        <BootstrapClient />
      </body>
    </html>
  )
}
