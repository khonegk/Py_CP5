import { useEffect, useRef, useState, type FormEvent } from "react";

type ChatMessage = {
  type: "message" | "system";
  username: string;
  text: string;
  timestamp: string;
};

const WS_URL = "ws://localhost:8000/ws";

type Props = {
  username: string;
  onLeave: () => void;
};

export default function Chat({ username, onLeave }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  const [closeInfo, setCloseInfo] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const logRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // Имя пользователя передаётся в path-параметре
    const ws = new WebSocket(`${WS_URL}/${encodeURIComponent(username)}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onmessage = (event) => {
      const msg: ChatMessage = JSON.parse(event.data);
      setMessages((prev) => [...prev, msg]);
    };
    ws.onclose = (event) => {
      setConnected(false);
      setCloseInfo(`Соединение закрыто (код ${event.code}). ${event.reason}`);
    };

    return () => {
      // не даём закрытому сокету менять состояние (StrictMode)
      ws.onopen = null;
      ws.onmessage = null;
      ws.onclose = null;
      ws.close();
    };
  }, [username]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    const ws = wsRef.current;
    if (trimmed && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ text: trimmed }));
      setText("");
    }
  };

  return (
    <div className="page">
      <h1>WebSocket Chat</h1>
      <p>
        Вы: <b>{username}</b> ({connected ? "в сети" : "не в сети"}){" "}
        <button type="button" onClick={onLeave}>
          Выйти
        </button>
      </p>

      <form onSubmit={handleSend}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Сообщение"
          disabled={!connected}
        />
        <button type="submit" disabled={!connected}>
          Отправить
        </button>
      </form>

      <ul id="log" ref={logRef}>
        {messages.map((m, i) =>
          m.type === "system" ? (
            <li key={i} className="system">
              {m.text}
            </li>
          ) : (
            <li key={i}>
              <b>{m.username}:</b> {m.text}
            </li>
          ),
        )}
        {closeInfo && <li className="system">{closeInfo}</li>}
      </ul>
    </div>
  );
}
