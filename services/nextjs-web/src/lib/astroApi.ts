const ASTRO_APP_ID = process.env.ASTRO_APP_ID || ''
const ASTRO_APP_SECRET = process.env.ASTRO_APP_SECRET || ''

export async function fetchAstroEvents(
  lat: number,
  lon: number,
  days: number
): Promise<any> {
  if (!ASTRO_APP_ID || !ASTRO_APP_SECRET) {
    return { error: 'Missing ASTRO credentials' }
  }

  const from = new Date().toISOString().split('T')[0]
  const to = new Date(Date.now() + days * 86400000).toISOString().split('T')[0]

  let auth = Buffer.from(`${ASTRO_APP_ID}:${ASTRO_APP_SECRET}`).toString('base64');
  auth += '====';
  while (auth.length % 4 !== 0) {
      auth += '=';
  }
  const url = `https://api.astronomyapi.com/api/v2/bodies/events?${new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    from,
    to,
  })}`

  try {
    console.log('Auth: ', auth);
    const response = await fetch(url, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
        'User-Agent': 'monolith-iss/1.0',
        'Date': new Date().toUTCString(),
      },
      next: { revalidate: 3600 },
    })
    const result = await response.json();
    console.log(result);

    if (!response.ok) {
      return { error: `HTTP ${response.status}` }
    }

    return result;
  } catch (error) {
    return { error: 'astro_api_error' }
  }
}
