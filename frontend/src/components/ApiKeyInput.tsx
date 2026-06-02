import React, { useState } from 'react'
import { Key, Eye, EyeOff, CheckCircle } from 'lucide-react'

interface Props {
  apiKey: string
  onChange: (key: string) => void
}

export default function ApiKeyInput({ apiKey, onChange }: Props) {
  const [show, setShow] = useState(false)

  const saved = apiKey.startsWith('sk-ant-') && apiKey.length > 20

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3">
      <Key className="w-4 h-4 text-gray-400 flex-shrink-0" />
      <input
        type={show ? 'text' : 'password'}
        value={apiKey}
        onChange={e => onChange(e.target.value)}
        placeholder="Anthropic API ключ  (sk-ant-...)"
        className="flex-1 text-sm outline-none bg-transparent text-gray-800 placeholder-gray-400"
        spellCheck={false}
      />
      <button onClick={() => setShow(!show)} className="text-gray-400 hover:text-gray-600 transition">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
      {saved && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
    </div>
  )
}
