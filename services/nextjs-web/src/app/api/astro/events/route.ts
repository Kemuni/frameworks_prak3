import { NextRequest, NextResponse } from 'next/server'
import { fetchAstroEvents } from '@/lib/astroApi'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const lat = parseFloat(searchParams.get('lat') || '55.7558')
  const lon = parseFloat(searchParams.get('lon') || '37.6176')
  const days = Math.min(30, Math.max(1, parseInt(searchParams.get('days') || '7')))

  const data = await fetchAstroEvents(lat, lon, days)
  return NextResponse.json(data)
}
