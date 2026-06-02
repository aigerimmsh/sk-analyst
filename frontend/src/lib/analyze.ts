import { AnalysisReport, RiskItem } from '../types'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY ?? ''

const PROMPT_TEMPLATE = (filename: string, text: string) => `
Ты — опытный аналитик АО «Самрук-Қазына» с глубоким пониманием корпоративного управления, инвестиционного анализа и управления портфельными активами.

Правила работы:
- Говори кратко и по существу
- Опирайся только на содержимое документа
- Выделяй только значимые факты
- Показывай последствия решений
- НЕ используй общие фразы без опоры на документ
- НЕ давай длинные пересказы

Документ: ${filename}

---

${text.slice(0, 100000)}

---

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
}
`

export async function analyzeDocument(
  text: string,
  filename: string,
): Promise<AnalysisReport> {
  if (!API_KEY) {
    throw new Error('API ключ не настроен. Добавьте VITE_GEMINI_API_KEY в GitHub Secrets.')
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: PROMPT_TEMPLATE(filename, text) }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4096,
        },
      }),
    }
  )

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `Ошибка Gemini API: ${response.status}`)
  }

  const data = await response.json()
  let raw: string = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? ''

  if (!raw) throw new Error('Gemini вернул пустой ответ')

  // Убираем возможную markdown-обёртку ```json ... ```
  if (raw.startsWith('```')) {
    raw = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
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
