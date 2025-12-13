const JWST_HOST = process.env.JWST_HOST || 'https://api.jwstapi.com'
const JWST_API_KEY = process.env.JWST_API_KEY || ''
const JWST_EMAIL = process.env.JWST_EMAIL || ''

export async function fetchJwst(path: string, query?: Record<string, string>): Promise<any> {
  let url = `${JWST_HOST}/${path.replace(/^\//, '')}`
  
  if (query) {
    const qs = new URLSearchParams(query).toString()
    url += `?${qs}`
  }

  const headers: Record<string, string> = {
    'x-api-key': JWST_API_KEY,
  }
  
  if (JWST_EMAIL) {
    headers['email'] = JWST_EMAIL
  }

  try {
    const response = await fetch(url, {
      headers,
      next: { revalidate: 3600 }, // кэш на час
    })

    if (!response.ok) {
      return { error: `HTTP ${response.status}` }
    }

    return await response.json()
  } catch (error) {
    return { error: 'jwst_api_error' }
  }
}

export function pickImageUrl(v: any): string | null {
  const stack = [v]
  while (stack.length > 0) {
    const cur = stack.pop()
    if (!cur || typeof cur !== 'object') continue
    
    for (const val of Object.values(cur)) {
      if (typeof val === 'string' && /^https?:\/\/.*\.(jpg|jpeg|png)$/i.test(val)) {
        return val
      }
      if (typeof val === 'object' && val !== null) {
        stack.push(val)
      }
    }
  }
  return null
}
