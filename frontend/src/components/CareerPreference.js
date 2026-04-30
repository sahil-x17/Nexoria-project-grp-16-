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

const CAREER_FIELDS = [
  { label: "Engineering", icon: "⚙️", streams: ["Science"] },
  { label: "Doctor/Medical", icon: "🩺", streams: ["Science"] },
  { label: "Pharmacy", icon: "💊", streams: ["Science"] },
  {
    label: "Architecture",
    icon: "🏛️",
    streams: ["Science", "Arts/Humanities"],
  },
  { label: "Science/Research", icon: "🔬", streams: ["Science"] },
  { label: "Law", icon: "⚖️", streams: ["Arts/Humanities", "Commerce"] },
  {
    label: "Business/Management",
    icon: "💼",
    streams: ["Commerce", "Science"],
  },
  { label: "Commerce/Finance", icon: "📊", streams: ["Commerce"] },
  { label: "Arts/Humanities", icon: "🎨", streams: ["Arts/Humanities"] },
  { label: "Design/Creative", icon: "✏️", streams: ["Arts/Humanities"] },
  {
    label: "Teaching/Education",
    icon: "📚",
    streams: ["Arts/Humanities", "Commerce"],
  },
  {
    label: "Government Service",
    icon: "🏛️",
    streams: ["Arts/Humanities", "Commerce", "Science"],
  },
  {
    label: "Other",
    icon: "🌐",
    streams: ["Science", "Commerce", "Arts/Humanities"],
  },
];

const CareerPreference = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("");
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    api
      .get("/academic/record")
      .then((r) => {
        const pref = r.data?.career_preference;
        if (pref) {
          const match = CAREER_FIELDS.find((f) => f.label === pref);
          if (match) setSelected(pref);
          else {
            setSelected("Other");
            setCustom(pref);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    const finalCareer = selected === "Other" ? custom.trim() : selected;
    if (!finalCareer) {
      toast.error("Please select or enter a career preference");
      return;
    }
    setSaving(true);
    try {
      // Fetch existing record — 404 is fine (new user), any other error is real
      let existing = {};
      try {
        const r = await api.get("/academic/record");
        existing = r.data || {};
      } catch (fetchErr) {
        // 404 = no record yet, that's OK — we'll create one
        if (fetchErr.response?.status !== 404) {
          console.warn("Could not fetch academic record:", fetchErr.message);
        }
      }

      // Remove MongoDB _id so upsert works cleanly
      const { _id, ...rest } = existing;
      await api.post("/academic/record", {
        ...rest,
        career_preference: finalCareer,
      });
      toast.success("Career preference saved!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Save error:", err.response?.data || err.message);
      toast.error(
        "Failed to save: " +
          (err.response?.data?.detail || "Please try again."),
      );
    }
    setSaving(false);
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
        </div>
        <ThemeBtn />
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <div
            style={{
              fontSize: ".72rem",
              fontWeight: 700,
              letterSpacing: 2,
              color: "var(--primary)",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Step 3 of 8 · Career Preference
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "clamp(1.5rem,3vw,2rem)",
              color: "var(--text)",
              marginBottom: ".5rem",
            }}
          >
            What career are you aiming for?
          </h1>
          <p
            style={{
              color: "var(--muted)",
              fontSize: ".9rem",
              lineHeight: 1.6,
            }}
          >
            Select the field that interests you most. The ANN model uses this to
            calculate your career success probability.
          </p>
        </div>

        {/* Career grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: ".75rem",
            marginBottom: "1.5rem",
          }}
        >
          {CAREER_FIELDS.map((field) => (
            <div
              key={field.label}
              onClick={() => {
                setSelected(field.label);
                if (field.label !== "Other") setCustom("");
              }}
              style={{
                padding: "1rem",
                borderRadius: "var(--r3)",
                border: `2px solid ${selected === field.label ? "var(--primary)" : "var(--border)"}`,
                background:
                  selected === field.label
                    ? "var(--primary-l)"
                    : "var(--surface)",
                cursor: "pointer",
                transition: "all .15s",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ fontSize: "1.3rem", flexShrink: 0 }}>
                {field.icon}
              </span>
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: ".85rem",
                    color:
                      selected === field.label
                        ? "var(--primary)"
                        : "var(--text)",
                  }}
                >
                  {field.label}
                </div>
                <div
                  style={{
                    fontSize: ".68rem",
                    color: "var(--muted)",
                    marginTop: 2,
                  }}
                >
                  {field.streams.join(", ")}
                </div>
              </div>
              {selected === field.label && (
                <span
                  style={{
                    marginLeft: "auto",
                    color: "var(--primary)",
                    fontWeight: 700,
                    fontSize: ".8rem",
                    flexShrink: 0,
                  }}
                >
                  ✓
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Custom input — only shown when Other is selected */}
        {selected === "Other" && (
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                fontSize: ".85rem",
                color: "var(--text)",
                marginBottom: ".5rem",
              }}
            >
              Specify your career field
            </label>
            {/* KEY FIX: e.stopPropagation() prevents scroll-to-top on input */}
            <input
              ref={inputRef}
              type="text"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onFocus={(e) => e.stopPropagation()}
              placeholder="e.g. Data Science, Animation, Journalism..."
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "var(--r2)",
                border: "1.5px solid var(--border)",
                background: "var(--surface)",
                color: "var(--text)",
                fontFamily: "var(--font-body)",
                fontSize: ".9rem",
                outline: "none",
                boxSizing: "border-box",
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
            />
          </div>
        )}

        {/* Selected summary */}
        {selected && (
          <div
            style={{
              background: "var(--primary-l)",
              border: "1px solid var(--primary-m)",
              borderRadius: "var(--r3)",
              padding: "1rem 1.25rem",
              marginBottom: "1.5rem",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>🎯</span>
            <div>
              <div
                style={{
                  fontSize: ".72rem",
                  color: "var(--primary)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Selected Career
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  color: "var(--primary)",
                  fontSize: "1rem",
                }}
              >
                {selected === "Other"
                  ? custom || "Please specify below"
                  : selected}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: ".875rem", flexWrap: "wrap" }}>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={
              saving || !selected || (selected === "Other" && !custom.trim())
            }
            style={{ minWidth: 160 }}
          >
            {saving ? "⏳ Saving..." : "✓ Save & Continue"}
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => navigate("/dashboard")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default CareerPreference;
