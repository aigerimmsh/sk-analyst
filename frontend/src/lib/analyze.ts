import { AnalysisReport, RiskItem } from '../types'

const SYSTEM_PROMPT = `Ты — опытный аналитик АО «Самрук-Қазына» с глубоким пониманием корпоративного управления, инвестиционного анализа и управления портфельными активами.

Правила работы:
- Говори кратко и по существу
- Опирайся только на содержимое документа
- Выделяй только значимые факты
- Показывай последствия решений
- НЕ используй общие фразы без опоры на документ
- НЕ давай длинные пересказы

Верни ТОЛЬКО валидный JSON без markdown-обёртки следующей структуры:

{
  "essence": "Суть вопроса — не более 10 строк",
  "required_actions": "Что конкретно требуется от пользователя с дедлайнами",
  "history": "Хронология материалов по теме (если есть в документе)",
  "changes": "Что изменилось по сравнению с предыдущими версиями (если применимо)",
  "risks": [
    {"category": "Финансовые", "description": "...", "level": "high"},
    {"category": "Юридические", "description": "...", "level": "medium"},
    {"category": "Корпоративные", "description": "...", "level": "low"},
    {"category": "Репутационные", "description": "...", "level": "medium"},
    {"category": "Риски исполнения", "description": "...", "level": "low"}
  ],
  "management_questions": "Наиболее вероятные вопросы руководства",
  "missing_data": "Перечень данных, которых не хватает для решения",
  "recommendation": "Поддержать | Поддержать с условиями | Доработать | Отклонить — и краткое обоснование",
  "draft_letter": "Проект ответного письма в официальном стиле АО «Самрук-Қазына»",
  "memo": "Краткая справка руководству (не более 1 страницы)"
}`

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY ?? ''

export async function analyzeDocument(
  text: string,
  filename: string,
): Promise<AnalysisReport> {
  if (!API_KEY) throw new Error('API ключ не настроен. Добавьте VITE_ANTHROPIC_API_KEY в GitHub Secrets.')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Документ: ${filename}\n\n---\n\n${text.slice(0, 50000)}`,
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `Ошибка API: ${response.status}`)
  }

  const data = await response.json()
  let raw: string = data.content[0].text.trim()

  // Убираем возможную markdown-обёртку
  if (raw.startsWith('```')) {
    const parts = raw.split('```')
    raw = parts[1].startsWith('json') ? parts[1].slice(4) : parts[1]
    raw = raw.trim()
  }

  const parsed = JSON.parse(raw)

  const risks: RiskItem[] = (parsed.risks ?? []).map((r: any) => ({
    category: r.category,
    description: r.description,
    level: r.level ?? 'medium',
  }))

  return {
    essence: parsed.essence ?? '',
    required_actions: parsed.required_actions ?? '',
    history: parsed.history ?? '',
    changes: parsed.changes ?? '',
    risks,
    management_questions: parsed.management_questions ?? '',
    missing_data: parsed.missing_data ?? '',
    recommendation: parsed.recommendation ?? '',
    draft_letter: parsed.draft_letter ?? '',
    memo: parsed.memo ?? '',
  }
}
