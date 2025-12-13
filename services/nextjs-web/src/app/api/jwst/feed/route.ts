import { NextRequest, NextResponse } from 'next/server'
import { fetchJwst, pickImageUrl } from '@/lib/jwstApi'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const source = searchParams.get('source') || 'jpg'
  const suffix = searchParams.get('suffix') || ''
  const program = searchParams.get('program') || ''
  const instrument = searchParams.get('instrument')?.toUpperCase() || ''
  const page = parseInt(searchParams.get('page') || '1')
  const perPage = Math.min(60, parseInt(searchParams.get('perPage') || '24'))

  // Выбираем эндпоинт
  let path = 'all/type/jpg'
  if (source === 'suffix' && suffix) {
    path = `all/suffix/${suffix.replace(/^\//, '')}`
  } else if (source === 'program' && program) {
    path = `program/id/${encodeURIComponent(program)}`
  }

  const resp = await fetchJwst(path, { page: page.toString(), perPage: perPage.toString() })
  const list = resp.body || resp.data || (Array.isArray(resp) ? resp : [])

  const items: any[] = []
  
  for (const it of list) {
    if (!it || typeof it !== 'object') continue

    // Выбираем валидную картинку
    let url = null
    const loc = it.location || it.url || null
    const thumb = it.thumbnail || null
    
    for (const u of [loc, thumb]) {
      if (typeof u === 'string' && /\.(jpg|jpeg|png)(\?.*)?$/i.test(u)) {
        url = u
        break
      }
    }
    
    if (!url) {
      url = pickImageUrl(it)
    }
    
    if (!url) continue

    // Фильтр по инструменту
    const instList: string[] = []
    const instruments = it.details?.instruments || []
    for (const I of instruments) {
      if (I && typeof I === 'object' && I.instrument) {
        instList.push(I.instrument.toUpperCase())
      }
    }
    
    if (instrument && instList.length > 0 && !instList.includes(instrument)) {
      continue
    }

    items.push({
      url,
      obs: String(it.observation_id || it.observationId || ''),
      program: String(it.program || ''),
      suffix: String(it.details?.suffix || it.suffix || ''),
      inst: instList,
      caption: [
        it.observation_id || it.id || '',
        it.program ? `P${it.program}` : '',
        it.details?.suffix || '',
        instList.length ? instList.join('/') : ''
      ].filter(Boolean).join(' · '),
      link: loc || url,
    })

    if (items.length >= perPage) break
  }

  return NextResponse.json({
    source: path,
    count: items.length,
    items,
  })
}
