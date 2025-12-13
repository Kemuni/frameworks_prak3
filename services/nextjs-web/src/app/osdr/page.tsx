'use client'

import { useEffect, useState } from 'react'

export default function OsdrPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOsdrData()
  }, [])

  const loadOsdrData = async () => {
    try {
      const response = await fetch('/api/osdr/list?limit=20')
      const data = await response.json()
      
      console.log('OSDR data received:', data)
      
      // Flatten OSDR data
      const flattened = flattenOsdr(data.items || [])
      setItems(flattened)
    } catch (error) {
      console.error('OSDR load error:', error)
    } finally {
      setLoading(false)
    }
  }

  const flattenOsdr = (items: any[]): any[] => {
    const out: any[] = []
    
    for (const row of items) {
      const raw = row.raw || {}
      
      if (typeof raw === 'object' && looksOsdrDict(raw)) {
        for (const [k, v] of Object.entries(raw)) {
          if (!v || typeof v !== 'object') continue
          
          const restUrl = (v as any).REST_URL || (v as any).rest_url || (v as any).rest
          const title = (v as any).title || (v as any).name || (restUrl ? basename(restUrl) : null)
          
          out.push({
            id: row.id,
            dataset_id: k,
            title,
            status: row.status,
            updated_at: row.updated_at,
            inserted_at: row.inserted_at,
            rest_url: restUrl,
            raw: v,
          })
        }
      } else {
        out.push({
          ...row,
          rest_url: typeof raw === 'object' ? raw.REST_URL || raw.rest_url : null,
        })
      }
    }
    
    return out
  }

  const looksOsdrDict = (raw: any): boolean => {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof k === 'string' && k.startsWith('OSD-')) return true
      if (v && typeof v === 'object' && ((v as any).REST_URL || (v as any).rest_url)) return true
    }
    return false
  }

  const basename = (url: string): string => {
    return url.split('/').filter(Boolean).pop() || url
  }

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
          <span className="float me-3" style={{ fontSize: '3rem' }}>📊</span>
          NASA OSDR
        </h2>
        <p className="lead text-white-50">
          Open Science Data Repository - База научных данных
        </p>
      </div>
      
      {/* Data Table */}
      <div className="card hover-lift fade-in">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center">
              <span className="me-3" style={{ fontSize: '2rem' }}>📝</span>
              <div>
                <h5 className="card-title mb-0">Научные данные</h5>
                <p className="text-white-50 small mb-0">Результаты космических исследований</p>
              </div>
            </div>
            <span className="badge bg-info px-3 py-2">{items.length} записей</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover table-striped">
          <thead>
            <tr>
              <th>#</th>
              <th>dataset_id</th>
              <th>title</th>
              <th>REST_URL</th>
              <th>updated_at</th>
              <th>inserted_at</th>
              <th>raw</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center text-muted">нет данных</td>
              </tr>
            ) : (
              items.map((row, idx) => (
                <>
                  <tr key={`row-${idx}`}>
                    <td>{row.id}</td>
                    <td>{row.dataset_id || '—'}</td>
                    <td style={{ maxWidth: '420px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.title || '—'}
                    </td>
                    <td>
                      {row.rest_url ? (
                        <a href={row.rest_url} target="_blank" rel="noopener noreferrer">открыть</a>
                      ) : '—'}
                    </td>
                    <td>{row.updated_at || '—'}</td>
                    <td>{row.inserted_at || '—'}</td>
                    <td>
                      <button 
                        className="btn btn-outline-secondary btn-sm" 
                        data-bs-toggle="collapse" 
                        data-bs-target={`#raw-${idx}`}
                      >
                        JSON
                      </button>
                    </td>
                  </tr>
                  <tr key={`detail-${idx}`} className="collapse" id={`raw-${idx}`}>
                    <td colSpan={7}>
                      <pre className="mb-0" style={{ maxHeight: '260px', overflow: 'auto' }}>
                        {JSON.stringify(row.raw || {}, null, 2)}
                      </pre>
                    </td>
                  </tr>
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
        </div>
      </div>
    </div>
  )
}
