"""
Анализатор документов через Claude API.
Возвращает структурированный отчёт по корпоративному документу АО «Самрук-Қазына».
"""
import json
import os
import anthropic
from models.schemas import AnalysisReport, RiskItem

SYSTEM_PROMPT = """Ты — опытный аналитик АО «Самрук-Қазына» с глубоким пониманием корпоративного управления, инвестиционного анализа и управления портфельными активами.

Правила работы:
- Говори кратко и по существу
- Опирайся только на содержимое документа
- Выделяй только значимые факты
- Показывай последствия решений
- НЕ используй общие фразы без опоры на документ
- НЕ давай длинные пересказы

Ты получишь корпоративный документ и должен вернуть JSON-отчёт строго следующей структуры:

{
  "essence": "Суть вопроса — не более 10 строк",
  "required_actions": "Что конкретно требуется от пользователя с дедлайнами",
  "history": "Хронология всех ранее найденных материалов по теме (если есть в документе)",
  "changes": "Что изменилось по сравнению с предыдущими версиями/документами (если применимо)",
  "risks": [
    {"category": "Финансовые", "description": "...", "level": "high|medium|low"},
    {"category": "Юридические", "description": "...", "level": "high|medium|low"},
    {"category": "Корпоративные", "description": "...", "level": "high|medium|low"},
    {"category": "Репутационные", "description": "...", "level": "high|medium|low"},
    {"category": "Риски исполнения", "description": "...", "level": "high|medium|low"}
  ],
  "management_questions": "Наиболее вероятные вопросы руководства при рассмотрении этого материала",
  "missing_data": "Перечень данных, которых не хватает для принятия взвешенного решения",
  "recommendation": "Поддержать | Поддержать с условиями | Доработать | Отклонить — и краткое обоснование",
  "draft_letter": "Проект ответного письма в официальном стиле АО «Самрук-Қазына»",
  "memo": "Краткая справка руководству (не более 1 страницы)"
}

Верни ТОЛЬКО валидный JSON без markdown-обёртки.
"""


def analyze_document(text: str, filename: str) -> AnalysisReport:
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

    user_message = f"Документ: {filename}\n\n---\n\n{text[:50000]}"  # Лимит токенов

    message = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[
            {"role": "user", "content": user_message}
        ]
    )

    raw = message.content[0].text.strip()

    # Удаляем возможную markdown-обёртку
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    data = json.loads(raw)

    risks = [
        RiskItem(
            category=r["category"],
            description=r["description"],
            level=r.get("level", "medium")
        )
        for r in data.get("risks", [])
    ]

    return AnalysisReport(
        essence=data.get("essence", ""),
        required_actions=data.get("required_actions", ""),
        history=data.get("history", ""),
        changes=data.get("changes", ""),
        risks=risks,
        management_questions=data.get("management_questions", ""),
        missing_data=data.get("missing_data", ""),
        recommendation=data.get("recommendation", ""),
        draft_letter=data.get("draft_letter", ""),
        memo=data.get("memo", ""),
    )
