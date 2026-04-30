import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { NexoriaLogo } from "../brand";
import { useTheme } from "../contexts/ThemeContext";
import { api } from "../services/api";
import toast from "react-hot-toast";

const ThemeBtn = () => {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      style={{
        background: "var(--surface2)",
        border: "1.5px solid var(--border)",
        borderRadius: "var(--rf)",
        padding: "6px 13px",
        cursor: "pointer",
        fontSize: ".8rem",
        fontWeight: 600,
        color: "var(--text2)",
        fontFamily: "var(--font-body)",
      }}
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
};

const SUGGESTED_QUESTIONS = [
  "Analyse my marks and tell me what I'm best at",
  "Is my chosen career a good match for me?",
  "What entrance exams do I need to crack for my career?",
  "Why is my Science/Commerce/Arts score what it is?",
  "How can I improve my career success prediction?",
  "Tell me about JEE / NEET / CLAT based on my profile",
  "Which colleges should I realistically target?",
  "What should I focus on in the next 6 months?",
  "How do my personality and behaviour align with my career?",
  "What degree and college path do you recommend for me?",
];

const TypingDots = () => (
  <div
    style={{
      display: "flex",
      gap: 4,
      padding: "12px 16px",
      background: "var(--surface2)",
      borderRadius: "18px 18px 18px 4px",
      width: "fit-content",
    }}
  >
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "var(--muted)",
          animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
        }}
      />
    ))}
  </div>
);

const MessageBubble = ({ msg }) => {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: ".875rem",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background:
              "linear-gradient(135deg, var(--primary), var(--purple))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: ".9rem",
            flexShrink: 0,
            marginRight: 8,
            alignSelf: "flex-end",
            marginBottom: 2,
            boxShadow: "var(--sp)",
          }}
        >
          🎓
        </div>
      )}
      <div style={{ maxWidth: "75%" }}>
        {!isUser && (
          <div
            style={{
              fontSize: ".65rem",
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: 3,
              letterSpacing: 0.3,
              textTransform: "uppercase",
            }}
          >
            Nexoria Counsellor
          </div>
        )}
        <div
          style={{
            padding: "11px 16px",
            borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
            background: isUser ? "var(--primary)" : "var(--surface)",
            color: isUser ? "#fff" : "var(--text)",
            fontSize: ".875rem",
            lineHeight: 1.65,
            boxShadow: "var(--s2)",
            border: isUser ? "none" : "1px solid var(--border)",
            whiteSpace: "pre-wrap",
          }}
        >
          {msg.content}
        </div>
        {msg.ts && (
          <div
            style={{
              fontSize: ".62rem",
              color: "var(--muted)",
              marginTop: 3,
              textAlign: isUser ? "right" : "left",
            }}
          >
            {new Date(msg.ts).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const CounsellorChat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Load chat history
    api
      .get("/counsellor/history")
      .then((r) => {
        const hist = r.data.messages || [];
        if (hist.length > 0) {
          setMessages(hist);
          setShowSuggestions(false);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || sending) return;
    setInput("");
    setShowSuggestions(false);

    const userMsg = {
      role: "user",
      content: msg,
      ts: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      // Build history in format the backend expects (last 10 turns, excluding latest)
      const historyForApi = messages
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post("/counsellor/chat", {
        message: msg,
        history: historyForApi,
      });

      const aiMsg = {
        role: "assistant",
        content: res.data.reply,
        ts: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      const errMsg = {
        role: "assistant",
        content:
          "I'm having trouble connecting right now. Please check your internet connection and try again in a moment.",
        ts: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    }
    setSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearHistory = async () => {
    if (!window.confirm("Clear all chat history? This cannot be undone."))
      return;
    try {
      await api.delete("/counsellor/history");
      setMessages([]);
      setShowSuggestions(true);
      toast.success("Chat history cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  const WELCOME_MSG =
    "Hi! I'm your Nexoria AI Career Counsellor. I have full access to your profile — your marks, assessment scores, career preference, and ANN prediction results. Ask me anything about your career path, scores, entrance exams, or what you should do next. 🎓";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        fontFamily: "var(--font-body)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Nav */}
      <div className="app-nav" style={{ flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>
          <span style={{ color: "var(--border2)" }}>|</span>
          <NexoriaLogo size={26} showText />
          <span style={{ color: "var(--border2)" }}>|</span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: ".85rem",
              color: "var(--primary)",
            }}
          >
            AI Career Counsellor
          </span>
        </div>
        <div style={{ display: "flex", gap: ".625rem", alignItems: "center" }}>
          {messages.length > 0 && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={clearHistory}
              style={{ color: "var(--red)", fontSize: ".75rem" }}
            >
              🗑️ Clear
            </button>
          )}
          <ThemeBtn />
        </div>
      </div>

      <div
        style={{
          maxWidth: 760,
          margin: "0 auto",
          width: "100%",
          padding: "0 1rem",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        {/* Info banner */}
        <div
          style={{
            background: "var(--primary-l)",
            border: "1px solid var(--primary-m)",
            borderRadius: "var(--r3)",
            padding: ".75rem 1rem",
            margin: "1rem 0 .75rem",
            fontSize: ".8rem",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          <span>🔒</span>
          <span>
            This counsellor has your full profile: marks, test scores, and ANN
            career predictions. Ask anything specific — it will always reference{" "}
            <strong>your</strong> actual data.
          </span>
        </div>

        {/* Chat window */}
        <div
          style={{
            flex: 1,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--r4)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxShadow: "var(--s2)",
            minHeight: 0,
          }}
        >
          {/* Messages area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1.5rem",
              minHeight: 0,
            }}
          >
            {loadingHistory ? (
              <div
                style={{
                  textAlign: "center",
                  color: "var(--muted)",
                  fontSize: ".85rem",
                  paddingTop: "2rem",
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    border: "2px solid var(--border)",
                    borderTop: "2px solid var(--primary)",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    margin: "0 auto 8px",
                  }}
                />
                Loading history…
              </div>
            ) : (
              <>
                {/* Welcome message */}
                <MessageBubble
                  msg={{ role: "assistant", content: WELCOME_MSG }}
                />

                {/* Chat messages */}
                {messages.map((msg, i) => (
                  <MessageBubble key={i} msg={msg} />
                ))}

                {/* Typing indicator */}
                {sending && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      gap: 8,
                      marginBottom: ".875rem",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, var(--primary), var(--purple))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: ".9rem",
                        flexShrink: 0,
                      }}
                    >
                      🎓
                    </div>
                    <TypingDots />
                  </div>
                )}

                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Suggested questions */}
          {showSuggestions && !loadingHistory && messages.length === 0 && (
            <div
              style={{
                padding: "0 1.5rem 1rem",
                borderTop: "1px solid var(--border)",
                paddingTop: "1rem",
              }}
            >
              <div
                style={{
                  fontSize: ".72rem",
                  fontWeight: 700,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                  marginBottom: ".625rem",
                }}
              >
                Suggested questions
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: ".4rem" }}>
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "6px 13px",
                      borderRadius: "var(--rf)",
                      border: "1.5px solid var(--border)",
                      background: "var(--surface2)",
                      color: "var(--text2)",
                      fontSize: ".78rem",
                      fontWeight: 500,
                      cursor: "pointer",
                      fontFamily: "var(--font-body)",
                      transition: "all .15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--primary)";
                      e.currentTarget.style.color = "var(--primary)";
                      e.currentTarget.style.background = "var(--primary-l)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.color = "var(--text2)";
                      e.currentTarget.style.background = "var(--surface2)";
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input area */}
          <div
            style={{
              padding: "1rem 1.25rem",
              borderTop: "1px solid var(--border)",
              background: "var(--surface2)",
              display: "flex",
              gap: ".75rem",
              alignItems: "flex-end",
              flexShrink: 0,
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your career, scores, or next steps…"
              disabled={sending}
              rows={1}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "var(--r2)",
                border: "1.5px solid var(--border)",
                background: "var(--surface)",
                color: "var(--text)",
                fontFamily: "var(--font-body)",
                fontSize: ".875rem",
                outline: "none",
                resize: "none",
                lineHeight: 1.5,
                minHeight: 42,
                maxHeight: 140,
                transition: "border-color .2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "var(--primary)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "var(--border)";
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || sending}
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                border: "none",
                background:
                  input.trim() && !sending ? "var(--primary)" : "var(--bg2)",
                color: input.trim() && !sending ? "#fff" : "var(--muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: input.trim() && !sending ? "pointer" : "not-allowed",
                fontSize: "1.1rem",
                transition: "all .2s",
                flexShrink: 0,
                boxShadow: input.trim() && !sending ? "var(--sp)" : "none",
              }}
            >
              {sending ? (
                <span
                  style={{
                    width: 16,
                    height: 16,
                    border: "2px solid rgba(255,255,255,.3)",
                    borderTop: "2px solid #fff",
                    borderRadius: "50%",
                    display: "inline-block",
                    animation: "spin 1s linear infinite",
                  }}
                />
              ) : (
                "↑"
              )}
            </button>
          </div>

          {/* Helper text */}
          <div
            style={{
              padding: "4px 1.25rem 8px",
              fontSize: ".68rem",
              color: "var(--muted)",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            Press Enter to send · Shift+Enter for new line · Powered by Nexoria
            ANN + Gemini AI
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounsellorChat;
