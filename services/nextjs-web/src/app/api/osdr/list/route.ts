import { NextRequest, NextResponse } from 'next/server'
import { fetchFromRust } from '@/lib/rustApi'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const limit = searchParams.get('limit') || '20'
  
  const data = await fetchFromRust('/osdr/list', { limit })
  return NextResponse.json(data)
}
