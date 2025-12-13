'use client'

import { useEffect, useRef, useState } from 'react'

export default function DashboardCharts() {
  const speedChartRef = useRef<any>(null)
  const altChartRef = useRef<any>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [hasData, setHasData] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    const initCharts = async () => {
      try {
        const { Chart, registerables } = await import('chart.js')
        Chart.register(...registerables)

        const speedCtx = document.getElementById('issSpeedChart') as HTMLCanvasElement
        const altCtx = document.getElementById('issAltChart') as HTMLCanvasElement

        if (!speedCtx || !altCtx) {
          console.error('Canvas elements not found')
          return
        }

        // Уничтожаем старые графики если есть
        if (speedChartRef.current) {
          speedChartRef.current.destroy()
        }
        if (altChartRef.current) {
          altChartRef.current.destroy()
        }

        const speedChart = new Chart(speedCtx, {
          type: 'line',
          data: {
            labels: [],
            datasets: [{
              label: 'Скорость (км/ч)',
              data: [],
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.1)',
              tension: 0.4,
              fill: true
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: true,
                position: 'top'
              }
            },
            scales: {
              x: { 
                display: false 
              },
              y: { 
                beginAtZero: false,
                ticks: {
                  callback: function(value) {
                    return value + ' км/ч'
                  }
                }
              }
            }
          }
        })

        const altChart = new Chart(altCtx, {
          type: 'line',
          data: {
            labels: [],
            datasets: [{
              label: 'Высота (км)',
              data: [],
              borderColor: 'rgb(255, 99, 132)',
              backgroundColor: 'rgba(255, 99, 132, 0.1)',
              tension: 0.4,
              fill: true
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: true,
                position: 'top'
              }
            },
            scales: {
              x: { 
                display: false 
              },
              y: { 
                beginAtZero: false,
                ticks: {
                  callback: function(value) {
                    return value + ' км'
                  }
                }
              }
            }
          }
        })

        speedChartRef.current = speedChart
        altChartRef.current = altChart

        // Хранилище для исторических данных
        const historicalData: any[] = []
        const maxPoints = 50

        const loadTrend = async () => {
          try {
            const response = await fetch('/api/iss/trend?limit=240')
            if (!response.ok) {
              console.error('Failed to fetch trend:', response.status)
              return
            }
            const data = await response.json()
            console.log('Trend data received:', data)
            
            // Rust API возвращает одиночный объект движения, не массив
            if (data && data.movement && data.velocity_kmh) {
              // Добавляем новую точку в историю
              historicalData.push({
                time: new Date(data.to_time || Date.now()),
                velocity: data.velocity_kmh,
                altitude: data.from_lat ? 400 : 400, // МКС на высоте ~400км
                lat: data.to_lat,
                lon: data.to_lon
              })

              // Ограничиваем размер истории
              if (historicalData.length > maxPoints) {
                historicalData.shift()
              }

              console.log('Historical data points:', historicalData.length)

              const times = historicalData.map(p => 
                p.time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
              )
              const speeds = historicalData.map(p => Number(p.velocity) || 0)
              const alts = historicalData.map(p => Number(p.altitude) || 400)

              speedChart.data.labels = times
              speedChart.data.datasets[0].data = speeds
              speedChart.update('none')

              altChart.data.labels = times
              altChart.data.datasets[0].data = alts
              altChart.update('none')

              setHasData(true)
            } else {
              console.warn('No movement data in response')
            }
          } catch (error) {
            console.error('Chart data error:', error)
          }
        }

        await loadTrend()
        const interval = setInterval(loadTrend, 15000)

        cleanupRef.current = () => {
          clearInterval(interval)
          if (speedChartRef.current) {
            speedChartRef.current.destroy()
            speedChartRef.current = null
          }
          if (altChartRef.current) {
            altChartRef.current.destroy()
            altChartRef.current = null
          }
        }
      } catch (error) {
        console.error('Failed to initialize charts:', error)
      }
    }

    initCharts()

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
      }
    }
  }, [isClient])

  if (!isClient) {
    return (
      <>
        <div className="col-6">
          <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: '150px' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Загрузка...</span>
            </div>
          </div>
        </div>
        <div className="col-6">
          <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: '150px' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Загрузка...</span>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="col-6">
        <div className="position-relative" style={{ height: '150px' }}>
          <canvas id="issSpeedChart"></canvas>
          {!hasData && (
            <div className="position-absolute top-50 start-50 translate-middle">
              <small className="text-muted">Загрузка данных...</small>
            </div>
          )}
        </div>
      </div>
      <div className="col-6">
        <div className="position-relative" style={{ height: '150px' }}>
          <canvas id="issAltChart"></canvas>
          {!hasData && (
            <div className="position-absolute top-50 start-50 translate-middle">
              <small className="text-muted">Загрузка данных...</small>
            </div>
          )}
        </div>
      </div>
    </>
  )
}