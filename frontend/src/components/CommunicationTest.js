import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";

const QUESTIONS = [
  {
    id: 1,
    dim: "Verbal",
    text: "I express my ideas clearly and confidently in face-to-face conversations.",
  },
  {
    id: 2,
    dim: "Verbal",
    text: "I feel comfortable presenting information to an audience.",
  },
  {
    id: 3,
    dim: "Verbal",
    text: "I can explain complex or technical topics in simple, clear language.",
  },
  {
    id: 4,
    dim: "Verbal",
    text: "I maintain an appropriate tone and pace when speaking professionally.",
  },
  {
    id: 5,
    dim: "Written",
    text: "I can write well-structured reports, emails, or essays.",
  },
  {
    id: 6,
    dim: "Written",
    text: "I proofread my written communication for clarity and errors.",
  },
  {
    id: 7,
    dim: "Written",
    text: "I adapt my writing style depending on the audience (formal/informal).",
  },
  {
    id: 8,
    dim: "Written",
    text: "I can summarize long documents or meeting notes accurately.",
  },
  {
    id: 9,
    dim: "Listening",
    text: "I listen carefully and do not interrupt others while they are speaking.",
  },
  {
    id: 10,
    dim: "Listening",
    text: "I ask clarifying questions to ensure I have understood correctly.",
  },
  {
    id: 11,
    dim: "Listening",
    text: "I can follow complex verbal instructions without needing them repeated.",
  },
  {
    id: 12,
    dim: "Listening",
    text: "I give my full attention to the speaker and avoid distractions.",
  },
  {
    id: 13,
    dim: "Interpersonal",
    text: "I build rapport and trust quickly with new people.",
  },
  {
    id: 14,
    dim: "Interpersonal",
    text: "I communicate my needs and boundaries in a direct and respectful manner.",
  },
  {
    id: 15,
    dim: "Interpersonal",
    text: "I give and receive constructive feedback professionally.",
  },
  {
    id: 16,
    dim: "Interpersonal",
    text: "I handle difficult or sensitive conversations with tact and empathy.",
  },
  {
    id: 17,
    dim: "Digital",
    text: "I communicate effectively via email, messaging, and digital platforms.",
  },
  {
    id: 18,
    dim: "Digital",
    text: "I can conduct or participate effectively in online meetings or video calls.",
  },
  {
    id: 19,
    dim: "Digital",
    text: "I present data or findings using digital tools (slides, charts, reports).",
  },
  {
    id: 20,
    dim: "Digital",
    text: "I maintain professionalism in all digital communications.",
  },
];

const SCALE = [
  "Strongly Disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly Agree",
];
const DIM_COLORS = {
  Verbal: "var(--accent)",
  Written: "var(--primary)",
  Listening: "var(--teal)",
  Interpersonal: "var(--green)",
  Digital: "var(--purple)",
};
const DIM_ICONS = {
  Verbal: "🗣️",
  Written: "✍️",
  Listening: "👂",
  Interpersonal: "🤝",
  Digital: "💻",
};

const CommunicationTest = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);

  const answered = Object.keys(answers).length;
  const q = QUESTIONS[current];
  const progress = (answered / QUESTIONS.length) * 100;

  const handleAnswer = (qid, val) => {
    setAnswers((a) => ({ ...a, [qid]: val }));
    // No auto-advance — user controls navigation manually to avoid skipping
  };

  const calcScores = () => {
    const dims = {};
    QUESTIONS.forEach((q) => {
      if (!dims[q.dim]) dims[q.dim] = [];
      dims[q.dim].push(answers[q.id] ?? 3);
    });
    const scores = {};
    Object.entries(dims).forEach(([d, vals]) => {
      scores[d] = Math.round(
        (vals.reduce((a, v) => a + v, 0) / (vals.length * 5)) * 100,
      );
    });
    scores.overall = Math.round(
      Object.values(scores).reduce((a, v) => a + v, 0) / 5,
    );
    return scores;
  };

  const handleSubmit = async () => {
    const unansweredList = QUESTIONS.map((q, i) =>
      answers[q.id] === undefined ? i : -1,
    ).filter((i) => i >= 0);
    if (unansweredList.length > 0) {
      toast.error(
        unansweredList.length +
          " question" +
          (unansweredList.length > 1 ? "s" : "") +
          " unanswered",
      );
      setCurrent(unansweredList[0]);
      return;
    }
    setLoading(true);
    try {
      await api.post("/tests/communication", { answers, scores: calcScores() });
      toast.success("Communication test completed!");
      navigate("/dashboard");
    } catch (e) {
      toast.error("Failed to save");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="app-nav">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => navigate("/dashboard")}
            className="btn btn-ghost btn-sm"
          >
            ← Dashboard
          </button>
          <span style={{ color: "var(--border2)" }}>|</span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "1rem",
              color: "var(--teal)",
            }}
          >
            🗣️ Communication Assessment
          </span>
        </div>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {answered}/{QUESTIONS.length} answered
        </span>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div
          style={{
            background: "linear-gradient(135deg, var(--teal), var(--primary))",
            borderRadius: "var(--r4)",
            padding: "1.5rem",
            color: "#fff",
            marginBottom: "1.5rem",
            boxShadow: "0 6px 20px rgba(8,145,178,.25)",
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.4rem",
              marginBottom: 6,
            }}
          >
            Communication Skills Assessment
          </h1>
          <p style={{ fontSize: "0.88rem", opacity: 0.85 }}>
            Assessing Verbal, Written, Listening, Interpersonal & Digital
            communication skills
          </p>
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 6,
                fontSize: "0.78rem",
                opacity: 0.8,
              }}
            >
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div
              style={{
                height: 6,
                background: "rgba(255,255,255,0.25)",
                borderRadius: "var(--rf)",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  background: "#fff",
                  borderRadius: "var(--rf)",
                  transition: "width 0.4s ease",
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            marginBottom: "1.5rem",
          }}
        >
          {QUESTIONS.map((q2, i) => (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background:
                  answers[q2.id] !== undefined
                    ? DIM_COLORS[q2.dim]
                    : i === current
                      ? "var(--teal)"
                      : "var(--bg2)",
                border: `1.5px solid ${i === current ? "var(--teal)" : answers[q2.id] !== undefined ? DIM_COLORS[q2.dim] : "var(--border)"}`,
                cursor: "pointer",
                transition: "all 0.15s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.55rem",
                color:
                  answers[q2.id] !== undefined || i === current
                    ? "#fff"
                    : "var(--muted)",
                fontWeight: 700,
              }}
            >
              {answers[q2.id] !== undefined ? "✓" : i + 1}
            </div>
          ))}
        </div>

        <div
          className="question-card fade-up"
          style={{ marginBottom: "1.5rem" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: "0.75rem",
            }}
          >
            <span
              className="badge"
              style={{
                background: DIM_COLORS[q.dim] + "18",
                color: DIM_COLORS[q.dim],
                border: `1px solid ${DIM_COLORS[q.dim]}40`,
              }}
            >
              {DIM_ICONS[q.dim]} {q.dim}
            </span>
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--muted)",
                marginLeft: "auto",
              }}
            >
              Q{current + 1} of {QUESTIONS.length}
            </span>
          </div>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              fontSize: "1.05rem",
              color: "var(--text)",
              lineHeight: 1.5,
              marginBottom: "1.25rem",
            }}
          >
            {q.text}
          </h3>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {SCALE.map((label, idx) => {
              const val = idx + 1;
              const sel = answers[q.id] === val;
              return (
                <div
                  key={idx}
                  onClick={() => handleAnswer(q.id, val)}
                  style={{
                    flex: 1,
                    minWidth: 80,
                    padding: "10px 8px",
                    borderRadius: "var(--r2)",
                    border: `1.5px solid ${sel ? DIM_COLORS[q.dim] : "var(--border)"}`,
                    background: sel
                      ? DIM_COLORS[q.dim] + "15"
                      : "var(--surface2)",
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "all 0.15s",
                    color: sel ? DIM_COLORS[q.dim] : "var(--text2)",
                    fontWeight: sel ? 600 : 400,
                    fontSize: "0.78rem",
                    lineHeight: 1.3,
                  }}
                >
                  <div style={{ fontSize: "1rem", marginBottom: 4 }}>
                    {["😞", "🙁", "😐", "🙂", "😊"][idx]}
                  </div>
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <button
            className="btn btn-secondary"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
          >
            ← Prev
          </button>
          {current < QUESTIONS.length - 1 ? (
            <button
              className="btn btn-primary"
              style={{ background: "var(--teal)" }}
              onClick={() =>
                setCurrent((c) => Math.min(QUESTIONS.length - 1, c + 1))
              }
            >
              Next →
            </button>
          ) : (
            <button
              className="btn btn-primary"
              style={{ background: "var(--teal)" }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "⏳"
                : answered < QUESTIONS.length
                  ? `${QUESTIONS.length - answered} left`
                  : "✓ Submit Test"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommunicationTest;
