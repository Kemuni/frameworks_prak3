'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [issData, setIssData] = useState<any>(null)
  const [jwstCount, setJwstCount] = useState(0)
  const [astroCount, setAstroCount] = useState(0)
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

    fetch('/api/astro/events?lat=55.7558&lon=37.6176&days=7')
      .then(r => r.json())
      .then(data => {
        const events = collectEvents(data)
        setAstroCount(events.length)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const collectEvents = (data: any): any[] => {
    const result: any[] = []
    if (!data || !data.data || !data.data.table) return result
    const { rows } = data.data.table
    if (!rows) return result
    for (const row of rows) {
      if (row.cells) {
        for (const cell of row.cells) {
          if (cell.events) {
            for (const evt of cell.events) {
              result.push(evt)
            }
          }
        }
      }
    }
    return result
  }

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
    <div className="container py-4">
      <h1 className="mb-4 slide-in">🚀 Space Dashboard</h1>
      
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <Link href="/iss" className="text-decoration-none">
            <div className="card shadow-sm hover-lift h-100 fade-in">
              <div className="card-body">
                <h5 className="card-title text-primary">🛰️ МКС</h5>
                <p className="card-text">Международная космическая станция</p>
                {issData && (
                  <div className="mt-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Скорость:</span>
                      <strong>{issData.payload?.velocity?.toFixed(2)} км/ч</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Высота:</span>
                      <strong>{issData.payload?.altitude?.toFixed(2)} км</strong>
                    </div>
                  </div>
                )}
                <div className="mt-3">
                  <span className="badge bg-primary">Карта и графики →</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-md-4">
          <Link href="/jwst" className="text-decoration-none">
            <div className="card shadow-sm hover-lift h-100 fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="card-body">
                <h5 className="card-title text-success">🔭 JWST</h5>
                <p className="card-text">Телескоп Джеймса Уэбба</p>
                <div className="mt-3">
                  <h2 className="display-4 text-success">{jwstCount}</h2>
                  <p className="text-muted mb-0">последних изображений</p>
                </div>
                <div className="mt-3">
                  <span className="badge bg-success">Галерея →</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-md-4">
          <Link href="/astronomy" className="text-decoration-none">
            <div className="card shadow-sm hover-lift h-100 fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="card-body">
                <h5 className="card-title text-warning">🌙 Астрономия</h5>
                <p className="card-text">Астрономические события</p>
                <div className="mt-3">
                  <h2 className="display-4 text-warning">{astroCount}</h2>
                  <p className="text-muted mb-0">событий на неделю</p>
                </div>
                <div className="mt-3">
                  <span className="badge bg-warning text-dark">События →</span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <Link href="/osdr" className="text-decoration-none">
            <div className="card shadow-sm hover-lift h-100 fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="card-body">
                <h5 className="card-title text-info">📊 NASA OSDR</h5>
                <p className="card-text">Open Science Data Repository</p>
                <p className="text-muted">База научных данных NASA с результатами исследований</p>
                <div className="mt-3">
                  <span className="badge bg-info">Данные →</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="card-body">
              <h5 className="card-title">ℹ️ О проекте</h5>
              <p className="card-text">
                Space Dashboard объединяет данные о космосе из различных источников:
              </p>
              <ul className="list-unstyled">
                <li>✅ Отслеживание МКС в реальном времени</li>
                <li>✅ Изображения с телескопа JWST</li>
                <li>✅ Астрономические события</li>
                <li>✅ Научные данные NASA</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
