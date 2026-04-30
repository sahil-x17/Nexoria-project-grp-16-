import React, { useEffect, useState } from "react";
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

const AptitudeTest = () => {
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [careerField, setCareerField] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [initializing, setInit] = useState(true);
  const [showResults, setShowResults] = useState(null);

  useEffect(() => {
    api
      .post("/career-test/generate")
      .then((r) => {
        const { session_id, career_field, questions: qs } = r.data;
        setSessionId(session_id);
        setCareerField(career_field || "Career");
        setQuestions(qs || []);
      })
      .catch((e) =>
        toast.error(e.response?.data?.detail || "Failed to generate test"),
      )
      .finally(() => setInit(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selectAnswer = (id, idx) => setAnswers((p) => ({ ...p, [id]: idx }));
  const goNext = () =>
    setCurrentQ((q) => Math.min(q + 1, questions.length - 1));
  const goPrev = () => setCurrentQ((q) => Math.max(q - 1, 0));

  const handleSubmit = async () => {
    if (!sessionId) {
      toast.error("No session. Please restart.");
      return;
    }
    setLoading(true);
    try {
      const arr = questions.map((q) =>
        answers[q.runtimeId] !== undefined ? answers[q.runtimeId] : -1,
      );
      const r = await api.post("/career-test/submit", {
        session_id: sessionId,
        answers: arr,
      });
      setShowResults(r.data);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Failed to submit test");
    }
    setLoading(false);
  };

  const answered = Object.keys(answers).length;
  const total = questions.length;
  const progress = total ? ((currentQ + 1) / total) * 100 : 0;
  const q = questions[currentQ];

  // Loading
  if (initializing)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1.5rem",
          fontFamily: "var(--font-body)",
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            border: "3px solid var(--border)",
            borderTop: "3px solid var(--primary)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              color: "var(--text)",
              fontSize: "1rem",
              marginBottom: 6,
            }}
          >
            Preparing Your Aptitude Test
          </div>
          <div style={{ color: "var(--muted)", fontSize: ".82rem" }}>
            ANN model tailoring questions to your profile…
          </div>
        </div>
      </div>
    );

  // No questions — likely career preference not set
  if (!questions.length)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-body)",
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem", maxWidth: 480 }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "var(--accent-l)",
              border: "2px solid var(--accent-m)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2.5rem",
              margin: "0 auto 1.5rem",
            }}
          >
            🔒
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text)",
              fontSize: "1.4rem",
              marginBottom: ".75rem",
            }}
          >
            Aptitude Test Locked
          </h2>
          <p
            style={{
              color: "var(--muted)",
              marginBottom: ".75rem",
              fontSize: ".9rem",
              lineHeight: 1.6,
            }}
          >
            The Aptitude Test is personalised to your chosen career field. You
            must complete your{" "}
            <strong style={{ color: "var(--text)" }}>Academic Records</strong>{" "}
            and set your{" "}
            <strong style={{ color: "var(--text)" }}>Career Preference</strong>{" "}
            first.
          </p>
          <div
            style={{
              background: "var(--surface2)",
              borderRadius: "var(--r3)",
              padding: "1rem",
              marginBottom: "1.5rem",
              textAlign: "left",
            }}
          >
            <div
              style={{
                fontSize: ".82rem",
                color: "var(--text2)",
                lineHeight: 1.8,
              }}
            >
              <div>{"✅"} Step 1 — Personal Info</div>
              <div>{"📚"} Step 2 — Academic Records (required)</div>
              <div>{"🎯"} Step 3 — Career Preference (required)</div>
              <div style={{ color: "var(--primary)", fontWeight: 600 }}>
                {"🔓"} Step 4 — Aptitude Test ← you are here
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              className="btn btn-primary"
              onClick={() => navigate("/career-preference")}
            >
              Set Career Preference →
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/academic-form")}
            >
              Academic Records
            </button>
          </div>
        </div>
      </div>
    );

  // Results screen
  if (showResults)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-body)",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: 500, width: "100%", textAlign: "center" }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--green), var(--teal))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2.5rem",
              margin: "0 auto 1.5rem",
              boxShadow: "var(--sg)",
            }}
          >
            🏆
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.75rem",
              color: "var(--text)",
              marginBottom: ".5rem",
            }}
          >
            Test Complete!
          </h1>
          <p
            style={{
              color: "var(--muted)",
              fontSize: ".9rem",
              marginBottom: "1.5rem",
            }}
          >
            {careerField} Aptitude Assessment
          </p>
          <div
            className="card"
            style={{ marginBottom: "1.5rem", padding: "2rem" }}
          >
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "3.5rem",
                color:
                  showResults.total_score >= 70
                    ? "var(--green)"
                    : showResults.total_score >= 50
                      ? "var(--accent)"
                      : "var(--red)",
                lineHeight: 1,
                marginBottom: ".5rem",
              }}
            >
              {showResults.total_score}%
            </div>
            <div
              style={{
                color: "var(--muted)",
                fontSize: ".9rem",
                marginBottom: "1.25rem",
              }}
            >
              {showResults.correct} out of {showResults.total} correct
            </div>
            <div className="progress-bar" style={{ height: 10 }}>
              <div
                className="progress-fill"
                style={{
                  width: `${showResults.total_score}%`,
                  background:
                    showResults.total_score >= 70
                      ? "var(--green)"
                      : showResults.total_score >= 50
                        ? "var(--accent)"
                        : "var(--red)",
                }}
              />
            </div>
            <div
              style={{
                marginTop: "1rem",
                padding: ".75rem",
                background: "var(--bg2)",
                borderRadius: "var(--r2)",
                fontSize: ".82rem",
                color: "var(--text2)",
              }}
            >
              {showResults.total_score >= 80
                ? "🌟 Excellent! Strong aptitude for " + careerField
                : showResults.total_score >= 60
                  ? "✅ Good performance — keep building your knowledge"
                  : "📚 Keep practising — improvement comes with study"}
            </div>
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate("/dashboard")}
            style={{ width: "100%" }}
          >
            Go to Dashboard →
          </button>
        </div>
      </div>
    );

  // Main test UI — fully uses Nexoria CSS variables
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        fontFamily: "var(--font-body)",
        color: "var(--text)",
      }}
    >
      {/* Nav */}
      <div className="app-nav">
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
            Aptitude Test
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ fontSize: ".82rem", color: "var(--muted)" }}>
            {answered}/{total} answered
          </span>
          <ThemeBtn />
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Header banner */}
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
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  marginBottom: 4,
                }}
              >
                🧠 {careerField} Aptitude Test
              </h1>
              <p style={{ fontSize: ".82rem", opacity: 0.85 }}>
                {total} career-specific questions tailored to your profile
              </p>
            </div>
            <div
              style={{
                background: "rgba(255,255,255,.18)",
                borderRadius: "var(--rf)",
                padding: "5px 14px",
                fontSize: ".8rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              Q {currentQ + 1} / {total}
            </div>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: ".75rem",
                opacity: 0.8,
                marginBottom: 5,
              }}
            >
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div
              style={{
                height: 6,
                background: "rgba(255,255,255,.25)",
                borderRadius: "var(--rf)",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  background: "#fff",
                  borderRadius: "var(--rf)",
                  transition: "width .35s ease",
                }}
              />
            </div>
          </div>
        </div>

        {/* Question dot navigator */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            marginBottom: "1.5rem",
          }}
        >
          {questions.map((_, i) => {
            const isDone = answers[questions[i]?.runtimeId] !== undefined;
            const isCurrent = i === currentQ;
            return (
              <div
                key={i}
                onClick={() => setCurrentQ(i)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  cursor: "pointer",
                  transition: "all .15s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: ".6rem",
                  fontWeight: 700,
                  background: isCurrent
                    ? "var(--primary)"
                    : isDone
                      ? "var(--green)"
                      : "var(--bg2)",
                  border: `1.5px solid ${isCurrent ? "var(--primary)" : isDone ? "var(--green)" : "var(--border)"}`,
                  color: isCurrent || isDone ? "#fff" : "var(--muted)",
                }}
              >
                {isDone && !isCurrent ? "✓" : i + 1}
              </div>
            );
          })}
        </div>

        {/* Question card */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              marginBottom: "1.25rem",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--r2)",
                background: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: ".9rem",
                color: "#fff",
                flexShrink: 0,
              }}
            >
              {currentQ + 1}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: "1.05rem",
                color: "var(--text)",
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {q?.question}
            </h2>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: ".625rem" }}
          >
            {q?.options?.map((opt, idx) => {
              const sel = answers[q.runtimeId] === idx;
              return (
                <div
                  key={idx}
                  onClick={() => selectAnswer(q.runtimeId, idx)}
                  style={{
                    padding: "1rem 1.25rem",
                    border: `2px solid ${sel ? "var(--primary)" : "var(--border)"}`,
                    borderRadius: "var(--r3)",
                    background: sel ? "var(--primary-l)" : "var(--surface2)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    transition: "all .15s",
                    boxShadow: sel ? "0 0 0 3px var(--primary-m)" : "none",
                  }}
                >
                  {/* Radio */}
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      border: `2px solid ${sel ? "var(--primary)" : "var(--border)"}`,
                      background: sel ? "var(--primary)" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "all .15s",
                    }}
                  >
                    {sel && (
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#fff",
                        }}
                      />
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: ".9rem",
                      color: sel ? "var(--primary)" : "var(--text2)",
                      fontWeight: sel ? 600 : 400,
                      lineHeight: 1.5,
                    }}
                  >
                    {opt}
                  </span>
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
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={goPrev}
            disabled={currentQ === 0}
            className="btn btn-secondary"
            style={{ opacity: currentQ === 0 ? 0.4 : 1 }}
          >
            ← Prev
          </button>

          <div style={{ display: "flex", gap: ".75rem", alignItems: "center" }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/dashboard")}
            >
              Skip Test
            </button>
            {currentQ < total - 1 ? (
              <button className="btn btn-primary" onClick={goNext}>
                Next →
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  background: loading ? "var(--muted)" : "var(--green)",
                  boxShadow: loading ? "none" : "var(--sg)",
                  minWidth: 130,
                }}
              >
                {loading ? "⏳ Submitting…" : "✓ Submit Test"}
              </button>
            )}
          </div>
        </div>

        {/* Unanswered hint on last question */}
        {answered < total && currentQ === total - 1 && (
          <div
            style={{
              marginTop: "1rem",
              padding: ".75rem 1rem",
              background: "var(--accent-l)",
              border: "1px solid var(--accent-m)",
              borderRadius: "var(--r2)",
              fontSize: ".8rem",
              color: "var(--accent-h)",
              textAlign: "center",
            }}
          >
            ⚠️ {total - answered} question{total - answered !== 1 ? "s" : ""}{" "}
            unanswered — you can submit anyway or go back to answer them
          </div>
        )}
      </div>
    </div>
  );
};

export default AptitudeTest;
