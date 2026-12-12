import { useEffect, useRef, useState } from 'react';
import {
  OWNER_WHATSAPP_DISPLAY,
  quickQuestions,
  routeMessage,
  welcomeMessage,
  whatsappAction,
} from '../data/chat.js';
import { askGemini } from '../lib/gemini.js';

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.14-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.14.2 2.1 3.2 5.07 4.48.71.31 1.27.49 1.7.63.71.22 1.36.19 1.87.11.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.58-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.22-3.74.99 1-3.65-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [
    { id: 1, from: 'bot', ...welcomeMessage },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const idRef = useRef(2);
  const historyRef = useRef([]);
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, typing, open]);

  const push = (from, payload) => {
    setMessages((previous) => [
      ...previous,
      { id: idRef.current, from, ...payload },
    ]);
    idRef.current += 1;
  };

  const remember = (question, answer) => {
    historyRef.current = [
      ...historyRef.current,
      { role: 'user', parts: [{ text: question }] },
      { role: 'model', parts: [{ text: answer }] },
    ].slice(-10);
  };

  const send = async (raw) => {
    const text = raw.trim().slice(0, 300);
    if (!text || typing) return;

    push('user', { text });
    setDraft('');

    const local = routeMessage(text);
    if (local) {
      setTyping(true);
      timerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        push('bot', local);
        remember(text, local.text);
        setTyping(false);
      }, 450);
      return;
    }

    setTyping(true);
    const history = [
      ...historyRef.current,
      { role: 'user', parts: [{ text }] },
    ].slice(-10);

    try {
      const reply = await askGemini(history);
      if (!mountedRef.current) return;
      const mentionsWhatsApp = /whatsapp|951\s*012\s*633/i.test(reply);
      push('bot', {
        text: reply,
        ...(mentionsWhatsApp ? { action: whatsappAction } : {}),
      });
      remember(text, reply);
    } catch {
      if (!mountedRef.current) return;
      push('bot', {
        text: `No pude conectarme en este momento 😅. Puedo contarte lo básico: hay 20 puertas con una foto y una dedicatoria cada una, una carta larga al final y música en toda la página. Si tu pregunta es sobre la persona que la hizo, escríbele por WhatsApp al ${OWNER_WHATSAPP_DISPLAY}.`,
        action: whatsappAction,
      });
    } finally {
      if (mountedRef.current) setTyping(false);
    }
  };

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={`chat-launcher${open ? ' is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="page-chat"
        aria-label={open ? 'Cerrar el chat de preguntas' : 'Abrir el chat de preguntas'}
      >
        <ChatIcon />
        {!open && <span className="chat-launcher-pulse" aria-hidden="true" />}
      </button>

      {open && (
        <section
          className="chat-panel"
          id="page-chat"
          role="dialog"
          aria-label="Preguntas sobre la página"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <header className="chat-head">
            <span className="chat-head-icon" aria-hidden="true">
              <ChatIcon />
            </span>
            <div>
              <p className="chat-title">Preguntas</p>
              <p className="chat-sub">El calendario responde</p>
            </div>
            <button
              type="button"
              className="chat-close"
              onClick={close}
              aria-label="Cerrar el chat"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className="chat-messages" ref={listRef} aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`chat-msg ${message.from}`}>
                {message.text}
                {message.action && (
                  <a
                    className="chat-wa"
                    href={message.action.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <WhatsAppIcon />
                    {message.action.label}
                  </a>
                )}
              </div>
            ))}
            {typing && (
              <div className="chat-msg bot chat-typing" aria-label="Escribiendo">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>

          <div className="chat-quick">
            {quickQuestions.map((question) => (
              <button
                key={question}
                type="button"
                className="chat-chip"
                onClick={() => send(question)}
                disabled={typing}
              >
                {question}
              </button>
            ))}
          </div>

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            <input
              ref={inputRef}
              className="chat-input"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Escribe tu pregunta…"
              aria-label="Escribe tu pregunta"
              maxLength={300}
              autoComplete="off"
            />
            <button
              type="submit"
              className="chat-send"
              aria-label="Enviar pregunta"
              disabled={typing || !draft.trim()}
            >
              <SendIcon />
            </button>
          </form>

          <p className="chat-foot">
            ¿Algo personal?{' '}
            <a href={whatsappAction.href} target="_blank" rel="noreferrer">
              WhatsApp 951 012 633
            </a>
          </p>
        </section>
      )}
    </>
  );
}
