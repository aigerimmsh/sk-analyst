import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface Props {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
  accent?: boolean
}

export default function Section({ title, children, defaultOpen = true, accent = false }: Props) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={`rounded-xl border ${accent ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white'} overflow-hidden`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left font-semibold text-gray-800 hover:bg-gray-50 transition"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed border-t border-gray-100">
          <div className="pt-4">{children}</div>
        </div>
      )}
    </div>
  )
}
