import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { NexoriaLogo } from "../brand";
import { api } from "../services/api";

const ThemeBtn = () => {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      style={{
        background: "var(--surface2)",
        border: "1.5px solid var(--border)",
        borderRadius: "50px",
        padding: "6px 14px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "var(--text2)",
        fontFamily: "var(--font-body)",
      }}
    >
      {theme === "light" ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState({
    academic: null,
    personal: null,
    tests: {},
    loading: true,
  });
  const [active, setActive] = useState("overview");

  const fetchAll = async () => {
    const [
      personal,
      academic,
      aptitude,
      personality,
      physical,
      behavioural,
      communication,
    ] = await Promise.allSettled([
      api.get("/personal/info"),
      api.get("/academic/record"),
      api.get("/aptitude/test"),
      api.get("/tests/personality"),
      api.get("/tests/physical"),
      api.get("/tests/behavioural"),
      api.get("/tests/communication"),
    ]);
    setState({
      loading: false,
      personal: personal.status === "fulfilled" ? personal.value.data : null,
      academic: academic.status === "fulfilled" ? academic.value.data : null,
      tests: {
        aptitude: aptitude.status === "fulfilled" ? aptitude.value.data : null,
        personality:
          personality.status === "fulfilled" ? personality.value.data : null,
        physical: physical.status === "fulfilled" ? physical.value.data : null,
        behavioural:
          behavioural.status === "fulfilled" ? behavioural.value.data : null,
        communication:
          communication.status === "fulfilled"
            ? communication.value.data
            : null,
      },
    });
  };

  useEffect(() => {
    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onFocus = () => fetchAll();
    const onVis = () => {
      if (!document.hidden) fetchAll();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stepsAll = [
    {
      label: "Personal Info",
      done: !!state.personal,
      path: "/personal-info",
      icon: "👤",
    },
    {
      label: "Academic Records",
      done: !!state.academic,
      path: "/academic-form",
      icon: "📚",
    },
    {
      label: "Career Preference",
      done: !!state.academic?.career_preference,
      path: "/career-preference",
      icon: "🎯",
    },
    {
      label: "Aptitude Test",
      done: !!state.tests.aptitude,
      path: "/aptitude-test",
      icon: "🧠",
    },
    {
      label: "Personality Test",
      done: !!state.tests.personality,
      path: "/personality-test",
      icon: "🎭",
    },
    {
      label: "Physical Health",
      done: !!state.tests.physical,
      path: "/physical-test",
      icon: "🏃",
    },
    {
      label: "Behavioural Test",
      done: !!state.tests.behavioural,
      path: "/behavioural-test",
      icon: "💼",
    },
    {
      label: "Communication Test",
      done: !!state.tests.communication,
      path: "/communication-test",
      icon: "🗣️",
    },
  ];
  const done = stepsAll.filter((s) => s.done).length;
  const pct = Math.round((done / stepsAll.length) * 100);
  const nextStep = stepsAll.find((s) => !s.done);

  const testCards = [
    {
      label: "Aptitude Test",
      icon: "🧠",
      path: "/aptitude-test",
      key: "aptitude",
      color: "var(--teal)",
      desc: "Career-specific reasoning & knowledge",
      score: state.tests.aptitude?.total_score,
    },
    {
      label: "Personality",
      icon: "🎭",
      path: "/personality-test",
      key: "personality",
      color: "var(--primary)",
      desc: "Big Five personality profile",
      score: state.tests.personality?.scores?.overall,
    },
    {
      label: "Physical Health",
      icon: "🏃",
      path: "/physical-test",
      key: "physical",
      color: "var(--green)",
      desc: "BMI, activity & wellness assessment",
      score: state.tests.physical?.health_score,
    },
    {
      label: "Behavioural",
      icon: "💼",
      path: "/behavioural-test",
      key: "behavioural",
      color: "var(--purple)",
      desc: "Work ethic, leadership & teamwork",
      score: state.tests.behavioural?.scores?.overall,
    },
    {
      label: "Communication",
      icon: "🗣️",
      path: "/communication-test",
      key: "communication",
      color: "var(--accent)",
      desc: "Verbal, written & interpersonal skills",
      score: state.tests.communication?.scores?.overall,
    },
  ];

  const canViewResults = !!(state.academic && state.tests.aptitude);

  if (state.loading)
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
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 44,
              height: 44,
              border: "3px solid var(--border)",
              borderTop: "3px solid var(--primary)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 1rem",
            }}
          />
          <div style={{ color: "var(--muted)", fontSize: ".875rem" }}>
            Loading your dashboard…
          </div>
        </div>
      </div>
    );

  const nav = [
    { id: "overview", label: "Overview", icon: "🏠" },
    { id: "personal", label: "Personal", icon: "👤" },
    { id: "academic", label: "Academic", icon: "📚" },
    { id: "tests", label: "Assessments", icon: "📝" },
    { id: "results", label: "Results", icon: "📊" },
    { id: "divider" },
    { id: "colleges", label: "Colleges", icon: "🏛️", external: "/colleges" },
    {
      id: "counsellor",
      label: "AI Counsellor",
      icon: "🎓",
      external: "/counsellor",
    },
  ];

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
      {/* ── HEADER ── */}
      <header
        style={{
          height: "var(--nav-h)",
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          padding: "0 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "var(--s1)",
        }}
      >
        <NexoriaLogo size={32} showText textSize="md" />
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
          <ThemeBtn />
          <span
            style={{
              background: "var(--primary-l)",
              border: "1px solid var(--primary-m)",
              borderRadius: "var(--rf)",
              padding: "5px 12px",
              fontSize: ".8rem",
              color: "var(--primary)",
              fontWeight: 600,
            }}
          >
            {state.personal?.name?.split(" ")[0] ||
              user?.email?.split("@")[0] ||
              "Student"}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        {/* ── SIDEBAR ── */}
        <aside
          style={{
            width: "var(--sidebar-w)",
            background: "var(--surface)",
            borderRight: "1px solid var(--border)",
            padding: "1.25rem .75rem",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            position: "sticky",
            top: "var(--nav-h)",
            height: "calc(100vh - var(--nav-h))",
            overflowY: "auto",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: ".6rem",
              fontWeight: 700,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: 1,
              padding: "0 14px",
              marginBottom: ".4rem",
            }}
          >
            Menu
          </div>
          {nav.map((n) => {
            if (n.id === "divider")
              return (
                <div
                  key="div"
                  style={{
                    height: 1,
                    background: "var(--border)",
                    margin: ".75rem 0",
                    opacity: 0.6,
                  }}
                />
              );
            if (n.external)
              return (
                <div
                  key={n.id}
                  className="sidebar-item"
                  onClick={() => navigate(n.external)}
                  style={{
                    color:
                      n.id === "counsellor"
                        ? "var(--purple)"
                        : n.id === "colleges"
                          ? "var(--primary)"
                          : undefined,
                  }}
                >
                  <span>{n.icon}</span>
                  <span>{n.label}</span>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: ".6rem",
                      opacity: 0.5,
                    }}
                  >
                    →
                  </span>
                </div>
              );
            return (
              <div
                key={n.id}
                className={`sidebar-item${active === n.id ? " active" : ""}`}
                onClick={() => setActive(n.id)}
              >
                <span>{n.icon}</span>
                <span>{n.label}</span>
              </div>
            );
          })}
          <div
            style={{
              height: 1,
              background: "var(--border)",
              margin: "1rem 0 .75rem",
            }}
          />
          <div style={{ padding: "0 14px" }}>
            <div
              style={{
                fontSize: ".6rem",
                fontWeight: 700,
                color: "var(--muted)",
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: ".6rem",
              }}
            >
              Progress
            </div>
            <div
              style={{
                background: "var(--bg2)",
                borderRadius: "var(--r2)",
                padding: ".75rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: ".78rem",
                  color: "var(--text2)",
                  marginBottom: 5,
                }}
              >
                <span>
                  {done}/{stepsAll.length} done
                </span>
                <strong
                  style={{
                    color: pct === 100 ? "var(--green)" : "var(--primary)",
                  }}
                >
                  {pct}%
                </strong>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${pct}%`,
                    background:
                      pct === 100
                        ? "var(--green)"
                        : "linear-gradient(90deg,var(--primary),var(--purple))",
                  }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main
          style={{
            flex: 1,
            padding: "1.75rem",
            overflowX: "hidden",
            minWidth: 0,
          }}
        >
          {/* OVERVIEW */}
          {active === "overview" && (
            <div className="fade-up">
              <h1 className="page-title" style={{ marginBottom: 4 }}>
                Welcome back
                {state.personal?.name
                  ? `, ${state.personal.name.split(" ")[0]}`
                  : ""}
                ! 👋
              </h1>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: ".875rem",
                  marginBottom: "1.5rem",
                }}
              >
                {pct < 100
                  ? `${stepsAll.length - done} step${stepsAll.length - done !== 1 ? "s" : ""} remaining to complete your career assessment.`
                  : "Profile complete — your report is ready!"}
              </p>

              {/* Hero progress card */}
              <div
                style={{
                  background:
                    "linear-gradient(135deg,var(--primary-dark),var(--purple))",
                  borderRadius: "var(--r4)",
                  padding: "1.75rem",
                  color: "#fff",
                  marginBottom: "1.5rem",
                  boxShadow: "var(--sp)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: -40,
                    right: -40,
                    width: 160,
                    height: 160,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,.06)",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "1.25rem",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: "2.5rem",
                        lineHeight: 1,
                      }}
                    >
                      {pct}%
                    </div>
                    <div style={{ opacity: 0.85, marginTop: 4 }}>
                      Profile Complete
                    </div>
                  </div>
                  {pct === 100 ? (
                    <button
                      onClick={() => navigate("/results")}
                      style={{
                        background: "rgba(255,255,255,.2)",
                        border: "1px solid rgba(255,255,255,.3)",
                        borderRadius: "var(--rf)",
                        padding: "9px 18px",
                        color: "#fff",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: ".85rem",
                        fontFamily: "var(--font-body)",
                        flexShrink: 0,
                      }}
                    >
                      View Report →
                    </button>
                  ) : nextStep ? (
                    <button
                      onClick={() => navigate(nextStep.path)}
                      style={{
                        background: "rgba(255,255,255,.2)",
                        border: "1px solid rgba(255,255,255,.3)",
                        borderRadius: "var(--rf)",
                        padding: "9px 18px",
                        color: "#fff",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: ".85rem",
                        fontFamily: "var(--font-body)",
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                      }}
                    >
                      Next: {nextStep.label} →
                    </button>
                  ) : null}
                </div>
                <div
                  style={{
                    height: 8,
                    background: "rgba(255,255,255,.2)",
                    borderRadius: "var(--rf)",
                    overflow: "hidden",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: "#fff",
                      borderRadius: "var(--rf)",
                      transition: "width .8s ease",
                    }}
                  />
                </div>
                <div
                  style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}
                >
                  {stepsAll.map((s, i) => (
                    <div
                      key={i}
                      onClick={() => navigate(s.path)}
                      title={s.label}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: s.done
                          ? "rgba(255,255,255,.9)"
                          : "rgba(255,255,255,.18)",
                        border: "2px solid rgba(255,255,255,.4)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: ".7rem",
                        cursor: "pointer",
                        transition: "all .2s",
                      }}
                    >
                      {s.done ? "✓" : s.icon}
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))",
                  gap: "1rem",
                }}
              >
                {stepsAll.map((s, i) => (
                  <div
                    key={i}
                    onClick={() => navigate(s.path)}
                    className="card card-3d"
                    style={{
                      cursor: "pointer",
                      borderColor: s.done ? "var(--green)30" : "var(--border)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginBottom: ".75rem",
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: "var(--r2)",
                          background: s.done ? "var(--green-l)" : "var(--bg2)",
                          border: `1px solid ${s.done ? "var(--green)30" : "var(--border)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.05rem",
                          flexShrink: 0,
                        }}
                      >
                        {s.icon}
                      </div>
                      <div>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: ".875rem",
                            color: "var(--text)",
                          }}
                        >
                          {s.label}
                        </div>
                        <div
                          style={{
                            fontSize: ".7rem",
                            color: s.done ? "var(--green)" : "var(--muted)",
                            fontWeight: 600,
                          }}
                        >
                          {s.done ? "✓ Completed" : "Pending"}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        height: 4,
                        background: "var(--bg2)",
                        borderRadius: "var(--rf)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: s.done ? "100%" : "0%",
                          background: s.done ? "var(--green)" : "transparent",
                          borderRadius: "var(--rf)",
                          transition: "width .6s ease",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* New Feature Promo Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "1rem",
                  marginTop: "1.5rem",
                  marginBottom: ".25rem",
                }}
              >
                <div
                  className="card"
                  onClick={() => navigate("/colleges")}
                  style={{
                    cursor: "pointer",
                    border: "1px solid var(--primary-m)",
                    background:
                      "linear-gradient(135deg, var(--primary-l), var(--surface))",
                    transition: "all .2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.boxShadow = "var(--sp)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.boxShadow = "var(--s2)")
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: ".875rem",
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "var(--r2)",
                        background: "var(--primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.3rem",
                        boxShadow: "var(--sp)",
                        flexShrink: 0,
                      }}
                    >
                      🏛️
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: ".9rem",
                          color: "var(--text)",
                        }}
                      >
                        College Recommender
                      </div>
                      <div
                        style={{
                          fontSize: ".72rem",
                          color: "var(--muted)",
                          marginTop: 2,
                        }}
                      >
                        Personalised to your marks & career
                      </div>
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: ".8rem",
                      color: "var(--text2)",
                      lineHeight: 1.55,
                      marginBottom: ".875rem",
                    }}
                  >
                    Get a curated list of colleges, entrance exams, cutoffs, and
                    fees — matched to your ANN scores and career preference.
                  </p>
                  <span
                    style={{
                      fontSize: ".78rem",
                      fontWeight: 700,
                      color: "var(--primary)",
                    }}
                  >
                    Explore Colleges →
                  </span>
                </div>
                <div
                  className="card"
                  onClick={() => navigate("/counsellor")}
                  style={{
                    cursor: "pointer",
                    border: "1px solid var(--purple)20",
                    background:
                      "linear-gradient(135deg, var(--purple-l), var(--surface))",
                    transition: "all .2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.boxShadow =
                      "0 6px 20px rgba(124,58,237,.2)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.boxShadow = "var(--s2)")
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: ".875rem",
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "var(--r2)",
                        background:
                          "linear-gradient(135deg, var(--primary), var(--purple))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.3rem",
                        flexShrink: 0,
                        boxShadow: "0 4px 12px rgba(124,58,237,.3)",
                      }}
                    >
                      🎓
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: ".9rem",
                          color: "var(--text)",
                        }}
                      >
                        AI Career Counsellor
                      </div>
                      <div
                        style={{
                          fontSize: ".72rem",
                          color: "var(--muted)",
                          marginTop: 2,
                        }}
                      >
                        Knows your full profile
                      </div>
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: ".8rem",
                      color: "var(--text2)",
                      lineHeight: 1.55,
                      marginBottom: ".875rem",
                    }}
                  >
                    Chat with an AI counsellor that has full context of your
                    scores, marks, and career choice. Get personalised answers
                    instantly.
                  </p>
                  <span
                    style={{
                      fontSize: ".78rem",
                      fontWeight: 700,
                      color: "var(--purple)",
                    }}
                  >
                    Start Chatting →
                  </span>
                </div>
              </div>

              {pct === 100 && (
                <div
                  style={{
                    marginTop: ".75rem",
                    background: "var(--green-l)",
                    border: "1px solid var(--green)30",
                    borderRadius: "var(--r4)",
                    padding: "1.25rem 1.5rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        color: "var(--green)",
                        marginBottom: 3,
                      }}
                    >
                      🎉 Profile Complete — Your Report is Ready!
                    </div>
                    <div style={{ fontSize: ".85rem", color: "var(--text2)" }}>
                      ANN analysis with all assessment insights is available to
                      download as PDF.
                    </div>
                  </div>
                  <button
                    className="btn"
                    style={{
                      background: "var(--green)",
                      color: "#fff",
                      boxShadow: "var(--sg)",
                      flexShrink: 0,
                    }}
                    onClick={() => navigate("/results")}
                  >
                    View Full Report →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PERSONAL */}
          {active === "personal" && (
            <div className="fade-up">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <h2 className="page-title">Personal Information</h2>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate("/personal-info")}
                >
                  {state.personal ? "✏️ Edit" : "+ Add"}
                </button>
              </div>
              {state.personal ? (
                <div
                  className="card"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
                    gap: ".875rem",
                  }}
                >
                  {[
                    ["Full Name", state.personal.name],
                    ["Date of Birth", state.personal.dob],
                    ["Gender", state.personal.gender],
                    ["Mobile", state.personal.mobile],
                    ["Email", state.personal.email],
                    ["Nationality", state.personal.nationality],
                    ["Category", state.personal.category],
                    ["Blood Group", state.personal.blood_group],
                  ]
                    .filter(([, v]) => v)
                    .map(([l, v]) => (
                      <div
                        key={l}
                        style={{
                          padding: ".875rem",
                          background: "var(--bg2)",
                          borderRadius: "var(--r2)",
                        }}
                      >
                        <div
                          style={{
                            fontSize: ".68rem",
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
                            fontWeight: 600,
                            color: "var(--text)",
                            fontSize: ".9rem",
                          }}
                        >
                          {v}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div
                  className="card"
                  style={{ textAlign: "center", padding: "3rem" }}
                >
                  <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
                    👤
                  </div>
                  <p style={{ color: "var(--muted)", marginBottom: "1.25rem" }}>
                    No personal info added yet.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate("/personal-info")}
                  >
                    + Add Personal Info
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ACADEMIC */}
          {active === "academic" && (
            <div className="fade-up">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <h2 className="page-title">Academic Records</h2>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate("/academic-form")}
                >
                  {state.academic ? "✏️ Edit" : "+ Add"}
                </button>
              </div>
              {state.academic ? (
                <div style={{ display: "grid", gap: "1rem" }}>
                  {state.academic.board10 && (
                    <div className="card">
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: ".9rem",
                          color: "var(--text)",
                          marginBottom: "1rem",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        📗 10th Standard{" "}
                        <span
                          className="badge badge-primary"
                          style={{ fontFamily: "var(--font-body)" }}
                        >
                          {state.academic.board10}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill,minmax(140px,1fr))",
                          gap: ".625rem",
                        }}
                      >
                        {Object.entries(state.academic.tenth_marks || {}).map(
                          ([s, m]) => (
                            <div
                              key={s}
                              style={{
                                padding: ".75rem",
                                background: "var(--bg2)",
                                borderRadius: "var(--r2)",
                                textAlign: "center",
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: "var(--font-display)",
                                  fontWeight: 800,
                                  fontSize: "1.3rem",
                                  color:
                                    m >= 75
                                      ? "var(--green)"
                                      : m >= 50
                                        ? "var(--accent)"
                                        : "var(--red)",
                                }}
                              >
                                {m}%
                              </div>
                              <div
                                style={{
                                  fontSize: ".68rem",
                                  color: "var(--muted)",
                                  marginTop: 2,
                                }}
                              >
                                {s.replace(/_/g, " ")}
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                  {state.academic.stream12 &&
                    state.academic.stream12 !== "Not Appeared" && (
                      <div className="card">
                        <div
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: 700,
                            fontSize: ".9rem",
                            color: "var(--text)",
                            marginBottom: "1rem",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          📘 12th Standard{" "}
                          <span
                            className="badge badge-primary"
                            style={{ fontFamily: "var(--font-body)" }}
                          >
                            {state.academic.stream12}
                          </span>
                          {state.academic.board12 && (
                            <span
                              className="badge badge-teal"
                              style={{ fontFamily: "var(--font-body)" }}
                            >
                              {state.academic.board12}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fill,minmax(140px,1fr))",
                            gap: ".625rem",
                          }}
                        >
                          {Object.entries(
                            state.academic.twelfth_marks || {},
                          ).map(([s, m]) => (
                            <div
                              key={s}
                              style={{
                                padding: ".75rem",
                                background: "var(--bg2)",
                                borderRadius: "var(--r2)",
                                textAlign: "center",
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: "var(--font-display)",
                                  fontWeight: 800,
                                  fontSize: "1.3rem",
                                  color:
                                    m >= 75
                                      ? "var(--green)"
                                      : m >= 50
                                        ? "var(--accent)"
                                        : "var(--red)",
                                }}
                              >
                                {m}%
                              </div>
                              <div
                                style={{
                                  fontSize: ".68rem",
                                  color: "var(--muted)",
                                  marginTop: 2,
                                }}
                              >
                                {s.replace(/_/g, " ")}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  {state.academic.career_preference && (
                    <div
                      className="card"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                      }}
                    >
                      <div style={{ fontSize: "2rem" }}>🎯</div>
                      <div>
                        <div
                          style={{
                            fontSize: ".7rem",
                            color: "var(--muted)",
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                          }}
                        >
                          Career Preference
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-display)",
                            fontWeight: 700,
                            fontSize: "1rem",
                            color: "var(--primary)",
                          }}
                        >
                          {state.academic.career_preference}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="card"
                  style={{ textAlign: "center", padding: "3rem" }}
                >
                  <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
                    📚
                  </div>
                  <p style={{ color: "var(--muted)", marginBottom: "1.25rem" }}>
                    No academic records added yet.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate("/academic-form")}
                  >
                    + Add Academic Records
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TESTS */}
          {active === "tests" && (
            <div className="fade-up">
              <h2 className="page-title" style={{ marginBottom: 4 }}>
                Assessments
              </h2>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: ".875rem",
                  marginBottom: "1.5rem",
                }}
              >
                Complete all assessments for a comprehensive career alignment
                report.
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
                  gap: "1rem",
                }}
              >
                {testCards.map((t, i) => (
                  <div
                    key={i}
                    className="card card-3d"
                    style={{
                      cursor: "pointer",
                      borderColor: state.tests[t.key]
                        ? `${t.color}30`
                        : "var(--border)",
                    }}
                    onClick={() => navigate(t.path)}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: ".875rem",
                      }}
                    >
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: "var(--r2)",
                          background: state.tests[t.key]
                            ? `${t.color}14`
                            : "var(--bg2)",
                          border: `1.5px solid ${state.tests[t.key] ? `${t.color}40` : "var(--border)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.3rem",
                        }}
                      >
                        {t.icon}
                      </div>
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: "var(--rf)",
                          fontSize: ".7rem",
                          fontWeight: 700,
                          background: state.tests[t.key]
                            ? "var(--green-l)"
                            : "var(--primary-l)",
                          color: state.tests[t.key]
                            ? "var(--green)"
                            : "var(--primary)",
                          border: `1px solid ${state.tests[t.key] ? "var(--green)30" : "var(--primary-m)"}`,
                        }}
                      >
                        {state.tests[t.key] ? "✓ Done" : "Start →"}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: ".9rem",
                        color: "var(--text)",
                        marginBottom: 3,
                      }}
                    >
                      {t.label}
                    </div>
                    <div
                      style={{
                        fontSize: ".78rem",
                        color: "var(--muted)",
                        lineHeight: 1.5,
                        marginBottom: t.score != null ? ".875rem" : 0,
                      }}
                    >
                      {t.desc}
                    </div>
                    {t.score != null && (
                      <>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: ".75rem",
                            color: "var(--muted)",
                            marginBottom: 4,
                          }}
                        >
                          <span>Score</span>
                          <strong style={{ color: t.color }}>
                            {Math.round(t.score)}%
                          </strong>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(t.score, 100)}%`,
                              background: t.color,
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
              <div
                style={{
                  marginTop: "1.25rem",
                  background: "var(--primary-l)",
                  border: "1px solid var(--primary-m)",
                  borderRadius: "var(--r3)",
                  padding: "1rem 1.25rem",
                  fontSize: ".83rem",
                  color: "var(--primary)",
                }}
              >
                💡 All 5 assessments together power the ANN model's full career
                alignment analysis.
              </div>
            </div>
          )}

          {/* RESULTS */}
          {active === "results" && (
            <div className="fade-up">
              <h2 className="page-title" style={{ marginBottom: 4 }}>
                Career Prediction Results
              </h2>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: ".875rem",
                  marginBottom: "1.5rem",
                }}
              >
                ANN-powered career success analysis with downloadable PDF
                report.
              </p>
              {canViewResults ? (
                <>
                  <div
                    className="card"
                    style={{
                      textAlign: "center",
                      padding: "2.5rem",
                      background:
                        "linear-gradient(135deg,var(--primary-l),var(--purple-l))",
                      border: "1px solid var(--primary-m)",
                    }}
                  >
                    <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>
                      📊
                    </div>
                    <h3
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        color: "var(--text)",
                        marginBottom: ".75rem",
                      }}
                    >
                      Your Career Report is Ready
                    </h3>
                    <p
                      style={{
                        color: "var(--text2)",
                        fontSize: ".875rem",
                        lineHeight: 1.7,
                        marginBottom: "1.5rem",
                        maxWidth: 440,
                        margin: "0 auto 1.5rem",
                      }}
                    >
                      View ANN predictions for Arts, Commerce & Science — plus
                      alignment insights from all your assessments. Download as
                      PDF.
                    </p>
                    <button
                      className="btn btn-primary btn-lg"
                      onClick={() => navigate("/results")}
                      style={{ boxShadow: "var(--sp)" }}
                    >
                      📊 Open Full Report →
                    </button>
                  </div>
                  {pct < 100 && (
                    <div
                      style={{
                        marginTop: "1rem",
                        background: "var(--accent-l)",
                        border: "1px solid var(--accent-m)",
                        borderRadius: "var(--r3)",
                        padding: ".875rem 1.25rem",
                        fontSize: ".83rem",
                        color: "var(--accent-h)",
                      }}
                    >
                      ⚠️ Complete {stepsAll.length - done} more step
                      {stepsAll.length - done !== 1 ? "s" : ""} for a more
                      accurate prediction.
                    </div>
                  )}
                </>
              ) : (
                <div
                  className="card"
                  style={{ textAlign: "center", padding: "3rem" }}
                >
                  <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
                    🔒
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      color: "var(--text)",
                      marginBottom: ".75rem",
                    }}
                  >
                    Complete Required Steps First
                  </h3>
                  <p
                    style={{
                      color: "var(--muted)",
                      fontSize: ".875rem",
                      marginBottom: "1.5rem",
                    }}
                  >
                    To generate results you must complete:{" "}
                    <strong>Academic Records</strong> and{" "}
                    <strong>Aptitude Test</strong>.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => setActive("overview")}
                  >
                    Go to Overview
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
