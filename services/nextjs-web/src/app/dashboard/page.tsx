'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [issData, setIssData] = useState<any>(null)
  const [jwstCount, setJwstCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Загрузка основных метрик
    fetch('/api/iss/last')
      .then(r => r.json())
      .then(data => setIssData(data))
      .catch(console.error)

    fetch('/api/jwst/feed?source=jpg&perPage=10')
      .then(r => r.json())
      .then(data => setJwstCount(data.items?.length || 0))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])


  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Загрузка...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="text-center mb-5 slide-in">
        <h1 className="display-3 fw-bold mb-3" style={{ 
          textShadow: '0 0 30px rgba(99, 102, 241, 0.5)',
          letterSpacing: '2px'
        }}>
          🚀 Space Dashboard
        </h1>
        <p className="lead text-white-50 mb-4">
          Исследуйте космос в режиме реального времени
        </p>
      </div>

      {/* Main Stats Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <Link href="/iss" className="text-decoration-none">
            <div className="card hover-lift h-100 fade-in gradient-card" style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(129, 140, 248, 0.1) 100%)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="me-3 float" style={{ fontSize: '3rem' }}>🛰️</div>
                  <div>
                    <h5 className="card-title text-primary mb-1 fw-bold">Международная космическая станция</h5>
                    <p className="text-white-50 small mb-0">МКС в реальном времени</p>
                  </div>
                </div>
                {issData && (
                  <div className="mt-4">
                    <div className="row g-3">
                      <div className="col-6">
                        <div className="stat-card text-center">
                          <div className="small text-white-50 mb-1">Скорость</div>
                          <div className="stat-number" style={{ fontSize: '1.5rem' }}>
                            {issData.payload?.velocity?.toFixed(0)}
                          </div>
                          <div className="small text-white-50">км/ч</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="stat-card text-center">
                          <div className="small text-white-50 mb-1">Высота</div>
                          <div className="stat-number" style={{ fontSize: '1.5rem' }}>
                            {issData.payload?.altitude?.toFixed(0)}
                          </div>
                          <div className="small text-white-50">км</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="mt-4 d-flex justify-content-between align-items-center">
                  <span className="badge bg-primary px-3 py-2">
                    <i className="me-2">📍</i> Карта и графики
                  </span>
                  <span className="text-primary fw-bold">→</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-md-6">
          <Link href="/jwst" className="text-decoration-none">
            <div className="card hover-lift h-100 fade-in gradient-card" style={{ 
              animationDelay: '0.1s',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(52, 211, 153, 0.1) 100%)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="me-3 pulse" style={{ fontSize: '3rem' }}>🔭</div>
                  <div>
                    <h5 className="card-title text-success mb-1 fw-bold">Телескоп Джеймса Уэбба</h5>
                    <p className="text-white-50 small mb-0">Галерея изображений</p>
                  </div>
                </div>
                <div className="text-center my-4 py-3">
                  <div className="stat-number display-1 scale-in" style={{ animationDelay: '0.3s' }}>
                    {jwstCount}
                  </div>
                  <p className="text-white-50 mt-2 mb-0">последних изображений</p>
                </div>
                <div className="mt-4 d-flex justify-content-between align-items-center">
                  <span className="badge bg-success px-3 py-2">
                    <i className="me-2">🖼️</i> Открыть галерею
                  </span>
                  <span className="text-success fw-bold">→</span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Secondary Cards */}
      <div className="row g-4">
        <div className="col-md-6">
          <Link href="/osdr" className="text-decoration-none">
            <div className="card hover-lift h-100 fade-in gradient-card" style={{ 
              animationDelay: '0.3s',
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(34, 211, 238, 0.1) 100%)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="me-3 pulse" style={{ fontSize: '3rem', animationDelay: '0.5s' }}>📊</div>
                  <div>
                    <h5 className="card-title text-info mb-1 fw-bold">NASA OSDR</h5>
                    <p className="text-white-50 small mb-0">Open Science Data Repository</p>
                  </div>
                </div>
                <p className="text-white-50 mb-4">
                  База научных данных NASA с результатами космических исследований и экспериментов
                </p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge bg-info px-3 py-2">
                    <i className="me-2">🔬</i> Просмотреть данные
                  </span>
                  <span className="text-info fw-bold">→</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-md-6">
          <div className="card h-100 fade-in gradient-card" style={{ 
            animationDelay: '0.4s',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(167, 139, 250, 0.1) 100%)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="me-3" style={{ fontSize: '3rem' }}>ℹ️</div>
                <div>
                  <h5 className="card-title text-secondary mb-1 fw-bold">О проекте</h5>
                  <p className="text-white-50 small mb-0">Space Dashboard</p>
                </div>
              </div>
              <p className="text-white-50 mb-3">
                Единая платформа для мониторинга космических данных из различных источников
              </p>
              <ul className="list-unstyled mb-0">
                <li className="mb-2 text-white-50">
                  <span className="text-primary me-2">✓</span>
                  Отслеживание МКС в реальном времени
                </li>
                <li className="mb-2 text-white-50">
                  <span className="text-success me-2">✓</span>
                  Изображения с телескопа JWST
                </li>
                <li className="mb-2 text-white-50">
                  <span className="text-warning me-2">✓</span>
                  Астрономические события и явления
                </li>
                <li className="mb-2 text-white-50">
                  <span className="text-info me-2">✓</span>
                  Научные данные NASA OSDR
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
