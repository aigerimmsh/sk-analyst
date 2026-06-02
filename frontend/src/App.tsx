import React, { useState } from 'react'
import axios from 'axios'
import UploadZone from './components/UploadZone'
import AnalysisReportView from './components/AnalysisReport'
import { AnalysisReport, AnalysisResponse } from './types'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<AnalysisReport | null>(null)
  const [filename, setFilename] = useState('')

  const handleFile = async (file: File) => {
    setLoading(true)
    setError(null)
    setReport(null)
    setFilename(file.name)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const { data } = await axios.post<AnalysisResponse>('/api/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 180_000,
      })
      if (data.success && data.report) {
        setReport(data.report)
      } else {
        setError(data.error ?? 'Неизвестная ошибка')
      }
    } catch (e: any) {
      const msg = e?.response?.data?.detail ?? e?.message ?? 'Ошибка соединения с сервером'
      setError(msg)
    } finally {
      setLoading(false)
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
          <button
            onClick={reset}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-brand-500 transition"
          >
            <RotateCcw className="w-4 h-4" />
            Новый документ
          </button>
        )}
      </header>

      {/* Main */}
      <main className="max-w-3xl mx-auto px-4 py-10">
        {!report && (
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Анализ корпоративных документов</h1>
            <p className="text-gray-500">Загрузите поручение, письмо, протокол или презентацию — получите готовый аналитический разбор за минуту.</p>
          </div>
        )}

        {!report && (
          <UploadZone onFile={handleFile} loading={loading} />
        )}

        {error && (
          <div className="mt-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Ошибка анализа</p>
              <p className="text-sm mt-1">{error}</p>
              <button onClick={reset} className="text-sm underline mt-2">Попробовать снова</button>
            </div>
          </div>
        )}

        {report && (
          <AnalysisReportView report={report} filename={filename} />
        )}
      </main>
    </div>
  )
}
