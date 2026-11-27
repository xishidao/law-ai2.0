@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist ".venv" (
  echo Создаю виртуальное окружение...
  py -m venv .venv
  if errorlevel 1 pause & exit /b 1
  call .venv\Scripts\activate
  python -m pip install --upgrade pip
  pip install -r requirements.txt
) else (
  call .venv\Scripts\activate
)
if not exist ".env" (
  copy .env.example .env >nul
  echo.
  echo Создан файл .env. Вставь API-ключ, сохрани файл и запусти start_windows.bat снова.
  notepad .env
  pause
  exit /b
)
echo.
echo Запускаю LAW AI...
echo Открой в браузере: http://127.0.0.1:8000
python -m uvicorn app:app --host 127.0.0.1 --port 8000
pause
