'use client'

import { useEffect, useRef } from 'react'

export default function DashboardMap({ issData }: { issData: any }) {
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const trailRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const L = require('leaflet')
    require('leaflet/dist/leaflet.css')

    if (!mapRef.current) {
      const lat = issData?.payload?.latitude || 0
      const lon = issData?.payload?.longitude || 0

      const map = L.map('map', { attributionControl: false }).setView([lat, lon], lat ? 3 : 2)
      L.tileLayer('https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png', { noWrap: true }).addTo(map)

      const trail = L.polyline([], { weight: 3 }).addTo(map)
      const marker = L.marker([lat, lon]).addTo(map).bindPopup('МКС')

      mapRef.current = map
      markerRef.current = marker
      trailRef.current = trail

      // Загрузка траектории
      const loadTrend = async () => {
        try {
          const response = await fetch('/api/iss/trend?limit=240')
          const data = await response.json()
          const points = Array.isArray(data.points) ? data.points : []
          
          if (points.length > 0) {
            const coords = points.map((p: any) => [p.lat, p.lon])
            trail.setLatLngs(coords)
            marker.setLatLng(coords[coords.length - 1])
          }
        } catch (error) {
          console.error('Trend load error:', error)
        }
      }

      loadTrend()
      const interval = setInterval(loadTrend, 15000)

      return () => clearInterval(interval)
    }
  }, [issData])

  return <div id="map" className="rounded mb-2 border" style={{ height: '300px' }}></div>
}
