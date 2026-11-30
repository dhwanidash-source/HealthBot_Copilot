import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { streamChat, fileToBase64 } from "../api";

const MAX_FILE_MB = 10;
// The backend sends attachments to the vision model as JPEG image blocks, so PDFs are not supported
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const timeLabel = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function TypingIndicator({ label }) {
  return (
    <div className="typing">
      <span className="dots">
        <i />
        <i />
        <i />
      </span>
      {label && <span className="typing-label">{label}</span>}
    </div>
  );
}

function Message({ msg, statusLabel }) {
  const isUser = msg.role === "user";
  return (
    <div className={`msg ${isUser ? "user" : "assistant"}`}>
      <div className="avatar">{isUser ? "👤" : "🩺"}</div>
      <div className="bubble">
        {msg.attachment && <div className="attachment">📎 {msg.attachment}</div>}
        {msg.pending ? (
          <TypingIndicator label={statusLabel} />
        ) : isUser ? (
          msg.content && <p className="user-text">{msg.content}</p>
        ) : (
          <div className="markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
          </div>
        )}
        {msg.streaming && <span className="cursor">▌</span>}
        {msg.time && <span className="time">{msg.time}</span>}
      </div>
    </div>
  );
}

export default function Chat({ user }) {
  const [messages, setMessages] = useState(() => [
    {
      id: uid(),
      role: "assistant",
      content: `Hello **${user.name}**! 👋 I am your secure clinical assistant. How can I help you today?`,
      time: timeLabel(),
    },
  ]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const abortRef = useRef(null);

  // Keep the newest message in view as tokens arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  // Reset textarea height after sending
  useEffect(() => {
    if (input === "" && textareaRef.current) textareaRef.current.style.height = "auto";
  }, [input]);

  // Cancel any in-flight request on unmount (e.g. logout)
  useEffect(() => () => abortRef.current?.abort(), []);

  function autoGrow(e) {
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  }

  function onPickFile(e) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!picked) return;
    if (!ALLOWED_TYPES.includes(picked.type)) {
      setError("Unsupported file type. Please attach a JPG or PNG image.");
      return;
    }
    if (picked.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`File is too large (max ${MAX_FILE_MB} MB).`);
      return;
    }
    setError("");
    setFile(picked);
  }

  async function send() {
    const text = input.trim();
    if ((!text && !file) || streaming) return;

    const attached = file;
    const botId = uid();
    const controller = new AbortController();
    abortRef.current = controller;

    setError("");
    setInput("");
    setFile(null);
    setStreaming(true);
    setStatus(
      attached ? "Vision agent analyzing uploaded document…" : "Medical agent analyzing…"
    );
    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", content: text, attachment: attached?.name, time: timeLabel() },
      { id: botId, role: "assistant", content: "", pending: true },
    ]);

    const patchBot = (fn) =>
      setMessages((prev) => prev.map((m) => (m.id === botId ? fn(m) : m)));

    try {
      const imageBase64 = attached ? await fileToBase64(attached) : null;
      await streamChat({
        userId: user.userId,
        message: text || "Please analyze this attached document.",
        imageBase64,
        signal: controller.signal,
        onToken: (chunk) =>
          patchBot((m) => ({ ...m, content: m.content + chunk, pending: false, streaming: true })),
      });
      patchBot((m) => ({
        ...m,
        pending: false,
        streaming: false,
        content: m.content || "_No response was received._",
        time: timeLabel(),
      }));
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
        patchBot((m) => ({
          ...m,
          pending: false,
          streaming: false,
          content: m.content
            ? `${m.content}\n\n⚠️ *(Connection interrupted.)*`
            : "⚠️ Something went wrong while contacting the assistant. Please try again.",
          time: timeLabel(),
        }));
      }
    } finally {
      setStreaming(false);
      setStatus("");
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="chat">
      <div className="messages">
        {messages.map((m) => (
          <Message key={m.id} msg={m} statusLabel={status} />
        ))}
        <div ref={bottomRef} />
      </div>

      {error && <div className="alert error chat-alert">❌ {error}</div>}

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {file && (
          <div className="file-chip">
            <span>📎 {file.name}</span>
            <button type="button" onClick={() => setFile(null)} aria-label="Remove attachment">
              ✕
            </button>
          </div>
        )}
        <div className="composer-row">
          <button
            type="button"
            className="icon-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={streaming}
            aria-label="Attach file"
            title="Attach a JPG or PNG image"
          >
            📎
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png"
            hidden
            onChange={onPickFile}
          />
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            placeholder="Type Message…"
            onChange={(e) => setInput(e.target.value)}
            onInput={autoGrow}
            onKeyDown={onKeyDown}
          />
          <button
            type="submit"
            className="send-btn"
            disabled={streaming || (!input.trim() && !file)}
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
      </form>
    </div>
  );
}
