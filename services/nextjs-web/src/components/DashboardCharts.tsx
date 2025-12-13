'use client'

import { useEffect, useRef, useState } from 'react'

export default function DashboardCharts() {
  const speedChartRef = useRef<any>(null)
  const altChartRef = useRef<any>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    const initCharts = async () => {
      try {
        const ChartModule = await import('chart.js/auto')
        const Chart = ChartModule.default || ChartModule

        if (!Chart || typeof Chart !== 'function') {
          console.error('Chart is not a constructor', Chart)
          return
        }

        const speedCtx = document.getElementById('issSpeedChart') as HTMLCanvasElement
        const altCtx = document.getElementById('issAltChart') as HTMLCanvasElement

        if (!speedCtx || !altCtx) return

        const speedChart = new Chart(speedCtx, {
          type: 'line',
          data: {
            labels: [],
            datasets: [{
              label: 'Скорость (км/ч)',
              data: [],
              borderColor: 'rgb(75, 192, 192)',
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { display: false },
              y: { beginAtZero: false }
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
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { display: false },
              y: { beginAtZero: false }
            }
          }
        })

        speedChartRef.current = speedChart
        altChartRef.current = altChart

        const loadTrend = async () => {
          try {
            const response = await fetch('/api/iss/trend?limit=240')
            if (!response.ok) throw new Error('Failed to fetch')
            const data = await response.json()
            const points = data.points || []

            const times = points.map((p: any) => new Date(p.at).toLocaleTimeString())
            const speeds = points.map((p: any) => p.velocity)
            const alts = points.map((p: any) => p.altitude)

            speedChart.data.labels = times
            speedChart.data.datasets[0].data = speeds
            speedChart.update('none')

            altChart.data.labels = times
            altChart.data.datasets[0].data = alts
            altChart.update('none')
          } catch (error) {
            console.error('Chart data error:', error)
          }
        }

        loadTrend()
        const interval = setInterval(loadTrend, 15000)

        return () => {
          clearInterval(interval)
          speedChart.destroy()
          altChart.destroy()
        }
      } catch (error) {
        console.error('Failed to load Chart.js:', error)
      }
    }

    initCharts()
  }, [isClient])

  if (!isClient) {
    return (
      <>
        <div className="col-6">
          <div style={{ height: '110px', background: '#f0f0f0' }}></div>
        </div>
        <div className="col-6">
          <div style={{ height: '110px', background: '#f0f0f0' }}></div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="col-6">
        <canvas id="issSpeedChart" style={{ height: '110px' }}></canvas>
      </div>
      <div className="col-6">
        <canvas id="issAltChart" style={{ height: '110px' }}></canvas>
      </div>
    </>
  )
}