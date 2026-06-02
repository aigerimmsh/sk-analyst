@echo off
echo ========================================
echo  СҚ Аналитик — запуск
echo ========================================

:: Запускаем бэкенд
start "Backend" cmd /k "cd backend && pip install -r requirements.txt && python main.py"

:: Небольшая пауза для старта бэкенда
timeout /t 3 /nobreak >nul

:: Запускаем фронтенд
start "Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo Бэкенд: http://localhost:8000
echo Фронтенд: http://localhost:3000
echo.
pause
