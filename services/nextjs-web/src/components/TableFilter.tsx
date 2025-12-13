'use client'

import { useState } from 'react'

interface TableFilterProps {
  columns: { key: string; label: string }[]
  onSort: (column: string, direction: 'asc' | 'desc') => void
  onSearch: (query: string) => void
}

export default function TableFilter({ columns, onSort, onSearch }: TableFilterProps) {
  const [sortColumn, setSortColumn] = useState('')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [searchQuery, setSearchQuery] = useState('')

  const handleSort = (column: string) => {
    const newDirection = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc'
    setSortColumn(column)
    setSortDirection(newDirection)
    onSort(column, newDirection)
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setSearchQuery(query)
    onSearch(query)
  }

  return (
    <div className="row mb-3 g-2 fade-in">
      <div className="col-md-6">
        <input
          type="text"
          className="form-control"
          placeholder="Поиск по ключевым словам..."
          value={searchQuery}
          onChange={handleSearch}
        />
      </div>
      <div className="col-md-3">
        <select 
          className="form-select"
          value={sortColumn}
          onChange={(e) => handleSort(e.target.value)}
        >
          <option value="">Сортировка по столбцу</option>
          {columns.map(col => (
            <option key={col.key} value={col.key}>{col.label}</option>
          ))}
        </select>
      </div>
      <div className="col-md-3">
        <select
          className="form-select"
          value={sortDirection}
          onChange={(e) => {
            setSortDirection(e.target.value as 'asc' | 'desc')
            if (sortColumn) onSort(sortColumn, e.target.value as 'asc' | 'desc')
          }}
        >
          <option value="asc">По возрастанию</option>
          <option value="desc">По убыванию</option>
        </select>
      </div>
    </div>
  )
}
