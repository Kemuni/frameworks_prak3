import { NextResponse } from 'next/server'
import { fetchFromRust } from '@/lib/rustApi'

export async function GET() {
  const data = await fetchFromRust('/last')
  return NextResponse.json(data)
}
