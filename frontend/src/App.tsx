import { useState, type FormEvent } from "react";
import Chat from "./Chat";
import "./App.css";

const FRIENDS = ["Magomed", "Ali", "Vagid"];

export default function App() {
  const [username, setUsername] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    const name = draft.trim();
    if (name) setUsername(name);
  };

  if (username) {
    return <Chat username={username} onLeave={() => setUsername(null)} />;
  }

  return (
    <div className="page">
      <h1>WebSocket Chat</h1>
      <form onSubmit={handleJoin}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ваше имя"
          maxLength={20}
        />
        <button type="submit">Войти</button>
      </form>
      <p>
        Или войти как:{" "}
        {FRIENDS.map((name) => (
          <button key={name} type="button" onClick={() => setUsername(name)}>
            {name}
          </button>
        ))}
      </p>
    </div>
  );
}
