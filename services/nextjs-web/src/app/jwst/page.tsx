'use client'

import { useEffect, useState } from 'react'
import TableFilter from '@/components/TableFilter'

export default function JWSTPage() {
  const [items, setItems] = useState<any[]>([])
  const [filteredItems, setFilteredItems] = useState<any[]>([])
  const [filters, setFilters] = useState({
    source: 'jpg',
    suffix: '',
    program: '',
    instrument: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const params = new URLSearchParams({ 
        source: filters.source,
        perPage: '50'
      })
      const response = await fetch(`/api/jwst/feed?${params}`)
      const data = await response.json()
      console.log('JWST data received:', data)
      setItems(data.items || [])
      setFilteredItems(data.items || [])
    } catch (error) {
      console.error('JWST error:', error)
    }
  }

  const handleSort = (column: string, direction: 'asc' | 'desc') => {
    const sorted = [...filteredItems].sort((a, b) => {
      const aVal = a[column] || ''
      const bVal = b[column] || ''
      if (direction === 'asc') {
        return aVal > bVal ? 1 : -1
      }
      return aVal < bVal ? 1 : -1
    })
    setFilteredItems(sorted)
  }

  const handleSearch = (query: string) => {
    if (!query) {
      setFilteredItems(items)
      return
    }
    const filtered = items.filter(item => 
      JSON.stringify(item).toLowerCase().includes(query.toLowerCase())
    )
    setFilteredItems(filtered)
  }

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const applyFilters = () => {
    loadData()
  }

  const columns = [
    { key: 'obs', label: 'ID наблюдения' },
    { key: 'program', label: 'Программа' },
    { key: 'suffix', label: 'Суффикс' },
    { key: 'inst', label: 'Инструменты' }
  ]

  return (
    <div className="container py-5">
      {/* Page Header */}
      <div className="page-header slide-in">
        <h2 className="display-4 mb-2">
          <span className="float me-3" style={{ fontSize: '3rem' }}>🔭</span>
          Космический телескоп Джеймса Уэбба
        </h2>
        <p className="lead text-white-50">
          Галерея изображений с самого мощного космического телескопа
        </p>
      </div>

      {/* Filters Card */}
      <div className="card hover-lift mb-4 fade-in">
        <div className="card-body p-4">
          <div className="d-flex align-items-center mb-3">
            <span className="me-3" style={{ fontSize: '2rem' }}>🎛️</span>
            <div>
              <h5 className="card-title mb-0">Фильтры галереи</h5>
              <p className="text-white-50 small mb-0">Настройте параметры поиска</p>
            </div>
          </div>
          <div className="row g-2 mb-2">
            <div className="col-md-3">
              <select 
                className="form-select"
                value={filters.source}
                onChange={(e) => handleFilterChange('source', e.target.value)}
              >
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="tif">TIF</option>
              </select>
            </div>
            <div className="col-md-3">
              <input 
                type="text"
                className="form-control"
                placeholder="Суффикс"
                value={filters.suffix}
                onChange={(e) => handleFilterChange('suffix', e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <input 
                type="text"
                className="form-control"
                placeholder="Программа"
                value={filters.program}
                onChange={(e) => handleFilterChange('program', e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <button className="btn btn-primary w-100" onClick={applyFilters}>
                Применить
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Card */}
      <div className="card hover-lift fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center">
              <span className="me-3" style={{ fontSize: '2rem' }}>🖼️</span>
              <div>
                <h5 className="card-title mb-0">Галерея изображений</h5>
                <p className="text-white-50 small mb-0">Последние снимки JWST</p>
              </div>
            </div>
            <span className="badge bg-primary px-3 py-2">{filteredItems.length} фото</span>
          </div>
          
          <TableFilter 
            columns={columns}
            onSort={handleSort}
            onSearch={handleSearch}
          />

          <div className="row g-3">
            {filteredItems.length === 0 && (
              <div className="col-12 text-center py-5">
                <p className="text-muted">Нет данных для отображения</p>
              </div>
            )}
            {filteredItems.map((item, idx) => (
              <div key={idx} className="col-md-4 col-lg-3 fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="card h-100 shadow-sm hover-lift">
                  <img 
                    src={item.link || item.url} 
                    className="card-img-top" 
                    alt={item.caption || item.obs}
                    style={{ height: '200px', objectFit: 'cover' }}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <div className="card-body">
                    <h6 className="card-title small text-truncate" title={item.obs}>
                      {item.obs}
                    </h6>
                    <p className="card-text small text-muted mb-2">
                      {item.caption || 'JWST Image'}
                    </p>
                    <div className="d-flex gap-1 flex-wrap">
                      {item.program && (
                        <span className="badge bg-primary">P{item.program}</span>
                      )}
                      {item.suffix && (
                        <span className="badge bg-secondary">{item.suffix}</span>
                      )}
                    </div>
                    {item.inst && Array.isArray(item.inst) && (
                      <p className="card-text small text-muted mt-2 mb-0">
                        {item.inst.join(', ')}
                      </p>
                    )}
                    <a 
                      href={item.link || item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary mt-2 w-100"
                    >
                      Открыть
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-muted mt-3">
            Показано {filteredItems.length} изображений
          </p>
        </div>
      </div>
    </div>
  )
}
