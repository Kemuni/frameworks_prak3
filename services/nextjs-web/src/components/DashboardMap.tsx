'use client'

import { useEffect, useRef, useState } from 'react'

export default function DashboardMap({ issData }: { issData: any }) {
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const trailRef = useRef<any>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return

    const initMap = async () => {
      try {
        const L = await import('leaflet')
        await import('leaflet/dist/leaflet.css')

        // Исправление иконок Leaflet для Next.js
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        })

        if (mapRef.current) return

        const lat = issData?.payload?.latitude || 0
        const lon = issData?.payload?.longitude || 0

        const map = L.map('map', { attributionControl: false }).setView([lat || 0, lon || 0], lat ? 3 : 2)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map)

        const trail = L.polyline([], { 
          color: 'blue', 
          weight: 3,
          opacity: 0.7 
        }).addTo(map)

        const marker = L.marker([lat || 0, lon || 0]).addTo(map)
        marker.bindPopup('🛰️ МКС').openPopup()

        mapRef.current = map
        markerRef.current = marker
        trailRef.current = trail

        // Хранилище для траектории
        const trajectoryPoints: [number, number][] = []
        const maxTrajectoryPoints = 100

        // Загрузка траектории
        const loadTrend = async () => {
          try {
            const response = await fetch('/api/iss/trend?limit=240')
            if (!response.ok) throw new Error('Failed to fetch trend')
            const data = await response.json()
            console.log('Map trend data received:', data)
            
            // Rust API возвращает одиночный объект движения
            if (data && data.movement) {
              // Добавляем обе точки: from и to
              const fromCoord: [number, number] = [data.from_lat, data.from_lon]
              const toCoord: [number, number] = [data.to_lat, data.to_lon]
              
              // Добавляем конечную точку в траекторию
              trajectoryPoints.push(toCoord)
              
              // Ограничиваем размер траектории
              if (trajectoryPoints.length > maxTrajectoryPoints) {
                trajectoryPoints.shift()
              }

              console.log('Drawing trajectory with', trajectoryPoints.length, 'points')
              
              // Обновляем траекторию и маркер
              trail.setLatLngs(trajectoryPoints)
              marker.setLatLng(toCoord)
              map.setView(toCoord, 3)
            } else {
              console.warn('No movement data in response')
            }
          } catch (error) {
            console.error('Trend load error:', error)
          }
        }

        await loadTrend()
        const interval = setInterval(loadTrend, 15000)

        return () => {
          clearInterval(interval)
          if (mapRef.current) {
            mapRef.current.remove()
            mapRef.current = null
          }
        }
      } catch (error) {
        console.error('Failed to initialize map:', error)
      }
    }

    initMap()
  }, [isClient, issData])

  if (!isClient) {
    return (
      <div className="rounded mb-2 border bg-light d-flex align-items-center justify-content-center" style={{ height: '300px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Загрузка карты...</span>
        </div>
      </div>
    )
  }

  return <div id="map" className="rounded mb-2 border" style={{ height: '300px' }}></div>
}
