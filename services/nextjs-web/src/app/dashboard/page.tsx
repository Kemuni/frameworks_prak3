'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

const DashboardMap = dynamic(() => import('@/components/DashboardMap'), { ssr: false })
const DashboardCharts = dynamic(() => import('@/components/DashboardCharts'), { ssr: false })

export default function DashboardPage() {
  const [issData, setIssData] = useState<any>(null)
  const [jwstItems, setJwstItems] = useState<any[]>([])
  const [astroEvents, setAstroEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Загрузка данных МКС
    fetch('/api/iss/last')
      .then(r => r.json())
      .then(data => setIssData(data))
      .catch(console.error)

    // Загрузка JWST галереи
    loadJwstFeed({ source: 'jpg', perPage: '24' })

    // Загрузка астрономических событий
    loadAstroEvents({ lat: '55.7558', lon: '37.6176', days: '7' })

    setLoading(false)
  }, [])

  const loadJwstFeed = async (params: any) => {
    try {
      const url = '/api/jwst/feed?' + new URLSearchParams(params).toString()
      const response = await fetch(url)
      const data = await response.json()
      setJwstItems(data.items || [])
    } catch (error) {
      console.error('JWST error:', error)
    }
  }

  const loadAstroEvents = async (params: any) => {
    try {
      const url = '/api/astro/events?' + new URLSearchParams(params).toString()
      const response = await fetch(url)
      const data = await response.json()
      
      // Собираем события из ответа
      const events = collectEvents(data)
      setAstroEvents(events)
    } catch (error) {
      console.error('Astro error:', error)
    }
  }

  const collectEvents = (root: any): any[] => {
    const rows: any[] = []
    const dfs = (x: any) => {
      if (!x || typeof x !== 'object') return
      if (Array.isArray(x)) {
        x.forEach(dfs)
        return
      }
      if ((x.type || x.event_type || x.category) && (x.name || x.body || x.object || x.target)) {
        rows.push({
          name: x.name || x.body || x.object || x.target || '',
          type: x.type || x.event_type || x.category || x.kind || '',
          when: x.time || x.date || x.occursAt || x.peak || x.instant || '',
          extra: x.magnitude || x.mag || x.altitude || x.note || '',
        })
      }
      Object.values(x).forEach(dfs)
    }
    dfs(root)
    return rows
  }

  const handleJwstSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const params = Object.fromEntries(formData.entries())
    loadJwstFeed(params)
  }

  const handleAstroSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const params = Object.fromEntries(formData.entries())
    loadAstroEvents(params)
  }

  const velocity = issData?.payload?.velocity
  const altitude = issData?.payload?.altitude

  return (
    <div className="container pb-5">
      {/* Верхние карточки */}
      <div className="row g-3 mb-2">
        <div className="col-6 col-md-3">
          <div className="border rounded p-2 text-center">
            <div className="small text-muted">Скорость МКС</div>
            <div className="fs-4">{velocity ? Math.round(velocity).toLocaleString() : '—'}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="border rounded p-2 text-center">
            <div className="small text-muted">Высота МКС</div>
            <div className="fs-4">{altitude ? Math.round(altitude).toLocaleString() : '—'}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* JWST наблюдение */}
        <div className="col-lg-7">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title">JWST — выбранное наблюдение</h5>
              <div className="text-muted">Этот блок остаётся как был (JSON/сводка). Основная галерея ниже.</div>
            </div>
          </div>
        </div>

        {/* Карта МКС и графики */}
        <div className="col-lg-5">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title">МКС — положение и движение</h5>
              <DashboardMap issData={issData} />
              <div className="row g-2 mt-2">
                <DashboardCharts />
              </div>
            </div>
          </div>
        </div>

        {/* JWST Галерея */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="card-title m-0">JWST — последние изображения</h5>
                <form id="jwstFilter" className="row g-2 align-items-center" onSubmit={handleJwstSubmit}>
                  <div className="col-auto">
                    <select className="form-select form-select-sm" name="source" defaultValue="jpg">
                      <option value="jpg">Все JPG</option>
                      <option value="suffix">По суффиксу</option>
                      <option value="program">По программе</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <input type="text" className="form-control form-control-sm" name="suffix" placeholder="_cal / _thumb" style={{ width: '140px' }} />
                  </div>
                  <div className="col-auto">
                    <select className="form-select form-select-sm" name="instrument" style={{ width: '130px' }}>
                      <option value="">Любой инструмент</option>
                      <option>NIRCam</option>
                      <option>MIRI</option>
                      <option>NIRISS</option>
                      <option>NIRSpec</option>
                      <option>FGS</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <select className="form-select form-select-sm" name="perPage" defaultValue="24" style={{ width: '90px' }}>
                      <option>12</option>
                      <option>24</option>
                      <option>36</option>
                      <option>48</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <button className="btn btn-sm btn-primary" type="submit">Показать</button>
                  </div>
                </form>
              </div>

              <div className="jwst-slider">
                <button className="btn btn-light border jwst-nav jwst-prev" type="button" onClick={() => {
                  const track = document.getElementById('jwstTrack')
                  track?.scrollBy({ left: -600, behavior: 'smooth' })
                }}>‹</button>
                <div id="jwstTrack" className="jwst-track border rounded">
                  {jwstItems.map((item, idx) => (
                    <figure key={idx} className="jwst-item m-0">
                      <a href={item.link || item.url} target="_blank" rel="noreferrer">
                        <img loading="lazy" src={item.url} alt="JWST" />
                      </a>
                      <figcaption className="jwst-cap">{item.caption}</figcaption>
                    </figure>
                  ))}
                </div>
                <button className="btn btn-light border jwst-nav jwst-next" type="button" onClick={() => {
                  const track = document.getElementById('jwstTrack')
                  track?.scrollBy({ left: 600, behavior: 'smooth' })
                }}>›</button>
              </div>
            </div>
          </div>
        </div>

        {/* Астрономические события */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="card-title m-0">Астрономические события (AstronomyAPI)</h5>
                <form className="row g-2 align-items-center" onSubmit={handleAstroSubmit}>
                  <div className="col-auto">
                    <input type="number" step="0.0001" className="form-control form-control-sm" name="lat" defaultValue="55.7558" placeholder="lat" />
                  </div>
                  <div className="col-auto">
                    <input type="number" step="0.0001" className="form-control form-control-sm" name="lon" defaultValue="37.6176" placeholder="lon" />
                  </div>
                  <div className="col-auto">
                    <input type="number" min="1" max="30" className="form-control form-control-sm" name="days" defaultValue="7" style={{ width: '90px' }} title="дней" />
                  </div>
                  <div className="col-auto">
                    <button className="btn btn-sm btn-primary" type="submit">Показать</button>
                  </div>
                </form>
              </div>

              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Тело</th>
                      <th>Событие</th>
                      <th>Когда (UTC)</th>
                      <th>Дополнительно</th>
                    </tr>
                  </thead>
                  <tbody>
                    {astroEvents.length === 0 ? (
                      <tr><td colSpan={5} className="text-muted">нет данных</td></tr>
                    ) : (
                      astroEvents.slice(0, 200).map((event, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td>{event.name || '—'}</td>
                          <td>{event.type || '—'}</td>
                          <td><code>{event.when || '—'}</code></td>
                          <td>{event.extra || ''}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
