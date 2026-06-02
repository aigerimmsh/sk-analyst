from pydantic import BaseModel
from typing import Optional, List


class AnalysisRequest(BaseModel):
    filename: str
    text: str


class RiskItem(BaseModel):
    category: str
    description: str
    level: str  # high / medium / low


class AnalysisReport(BaseModel):
    essence: str           # Суть вопроса
    required_actions: str  # Что требуется
    history: str           # История вопроса
    changes: str           # Что изменилось
    risks: List[RiskItem]  # Риски
    management_questions: str  # Вопросы руководства
    missing_data: str      # Что отсутствует
    recommendation: str    # Рекомендация
    draft_letter: str      # Проект ответного письма
    memo: str              # Справка руководству


class AnalysisResponse(BaseModel):
    success: bool
    report: Optional[AnalysisReport] = None
    error: Optional[str] = None
