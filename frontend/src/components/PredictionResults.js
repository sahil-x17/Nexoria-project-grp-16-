// ─── ALL IMPORTS MUST BE AT THE TOP ───────────────────────────────────────────
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { NexoriaLogo } from "../brand";
import { useTheme } from "../contexts/ThemeContext";
import { api } from "../services/api";
import toast from "react-hot-toast";
import { Doughnut, Bar, Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
);
// ──────────────────────────────────────────────────────────────────────────────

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
        display: "flex",
        alignItems: "center",
        gap: 5,
      }}
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
};

const AlignBadge = ({ aligned, score }) => (
  <span
    style={{
      padding: "4px 12px",
      borderRadius: "var(--rf)",
      fontSize: ".72rem",
      fontWeight: 700,
      background: aligned ? "var(--green-l)" : "var(--red-l)",
      color: aligned ? "var(--green)" : "var(--red)",
      border: `1px solid ${aligned ? "var(--green)" : "var(--red)"}30`,
    }}
  >
    {aligned ? "✓ Aligned" : "✗ Needs Work"}
    {score !== undefined ? ` · ${Math.round(score)}%` : ""}
  </span>
);

const ScoreBar = ({ label, value, color, icon }) => (
  <div style={{ marginBottom: ".875rem" }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 5,
      }}
    >
      <span
        style={{ fontSize: ".83rem", color: "var(--text2)", fontWeight: 500 }}
      >
        {icon && <span style={{ marginRight: 5 }}>{icon}</span>}
        {label}
      </span>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: ".88rem",
          color,
        }}
      >
        {Math.round(value)}%
      </span>
    </div>
    <div className="progress-bar">
      <div
        className="progress-fill"
        style={{ width: `${Math.min(value, 100)}%`, background: color }}
      />
    </div>
  </div>
);

const Card = ({ title, icon, color, children }) => (
  <div className="card" style={{ marginBottom: "1.25rem" }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: "1.25rem",
        paddingBottom: ".875rem",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: "var(--r2)",
          background: color + "15",
          border: `1px solid ${color}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.15rem",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "1rem",
          color: "var(--text)",
        }}
      >
        {title}
      </span>
    </div>
    {children}
  </div>
);

const TestInsightBox = ({ label, score, aligned, summary, color }) => (
  <div
    style={{
      padding: "1rem",
      background: "var(--surface2)",
      borderRadius: "var(--r3)",
      border: `1px solid ${aligned ? "var(--green)" : "var(--red)"}20`,
      marginBottom: "1rem",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "0.625rem",
      }}
    >
      <span
        style={{ fontWeight: 700, fontSize: ".88rem", color: "var(--text)" }}
      >
        {label}
      </span>
      <AlignBadge aligned={aligned} score={score} />
    </div>
    {score !== undefined && (
      <div className="progress-bar" style={{ marginBottom: "0.625rem" }}>
        <div
          className="progress-fill"
          style={{
            width: `${Math.min(score, 100)}%`,
            background: color || (aligned ? "var(--green)" : "var(--red)"),
          }}
        />
      </div>
    )}
    <p
      style={{
        fontSize: ".8rem",
        color: "var(--muted)",
        lineHeight: 1.6,
        margin: 0,
      }}
    >
      {summary}
    </p>
  </div>
);

const PredictionResults = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [data, setData] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [missingTests, setMissingTests] = useState([]);

  useEffect(() => {
    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAll = async () => {
    setLoading(true);
    setProgress(0);
    const timer = setInterval(
      () => setProgress((p) => (p < 88 ? p + 4 : p)),
      80,
    );
    try {
      const [predRes, persRes, physRes, behavRes, commRes] =
        await Promise.allSettled([
          api.post("/prediction/generate", {}),
          api.get("/tests/personality"),
          api.get("/tests/physical"),
          api.get("/tests/behavioural"),
          api.get("/tests/communication"),
        ]);
      const missing = [];
      if (persRes.status !== "fulfilled") missing.push("Personality Test");
      if (physRes.status !== "fulfilled") missing.push("Physical Health Test");
      if (behavRes.status !== "fulfilled") missing.push("Behavioural Test");
      if (commRes.status !== "fulfilled") missing.push("Communication Test");
      setMissingTests(missing);
      setData({
        prediction: predRes.status === "fulfilled" ? predRes.value.data : null,
        personality: persRes.status === "fulfilled" ? persRes.value.data : null,
        physical: physRes.status === "fulfilled" ? physRes.value.data : null,
        behavioural:
          behavRes.status === "fulfilled" ? behavRes.value.data : null,
        communication:
          commRes.status === "fulfilled" ? commRes.value.data : null,
      });
      setProgress(100);
    } catch (e) {
      toast.error("Failed to load results");
    }
    clearInterval(timer);
    setTimeout(() => setLoading(false), 400);
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    await fetchAll();
    setRegenerating(false);
    toast.success("Report regenerated!");
  };

  // ── Loading screen ──────────────────────────────────────────────────────────
  if (loading)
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
            width: 58,
            height: 58,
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
              fontSize: "1rem",
              color: "var(--text)",
              marginBottom: 10,
            }}
          >
            Generating Your Career Report
          </div>
          <div
            style={{
              width: 300,
              height: 7,
              background: "var(--bg2)",
              borderRadius: "var(--rf)",
              overflow: "hidden",
              margin: "0 auto",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, var(--primary), var(--purple))",
                borderRadius: "var(--rf)",
                transition: "width .3s",
              }}
            />
          </div>
          <div
            style={{ marginTop: 8, fontSize: ".8rem", color: "var(--muted)" }}
          >
            ANN model running analysis… {progress}%
          </div>
        </div>
      </div>
    );

  // ── No data ─────────────────────────────────────────────────────────────────
  if (!data?.prediction)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text)",
              marginBottom: "1rem",
            }}
          >
            Prediction Failed
          </h2>
          <p style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>
            Please complete the Academic Information form first.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/academic-form")}
          >
            Complete Academic Form
          </button>
        </div>
      </div>
    );

  // ── Data ────────────────────────────────────────────────────────────────────
  const pred = data.prediction;
  const career = pred.career_field || "Your Chosen Field";
  const streams = {
    Arts: pred.arts_success || 0,
    Commerce: pred.commerce_success || 0,
    Science: pred.science_success || 0,
  };
  const topStream = Object.entries(streams).sort((a, b) => b[1] - a[1])[0];
  const chosenSuccess = pred.chosen_field_success || 70;

  // Resolve colors based on current theme (Chart.js can't use CSS variables)
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const cText = isDark ? "#a0b0d0" : "#374151";
  const cGrid = isDark ? "#2a3655" : "#e5e7eb";
  const cTooltip = isDark ? "#1c2334" : "#ffffff";
  const cBorder = isDark ? "#2a3655" : "#dde2f0";

  // ── Chart configs ────────────────────────────────────────────────────────────
  const basePlugins = {
    legend: {
      position: "bottom",
      labels: {
        color: cText,
        font: { family: "Plus Jakarta Sans, sans-serif", size: 11 },
        padding: 14,
        usePointStyle: true,
      },
    },
    tooltip: {
      backgroundColor: cTooltip,
      borderColor: cBorder,
      borderWidth: 1,
      titleColor: cText,
      bodyColor: cText,
      padding: 10,
      cornerRadius: 8,
    },
  };

  const doughnutData = {
    labels: ["Arts", "Commerce", "Science"],
    datasets: [
      {
        data: [streams.Arts, streams.Commerce, streams.Science],
        backgroundColor: [
          "rgba(124,58,237,.8)",
          "rgba(217,119,6,.8)",
          "rgba(37,99,235,.8)",
        ],
        borderColor: ["#7c3aed", "#d97706", "#2563eb"],
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };
  const doughnutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "62%",
    plugins: basePlugins,
  };

  const pers = data.personality?.scores || {};
  const radarData = {
    labels: [
      "Openness",
      "Conscientiousness",
      "Extraversion",
      "Agreeableness",
      "Stability",
    ],
    datasets: [
      {
        label: "Your Profile",
        data: [
          pers.Openness || 0,
          pers.Conscientiousness || 0,
          pers.Extraversion || 0,
          pers.Agreeableness || 0,
          pers.Stability || 0,
        ],
        backgroundColor: isDark
          ? "rgba(59,130,246,0.18)"
          : "rgba(37,99,235,0.10)",
        borderColor: isDark ? "#3b82f6" : "#2563eb",
        borderWidth: 2.5,
        pointBackgroundColor: isDark ? "#3b82f6" : "#2563eb",
        pointRadius: 4,
        fill: true,
      },
    ],
  };
  const radarOpts = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { display: false },
        grid: { color: cGrid },
        angleLines: { color: cGrid },
        pointLabels: {
          color: cText,
          font: {
            size: 11,
            family: "Plus Jakarta Sans, sans-serif",
            weight: "600",
          },
        },
      },
    },
    plugins: { ...basePlugins, legend: { display: false } },
  };

  const beh = data.behavioural?.scores || {};
  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { ...basePlugins, legend: { display: false } },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { color: cText, font: { size: 10 } },
        grid: { color: cGrid },
      },
      x: {
        ticks: { color: cText, font: { size: 10 } },
        grid: { display: false },
      },
    },
  };

  const behBarData = {
    labels: [
      "Work Ethic",
      "Leadership",
      "Teamwork",
      "Problem Solving",
      "Time Mgmt",
    ],
    datasets: [
      {
        data: [
          beh["Work Ethic"] || 0,
          beh.Leadership || 0,
          beh.Teamwork || 0,
          beh["Problem Solving"] || 0,
          beh["Time Management"] || 0,
        ],
        backgroundColor: [
          "rgba(37,99,235,.75)",
          "rgba(124,58,237,.75)",
          "rgba(5,150,105,.75)",
          "rgba(217,119,6,.75)",
          "rgba(8,145,178,.75)",
        ],
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const comm = data.communication?.scores || {};
  const commBarData = {
    labels: ["Verbal", "Written", "Listening", "Interpersonal", "Digital"],
    datasets: [
      {
        data: [
          comm.Verbal || 0,
          comm.Written || 0,
          comm.Listening || 0,
          comm.Interpersonal || 0,
          comm.Digital || 0,
        ],
        backgroundColor: [
          "rgba(8,145,178,.75)",
          "rgba(37,99,235,.75)",
          "rgba(5,150,105,.75)",
          "rgba(124,58,237,.75)",
          "rgba(217,119,6,.75)",
        ],
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const phys = data.physical || {};

  const getCareerInsight = () => {
    if (chosenSuccess >= 80)
      return `Excellent alignment with ${career}. Your academic profile strongly supports this career choice.`;
    if (chosenSuccess >= 65)
      return `Good potential for ${career}. With focused effort you can excel in this field.`;
    if (chosenSuccess >= 50)
      return `Moderate alignment with ${career}. Strengthen key subjects and build relevant skills.`;
    return `${career} may require significant preparation. Consider exploring careers closer to your strongest stream (${topStream[0]}).`;
  };

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; color: #000 !important; font-size: 10pt; }
          .card { box-shadow: none !important; border: 1px solid #ddd !important; margin-bottom: 12px !important; padding: 12px !important; page-break-inside: avoid; }
          @page { margin: 12mm 10mm; size: A4; }
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          fontFamily: "var(--font-body)",
          color: "var(--text)",
        }}
      >
        {/* ── NAV ── */}
        <div className="app-nav no-print">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/dashboard")}
              style={{ gap: 5 }}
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
              Career Report
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: ".625rem",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {missingTests.length > 0 && (
              <span
                style={{
                  fontSize: ".72rem",
                  color: "var(--accent)",
                  background: "var(--accent-l)",
                  padding: "4px 10px",
                  borderRadius: "var(--rf)",
                  border: "1px solid var(--accent-m)",
                }}
              >
                ⚠️ {missingTests.length} test
                {missingTests.length > 1 ? "s" : ""} missing
              </span>
            )}
            <ThemeBtn />
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleRegenerate}
              disabled={regenerating}
            >
              {regenerating ? "⏳" : "🔄"} Regenerate
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => window.print()}
            >
              ⬇️ PDF
            </button>
          </div>
        </div>

        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            padding: "1.75rem 1.5rem",
          }}
        >
          {/* ── HEADER ── */}
          <div
            style={{
              background:
                "linear-gradient(135deg, var(--primary-dark), var(--purple))",
              borderRadius: "var(--r4)",
              padding: "2.5rem",
              color: "#fff",
              marginBottom: "1.5rem",
              boxShadow: "var(--sp)",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -60,
                right: -60,
                width: 200,
                height: 200,
                borderRadius: "50%",
                background: "rgba(255,255,255,.06)",
              }}
            />
            <div
              style={{
                fontSize: ".72rem",
                fontWeight: 700,
                letterSpacing: 2,
                opacity: 0.75,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              Nexoria · AI-Powered Career Prediction Report
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "clamp(2.5rem,6vw,4rem)",
                lineHeight: 1,
                marginBottom: 8,
              }}
            >
              {Math.round(chosenSuccess)}%
            </div>
            <div
              style={{
                fontSize: "1rem",
                opacity: 0.85,
                marginBottom: "1.25rem",
              }}
            >
              Success Probability · <strong>{career}</strong>
            </div>
            <div
              style={{
                display: "flex",
                gap: "1rem",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  background: "rgba(255,255,255,.15)",
                  borderRadius: "var(--rf)",
                  padding: "5px 14px",
                  fontSize: ".8rem",
                }}
              >
                🏆 Best Match: {topStream[0]} ({Math.round(topStream[1])}%)
              </span>
              <span
                style={{
                  background: "rgba(255,255,255,.15)",
                  borderRadius: "var(--rf)",
                  padding: "5px 14px",
                  fontSize: ".8rem",
                }}
              >
                📅{" "}
                {new Date().toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* ── MISSING TESTS WARNING ── */}
          {missingTests.length > 0 && (
            <div
              style={{
                background: "var(--accent-l)",
                border: "1px solid var(--accent-m)",
                borderRadius: "var(--r3)",
                padding: "1rem 1.25rem",
                marginBottom: "1.25rem",
                fontSize: ".85rem",
                color: "var(--accent-h)",
              }}
              className="no-print"
            >
              ⚠️ <strong>Incomplete profile:</strong> Missing —{" "}
              {missingTests.join(", ")}.{" "}
              <button
                className="btn btn-accent btn-sm"
                style={{ marginLeft: "1rem" }}
                onClick={() => navigate("/dashboard")}
              >
                Complete Tests →
              </button>
            </div>
          )}

          {/* ── STREAM ANALYSIS + BREAKDOWN ── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.25rem",
              marginBottom: "1.25rem",
            }}
          >
            <Card
              title="Stream Success Analysis (ANN Model)"
              icon="🧠"
              color="var(--primary)"
            >
              <div style={{ height: 210, marginBottom: "1rem" }}>
                <Doughnut data={doughnutData} options={doughnutOpts} />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: ".625rem",
                  textAlign: "center",
                  marginBottom: "1rem",
                }}
              >
                {[
                  ["Arts", streams.Arts, "#7c3aed"],
                  ["Commerce", streams.Commerce, "#d97706"],
                  ["Science", streams.Science, "#2563eb"],
                ].map(([n, v, col]) => (
                  <div
                    key={n}
                    style={{
                      padding: ".75rem",
                      borderRadius: "var(--r2)",
                      background:
                        n === topStream[0] ? col + "14" : "var(--bg2)",
                      border: `2px solid ${n === topStream[0] ? col : "transparent"}`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.4rem",
                        color: col,
                      }}
                    >
                      {Math.round(v)}%
                    </div>
                    <div
                      style={{
                        fontSize: ".7rem",
                        color: "var(--muted)",
                        marginTop: 2,
                      }}
                    >
                      {n}
                    </div>
                    {n === topStream[0] && (
                      <div
                        style={{
                          fontSize: ".6rem",
                          color: col,
                          fontWeight: 700,
                          marginTop: 2,
                        }}
                      >
                        Best Match
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div
                style={{
                  padding: ".75rem",
                  background: "var(--primary-l)",
                  borderRadius: "var(--r2)",
                  fontSize: ".8rem",
                  color: "var(--primary)",
                  lineHeight: 1.6,
                }}
              >
                <strong>Analysis:</strong> {getCareerInsight()}
              </div>
            </Card>

            <Card
              title="Career Success Breakdown"
              icon="🎯"
              color="var(--accent)"
            >
              <ScoreBar
                label={`Chosen Field: ${career}`}
                value={chosenSuccess}
                color="var(--primary)"
                icon="⭐"
              />
              {pred.current_degree_success && (
                <ScoreBar
                  label="Current Degree Path"
                  value={pred.current_degree_success}
                  color="var(--purple)"
                  icon="🎓"
                />
              )}
              <ScoreBar
                label="Arts Stream Potential"
                value={streams.Arts}
                color="#7c3aed"
                icon="🎨"
              />
              <ScoreBar
                label="Commerce Stream Potential"
                value={streams.Commerce}
                color="#d97706"
                icon="💼"
              />
              <ScoreBar
                label="Science Stream Potential"
                value={streams.Science}
                color="#2563eb"
                icon="🔬"
              />
            </Card>
          </div>

          {/* ── PERSONALITY ── */}
          {data.personality && (
            <Card
              title="Personality Profile — Big Five Assessment"
              icon="🎭"
              color="var(--primary)"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "1.25rem",
                }}
              >
                <div>
                  <div style={{ height: 220, marginBottom: "1rem" }}>
                    <Radar data={radarData} options={radarOpts} />
                  </div>
                  <div
                    style={{
                      textAlign: "center",
                      padding: ".75rem",
                      background: "var(--primary-l)",
                      borderRadius: "var(--r2)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.6rem",
                        color: "var(--primary)",
                      }}
                    >
                      {Math.round(pers.overall || 0)}%
                    </div>
                    <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>
                      Overall Personality Score
                    </div>
                  </div>
                </div>
                <div>
                  {Object.entries(pers)
                    .filter(([k]) => k !== "overall")
                    .map(([dim, val]) => (
                      <ScoreBar
                        key={dim}
                        label={dim}
                        value={val}
                        color="var(--primary)"
                      />
                    ))}
                  <TestInsightBox
                    label={`Personality Alignment with ${career}`}
                    score={pers.overall}
                    aligned={(pers.overall || 0) >= 60}
                    color="var(--primary)"
                    summary={`${
                      (pers.Conscientiousness || 0) > 70
                        ? `High conscientiousness (${Math.round(pers.Conscientiousness)}%) is a major career asset — disciplined, goal-focused students consistently outperform in competitive fields.`
                        : "Improving consistency and follow-through will strengthen your career readiness."
                    } ${
                      (pers.Extraversion || 0) > 65
                        ? "Strong extraversion supports roles requiring communication and leadership."
                        : "Introversion can be a strength in research, technical, and analytical roles."
                    }`}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* ── BEHAVIOURAL ── */}
          {data.behavioural && (
            <Card
              title="Behavioural Profile Assessment"
              icon="💼"
              color="var(--purple)"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "1.25rem",
                }}
              >
                <div>
                  <div style={{ height: 200, marginBottom: "1rem" }}>
                    <Bar data={behBarData} options={barOpts} />
                  </div>
                  <div
                    style={{
                      textAlign: "center",
                      padding: ".75rem",
                      background: "var(--purple-l)",
                      borderRadius: "var(--r2)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.6rem",
                        color: "var(--purple)",
                      }}
                    >
                      {Math.round(beh.overall || 0)}%
                    </div>
                    <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>
                      Overall Behavioural Score
                    </div>
                  </div>
                </div>
                <div>
                  {Object.entries(beh)
                    .filter(([k]) => k !== "overall")
                    .map(([dim, val]) => (
                      <ScoreBar
                        key={dim}
                        label={dim}
                        value={val}
                        color="var(--purple)"
                      />
                    ))}
                  <TestInsightBox
                    label={`Behavioural Alignment with ${career}`}
                    score={beh.overall}
                    aligned={(beh.overall || 0) >= 60}
                    color="var(--purple)"
                    summary={`${
                      (beh["Work Ethic"] || 0) > 70
                        ? `Strong work ethic (${Math.round(beh["Work Ethic"])}%) is a critical foundation for success in ${career}.`
                        : "Strengthening work habits and professional discipline is recommended."
                    } ${
                      (beh["Problem Solving"] || 0) > 65
                        ? "Good problem-solving ability will serve you well."
                        : "Develop analytical skills through practice and real-world projects."
                    }`}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* ── COMMUNICATION ── */}
          {data.communication && (
            <Card
              title="Communication Skills Assessment"
              icon="🗣️"
              color="var(--teal)"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "1.25rem",
                }}
              >
                <div>
                  <div style={{ height: 200, marginBottom: "1rem" }}>
                    <Bar data={commBarData} options={barOpts} />
                  </div>
                  <div
                    style={{
                      textAlign: "center",
                      padding: ".75rem",
                      background: "var(--teal-l)",
                      borderRadius: "var(--r2)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.6rem",
                        color: "var(--teal)",
                      }}
                    >
                      {Math.round(comm.overall || 0)}%
                    </div>
                    <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>
                      Overall Communication Score
                    </div>
                  </div>
                </div>
                <div>
                  {Object.entries(comm)
                    .filter(([k]) => k !== "overall")
                    .map(([dim, val]) => (
                      <ScoreBar
                        key={dim}
                        label={dim}
                        value={val}
                        color="var(--teal)"
                      />
                    ))}
                  <TestInsightBox
                    label={`Communication Alignment with ${career}`}
                    score={comm.overall}
                    aligned={(comm.overall || 0) >= 60}
                    color="var(--teal)"
                    summary={`${
                      (comm.Verbal || 0) > 70
                        ? `Strong verbal skills (${Math.round(comm.Verbal)}%) are a major advantage in ${career}.`
                        : "Build verbal confidence through public speaking and group discussions."
                    } ${
                      (comm.Written || 0) > 65
                        ? "Good written communication supports professional reports and presentations."
                        : "Practise structured writing — emails, summaries, essays — regularly."
                    }`}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* ── PHYSICAL HEALTH ── */}
          {data.physical && (
            <Card
              title="Physical Health Assessment"
              icon="🏃"
              color="var(--green)"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                  gap: ".75rem",
                  marginBottom: "1rem",
                }}
              >
                {[
                  ["Height", phys.height ? `${phys.height} cm` : "N/A"],
                  ["Weight", phys.weight ? `${phys.weight} kg` : "N/A"],
                  [
                    "BMI",
                    phys.bmi
                      ? `${phys.bmi} (${phys.bmi_category || ""})`
                      : "N/A",
                  ],
                  ["Sleep", phys.sleep_hours || "N/A"],
                  ["Activity", (phys.activity_level || "N/A").split("(")[0]],
                  ["Stamina", phys.physical_stamina || "N/A"],
                ].map(([l, v]) => (
                  <div
                    key={l}
                    style={{
                      padding: ".75rem",
                      background: "var(--bg2)",
                      borderRadius: "var(--r2)",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: ".65rem",
                        color: "var(--muted)",
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 3,
                      }}
                    >
                      {l}
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        color: "var(--text)",
                        fontSize: ".85rem",
                      }}
                    >
                      {v}
                    </div>
                  </div>
                ))}
              </div>
              <ScoreBar
                label="Physical Health Score"
                value={phys.health_score || 0}
                color="var(--green)"
                icon="💪"
              />
              <ScoreBar
                label="Stress Management"
                value={100 - (phys.stress_level || 5) * 10}
                color={
                  (phys.stress_level || 5) > 7
                    ? "var(--red)"
                    : (phys.stress_level || 5) > 4
                      ? "var(--accent)"
                      : "var(--green)"
                }
                icon="🧘"
              />
              <TestInsightBox
                label={`Physical Health Alignment with ${career}`}
                score={phys.health_score}
                aligned={(phys.health_score || 0) >= 60}
                color="var(--green)"
                summary={`${
                  (phys.health_score || 0) > 70
                    ? `Good physical health (${Math.round(phys.health_score)}%) will support the demands of ${career}.`
                    : `Improving health through regular exercise, better sleep, and stress management will enhance performance in ${career}.`
                } ${phys.bmi_category === "Normal weight" ? "Your BMI is in the healthy range." : phys.bmi_category ? `BMI indicates ${phys.bmi_category}.` : ""}`}
              />
            </Card>
          )}

          {/* ── STRENGTHS & WEAKNESSES ── */}
          {(pred.strengths?.length > 0 || pred.weaknesses?.length > 0) && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "1.25rem",
                marginBottom: "1.25rem",
              }}
            >
              {pred.strengths?.length > 0 && (
                <Card title="Academic Strengths" icon="💪" color="var(--green)">
                  {pred.strengths.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: ".75rem",
                        background: "var(--green-l)",
                        borderRadius: "var(--r2)",
                        marginBottom: ".5rem",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--green)",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </span>
                      <span
                        style={{
                          fontSize: ".85rem",
                          color: "var(--text2)",
                          lineHeight: 1.5,
                        }}
                      >
                        {s}
                      </span>
                    </div>
                  ))}
                </Card>
              )}
              {pred.weaknesses?.length > 0 && (
                <Card title="Areas to Improve" icon="📈" color="var(--accent)">
                  {pred.weaknesses.map((w, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: ".75rem",
                        background: "var(--accent-l)",
                        borderRadius: "var(--r2)",
                        marginBottom: ".5rem",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--accent)",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        ▲
                      </span>
                      <span
                        style={{
                          fontSize: ".85rem",
                          color: "var(--text2)",
                          lineHeight: 1.5,
                        }}
                      >
                        {w}
                      </span>
                    </div>
                  ))}
                </Card>
              )}
            </div>
          )}

          {/* ── RECOMMENDATIONS ── */}
          {pred.recommendations?.length > 0 && (
            <Card
              title="Personalised Career Recommendations"
              icon="🎯"
              color="var(--primary)"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: ".875rem",
                }}
              >
                {pred.recommendations.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: "1rem",
                      background: "var(--primary-l)",
                      borderRadius: "var(--r3)",
                      border: "1px solid var(--primary-m)",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "var(--primary)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: ".78rem",
                        fontWeight: 700,
                        flexShrink: 0,
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {i + 1}
                    </div>
                    <span
                      style={{
                        fontSize: ".85rem",
                        color: "var(--text2)",
                        lineHeight: 1.65,
                      }}
                    >
                      {r}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ── CAREER PATHS + NEXT STEPS ── */}
          {pred.career_paths?.length > 0 && (
            <Card
              title="Recommended Degree & Career Paths"
              icon="🗺️"
              color="var(--accent)"
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: ".625rem",
                  marginBottom: "1rem",
                }}
              >
                {pred.career_paths.map((p, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "8px 16px",
                      background: "var(--accent-l)",
                      border: "1.5px solid var(--accent-m)",
                      borderRadius: "var(--rf)",
                      fontSize: ".83rem",
                      fontWeight: 600,
                      color: "var(--accent-h)",
                    }}
                  >
                    {i === 0 ? "⭐ " : "→ "}
                    {p}
                  </div>
                ))}
              </div>
              {pred.next_steps?.length > 0 && (
                <div
                  style={{
                    padding: "1rem",
                    background: "var(--surface2)",
                    borderRadius: "var(--r3)",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: ".8rem",
                      color: "var(--text2)",
                      marginBottom: ".625rem",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Immediate Next Steps (Next 6 Months)
                  </div>
                  {pred.next_steps.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 8,
                        marginBottom: ".5rem",
                        fontSize: ".83rem",
                        color: "var(--text2)",
                        lineHeight: 1.5,
                      }}
                    >
                      <span
                        style={{
                          color: "var(--primary)",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}.
                      </span>
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* ── MENTOR ADVICE ── */}
          {pred.mentor_advice && (
            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "var(--r4)",
                padding: "1.5rem",
                marginBottom: "1.25rem",
                borderLeft: "4px solid var(--primary)",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: ".85rem",
                  color: "var(--primary)",
                  marginBottom: ".625rem",
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                🎓 Personalised Mentor Advice
              </div>
              <p
                style={{
                  color: "var(--text2)",
                  lineHeight: 1.75,
                  fontSize: ".9rem",
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                "{pred.mentor_advice}"
              </p>
            </div>
          )}

          {/* ── CONCLUSION ── */}
          <div
            style={{
              background:
                "linear-gradient(135deg, var(--primary-l), var(--purple-l))",
              border: "1px solid var(--primary-m)",
              borderRadius: "var(--r4)",
              padding: "2rem",
              marginBottom: "1.5rem",
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "var(--text)",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              🏁 Overall Conclusion & Guidance
            </h3>
            {pred.conclusion ? (
              <p
                style={{
                  color: "var(--text2)",
                  lineHeight: 1.8,
                  fontSize: ".9rem",
                  marginBottom: "1.25rem",
                }}
              >
                {pred.conclusion}
              </p>
            ) : (
              <p
                style={{
                  color: "var(--text2)",
                  lineHeight: 1.8,
                  fontSize: ".9rem",
                  marginBottom: "1.25rem",
                }}
              >
                Based on your academic performance analysed by the ANN model,
                your predicted success in{" "}
                <strong style={{ color: "var(--primary)" }}>{career}</strong> is{" "}
                <strong style={{ color: "var(--primary)" }}>
                  {Math.round(chosenSuccess)}%
                </strong>
                . Your strongest stream is{" "}
                <strong style={{ color: "var(--primary)" }}>
                  {topStream[0]}
                </strong>{" "}
                ({Math.round(topStream[1])}%). {getCareerInsight()}
              </p>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: ".75rem",
              }}
            >
              {[
                {
                  title: "Recommended Path",
                  value:
                    chosenSuccess > 70
                      ? `Continue pursuing ${career}`
                      : `Explore ${topStream[0]} stream careers`,
                  icon: "🎯",
                  color: "var(--primary)",
                },
                {
                  title: "Next Step",
                  value: pred.current_degree
                    ? "Focus on CGPA & practical skills"
                    : "Enrol in a relevant degree program",
                  icon: "📚",
                  color: "var(--green)",
                },
                {
                  title: "Future Plan",
                  value:
                    chosenSuccess > 75
                      ? "Target Masters or specialisation"
                      : "Build foundations, then consider postgrad",
                  icon: "🚀",
                  color: "var(--accent)",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: "1rem",
                    background: "var(--surface)",
                    borderRadius: "var(--r3)",
                    border: `1px solid ${item.color}25`,
                    boxShadow: "var(--s1)",
                  }}
                >
                  <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>
                    {item.icon}
                  </div>
                  <div
                    style={{
                      fontSize: ".68rem",
                      fontWeight: 700,
                      color: item.color,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 4,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: ".83rem",
                      color: "var(--text2)",
                      lineHeight: 1.45,
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── FOOTER ── */}
          <div
            style={{
              textAlign: "center",
              fontSize: ".72rem",
              color: "var(--muted)",
              paddingBottom: "2rem",
            }}
          >
            Generated by Nexoria · Powered by Artificial Neural Networks
          </div>
        </div>
      </div>
    </>
  );
};

export default PredictionResults;
