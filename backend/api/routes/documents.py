from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import AnalysisResponse
from services.document_parser import parse_document
from services.analyzer import analyze_document

router = APIRouter(prefix="/api", tags=["documents"])


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(file: UploadFile = File(...)):
    """
    Принимает документ (PDF или DOCX), возвращает структурированный аналитический отчёт.
    """
    allowed = {".pdf", ".docx", ".doc", ".txt"}
    import pathlib
    ext = pathlib.Path(file.filename).suffix.lower()
    if ext not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Формат {ext} не поддерживается. Допустимые: PDF, DOCX, TXT"
        )

    file_bytes = await file.read()
    if len(file_bytes) > 20 * 1024 * 1024:  # 20 MB
        raise HTTPException(status_code=400, detail="Файл слишком большой (максимум 20 МБ)")

    try:
        text = parse_document(file.filename, file_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Ошибка при чтении документа: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=422, detail="Документ пустой или не удалось извлечь текст")

    try:
        report = analyze_document(text, file.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка анализа: {str(e)}")

    return AnalysisResponse(success=True, report=report)
