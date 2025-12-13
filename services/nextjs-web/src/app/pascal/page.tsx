'use client'

import { useEffect, useState } from 'react'
import TableFilter from '@/components/TableFilter'

export default function PascalPage() {
  const [items, setItems] = useState<any[]>([])
  const [filteredItems, setFilteredItems] = useState<any[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [items, sortConfig, searchTerm])

  const loadData = async () => {
    try {
      const response = await fetch('/api/pascal')
      const data = await response.json()
      
      if (data.error) {
        console.error('Pascal error:', data.error)
        setItems([])
        setHeaders([])
        setMessage(data.error)
      } else {
        setItems(data.items || [])
        setHeaders(data.headers || [])
        setMessage(data.message || '')
      }
    } catch (error) {
      console.error('Failed to load Pascal data:', error)
      setMessage('Ошибка загрузки данных')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let result = [...items]

    // Поиск
    if (searchTerm) {
      result = result.filter(item =>
        headers.some(header => {
          const value = item[header]
          return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        })
      )
    }

    // Сортировка
    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key]
        const bVal = b[sortConfig.key]
        
        if (aVal === bVal) return 0
        
        const comparison = aVal > bVal ? 1 : -1
        return sortConfig.direction === 'asc' ? comparison : -comparison
      })
    }

    setFilteredItems(result)
  }

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const handleSearch = (term: string) => {
    setSearchTerm(term)
  }

  const exportToXLSX = () => {
    // Создаем CSV для экспорта (простой вариант)
    const csvContent = [
      headers.join(','),
      ...filteredItems.map(item => 
        headers.map(h => `"${item[h] || ''}"`).join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    
    link.setAttribute('href', url)
    link.setAttribute('download', `pascal_legacy_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const columns = headers.map(h => ({
    key: h,
    label: h
  }))

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" style={{ color: '#6366f1' }}>
          <span className="visually-hidden">Загрузка...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      {/* Page Header */}
      <div className="page-header slide-in">
        <h2 className="display-4 mb-2">
          <span className="float me-3" style={{ fontSize: '3rem' }}>📜</span>
          Legacy Pascal
        </h2>
        <p className="lead text-white-50">
          Унаследованные CSV данные из Pascal-сервиса
        </p>
      </div>

      {/* Data Card */}
      <div className="card hover-lift fade-in">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center">
              <span className="me-3" style={{ fontSize: '2rem' }}>📊</span>
              <div>
                <h5 className="card-title mb-0">Телеметрия</h5>
                <p className="text-white-50 small mb-0">Данные из Pascal-Legacy сервиса</p>
              </div>
            </div>
            <div className="d-flex gap-2 align-items-center">
              <span className="badge bg-secondary px-3 py-2">{filteredItems.length} записей</span>
              <button 
                className="btn btn-primary btn-sm"
                onClick={exportToXLSX}
                disabled={filteredItems.length === 0}
              >
                <span className="me-2">📥</span>
                Экспорт CSV
              </button>
            </div>
          </div>

          {message && items.length === 0 ? (
            <div className="text-center py-5">
              <div className="alert alert-info d-inline-block">
                <span className="me-2">ℹ️</span>
                {message}
              </div>
              <p className="text-muted mt-3 mb-0">
                Pascal-сервис генерирует данные каждые 5 минут
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-0">Нет данных для отображения</p>
            </div>
          ) : (
            <>
              <TableFilter 
                columns={columns}
                onSort={handleSort}
                onSearch={handleSearch}
              />

              <div className="table-responsive">
                <table className="table table-hover table-striped">
                  <thead>
                    <tr>
                      <th>#</th>
                      {headers.map(header => (
                        <th 
                          key={header}
                          onClick={() => handleSort(header)}
                          style={{ cursor: 'pointer', userSelect: 'none' }}
                        >
                          {header}
                          {sortConfig?.key === header && (
                            <span className="ms-1">
                              {sortConfig.direction === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td>{idx + 1}</td>
                        {headers.map(header => (
                          <td key={header}>{item[header] || '—'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
