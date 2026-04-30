import React, { useState, useEffect } from "react";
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

const TIER_CONFIG = {
  reach: {
    label: "Reach",
    color: "var(--red)",
    bg: "var(--red-l)",
    desc: "Ambitious — needs strong preparation",
    icon: "🚀",
  },
  target: {
    label: "Target",
    color: "var(--primary)",
    bg: "var(--primary-l)",
    desc: "Well matched to your profile",
    icon: "🎯",
  },
  safety: {
    label: "Safety",
    color: "var(--green)",
    bg: "var(--green-l)",
    desc: "High likelihood of admission",
    icon: "✅",
  },
};

const CollegeCard = ({ college, tier }) => {
  const cfg = TIER_CONFIG[tier];
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: "var(--surface)",
        border: `1px solid ${cfg.color}30`,
        borderRadius: "var(--r4)",
        padding: "1.25rem",
        boxShadow: "var(--s2)",
        transition: "all .2s",
        marginBottom: "0.875rem",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: ".95rem",
                color: "var(--text)",
              }}
            >
              {college.name}
            </span>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "var(--rf)",
                fontSize: ".65rem",
                fontWeight: 700,
                background: cfg.bg,
                color: cfg.color,
                border: `1px solid ${cfg.color}30`,
                flexShrink: 0,
              }}
            >
              {cfg.icon} {cfg.label}
            </span>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "var(--rf)",
                fontSize: ".65rem",
                fontWeight: 600,
                background:
                  college.type === "Government"
                    ? "var(--green-l)"
                    : "var(--accent-l)",
                color:
                  college.type === "Government"
                    ? "var(--green)"
                    : "var(--accent)",
              }}
            >
              {college.type}
            </span>
          </div>
          <div
            style={{
              fontSize: ".82rem",
              color: "var(--muted)",
              marginBottom: 8,
            }}
          >
            📍 {college.location}
          </div>
          <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: "var(--rf)",
                fontSize: ".72rem",
                background: "var(--bg2)",
                color: "var(--text2)",
                fontWeight: 500,
              }}
            >
              🏆 Rank #{college.ranking}
            </span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: "var(--rf)",
                fontSize: ".72rem",
                background: "var(--bg2)",
                color: "var(--text2)",
                fontWeight: 500,
              }}
            >
              💰 ₹{college.fees_lpa}L/yr
            </span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: "var(--rf)",
                fontSize: ".72rem",
                background: "var(--primary-l)",
                color: "var(--primary)",
                fontWeight: 600,
              }}
            >
              📝 {college.exam}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: `conic-gradient(${cfg.color} ${college.match_score * 3.6}deg, var(--bg2) 0deg)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "var(--surface)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: ".78rem",
                  color: cfg.color,
                }}
              >
                {college.match_score}%
              </span>
            </div>
          </div>
          <span
            style={{
              fontSize: ".62rem",
              color: "var(--muted)",
              fontWeight: 600,
            }}
          >
            Match
          </span>
        </div>
      </div>

      {/* Cutoff info */}
      <div
        style={{
          marginTop: ".875rem",
          padding: ".625rem .875rem",
          background: "var(--surface2)",
          borderRadius: "var(--r2)",
          fontSize: ".78rem",
        }}
      >
        <span style={{ color: "var(--muted)", fontWeight: 600 }}>Cutoff: </span>
        <span style={{ color: "var(--text2)" }}>{college.cutoff}</span>
      </div>

      {/* Recommendation basis */}
      {college.basis_label && (
        <div
          style={{
            marginTop: ".5rem",
            padding: ".5rem .875rem",
            background:
              college.recommended_for === "chosen_field"
                ? "var(--primary-l)"
                : "var(--accent-l)",
            borderRadius: "var(--r2)",
            fontSize: ".72rem",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span>
            {college.recommended_for === "chosen_field" ? "🎯" : "💡"}
          </span>
          <span
            style={{
              color:
                college.recommended_for === "chosen_field"
                  ? "var(--primary)"
                  : "var(--accent-h)",
              fontWeight: 600,
            }}
          >
            {college.recommended_for === "chosen_field"
              ? "Chosen Field Match"
              : "ANN Recommended"}
            : {college.basis_label}
          </span>
        </div>
      )}

      {/* Expand */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          background: "none",
          border: "none",
          color: "var(--primary)",
          fontSize: ".78rem",
          fontWeight: 600,
          cursor: "pointer",
          marginTop: ".5rem",
          padding: "4px 0",
          fontFamily: "var(--font-body)",
        }}
      >
        {expanded ? "▲ Less info" : "▼ More info"}
      </button>

      {expanded && (
        <div
          className="slide-in"
          style={{
            marginTop: ".75rem",
            paddingTop: ".75rem",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: ".625rem",
              marginBottom: ".75rem",
            }}
          >
            <div
              style={{
                padding: ".625rem",
                background: "var(--bg2)",
                borderRadius: "var(--r2)",
              }}
            >
              <div
                style={{
                  fontSize: ".65rem",
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                  marginBottom: 3,
                }}
              >
                Entrance Exam
              </div>
              <div
                style={{
                  fontWeight: 600,
                  color: "var(--text)",
                  fontSize: ".82rem",
                }}
              >
                {college.exam}
              </div>
            </div>
            <div
              style={{
                padding: ".625rem",
                background: "var(--bg2)",
                borderRadius: "var(--r2)",
              }}
            >
              <div
                style={{
                  fontSize: ".65rem",
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                  marginBottom: 3,
                }}
              >
                Annual Fees
              </div>
              <div
                style={{
                  fontWeight: 600,
                  color: "var(--text)",
                  fontSize: ".82rem",
                }}
              >
                ₹{college.fees_lpa} Lakhs
              </div>
            </div>
            <div
              style={{
                padding: ".625rem",
                background: "var(--bg2)",
                borderRadius: "var(--r2)",
              }}
            >
              <div
                style={{
                  fontSize: ".65rem",
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                  marginBottom: 3,
                }}
              >
                National Rank
              </div>
              <div
                style={{
                  fontWeight: 600,
                  color: "var(--text)",
                  fontSize: ".82rem",
                }}
              >
                #{college.ranking}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: ".4rem",
              marginBottom: ".75rem",
            }}
          >
            {college.careers?.map((c) => (
              <span
                key={c}
                style={{
                  padding: "3px 10px",
                  borderRadius: "var(--rf)",
                  fontSize: ".72rem",
                  background: "var(--primary-l)",
                  color: "var(--primary)",
                  fontWeight: 500,
                }}
              >
                {c}
              </span>
            ))}
          </div>
          <a
            href={college.website}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              background: "var(--primary)",
              color: "#fff",
              borderRadius: "var(--rf)",
              fontSize: ".78rem",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            🌐 Visit Official Website
          </a>
        </div>
      )}
    </div>
  );
};

const ExamCard = ({ exam }) => (
  <div
    style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--r3)",
      padding: "1rem",
      boxShadow: "var(--s1)",
      display: "flex",
      flexDirection: "column",
      gap: 8,
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <div>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: ".9rem",
            color: "var(--primary)",
            marginBottom: 2,
          }}
        >
          {exam.name}
        </div>
        <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>
          {exam.full_name}
        </div>
      </div>
      <span
        style={{
          padding: "3px 8px",
          borderRadius: "var(--rf)",
          fontSize: ".65rem",
          fontWeight: 600,
          background: "var(--accent-l)",
          color: "var(--accent)",
          flexShrink: 0,
        }}
      >
        {exam.conducting_body}
      </span>
    </div>
    <div style={{ fontSize: ".78rem", color: "var(--text2)", lineHeight: 1.5 }}>
      {exam.for}
    </div>
    <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
      <span
        style={{
          padding: "2px 8px",
          borderRadius: "var(--rf)",
          fontSize: ".68rem",
          background: "var(--bg2)",
          color: "var(--muted)",
        }}
      >
        📅 {exam.frequency}
      </span>
      <span
        style={{
          padding: "2px 8px",
          borderRadius: "var(--rf)",
          fontSize: ".68rem",
          background: "var(--bg2)",
          color: "var(--muted)",
        }}
      >
        💻 {exam.mode}
      </span>
    </div>
    <a
      href={exam.website}
      target="_blank"
      rel="noreferrer"
      style={{
        fontSize: ".75rem",
        color: "var(--primary)",
        textDecoration: "none",
        fontWeight: 600,
      }}
    >
      → Official Website
    </a>
  </div>
);

const CollegeRecommender = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("colleges");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    api
      .get("/colleges/recommend")
      .then((r) => setData(r.data))
      .catch((e) => {
        const msg =
          e.response?.data?.detail || "Failed to load recommendations";
        toast.error(msg);
        if (e.response?.status === 404) navigate("/academic-form");
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading)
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
              width: 48,
              height: 48,
              border: "3px solid var(--border)",
              borderTop: "3px solid var(--primary)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 1rem",
            }}
          />
          <div style={{ color: "var(--muted)", fontSize: ".875rem" }}>
            Finding best colleges for you…
          </div>
        </div>
      </div>
    );

  if (!data) return null;

  const allColleges = data.all_colleges || [];
  const filteredColleges =
    filterType === "government"
      ? allColleges.filter((c) => c.type === "Government")
      : filterType === "private"
        ? allColleges.filter((c) => c.type === "Private")
        : allColleges;

  const getTier = (college) => {
    if (college.match_score >= 80) return "reach";
    if (college.match_score >= 55) return "target";
    return "safety";
  };

  const tabs = [
    { id: "colleges", label: "Colleges", icon: "🏛️" },
    { id: "aissms", label: "AISSMS Pune", icon: "🎓" },
    { id: "exams", label: "Entrance Exams", icon: "📝" },
    { id: "guide", label: "Preparation Guide", icon: "📋" },
  ];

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
            College Recommender
          </span>
        </div>
        <ThemeBtn />
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Hero */}
        <div
          style={{
            background:
              "linear-gradient(135deg, var(--primary-dark), var(--indigo))",
            borderRadius: "var(--r4)",
            padding: "2rem",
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
              top: -50,
              right: -50,
              width: 180,
              height: 180,
              borderRadius: "50%",
              background: "rgba(255,255,255,.07)",
            }}
          />
          <div style={{ position: "relative" }}>
            <div
              style={{
                fontSize: ".72rem",
                fontWeight: 700,
                letterSpacing: 2,
                opacity: 0.7,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              ANN-Powered · Personalised for You
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "clamp(1.4rem,3vw,2rem)",
                marginBottom: ".625rem",
                lineHeight: 1.2,
              }}
            >
              {data.total_matched} Colleges Matched to Your Profile
            </h1>
            <p
              style={{
                opacity: 0.85,
                fontSize: ".9rem",
                lineHeight: 1.6,
                maxWidth: 500,
                marginBottom: "1.25rem",
              }}
            >
              Based on your <strong>{data.career}</strong> career choice,{" "}
              {data.stream} stream, and ANN prediction scores. Colleges are
              sorted by match score.
            </p>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              {[
                {
                  label: "Best Match",
                  value: `${data.top_stream} Stream`,
                  icon: "🏆",
                },
                {
                  label: "Reach Colleges",
                  value: `${data.reach_colleges?.length || 0} options`,
                  icon: "🚀",
                },
                {
                  label: "Target Colleges",
                  value: `${data.target_colleges?.length || 0} options`,
                  icon: "🎯",
                },
                {
                  label: "Safety Colleges",
                  value: `${data.safety_colleges?.length || 0} options`,
                  icon: "✅",
                },
              ].map((s, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,.12)",
                    borderRadius: "var(--r2)",
                    padding: "8px 14px",
                    backdropFilter: "blur(4px)",
                  }}
                >
                  <div
                    style={{
                      fontSize: ".65rem",
                      opacity: 0.7,
                      marginBottom: 2,
                    }}
                  >
                    {s.icon} {s.label}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: ".88rem",
                    }}
                  >
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 4,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--r3)",
            padding: 4,
            marginBottom: "1.5rem",
            width: "fit-content",
          }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "8px 18px",
                borderRadius: "var(--r2)",
                border: "none",
                cursor: "pointer",
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: ".83rem",
                background:
                  activeTab === t.id ? "var(--primary)" : "transparent",
                color: activeTab === t.id ? "#fff" : "var(--text2)",
                transition: "all .15s",
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── COLLEGES TAB ── */}
        {activeTab === "colleges" && (
          <div className="fade-up">
            {/* Filter bar */}
            <div
              style={{
                display: "flex",
                gap: ".5rem",
                marginBottom: "1.25rem",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: ".82rem",
                  color: "var(--muted)",
                  fontWeight: 600,
                }}
              >
                Filter:
              </span>
              {["all", "government", "private"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  style={{
                    padding: "5px 14px",
                    borderRadius: "var(--rf)",
                    border: `1.5px solid ${filterType === f ? "var(--primary)" : "var(--border)"}`,
                    background:
                      filterType === f ? "var(--primary-l)" : "var(--surface)",
                    color: filterType === f ? "var(--primary)" : "var(--text2)",
                    fontWeight: 600,
                    fontSize: ".78rem",
                    cursor: "pointer",
                    fontFamily: "var(--font-body)",
                    textTransform: "capitalize",
                  }}
                >
                  {f === "all"
                    ? "All Colleges"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
              <span
                style={{
                  fontSize: ".78rem",
                  color: "var(--muted)",
                  marginLeft: "auto",
                }}
              >
                {filteredColleges.length} colleges shown
              </span>
            </div>

            {/* Tier sections */}
            {[
              {
                key: "reach",
                colleges:
                  data.reach_colleges?.filter(
                    (c) =>
                      filterType === "all" ||
                      c.type.toLowerCase() === filterType,
                  ) || [],
              },
              {
                key: "target",
                colleges:
                  data.target_colleges?.filter(
                    (c) =>
                      filterType === "all" ||
                      c.type.toLowerCase() === filterType,
                  ) || [],
              },
              {
                key: "safety",
                colleges:
                  data.safety_colleges?.filter(
                    (c) =>
                      filterType === "all" ||
                      c.type.toLowerCase() === filterType,
                  ) || [],
              },
            ].map(({ key, colleges }) => {
              const cfg = TIER_CONFIG[key];
              if (colleges.length === 0) return null;
              return (
                <div key={key} style={{ marginBottom: "2rem" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: "1rem",
                      padding: "10px 14px",
                      background: cfg.bg,
                      border: `1px solid ${cfg.color}25`,
                      borderRadius: "var(--r2)",
                    }}
                  >
                    <span style={{ fontSize: "1.1rem" }}>{cfg.icon}</span>
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: ".88rem",
                          color: cfg.color,
                        }}
                      >
                        {cfg.label} Colleges
                      </div>
                      <div
                        style={{ fontSize: ".72rem", color: "var(--muted)" }}
                      >
                        {cfg.desc}
                      </div>
                    </div>
                    <span
                      style={{
                        marginLeft: "auto",
                        background: cfg.color,
                        color: "#fff",
                        borderRadius: "var(--rf)",
                        padding: "2px 10px",
                        fontSize: ".72rem",
                        fontWeight: 700,
                      }}
                    >
                      {colleges.length}
                    </span>
                  </div>
                  {colleges.map((col, i) => (
                    <CollegeCard key={i} college={col} tier={key} />
                  ))}
                </div>
              );
            })}

            {filteredColleges.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem",
                  color: "var(--muted)",
                }}
              >
                No colleges found for this filter. Try{" "}
                <button
                  onClick={() => setFilterType("all")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--primary)",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  All Colleges
                </button>
                .
              </div>
            )}
          </div>
        )}

        {/* ── AISSMS TAB ── */}
        {activeTab === "aissms" && (
          <div className="fade-up">
            <div
              style={{
                background: "var(--primary-l)",
                border: "1px solid var(--primary-m)",
                borderRadius: "var(--r3)",
                padding: "1rem 1.25rem",
                marginBottom: "1.25rem",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: ".9rem",
                  color: "var(--primary)",
                  marginBottom: ".4rem",
                }}
              >
                🎓 AISSSMS Group of Institutes — Pune
              </div>
              <div
                style={{
                  fontSize: ".8rem",
                  color: "var(--text2)",
                  lineHeight: 1.6,
                }}
              >
                All India Shia Educational & Social Society's (AISSSMS) colleges
                in Pune. Recognised by AICTE, Maharashtra, and affiliated to
                Savitribai Phule Pune University (SPPU). These colleges are
                included in your recommendation list if your profile matches.
              </div>
            </div>
            {(data.aissms_colleges || []).length > 0 ? (
              (data.aissms_colleges || []).map((col, i) => (
                <CollegeCard
                  key={i}
                  college={col}
                  tier={
                    col.match_score >= 75
                      ? "reach"
                      : col.match_score >= 52
                        ? "target"
                        : "safety"
                  }
                />
              ))
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  color: "var(--muted)",
                  fontSize: ".875rem",
                }}
              >
                AISSMS colleges will appear here when your career/stream profile
                matches their programs. Complete all your assessments for a
                better match.
              </div>
            )}
          </div>
        )}

        {/* ── EXAMS TAB ── */}
        {activeTab === "exams" && (
          <div className="fade-up">
            <div
              style={{
                background: "var(--primary-l)",
                border: "1px solid var(--primary-m)",
                borderRadius: "var(--r3)",
                padding: "1rem 1.25rem",
                marginBottom: "1.25rem",
                fontSize: ".85rem",
                color: "var(--primary)",
              }}
            >
              📝 These are the entrance exams most relevant to your profile and
              matched colleges. Tap any exam to visit its official site.
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "1rem",
              }}
            >
              {(data.relevant_exams || []).map((ex, i) => (
                <ExamCard key={i} exam={ex} />
              ))}
            </div>
            {(!data.relevant_exams || data.relevant_exams.length === 0) && (
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem",
                  color: "var(--muted)",
                }}
              >
                Complete your academic form with a career preference to see
                relevant exams.
              </div>
            )}
          </div>
        )}

        {/* ── GUIDE TAB ── */}
        {activeTab === "guide" && (
          <div className="fade-up">
            <div style={{ display: "grid", gap: "1rem" }}>
              {[
                {
                  icon: "📅",
                  title: "12 Months Before Exam",
                  items: [
                    "Identify target colleges and their exact cutoffs",
                    "Register for mock test series for relevant exams",
                    "Create a subject-wise study timetable",
                    "Focus on NCERT for NEET/JEE; CLAT needs GK + reasoning",
                  ],
                },
                {
                  icon: "📚",
                  title: "6 Months Before Exam",
                  items: [
                    "Complete entire syllabus — at least one full revision",
                    "Start taking full-length mock papers every week",
                    "Analyse weak topics and revise them intensively",
                    "Join coaching if needed — or use free resources (Unacademy, PW)",
                  ],
                },
                {
                  icon: "🎯",
                  title: "3 Months Before Exam",
                  items: [
                    "Focus only on high-weightage topics",
                    "Target 2-3 mock tests per week with timed conditions",
                    "Revise formulae, shortcuts, case laws (for law), drug names (for pharmacy)",
                    "Apply for the exam — check eligibility and document requirements",
                  ],
                },
                {
                  icon: "✅",
                  title: "Counselling & Admission",
                  items: [
                    "Register on JoSAA/MCC/State CET Cell depending on exam",
                    "Prepare all documents: marksheets, caste certificate, income proof",
                    "Compare colleges using cutoffs — check previous year data",
                    "Pay fees and confirm admission before the deadline",
                  ],
                },
              ].map((sec, i) => (
                <div key={i} className="card">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: "1rem",
                    }}
                  >
                    <span style={{ fontSize: "1.3rem" }}>{sec.icon}</span>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: ".95rem",
                        color: "var(--text)",
                      }}
                    >
                      {sec.title}
                    </span>
                  </div>
                  {sec.items.map((item, j) => (
                    <div
                      key={j}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: ".625rem .875rem",
                        background: "var(--surface2)",
                        borderRadius: "var(--r2)",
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
                        →
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollegeRecommender;
