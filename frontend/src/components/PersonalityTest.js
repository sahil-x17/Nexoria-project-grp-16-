import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";

const QUESTIONS = [
  {
    id: 1,
    dim: "Openness",
    text: "I enjoy exploring new ideas and thinking about abstract concepts.",
  },
  {
    id: 2,
    dim: "Openness",
    text: "I adapt quickly to new environments and situations.",
  },
  {
    id: 3,
    dim: "Openness",
    text: "I enjoy creative or artistic activities and appreciate beauty.",
  },
  {
    id: 4,
    dim: "Openness",
    text: "I am curious about many different topics and subjects.",
  },
  {
    id: 5,
    dim: "Conscientiousness",
    text: "I plan my work in advance and follow through on commitments.",
  },
  {
    id: 6,
    dim: "Conscientiousness",
    text: "I pay close attention to detail in everything I do.",
  },
  {
    id: 7,
    dim: "Conscientiousness",
    text: "I complete tasks on time and rarely miss deadlines.",
  },
  {
    id: 8,
    dim: "Conscientiousness",
    text: "I set clear goals for myself and work persistently toward them.",
  },
  {
    id: 9,
    dim: "Extraversion",
    text: "I feel comfortable speaking in front of a group or audience.",
  },
  {
    id: 10,
    dim: "Extraversion",
    text: "I enjoy meeting new people and making new connections.",
  },
  {
    id: 11,
    dim: "Extraversion",
    text: "I feel energized after spending time with others.",
  },
  {
    id: 12,
    dim: "Extraversion",
    text: "I take initiative in group situations and enjoy leading.",
  },
  {
    id: 13,
    dim: "Agreeableness",
    text: "I genuinely care about others' well-being and feel empathy easily.",
  },
  {
    id: 14,
    dim: "Agreeableness",
    text: "I prefer cooperation over competition in most situations.",
  },
  {
    id: 15,
    dim: "Agreeableness",
    text: "I find it easy to understand and consider others' perspectives.",
  },
  {
    id: 16,
    dim: "Agreeableness",
    text: "I am generally trusting of other people's intentions.",
  },
  {
    id: 17,
    dim: "Stability",
    text: "I remain calm and composed under pressure.",
  },
  {
    id: 18,
    dim: "Stability",
    text: "I handle criticism without getting upset or defensive.",
  },
  {
    id: 19,
    dim: "Stability",
    text: "I recover quickly from setbacks and disappointments.",
  },
  {
    id: 20,
    dim: "Stability",
    text: "I do not worry excessively about things outside my control.",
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
  Openness: "var(--purple)",
  Conscientiousness: "var(--primary)",
  Extraversion: "var(--accent)",
  Agreeableness: "var(--green)",
  Stability: "var(--teal)",
};
const DIM_ICONS = {
  Openness: "🎨",
  Conscientiousness: "📋",
  Extraversion: "🌟",
  Agreeableness: "🤝",
  Stability: "⚖️",
};

const PersonalityTest = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);

  const answered = Object.keys(answers).length;
  const progress = (answered / QUESTIONS.length) * 100;
  const q = QUESTIONS[current];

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

  const unansweredIdx = QUESTIONS.map((q, i) =>
    answers[q.id] === undefined ? i : -1,
  ).filter((i) => i >= 0);

  const handleSubmit = async () => {
    if (unansweredIdx.length > 0) {
      toast.error(
        `${unansweredIdx.length} question${unansweredIdx.length > 1 ? "s" : ""} unanswered — please complete all questions`,
      );
      setCurrent(unansweredIdx[0]); // jump to first unanswered
      return;
    }
    setLoading(true);
    const scores = calcScores();
    try {
      await api.post("/tests/personality", { answers, scores });
      toast.success("Personality test completed!");
      navigate("/dashboard");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Failed to save");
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
              color: "var(--primary)",
            }}
          >
            🧠 Personality Assessment
          </span>
        </div>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {answered}/{QUESTIONS.length} answered
        </span>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Header */}
        <div
          style={{
            background:
              "linear-gradient(135deg, var(--primary), var(--purple))",
            borderRadius: "var(--r4)",
            padding: "1.5rem",
            color: "#fff",
            marginBottom: "1.5rem",
            boxShadow: "var(--sp)",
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
            Big Five Personality Assessment
          </h1>
          <p style={{ fontSize: "0.88rem", opacity: 0.85, lineHeight: 1.5 }}>
            20 questions assessing Openness, Conscientiousness, Extraversion,
            Agreeableness & Emotional Stability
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
                      ? "var(--primary)"
                      : "var(--bg2)",
                border: `1.5px solid ${i === current ? "var(--primary)" : answers[q2.id] !== undefined ? DIM_COLORS[q2.dim] : "var(--border)"}`,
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

        {/* Current Question */}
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

        {/* Navigation */}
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
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {current < QUESTIONS.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() =>
                  setCurrent((c) => Math.min(QUESTIONS.length - 1, c + 1))
                }
              >
                Next →
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  background: unansweredIdx.length > 0 ? "var(--muted)" : "",
                }}
              >
                {loading
                  ? "⏳ Saving..."
                  : unansweredIdx.length > 0
                    ? `${unansweredIdx.length} unanswered — complete all`
                    : "✓ Submit Test"}
              </button>
            )}
          </div>
        </div>

        {/* Dimension legend */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginTop: "1.5rem",
            justifyContent: "center",
          }}
        >
          {Object.entries(DIM_COLORS).map(([d, c]) => (
            <div
              key={d}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.75rem",
                color: "var(--muted)",
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: c,
                }}
              />
              {DIM_ICONS[d]} {d}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PersonalityTest;
