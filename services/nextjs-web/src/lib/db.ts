import { Pool } from 'pg'

let pool: Pool | null = null

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_HOST || 'db',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_DATABASE || 'monolith',
      user: process.env.DB_USERNAME || 'monouser',
      password: process.env.DB_PASSWORD || 'monopass',
    })
  }
  return pool
}

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const client = getPool()
  const result = await client.query(sql, params)
  return result.rows
}
