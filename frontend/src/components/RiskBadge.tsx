import React from 'react'

interface Props {
  level: 'high' | 'medium' | 'low'
}

const MAP = {
  high:   { label: 'Высокий', cls: 'bg-red-100 text-red-700' },
  medium: { label: 'Средний', cls: 'bg-yellow-100 text-yellow-700' },
  low:    { label: 'Низкий',  cls: 'bg-green-100 text-green-700' },
}

export default function RiskBadge({ level }: Props) {
  const { label, cls } = MAP[level] ?? MAP.medium
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {label}
    </span>
  )
}
