'use client'

import { useEffect, useRef, useState } from 'react'

export default function DashboardMap({ issData }: { issData: any }) {
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const trailRef = useRef<any>(null)
  const [trajectoryPoints, setTrajectoryPoints] = useState<[number, number][]>([])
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
          color: '#3b82f6', 
          weight: 3,
          opacity: 0.8,
          smoothFactor: 1
        }).addTo(map)

        const marker = L.marker([lat || 0, lon || 0]).addTo(map)
        marker.bindPopup('🛰️ МКС').openPopup()

        mapRef.current = map
        markerRef.current = marker
        trailRef.current = trail

        const maxTrajectoryPoints = 50

        // Загрузка траектории
        const loadTrend = async () => {
          try {
            const response = await fetch('/api/iss/trend?limit=1')
            if (!response.ok) throw new Error('Failed to fetch trend')
            const data = await response.json()
            console.log('Map trend data received:', data)
            
            // Rust API возвращает одиночный объект движения
            if (data && data.movement) {
              const toCoord: [number, number] = [data.to_lat, data.to_lon]
              
              // Обновляем траекторию через setState
              setTrajectoryPoints(prev => {
                const newPoints = [...prev, toCoord]
                // Ограничиваем размер траектории
                if (newPoints.length > maxTrajectoryPoints) {
                  newPoints.shift()
                }
                console.log('Drawing trajectory with', newPoints.length, 'points')
                
                // Обновляем линию траектории
                if (trailRef.current && newPoints.length > 0) {
                  trailRef.current.setLatLngs(newPoints)
                }
                
                return newPoints
              })
              
              // Обновляем маркер
              if (markerRef.current) {
                markerRef.current.setLatLng(toCoord)
                markerRef.current.bindPopup(`🛰️ МКС<br/>Lat: ${toCoord[0].toFixed(4)}<br/>Lon: ${toCoord[1].toFixed(4)}`)
              }
              
              // Центрируем карту на новой позиции
              if (mapRef.current) {
                mapRef.current.panTo(toCoord)
              }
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
            markerRef.current = null
            trailRef.current = null
          }
        }
      } catch (error) {
        console.error('Failed to initialize map:', error)
      }
    }

    initMap()
  }, [isClient])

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
