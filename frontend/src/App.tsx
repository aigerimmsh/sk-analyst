import React, { useState } from 'react'
import UploadZone from './components/UploadZone'
import AnalysisReportView from './components/AnalysisReport'
import ApiKeyInput from './components/ApiKeyInput'
import { AnalysisReport } from './types'
import { parseDocument } from './lib/parseDocument'
import { analyzeDocument } from './lib/analyze'
import { AlertCircle, RotateCcw } from 'lucide-react'

const STORAGE_KEY = 'sk_analyst_api_key'

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [filename, setFilename] = useState('')

  const handleApiKey = (key: string) => {
    setApiKey(key)
    localStorage.setItem(STORAGE_KEY, key)
  }

  const handleFile = async (file: File) => {
    if (!apiKey.startsWith('sk-ant-')) {
      setError('Введите корректный Anthropic API ключ (начинается с sk-ant-)')
      return
    }

    setLoading(true)
    setError(null)
    setReport(null)
    setFilename(file.name)

    try {
      setLoadingStep('Читаю документ...')
      const text = await parseDocument(file)

      if (!text.trim()) {
        throw new Error('Документ пустой или не удалось извлечь текст')
      }

      setLoadingStep('Анализирую через Claude AI...')
      const result = await analyzeDocument(text, file.name, apiKey)
      setReport(result)
    } catch (e: any) {
      setError(e?.message ?? 'Неизвестная ошибка')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const reset = () => {
    setReport(null)
    setError(null)
    setFilename('')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">СҚ</div>
          <div>
            <p className="font-bold text-gray-900 leading-tight">СҚ Аналитик</p>
            <p className="text-xs text-gray-500">АО «Самрук-Қазына»</p>
          </div>
        </div>
        {report && (
          <button onClick={reset} className="flex items-center gap-2 text-sm text-gray-600 hover:text-brand-500 transition">
            <RotateCcw className="w-4 h-4" />
            Новый документ
          </button>
        )}
      </header>

      {/* Main */}
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        {!report && (
          <>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Анализ корпоративных документов</h1>
              <p className="text-gray-500">Загрузите поручение, письмо, протокол или презентацию — получите готовый аналитический разбор за минуту.</p>
            </div>

            <ApiKeyInput apiKey={apiKey} onChange={handleApiKey} />

            <UploadZone onFile={handleFile} loading={loading} loadingStep={loadingStep} />
          </>
        )}

        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Ошибка</p>
              <p className="text-sm mt-1">{error}</p>
              <button onClick={reset} className="text-sm underline mt-2">Попробовать снова</button>
            </div>
          </div>
        )}

        {report && <AnalysisReportView report={report} filename={filename} />}
      </main>
    </div>
  )
}
