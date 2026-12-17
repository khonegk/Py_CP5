from datetime import datetime, timezone

import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()


def make_message(msg_type: str, username: str, text: str) -> dict:
    # Единый формат сообщения: type, username, text, timestamp
    return {
        "type": msg_type,
        "username": username,
        "text": text,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


class ConnectionManager:
    def __init__(self):
        # Активные подключения: имя пользователя -> WebSocket
        self.active: dict[str, WebSocket] = {}

    async def connect(self, username: str, websocket: WebSocket) -> bool:
        await websocket.accept()
        if username in self.active:
            # Имя занято: закрываем соединение с причиной
            await websocket.close(code=1008, reason="Имя уже занято")
            return False
        self.active[username] = websocket
        return True

    def disconnect(self, username: str):
        self.active.pop(username, None)

    async def broadcast(self, message: dict, exclude: str | None = None):
        dead = []
        for name, conn in self.active.items():
            if name == exclude:
                continue
            try:
                await conn.send_json(message)
            except Exception:
                dead.append(name)
        for name in dead:
            self.disconnect(name)


manager = ConnectionManager()


@app.websocket("/ws/{username}")
async def chat(websocket: WebSocket, username: str):
    if not await manager.connect(username, websocket):
        return

    # Остальные участники получают системное уведомление
    await manager.broadcast(
        make_message("system", "Система", f"{username} подключился к чату"),
        exclude=username,
    )
    try:
        while True:
            try:
                data = await websocket.receive_json()
            except ValueError:
                continue  # пришёл не JSON
            text = str(data.get("text", "")).strip() if isinstance(data, dict) else ""
            if text:
                await manager.broadcast(make_message("message", username, text))
    except WebSocketDisconnect:
        manager.disconnect(username)
        await manager.broadcast(
            make_message("system", "Система", f"{username} покинул чат")
        )


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
