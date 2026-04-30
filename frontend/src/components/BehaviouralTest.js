import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";

const QUESTIONS = [
  {
    id: 1,
    dim: "Work Ethic",
    text: "When given a task, I start working on it immediately without procrastinating.",
  },
  {
    id: 2,
    dim: "Work Ethic",
    text: "I hold myself to high standards and am not satisfied with mediocre work.",
  },
  {
    id: 3,
    dim: "Work Ethic",
    text: "I voluntarily take on extra responsibilities when I see a need.",
  },
  {
    id: 4,
    dim: "Work Ethic",
    text: "I maintain high productivity even when I am not being supervised.",
  },
  {
    id: 5,
    dim: "Leadership",
    text: "I naturally take charge when my group needs direction.",
  },
  {
    id: 6,
    dim: "Leadership",
    text: "I can motivate and inspire others to work toward a common goal.",
  },
  {
    id: 7,
    dim: "Leadership",
    text: "I handle conflict within a team constructively and diplomatically.",
  },
  {
    id: 8,
    dim: "Leadership",
    text: "I make decisions confidently even in uncertain situations.",
  },
  {
    id: 9,
    dim: "Teamwork",
    text: "I prefer working in a team over working alone.",
  },
  {
    id: 10,
    dim: "Teamwork",
    text: "I actively support and contribute to the success of my teammates.",
  },
  {
    id: 11,
    dim: "Teamwork",
    text: "I adapt my approach based on team feedback and group dynamics.",
  },
  {
    id: 12,
    dim: "Teamwork",
    text: "I share credit for success with others who contributed.",
  },
  {
    id: 13,
    dim: "Problem Solving",
    text: "I approach problems analytically, breaking them into smaller parts.",
  },
  {
    id: 14,
    dim: "Problem Solving",
    text: "I come up with creative solutions that others might overlook.",
  },
  {
    id: 15,
    dim: "Problem Solving",
    text: "I remain persistent in solving difficult problems even when stuck.",
  },
  {
    id: 16,
    dim: "Problem Solving",
    text: "I learn from mistakes and apply those lessons to future challenges.",
  },
  {
    id: 17,
    dim: "Time Management",
    text: "I prioritize my tasks effectively based on urgency and importance.",
  },
  {
    id: 18,
    dim: "Time Management",
    text: "I rarely miss deadlines or arrive late to commitments.",
  },
  {
    id: 19,
    dim: "Time Management",
    text: "I can manage multiple tasks simultaneously without losing quality.",
  },
  {
    id: 20,
    dim: "Time Management",
    text: "I set realistic goals and manage my expectations accordingly.",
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
  "Work Ethic": "var(--primary)",
  Leadership: "var(--purple)",
  Teamwork: "var(--green)",
  "Problem Solving": "var(--accent)",
  "Time Management": "var(--teal)",
};
const DIM_ICONS = {
  "Work Ethic": "💼",
  Leadership: "🌟",
  Teamwork: "🤝",
  "Problem Solving": "🔍",
  "Time Management": "⏱️",
};

const BehaviouralTest = () => {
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
      await api.post("/tests/behavioural", { answers, scores: calcScores() });
      toast.success("Behavioural test completed!");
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
              color: "var(--purple)",
            }}
          >
            💼 Behavioural Assessment
          </span>
        </div>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {answered}/{QUESTIONS.length} answered
        </span>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div
          style={{
            background: "linear-gradient(135deg, var(--purple), var(--accent))",
            borderRadius: "var(--r4)",
            padding: "1.5rem",
            color: "#fff",
            marginBottom: "1.5rem",
            boxShadow: "0 6px 20px rgba(124,58,237,.25)",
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
            Behavioural Profile Assessment
          </h1>
          <p style={{ fontSize: "0.88rem", opacity: 0.85 }}>
            Assessing Work Ethic, Leadership, Teamwork, Problem Solving & Time
            Management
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

        {/* Question dots */}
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
                      ? "var(--purple)"
                      : "var(--bg2)",
                border: `1.5px solid ${i === current ? "var(--purple)" : answers[q2.id] !== undefined ? DIM_COLORS[q2.dim] : "var(--border)"}`,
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
              style={{ background: "var(--purple)" }}
              onClick={() =>
                setCurrent((c) => Math.min(QUESTIONS.length - 1, c + 1))
              }
            >
              Next →
            </button>
          ) : (
            <button
              className="btn btn-primary"
              style={{ background: "var(--purple)" }}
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

export default BehaviouralTest;
