const RUST_BASE = process.env.RUST_BASE || 'http://rust_iss:3000'

export async function fetchFromRust(path: string, query?: Record<string, string>): Promise<any> {
  let url = `${RUST_BASE}${path}`
  
  if (query) {
    const qs = new URLSearchParams(query).toString()
    url += `?${qs}`
  }

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      next: { revalidate: 0 },
    })

    if (!response.ok) {
      return { error: `HTTP ${response.status}` }
    }

    return await response.json()
  } catch (error) {
    return { error: 'upstream_error' }
  }
}
