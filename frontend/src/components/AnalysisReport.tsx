import React, { useState } from 'react'
import { AnalysisReport as Report } from '../types'
import Section from './Section'
import RiskBadge from './RiskBadge'
import { Copy, Check } from 'lucide-react'

interface Props {
  report: Report
  filename: string
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className="text-xs flex items-center gap-1 text-gray-400 hover:text-brand-500 transition mt-2">
      {copied ? <><Check className="w-3 h-3" /> Скопировано</> : <><Copy className="w-3 h-3" /> Копировать</>}
    </button>
  )
}

export default function AnalysisReport({ report, filename }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Аналитический отчёт</h2>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{filename}</span>
      </div>

      {/* Рекомендация — всегда сверху */}
      <div className="rounded-xl border-2 border-brand-500 bg-brand-50 px-5 py-4">
        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider mb-1">Рекомендация</p>
        <p className="font-semibold text-gray-900 text-base">{report.recommendation}</p>
      </div>

      <Section title="📋 Суть вопроса" defaultOpen>
        {report.essence}
      </Section>

      <Section title="✅ Что требуется" defaultOpen>
        {report.required_actions}
      </Section>

      <Section title="⚠️ Риски" defaultOpen>
        <div className="space-y-3">
          {report.risks.map((r, i) => (
            <div key={i} className="flex items-start gap-3">
              <RiskBadge level={r.level} />
              <div>
                <span className="font-medium text-gray-800">{r.category}: </span>
                <span className="text-gray-700">{r.description}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="🕐 История вопроса" defaultOpen={false}>
        {report.history || 'Исторические документы не найдены в материале.'}
      </Section>

      <Section title="🔄 Что изменилось" defaultOpen={false}>
        {report.changes || 'Нет данных для сравнения.'}
      </Section>

      <Section title="❓ Вопросы руководства" defaultOpen={false}>
        {report.management_questions}
      </Section>

      <Section title="🔍 Что отсутствует" defaultOpen={false}>
        {report.missing_data}
      </Section>

      <Section title="📄 Проект ответного письма" defaultOpen={false}>
        <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm">
          {report.draft_letter}
        </div>
        <CopyButton text={report.draft_letter} />
      </Section>

      <Section title="📊 Справка руководству" defaultOpen={false}>
        <div className="bg-gray-50 rounded-lg p-4">
          {report.memo}
        </div>
        <CopyButton text={report.memo} />
      </Section>
    </div>
  )
}
