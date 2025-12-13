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
    <div className="container py-3">
      <h2 className="mb-3 slide-in">МКС - Международная космическая станция</h2>

      {issData && (
        <div className="row mb-3 g-2">
          <div className="col-md-6">
            <div className="card shadow-sm hover-lift">
              <div className="card-body">
                <h5 className="card-title">Скорость</h5>
                <p className="display-6 text-primary">
                  {issData.payload?.velocity?.toFixed(2) || '—'} км/ч
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card shadow-sm hover-lift">
              <div className="card-body">
                <h5 className="card-title">Высота</h5>
                <p className="display-6 text-success">
                  {issData.payload?.altitude?.toFixed(2) || '—'} км
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card shadow-sm mb-3 fade-in">
        <div className="card-body">
          <h5 className="card-title">Карта положения МКС</h5>
          <DashboardMap issData={issData} />
        </div>
      </div>

      <div className="card shadow-sm mb-3 fade-in">
        <div className="card-body">
          <h5 className="card-title">Графики</h5>
          <div className="row">
            <DashboardCharts />
          </div>
        </div>
      </div>

      <div className="card shadow-sm fade-in">
        <div className="card-body">
          <h5 className="card-title mb-3">История траектории</h5>
          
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
