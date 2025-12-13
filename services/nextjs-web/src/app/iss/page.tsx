'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import TableFilter from '@/components/TableFilter'

const DashboardMap = dynamic(() => import('@/components/DashboardMap'), { ssr: false })
const DashboardCharts = dynamic(() => import('@/components/DashboardCharts'), { ssr: false })

export default function ISSPage() {
  const [issData, setIssData] = useState<any>(null)
  const [trendData, setTrendData] = useState<any[]>([])
  const [filteredData, setFilteredData] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/iss/last')
      .then(r => r.json())
      .then(data => setIssData(data))
      .catch(console.error)

    // Загружаем данные и накапливаем историю
    const historicalPoints: any[] = []
    
    const loadTrend = () => {
      fetch('/api/iss/trend?limit=100')
        .then(r => r.json())
        .then(data => {
          console.log('ISS page trend data:', data)
          
          // Rust API возвращает одиночный объект движения
          if (data && data.movement) {
            // Создаем запись для таблицы
            const point = {
              at: data.to_time,
              velocity: data.velocity_kmh,
              altitude: 400, // МКС примерно на этой высоте
              lat: data.to_lat,
              lon: data.to_lon,
              delta_km: data.delta_km,
              dt_sec: data.dt_sec
            }
            
            historicalPoints.unshift(point) // Добавляем в начало
            
            // Ограничиваем размер
            if (historicalPoints.length > 100) {
              historicalPoints.pop()
            }
            
            console.log('Setting', historicalPoints.length, 'points to table')
            setTrendData([...historicalPoints])
            setFilteredData([...historicalPoints])
          }
        })
        .catch(console.error)
    }
    
    loadTrend()
    const interval = setInterval(loadTrend, 15000) // Обновляем каждые 15 секунд
    
    return () => clearInterval(interval)
  }, [])

  const handleSort = (column: string, direction: 'asc' | 'desc') => {
    const sorted = [...filteredData].sort((a, b) => {
      const aVal = a[column]
      const bVal = b[column]
      if (direction === 'asc') {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setFilteredData(sorted)
  }

  const handleSearch = (query: string) => {
    if (!query) {
      setFilteredData(trendData)
      return
    }
    const filtered = trendData.filter(item => 
      JSON.stringify(item).toLowerCase().includes(query.toLowerCase())
    )
    setFilteredData(filtered)
  }

  const columns = [
    { key: 'at', label: 'Время' },
    { key: 'velocity', label: 'Скорость' },
    { key: 'altitude', label: 'Высота' },
    { key: 'lat', label: 'Широта' },
    { key: 'lon', label: 'Долгота' }
  ]

  return (
    <div className="container py-5">
      {/* Page Header */}
      <div className="page-header slide-in">
        <h2 className="display-4 mb-2">
          <span className="float me-3" style={{ fontSize: '3rem' }}>🛰️</span>
          Международная космическая станция
        </h2>
        <p className="lead text-white-50">
          Отслеживание МКС в режиме реального времени
        </p>
      </div>

      {/* Stats Cards */}
      {issData && (
        <div className="row mb-4 g-4">
          <div className="col-md-6">
            <div className="card hover-lift gradient-card fade-in">
              <div className="card-body p-4 text-center">
                <div className="mb-2">
                  <span style={{ fontSize: '2.5rem' }}>⚡</span>
                </div>
                <h5 className="card-title text-primary mb-3">Скорость</h5>
                <div className="stat-number display-3">
                  {issData.payload?.velocity?.toFixed(0) || '—'}
                </div>
                <p className="text-white-50 mt-2 mb-0">километров в час</p>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card hover-lift gradient-card fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="card-body p-4 text-center">
                <div className="mb-2">
                  <span style={{ fontSize: '2.5rem' }}>📏</span>
                </div>
                <h5 className="card-title text-success mb-3">Высота орбиты</h5>
                <div className="stat-number display-3">
                  {issData.payload?.altitude?.toFixed(0) || '—'}
                </div>
                <p className="text-white-50 mt-2 mb-0">километров</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Map Card */}
      <div className="card hover-lift mb-4 fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center mb-3">
            <span className="me-3" style={{ fontSize: '2rem' }}>🗺️</span>
            <div>
              <h5 className="card-title mb-0">Карта положения МКС</h5>
              <p className="text-white-50 small mb-0">Текущее местоположение и траектория</p>
            </div>
          </div>
          <DashboardMap issData={issData} />
        </div>
      </div>

      {/* Charts Card */}
      <div className="card hover-lift mb-4 fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center mb-3">
            <span className="me-3" style={{ fontSize: '2rem' }}>📊</span>
            <div>
              <h5 className="card-title mb-0">Графики телеметрии</h5>
              <p className="text-white-50 small mb-0">Динамика скорости и высоты</p>
            </div>
          </div>
          <div className="row">
            <DashboardCharts />
          </div>
        </div>
      </div>

      {/* History Table Card */}
      <div className="card hover-lift fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center mb-4">
            <span className="me-3" style={{ fontSize: '2rem' }}>📜</span>
            <div>
              <h5 className="card-title mb-0">История траектории</h5>
              <p className="text-white-50 small mb-0">Записи перемещений МКС</p>
            </div>
          </div>
          
          <TableFilter 
            columns={columns}
            onSort={handleSort}
            onSearch={handleSearch}
          />

          <div className="table-responsive">
            <table className="table table-hover table-striped">
              <thead>
                <tr>
                  <th>Время</th>
                  <th>Скорость (км/ч)</th>
                  <th>Высота (км)</th>
                  <th>Широта</th>
                  <th>Долгота</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.slice(0, 50).map((point, idx) => (
                  <tr key={idx} className="fade-in" style={{ animationDelay: `${idx * 0.01}s` }}>
                    <td>{new Date(point.at).toLocaleString('ru-RU')}</td>
                    <td>{point.velocity?.toFixed(2)}</td>
                    <td>{point.altitude?.toFixed(2)}</td>
                    <td>{point.lat?.toFixed(4)}</td>
                    <td>{point.lon?.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-muted mt-2">
            Показано {filteredData.slice(0, 50).length} из {filteredData.length} записей
          </p>
        </div>
      </div>
    </div>
  )
}
