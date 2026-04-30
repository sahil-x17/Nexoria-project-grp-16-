import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { NexoriaLogo, BRAND } from "../brand";

const STATS = [
  { value: "10,000+", label: "Students Guided" },
  { value: "94%", label: "Prediction Accuracy" },
  { value: "5", label: "Assessment Modules" },
  { value: "12", label: "Career Fields Covered" },
];

const FEATURES = [
  {
    icon: "🧠",
    title: "ANN-Powered Prediction",
    desc: "Our Artificial Neural Network analyses your academic marks, stream choices, and profile to calculate career success probability with high accuracy.",
    color: "var(--primary)",
    bg: "var(--primary-l)",
  },
  {
    icon: "📊",
    title: "Stream Success Analysis",
    desc: "Get precise percentage predictions for Arts, Commerce, and Science streams — calculated individually from your board marks.",
    color: "var(--purple)",
    bg: "var(--purple-l)",
  },
  {
    icon: "🎭",
    title: "Big Five Personality Test",
    desc: "Discover how your Openness, Conscientiousness, Extraversion, Agreeableness, and Stability align with your preferred career field.",
    color: "var(--accent)",
    bg: "var(--accent-l)",
  },
  {
    icon: "💼",
    title: "Behavioural Profile",
    desc: "Assess your Work Ethic, Leadership, Teamwork, Problem-Solving, and Time Management to get career alignment insights.",
    color: "var(--indigo)",
    bg: "var(--primary-l)",
  },
  {
    icon: "🗣️",
    title: "Communication Assessment",
    desc: "Evaluate verbal, written, listening, interpersonal, and digital communication skills — all critical for career success.",
    color: "var(--teal)",
    bg: "var(--teal-l)",
  },
  {
    icon: "📄",
    title: "Downloadable PDF Report",
    desc: "Generate a comprehensive, print-ready career prediction report with charts, scores, strengths, and personalised guidance.",
    color: "var(--green)",
    bg: "var(--green-l)",
  },
];

const STEPS = [
  {
    n: "01",
    icon: "👤",
    title: "Create Your Profile",
    desc: "Register and fill in your personal and academic information including board, stream, and subject-wise marks.",
  },
  {
    n: "02",
    icon: "📝",
    title: "Complete Assessments",
    desc: "Take 5 assessments covering aptitude, personality, physical health, behaviour, and communication skills.",
  },
  {
    n: "03",
    icon: "🧠",
    title: "ANN Analyses Your Data",
    desc: "Our Neural Network processes your complete profile and calculates career success probabilities in real time.",
  },
  {
    n: "04",
    icon: "🎯",
    title: "Get Personalised Results",
    desc: "View your complete report with stream analysis, alignment insights, and AI-generated career guidance tailored to you.",
  },
];

const FloatingCard = ({ style, children }) => (
  <div
    style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--r3)",
      padding: "12px 16px",
      boxShadow: "var(--s3)",
      position: "absolute",
      ...style,
    }}
  >
    {children}
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const canvasRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  };

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? "rgba(59,130,246,0.4)"
          : "rgba(37,99,235,0.15)";
        ctx.fill();
      });
      // draw connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = isDark
              ? `rgba(59,130,246,${0.15 * (1 - d / 100)})`
              : `rgba(37,99,235,${0.08 * (1 - d / 100)})`;
            ctx.stroke();
          }
        });
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  const navStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 200,
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 2rem",
    background: scrolled ? "var(--surface)" : "transparent",
    borderBottom: scrolled
      ? "1px solid var(--border)"
      : "1px solid transparent",
    backdropFilter: scrolled ? "blur(20px)" : "none",
    boxShadow: scrolled ? "var(--s1)" : "none",
    transition: "all 0.3s ease",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        fontFamily: "var(--font-body)",
        color: "var(--text)",
      }}
    >
      {/* ── NAV ── */}
      <nav style={navStyle}>
        <NexoriaLogo size={34} showText textSize="md" />
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={toggleTheme}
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
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate("/register")}
          >
            Get Started →
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          paddingTop: 64,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />

        {/* Gradient blobs */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "5%",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(37,99,235,.07) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "5%",
            right: "5%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(124,58,237,.07) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 780,
            margin: "0 auto",
            padding: "4rem 1.5rem",
            textAlign: "center",
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 16px",
              background: "var(--primary-l)",
              border: "1px solid var(--primary-m)",
              borderRadius: "var(--rf)",
              fontSize: ".78rem",
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: "1.5rem",
              letterSpacing: ".3px",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "var(--green)",
                display: "inline-block",
                animation: "pulse 2s infinite",
              }}
            />
            ANN-Powered · Personalised for Indian Students
          </div>

          {/* Headline */}
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
              lineHeight: 1.1,
              marginBottom: "1.25rem",
              letterSpacing: "-1px",
            }}
          >
            Discover the Career{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, var(--primary), var(--purple))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              You Were Made For
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(.95rem, 2vw, 1.15rem)",
              color: "var(--text2)",
              lineHeight: 1.75,
              maxWidth: 580,
              margin: "0 auto 2rem",
              fontWeight: 400,
            }}
          >
            Nexoria analyses your academics, personality, and strengths using an
            Artificial Neural Network to predict your success across every
            career field — and guides you step by step.
          </p>

          <div
            style={{
              display: "flex",
              gap: "0.875rem",
              justifyContent: "center",
              flexWrap: "wrap",
              marginBottom: "3rem",
            }}
          >
            <button
              className="btn btn-primary btn-xl"
              onClick={() => navigate("/register")}
              style={{ boxShadow: "0 8px 30px rgba(37,99,235,.3)", gap: 8 }}
            >
              Start Free Assessment →
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => navigate("/login")}
            >
              Already have account
            </button>
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "flex",
              gap: "1.5rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {STATS.map((s, i) => (
              <div
                key={i}
                style={{
                  textAlign: "center",
                  padding: "12px 20px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r3)",
                  boxShadow: "var(--s2)",
                  minWidth: 110,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "1.5rem",
                    color: "var(--primary)",
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </div>
                <div
                  style={{
                    fontSize: ".73rem",
                    color: "var(--muted)",
                    marginTop: 4,
                    fontWeight: 500,
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating cards (decorative) */}
        <FloatingCard
          style={{
            left: "5%",
            top: "30%",
            display: "none",
            "@media(min-width:900px)": { display: "block" },
          }}
        >
          <div
            style={{
              fontSize: ".75rem",
              color: "var(--muted)",
              marginBottom: 4,
              fontWeight: 600,
            }}
          >
            ANN Prediction
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.4rem",
              color: "var(--green)",
            }}
          >
            82%
          </div>
          <div style={{ fontSize: ".7rem", color: "var(--muted)" }}>
            Engineering match
          </div>
        </FloatingCard>

        <div
          style={{
            scroll: "smooth",
            marginTop: "2rem",
            position: "absolute",
            bottom: 30,
            left: "50%",
            transform: "translateX(-50%)",
            animation: "float 2s ease-in-out infinite",
            opacity: 0.5,
          }}
        >
          <div
            style={{
              width: 1,
              height: 40,
              background:
                "linear-gradient(to bottom, var(--primary), transparent)",
              margin: "0 auto",
            }}
          />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section
        style={{
          padding: "5rem 1.5rem",
          background: "var(--surface)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div
              className="badge badge-primary"
              style={{
                marginBottom: "0.875rem",
                fontSize: ".8rem",
                padding: "5px 14px",
              }}
            >
              Platform Features
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(1.6rem,3vw,2.2rem)",
                color: "var(--text)",
                marginBottom: "0.75rem",
              }}
            >
              Everything You Need to Choose the Right Career
            </h2>
            <p
              style={{
                color: "var(--muted)",
                fontSize: "1rem",
                maxWidth: 500,
                margin: "0 auto",
                lineHeight: 1.7,
              }}
            >
              From academic analysis to personality profiling — Nexoria covers
              every dimension of your career readiness.
            </p>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="card card-3d"
                style={{ transition: "all .25s" }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: "var(--r2)",
                    background: f.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.4rem",
                    marginBottom: "1rem",
                    border: `1px solid ${f.color}20`,
                  }}
                >
                  {f.icon}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: ".95rem",
                    color: "var(--text)",
                    marginBottom: ".5rem",
                  }}
                >
                  {f.title}
                </h3>
                <p
                  style={{
                    color: "var(--muted)",
                    fontSize: ".83rem",
                    lineHeight: 1.65,
                  }}
                >
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div
              className="badge badge-accent"
              style={{
                marginBottom: ".875rem",
                fontSize: ".8rem",
                padding: "5px 14px",
              }}
            >
              Simple Process
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(1.6rem,3vw,2.2rem)",
                color: "var(--text)",
                marginBottom: ".75rem",
              }}
            >
              Your Career Clarity in 4 Steps
            </h2>
            <p
              style={{
                color: "var(--muted)",
                fontSize: "1rem",
                maxWidth: 460,
                margin: "0 auto",
                lineHeight: 1.7,
              }}
            >
              Simple, guided, and completely personalised to your unique
              academic and personality profile.
            </p>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "1.25rem",
              position: "relative",
            }}
          >
            {STEPS.map((s, i) => (
              <div
                key={i}
                style={{
                  textAlign: "center",
                  padding: "1.75rem",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r4)",
                  boxShadow: "var(--s2)",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, var(--primary), var(--purple))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1rem",
                    fontSize: "1.3rem",
                    boxShadow: "var(--sp)",
                  }}
                >
                  {s.icon}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: ".65rem",
                    fontWeight: 800,
                    color: "var(--primary)",
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  {s.n}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: ".92rem",
                    color: "var(--text)",
                    marginBottom: ".5rem",
                  }}
                >
                  {s.title}
                </h3>
                <p
                  style={{
                    color: "var(--muted)",
                    fontSize: ".8rem",
                    lineHeight: 1.65,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{ padding: "4rem 1.5rem" }}>
        <div
          style={{
            maxWidth: 750,
            margin: "0 auto",
            background:
              "linear-gradient(135deg, var(--primary-dark), var(--purple))",
            borderRadius: "var(--r5)",
            padding: "3.5rem 2.5rem",
            textAlign: "center",
            boxShadow: "0 20px 60px rgba(37,99,235,.25)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -60,
              right: -60,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "rgba(255,255,255,.06)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: -40,
              left: -40,
              width: 160,
              height: 160,
              borderRadius: "50%",
              background: "rgba(255,255,255,.04)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🎓</div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(1.5rem,3vw,2rem)",
                color: "#fff",
                marginBottom: ".75rem",
                lineHeight: 1.2,
              }}
            >
              Ready to Discover Your Ideal Career?
            </h2>
            <p
              style={{
                color: "rgba(255,255,255,.8)",
                fontSize: "1rem",
                maxWidth: 420,
                margin: "0 auto 2rem",
                lineHeight: 1.7,
              }}
            >
              Join thousands of students who used Nexoria to make confident,
              data-driven career decisions.
            </p>
            <button
              className="btn btn-lg"
              onClick={() => navigate("/register")}
              style={{
                background: "#fff",
                color: "var(--primary-dark)",
                fontWeight: 700,
                boxShadow: "0 8px 24px rgba(0,0,0,.2)",
                fontSize: "1rem",
              }}
            >
              Start Your Free Assessment →
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          padding: "2rem 1.5rem",
          borderTop: "1px solid var(--border)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            marginBottom: "0.75rem",
          }}
        >
          <NexoriaLogo size={22} showText textSize="sm" />
        </div>
        <p
          style={{ color: "var(--muted)", fontSize: ".78rem", lineHeight: 1.6 }}
        >
          Powered by Artificial Neural Networks · {BRAND.tagline}
        </p>
        <p style={{ color: "var(--muted)", fontSize: ".72rem", marginTop: 6 }}>
          © 2024 Nexoria · Career Intelligence Platform
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
