import { NextResponse } from 'next/server'
import { readFile, readdir } from 'fs/promises'
import { join } from 'path'

export async function GET() {
  try {
    const CSV_DIR = process.env.CSV_DIR || '/data/csv'
    
    // Читаем список файлов в директории
    let files: string[]
    try {
      files = await readdir(CSV_DIR)
    } catch {
      return NextResponse.json({ 
        items: [],
        headers: [],
        count: 0,
        message: 'Pascal service is starting or CSV directory not available. Please wait...'
      })
    }
    
    // Фильтруем только CSV файлы и сортируем по имени (последний по времени)
    const csvFiles = files
      .filter(f => f.startsWith('telemetry_') && f.endsWith('.csv'))
      .sort()
      .reverse()
    
    if (csvFiles.length === 0) {
      return NextResponse.json({ 
        items: [],
        headers: [],
        count: 0,
        message: 'No CSV files generated yet. Please wait...'
      })
    }
    
    // Читаем последние N файлов (до 50 файлов)
    const filesToRead = csvFiles.slice(0, 50)
    const allItems: any[] = []
    let headers: string[] = []
    
    for (const file of filesToRead) {
      try {
        const csvPath = join(CSV_DIR, file)
        const csvText = await readFile(csvPath, 'utf-8')
        const lines = csvText.trim().split('\n')
        
        if (lines.length < 2) continue
        
        // Первый файл определяет заголовки
        if (headers.length === 0) {
          headers = lines[0].split(',').map((h: string) => h.trim())
        }
        
        // Парсим данные из этого файла
        const fileItems = lines.slice(1).map((line: string) => {
          const values = line.split(',').map((v: string) => v.trim())
          const item: any = {}
          
          headers.forEach((header: string, i: number) => {
            item[header] = values[i] || ''
          })
          
          return item
        })
        
        allItems.push(...fileItems)
      } catch (error) {
        console.error(`Error reading file ${file}:`, error)
      }
    }
    
    if (allItems.length === 0) {
      return NextResponse.json({ 
        items: [],
        headers: [],
        count: 0,
        message: 'No data found in CSV files'
      })
    }
    
    // Добавляем ID к каждому элементу
    const items = allItems.map((item, index) => ({
      id: index + 1,
      ...item
    }))

    return NextResponse.json({ 
      items,
      headers,
      count: items.length 
    })
  } catch (error: any) {
    console.error('Pascal API error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch Pascal data' },
      { status: 500 }
    )
  }
}
