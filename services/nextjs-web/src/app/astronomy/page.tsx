'use client'

import { useEffect, useState } from 'react'
import TableFilter from '@/components/TableFilter'

export default function AstronomyPage() {
  const [events, setEvents] = useState<any[]>([])
  const [filteredEvents, setFilteredEvents] = useState<any[]>([])
  const [params, setParams] = useState({
    lat: '55.7558',
    lon: '37.6176',
    days: '7'
  })

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const url = `/api/astro/events?${new URLSearchParams(params)}`
      const response = await fetch(url)
      const data = await response.json()
      const collected = collectEvents(data)
      setEvents(collected)
      setFilteredEvents(collected)
    } catch (error) {
      console.error('Astro error:', error)
    }
  }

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
              result.push({
                date: row.entry?.name || cell.date || '',
                body: evt.body || '',
                type: evt.type || '',
                position: cell.position?.horizontal?.altitude || '',
                ...evt
              })
            }
          }
        }
      }
    }
    return result
  }

  const handleSort = (column: string, direction: 'asc' | 'desc') => {
    const sorted = [...filteredEvents].sort((a, b) => {
      const aVal = a[column] || ''
      const bVal = b[column] || ''
      if (direction === 'asc') {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setFilteredEvents(sorted)
  }

  const handleSearch = (query: string) => {
    if (!query) {
      setFilteredEvents(events)
      return
    }
    const filtered = events.filter(event => 
      JSON.stringify(event).toLowerCase().includes(query.toLowerCase())
    )
    setFilteredEvents(filtered)
  }

  const columns = [
    { key: 'date', label: 'Дата' },
    { key: 'body', label: 'Объект' },
    { key: 'type', label: 'Событие' },
    { key: 'position', label: 'Высота' }
  ]

  return (
    <div className="container py-5">
      {/* Page Header */}
      <div className="page-header slide-in">
        <h2 className="display-4 mb-2">
          <span className="float me-3" style={{ fontSize: '3rem' }}>🌙</span>
          Астрономические события
        </h2>
        <p className="lead text-white-50">
          Календарь небесных явлений и событий
        </p>
      </div>

      {/* Search Parameters */}
      <div className="card hover-lift mb-4 fade-in">
        <div className="card-body p-4">
          <div className="d-flex align-items-center mb-3">
            <span className="me-3" style={{ fontSize: '2rem' }}>📍</span>
            <div>
              <h5 className="card-title mb-0">Параметры поиска</h5>
              <p className="text-white-50 small mb-0">Укажите местоположение и период</p>
            </div>
          </div>
          <div className="row g-2">
            <div className="col-md-3">
              <label className="form-label small">Широта</label>
              <input 
                type="text"
                className="form-control"
                value={params.lat}
                onChange={(e) => setParams({...params, lat: e.target.value})}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Долгота</label>
              <input 
                type="text"
                className="form-control"
                value={params.lon}
                onChange={(e) => setParams({...params, lon: e.target.value})}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Дней вперёд</label>
              <input 
                type="number"
                className="form-control"
                min="1"
                max="30"
                value={params.days}
                onChange={(e) => setParams({...params, days: e.target.value})}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small">&nbsp;</label>
              <button className="btn btn-primary w-100" onClick={loadEvents}>
                Загрузить
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Events Card */}
      <div className="card hover-lift fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center">
              <span className="me-3" style={{ fontSize: '2rem' }}>⭐</span>
              <div>
                <h5 className="card-title mb-0">События</h5>
                <p className="text-white-50 small mb-0">Найдено событий</p>
              </div>
            </div>
            <span className="badge bg-warning text-dark px-3 py-2">{filteredEvents.length} событий</span>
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
                  <th>Дата</th>
                  <th>Небесное тело</th>
                  <th>Событие</th>
                  <th>Высота (°)</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((evt, idx) => (
                  <tr key={idx} className="fade-in" style={{ animationDelay: `${idx * 0.02}s` }}>
                    <td>{evt.date}</td>
                    <td>
                      <span className="badge bg-info">{evt.body}</span>
                    </td>
                    <td>{evt.type}</td>
                    <td>{evt.position ? `${evt.position}°` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEvents.length === 0 && (
            <p className="text-center text-muted py-4">
              Нет данных. Попробуйте изменить параметры поиска.
            </p>
          )}

          <p className="text-muted mt-2">
            Найдено событий: {filteredEvents.length}
          </p>
        </div>
      </div>
    </div>
  )
}
