# Чат в реальном времени: FastAPI WebSocket + React

## Backend (http://127.0.0.1:8000)

    cd backend
    pip install -r requirements.txt
    python main.py

Тесты:

    pytest

## Frontend (http://localhost:5173)

    cd frontend
    npm install
    npm run dev

## Проверка

Откройте http://localhost:5173 в двух вкладках, войдите под разными именами
(например, Magomed и Ali) и обменяйтесь сообщениями. Подключение и выход
участников отображаются курсивом по центру.
