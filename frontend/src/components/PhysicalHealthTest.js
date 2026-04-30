import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";

const ACTIVITY_LEVELS = [
  "Sedentary (desk job, no exercise)",
  "Lightly Active (light exercise 1-3 days/week)",
  "Moderately Active (moderate exercise 3-5 days/week)",
  "Very Active (hard exercise 6-7 days/week)",
  "Athlete / Extremely Active",
];
const SLEEP_OPTIONS = [
  "Less than 5 hours",
  "5 – 6 hours",
  "6 – 7 hours",
  "7 – 8 hours",
  "More than 8 hours",
];
const STAMINA = ["Very Low", "Low", "Moderate", "High", "Very High"];
const VISION = [
  "Normal (no aid required)",
  "With Glasses / Contact Lenses",
  "Partial impairment / Poor vision",
];
const CONDITIONS = [
  "None / Healthy",
  "Diabetes",
  "Hypertension",
  "Asthma / Respiratory",
  "Thyroid disorder",
  "Orthopaedic / Joint issues",
  "Heart condition",
  "Other chronic condition",
];

const PhysicalHealthTest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    height: "",
    weight: "",
    activity_level: "",
    sleep_hours: "",
    stress_level: 5,
    physical_stamina: "",
    vision: "",
    conditions: [],
    self_rated_health: 7,
    notes: "",
  });

  const bmi =
    form.height && form.weight
      ? (
          parseFloat(form.weight) / Math.pow(parseFloat(form.height) / 100, 2)
        ).toFixed(1)
      : null;
  const bmiCategory = bmi
    ? bmi < 18.5
      ? ["Underweight", "var(--teal)"]
      : bmi < 25
        ? ["Normal weight", "var(--green)"]
        : bmi < 30
          ? ["Overweight", "var(--accent)"]
          : ["Obese", "var(--red)"]
    : null;

  const toggleCondition = (c) => {
    if (c === "None / Healthy") {
      setForm((f) => ({ ...f, conditions: ["None / Healthy"] }));
      return;
    }
    setForm((f) => {
      const filtered = f.conditions.filter((x) => x !== "None / Healthy");
      return {
        ...f,
        conditions: filtered.includes(c)
          ? filtered.filter((x) => x !== c)
          : [...filtered, c],
      };
    });
  };

  const calcHealthScore = () => {
    let score = 60;
    if (bmi) {
      const b = parseFloat(bmi);
      if (b >= 18.5 && b < 25) score += 15;
      else if (b >= 25 && b < 30) score += 5;
    }
    const actIdx = ACTIVITY_LEVELS.indexOf(form.activity_level);
    if (actIdx >= 0) score += actIdx * 4;
    const sleepIdx = SLEEP_OPTIONS.indexOf(form.sleep_hours);
    if (sleepIdx === 3) score += 10;
    else if (sleepIdx === 2 || sleepIdx === 4) score += 5;
    score -= (form.stress_level - 1) * 1.5;
    const stamIdx = STAMINA.indexOf(form.physical_stamina);
    if (stamIdx >= 0) score += stamIdx * 2;
    if (form.conditions.includes("None / Healthy")) score += 5;
    else score -= form.conditions.length * 3;
    score += (form.self_rated_health - 1) * 1;
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.height ||
      !form.weight ||
      !form.activity_level ||
      !form.sleep_hours ||
      !form.physical_stamina ||
      !form.vision ||
      form.conditions.length === 0
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    setLoading(true);
    const score = calcHealthScore();
    try {
      await api.post("/tests/physical", {
        ...form,
        bmi: bmi ? parseFloat(bmi) : null,
        bmi_category: bmiCategory ? bmiCategory[0] : null,
        health_score: score,
      });
      toast.success("Physical health assessment saved!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save");
    }
    setLoading(false);
  };

  const card = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--r3)",
    padding: "1.5rem",
    boxShadow: "var(--s2)",
    marginBottom: "1.25rem",
  };
  const sHead = {
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: "0.95rem",
    color: "var(--text)",
    marginBottom: "1rem",
    paddingBottom: "0.75rem",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    gap: 8,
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
              color: "var(--green)",
            }}
          >
            🏃 Physical Health Assessment
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div
          style={{
            background: "linear-gradient(135deg, var(--green), var(--teal))",
            borderRadius: "var(--r4)",
            padding: "1.5rem",
            color: "#fff",
            marginBottom: "1.5rem",
            boxShadow: "0 6px 20px rgba(5,150,105,.25)",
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
            Physical Health Assessment
          </h1>
          <p style={{ fontSize: "0.88rem", opacity: 0.85 }}>
            Your physical health is a key factor in determining career
            suitability — especially for field-based or demanding roles.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Body Metrics */}
          <div style={card}>
            <div style={sHead}>
              <span>📏</span> Body Metrics
            </div>
            <div className="form-grid">
              <div>
                <label className="label">
                  Height (cm) <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <input
                  type="number"
                  className={`input${form.height && (parseFloat(form.height) < 100 || parseFloat(form.height) > 250) ? " error" : ""}`}
                  value={form.height}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, height: e.target.value }))
                  }
                  placeholder="e.g. 170"
                  min={100}
                  max={250}
                />
              </div>
              <div>
                <label className="label">
                  Weight (kg) <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <input
                  type="number"
                  className={`input${form.weight && (parseFloat(form.weight) < 20 || parseFloat(form.weight) > 300) ? " error" : ""}`}
                  value={form.weight}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, weight: e.target.value }))
                  }
                  placeholder="e.g. 65"
                  min={20}
                  max={300}
                />
              </div>
              {bmi && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                  }}
                >
                  <div
                    style={{
                      padding: "10px 14px",
                      background: bmiCategory[1] + "15",
                      border: `1.5px solid ${bmiCategory[1]}40`,
                      borderRadius: "var(--r2)",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "1.6rem",
                        fontWeight: 800,
                        fontFamily: "var(--font-display)",
                        color: bmiCategory[1],
                      }}
                    >
                      {bmi}
                    </div>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: bmiCategory[1],
                        fontWeight: 600,
                      }}
                    >
                      BMI · {bmiCategory[0]}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lifestyle */}
          <div style={card}>
            <div style={sHead}>
              <span>🏃</span> Lifestyle & Activity
            </div>
            <div style={{ marginBottom: "1.25rem" }}>
              <label className="label">
                Activity Level <span style={{ color: "var(--red)" }}>*</span>
              </label>
              {ACTIVITY_LEVELS.map((a, i) => (
                <div
                  key={i}
                  className={`checkbox-card${form.activity_level === a ? " checked" : ""}`}
                  style={{ marginBottom: "0.5rem" }}
                  onClick={() => setForm((f) => ({ ...f, activity_level: a }))}
                >
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      border: `2px solid ${form.activity_level === a ? "var(--green)" : "var(--border2)"}`,
                      background:
                        form.activity_level === a
                          ? "var(--green)"
                          : "transparent",
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: "0.875rem", color: "var(--text2)" }}>
                    {a}
                  </span>
                </div>
              ))}
            </div>
            <div className="form-grid">
              <div>
                <label className="label">
                  Average Daily Sleep{" "}
                  <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <select
                  className="input"
                  value={form.sleep_hours}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sleep_hours: e.target.value }))
                  }
                >
                  <option value="">Select...</option>
                  {SLEEP_OPTIONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">
                  Physical Stamina{" "}
                  <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <select
                  className="input"
                  value={form.physical_stamina}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, physical_stamina: e.target.value }))
                  }
                >
                  <option value="">Select...</option>
                  {STAMINA.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">
                  Vision / Eyesight{" "}
                  <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <select
                  className="input"
                  value={form.vision}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, vision: e.target.value }))
                  }
                >
                  <option value="">Select...</option>
                  {VISION.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Stress & Health Rating */}
          <div style={card}>
            <div style={sHead}>
              <span>💆</span> Stress & Self-Assessment
            </div>
            <div className="form-grid">
              <div>
                <label className="label">
                  Current Stress Level:{" "}
                  <strong
                    style={{
                      color:
                        form.stress_level > 7
                          ? "var(--red)"
                          : form.stress_level > 4
                            ? "var(--accent)"
                            : "var(--green)",
                    }}
                  >
                    {form.stress_level}/10
                  </strong>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.stress_level}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      stress_level: parseInt(e.target.value),
                    }))
                  }
                  style={{
                    width: "100%",
                    accentColor:
                      form.stress_level > 7
                        ? "var(--red)"
                        : form.stress_level > 4
                          ? "var(--accent)"
                          : "var(--green)",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.72rem",
                    color: "var(--muted)",
                    marginTop: 4,
                  }}
                >
                  <span>1 – Very Low</span>
                  <span>10 – Extremely High</span>
                </div>
              </div>
              <div>
                <label className="label">
                  Overall Health Self-Rating:{" "}
                  <strong style={{ color: "var(--primary)" }}>
                    {form.self_rated_health}/10
                  </strong>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.self_rated_health}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      self_rated_health: parseInt(e.target.value),
                    }))
                  }
                  style={{ width: "100%", accentColor: "var(--primary)" }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.72rem",
                    color: "var(--muted)",
                    marginTop: 4,
                  }}
                >
                  <span>1 – Very Poor</span>
                  <span>10 – Excellent</span>
                </div>
              </div>
            </div>
          </div>

          {/* Medical Conditions */}
          <div style={card}>
            <div style={sHead}>
              <span>🏥</span> Medical Conditions{" "}
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 400,
                  color: "var(--muted)",
                  marginLeft: 4,
                }}
              >
                (select all that apply)
              </span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "0.5rem",
              }}
            >
              {CONDITIONS.map((c) => (
                <div
                  key={c}
                  className={`checkbox-card${form.conditions.includes(c) ? " checked" : ""}`}
                  onClick={() => toggleCondition(c)}
                >
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      border: `2px solid ${form.conditions.includes(c) ? "var(--primary)" : "var(--border2)"}`,
                      background: form.conditions.includes(c)
                        ? "var(--primary)"
                        : "transparent",
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {form.conditions.includes(c) && (
                      <span style={{ color: "#fff", fontSize: "0.7rem" }}>
                        ✓
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "0.85rem", color: "var(--text2)" }}>
                    {c}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "1rem" }}>
              <label className="label">Additional Notes (optional)</label>
              <textarea
                className="input"
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Any other health information relevant to your career choices..."
                rows={3}
                style={{ minHeight: 80 }}
              />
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
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/dashboard")}
            >
              ✕ Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                background: "var(--green)",
                boxShadow: "0 6px 20px rgba(5,150,105,.25)",
              }}
            >
              {loading ? "⏳ Saving..." : "✓ Save Assessment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PhysicalHealthTest;
