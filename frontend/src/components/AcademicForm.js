import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";

const BOARDS_10 = {
  CBSE: [
    "English",
    "Hindi",
    "Mathematics",
    "Science",
    "Social Science",
    "Sanskrit",
    "Computer Applications",
    "Information Technology",
  ],
  ICSE: [
    "English Language",
    "English Literature",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "History & Civics",
    "Geography",
    "Hindi",
    "Computer Applications",
  ],
  "Maharashtra (SSC)": [
    "English",
    "Marathi",
    "Hindi",
    "Algebra",
    "Geometry",
    "Science & Technology I",
    "Science & Technology II",
    "History & Political Science",
    "Geography",
  ],
  "Karnataka Board": [
    "English",
    "Kannada",
    "Hindi",
    "Mathematics",
    "Science",
    "Social Science",
  ],
  "UP Board": [
    "English",
    "Hindi",
    "Mathematics",
    "Science",
    "Social Science",
    "Sanskrit",
  ],
  "Other State Board": [
    "English",
    "Regional Language",
    "Mathematics",
    "Science",
    "Social Science",
    "Additional Subject",
  ],
};

const STREAMS_12 = ["Science", "Commerce", "Arts/Humanities"];

const SUBJECTS_12 = {
  Science: {
    CBSE: [
      "Physics",
      "Chemistry",
      "Mathematics",
      "Biology",
      "English",
      "Computer Science",
      "Physical Education",
      "Biotechnology",
    ],
    "Maharashtra (HSC)": [
      "Physics",
      "Chemistry",
      "Mathematics",
      "Biology",
      "English",
      "Computer Science",
      "Information Technology",
    ],
    "ICSE/ISC": [
      "Physics",
      "Chemistry",
      "Mathematics",
      "Biology",
      "English",
      "Computer Science",
    ],
    Other: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
  },
  Commerce: {
    CBSE: [
      "Accountancy",
      "Business Studies",
      "Economics",
      "English",
      "Mathematics",
      "Informatics Practices",
      "Physical Education",
    ],
    "Maharashtra (HSC)": [
      "Bookkeeping & Accountancy",
      "Organisation of Commerce",
      "Secretarial Practice",
      "Economics",
      "Mathematics & Statistics",
      "English",
      "Information Technology",
    ],
    "ICSE/ISC": [
      "Accounts",
      "Business Studies",
      "Economics",
      "English",
      "Mathematics",
      "Computer Applications",
    ],
    Other: [
      "Accountancy",
      "Business Studies",
      "Economics",
      "English",
      "Mathematics",
    ],
  },
  "Arts/Humanities": {
    CBSE: [
      "History",
      "Geography",
      "Political Science",
      "Economics",
      "Sociology",
      "Psychology",
      "English",
      "Hindi",
      "Physical Education",
      "Fine Arts",
    ],
    "Maharashtra (HSC)": [
      "History",
      "Geography",
      "Economics",
      "Political Science",
      "English",
      "Marathi",
      "Hindi",
      "Psychology",
      "Sociology",
      "Logic & Philosophy",
    ],
    "ICSE/ISC": [
      "History",
      "Geography",
      "Political Science",
      "Economics",
      "English",
      "Sociology",
      "Psychology",
    ],
    Other: [
      "History",
      "Geography",
      "Political Science",
      "Economics",
      "English",
      "Sociology",
    ],
  },
};

const DEGREE_OPTIONS = [
  "",
  "Engineering",
  "Medical/MBBS",
  "Pharmacy",
  "Business/MBA",
  "Arts & Humanities",
  "Science (BSc)",
  "Commerce (BCom)",
  "Law",
  "Architecture",
  "Education (B.Ed)",
  "Computer Applications (BCA/MCA)",
  "Other",
];
const ENG_STREAMS = [
  "",
  "Computer Science",
  "Information Technology",
  "AI & Data Science",
  "Electronics & Telecom",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Chemical Engineering",
];
const CAREER_OPTS = [
  "Engineering",
  "Doctor/Medical",
  "Pharmacy",
  "Business/Management",
  "Arts/Humanities",
  "Science/Research",
  "Commerce/Finance",
  "Teaching/Education",
  "Law",
  "Architecture",
  "Design/Creative",
  "Government Service",
];
const CAREER_ICONS = [
  "⚙️",
  "🏥",
  "💊",
  "💼",
  "🎨",
  "🔬",
  "💰",
  "📚",
  "⚖️",
  "🏗️",
  "🖌️",
  "🏛️",
];

const validateMark = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = parseFloat(v);
  if (isNaN(n) || n < 0 || n > 100) return "Enter valid marks (0–100)";
  return null;
};

const MarkInput = ({ label, value, onChange, required }) => {
  const err = value !== "" && value !== undefined ? validateMark(value) : null;
  return (
    <div>
      <label className="label">
        {label}
        {required && <span style={{ color: "var(--red)" }}> *</span>}
      </label>
      <input
        type="number"
        value={value ?? ""}
        onChange={onChange}
        placeholder="0 – 100"
        min={0}
        max={100}
        className={`input${err ? " error" : ""}`}
      />
      {err && <div className="input-error-msg">{err}</div>}
      {!err && value !== "" && value !== undefined && (
        <div className="progress-bar" style={{ marginTop: 5 }}>
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(value, 100)}%`,
              background:
                value >= 75
                  ? "var(--green)"
                  : value >= 50
                    ? "var(--accent)"
                    : "var(--red)",
            }}
          />
        </div>
      )}
    </div>
  );
};

const AcademicForm = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    board10: "",
    subjects10: [],
    marks10: {},
    stream12: "",
    board12: "",
    subjects12: [],
    marks12: {},
    current_degree: "",
    degree_stream: "",
    cgpa: "",
    career_preference: "",
  });

  useEffect(() => {
    api
      .get("/academic/record")
      .then((r) => {
        const d = r.data;
        setForm((f) => ({
          ...f,
          board10: d.board10 || "",
          subjects10: d.selectedSubjects10 || Object.keys(d.tenth_marks || {}),
          marks10: Object.fromEntries(
            Object.entries(d.tenth_marks || {}).map(([k, v]) => [
              k,
              v === 0 ? "" : String(v),
            ]),
          ),
          stream12: d.stream12 || "",
          board12: d.board12 || "",
          subjects12:
            d.selectedSubjects12 ||
            Object.keys(d.twelfth_marks || {}).filter(
              (k) => d.twelfth_marks[k] > 0,
            ),
          marks12: Object.fromEntries(
            Object.entries(d.twelfth_marks || {}).map(([k, v]) => [
              k,
              v === 0 ? "" : String(v),
            ]),
          ),
          current_degree: d.current_degree || "",
          degree_stream: d.degree_stream || "",
          cgpa: d.cgpa || "",
          career_preference: d.career_preference || "",
        }));
      })
      .catch(() => {});
  }, []);

  const toggleSubject = (board, s) => {
    if (board === "10") {
      setForm((f) => {
        const sel = f.subjects10.includes(s)
          ? f.subjects10.filter((x) => x !== s)
          : [...f.subjects10, s];
        const marks = { ...f.marks10 };
        if (!sel.includes(s)) delete marks[s];
        return { ...f, subjects10: sel, marks10: marks };
      });
    } else {
      setForm((f) => {
        const sel = f.subjects12.includes(s)
          ? f.subjects12.filter((x) => x !== s)
          : [...f.subjects12, s];
        const marks = { ...f.marks12 };
        if (!sel.includes(s)) delete marks[s];
        return { ...f, subjects12: sel, marks12: marks };
      });
    }
  };

  const setMark = (board, subject, value) => {
    if (board === "10")
      setForm((f) => ({ ...f, marks10: { ...f.marks10, [subject]: value } }));
    else
      setForm((f) => ({ ...f, marks12: { ...f.marks12, [subject]: value } }));
  };

  const canProceed = () => {
    if (step === 1) return form.board10 && form.subjects10.length > 0;
    if (step === 2)
      return form.subjects10.every((s) => {
        const v = form.marks10[s];
        return v !== "" && v !== undefined && !validateMark(v);
      });
    if (step === 3)
      return (
        form.stream12 &&
        (form.stream12 === "Not Appeared" ||
          (form.board12 && form.subjects12.length > 0))
      );
    if (step === 4)
      return (
        form.stream12 === "Not Appeared" ||
        form.subjects12.every((s) => {
          const v = form.marks12[s];
          return v !== "" && v !== undefined && !validateMark(v);
        })
      );
    return true;
  };

  const next = () => {
    if (!canProceed()) {
      toast.error("Please complete all required fields");
      return;
    }
    setStep((s) => s + 1);
  };

  const safeNum = (v) => {
    const n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  };
  const safeNull = (v) => {
    if (!v && v !== 0) return null;
    const n = parseFloat(v);
    return isNaN(n) ? null : n;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const toKey = (s) =>
        s
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "");
      await api.post("/academic/record", {
        board10: form.board10,
        selectedSubjects10: form.subjects10,
        stream12: form.stream12,
        board12: form.board12,
        selectedSubjects12: form.subjects12,
        tenth_marks: Object.fromEntries(
          form.subjects10.map((s) => [toKey(s), safeNum(form.marks10[s])]),
        ),
        twelfth_marks: Object.fromEntries(
          form.subjects12.map((s) => [toKey(s), safeNum(form.marks12[s])]),
        ),
        current_degree: form.current_degree,
        degree_stream: form.degree_stream,
        cgpa: safeNull(form.cgpa),
        career_preference: form.career_preference,
      });
      toast.success("Academic information saved!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save");
    }
    setLoading(false);
  };

  const steps = [
    "Degree",
    "10th Board",
    "10th Marks",
    "12th Setup",
    "12th Marks",
    "Career",
  ];
  const boards12list =
    form.stream12 && form.stream12 !== "Not Appeared"
      ? Object.keys(SUBJECTS_12[form.stream12] || {})
      : [];
  const avail12 =
    form.stream12 && form.board12 && SUBJECTS_12[form.stream12]
      ? SUBJECTS_12[form.stream12][form.board12] || []
      : [];
  const avg10 =
    form.subjects10.length > 0
      ? Math.round(
          form.subjects10
            .filter((s) => form.marks10[s] !== "")
            .reduce((a, s) => a + safeNum(form.marks10[s]), 0) /
            Math.max(
              form.subjects10.filter((s) => form.marks10[s] !== "").length,
              1,
            ),
        )
      : null;
  const avg12 =
    form.subjects12.length > 0
      ? Math.round(
          form.subjects12
            .filter((s) => form.marks12[s] !== "")
            .reduce((a, s) => a + safeNum(form.marks12[s]), 0) /
            Math.max(
              form.subjects12.filter((s) => form.marks12[s] !== "").length,
              1,
            ),
        )
      : null;

  const card = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--r4)",
    padding: "1.75rem",
    boxShadow: "var(--s2)",
    marginBottom: "1.25rem",
  };
  const sHead = {
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: "1rem",
    color: "var(--text)",
    marginBottom: "1.25rem",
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
              color: "var(--primary)",
            }}
          >
            Academic Information
          </span>
        </div>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          Step {step + 1} / {steps.length}
        </span>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Steps */}
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--r3)",
            padding: "1rem 1.5rem",
            boxShadow: "var(--s1)",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            overflowX: "auto",
            gap: 0,
          }}
        >
          {steps.map((label, i) => (
            <React.Fragment key={i}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 5,
                  cursor: i < step ? "pointer" : "default",
                  flexShrink: 0,
                }}
                onClick={() => i < step && setStep(i)}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background:
                      i < step
                        ? "var(--green)"
                        : i === step
                          ? "var(--primary)"
                          : "var(--bg2)",
                    border: `2px solid ${i < step ? "var(--green)" : i === step ? "var(--primary)" : "var(--border2)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: i <= step ? "#fff" : "var(--muted)",
                    transition: "all 0.2s",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {i < step ? "✓" : i + 1}
                </div>
                <span
                  style={{
                    fontSize: "0.6rem",
                    fontWeight: 600,
                    color:
                      i === step
                        ? "var(--primary)"
                        : i < step
                          ? "var(--green)"
                          : "var(--muted)",
                    textTransform: "uppercase",
                    letterSpacing: 0.3,
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: i < step ? "var(--green)" : "var(--border)",
                    margin: "0 4px",
                    marginBottom: 22,
                    minWidth: 16,
                    transition: "background 0.3s",
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 0: Current Degree */}
          {step === 0 && (
            <div className="fade-up" style={card}>
              <div style={sHead}>
                <span>🎓</span> Current Degree{" "}
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 400,
                    color: "var(--muted)",
                    marginLeft: 4,
                  }}
                >
                  (optional)
                </span>
              </div>
              <div className="form-grid">
                <div>
                  <label className="label">Degree Program</label>
                  <select
                    className="input"
                    value={form.current_degree}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, current_degree: e.target.value }))
                    }
                  >
                    {DEGREE_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {o || "Select..."}
                      </option>
                    ))}
                  </select>
                </div>
                {form.current_degree === "Engineering" && (
                  <div>
                    <label className="label">Engineering Stream</label>
                    <select
                      className="input"
                      value={form.degree_stream}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          degree_stream: e.target.value,
                        }))
                      }
                    >
                      {ENG_STREAMS.map((o) => (
                        <option key={o} value={o}>
                          {o || "Select..."}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="label">Current CGPA (0–10)</label>
                  <input
                    type="number"
                    className={`input${form.cgpa && (parseFloat(form.cgpa) < 0 || parseFloat(form.cgpa) > 10) ? " error" : ""}`}
                    value={form.cgpa}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, cgpa: e.target.value }))
                    }
                    placeholder="e.g. 8.5"
                    min={0}
                    max={10}
                    step={0.01}
                  />
                  {form.cgpa &&
                    (parseFloat(form.cgpa) < 0 ||
                      parseFloat(form.cgpa) > 10) && (
                      <div className="input-error-msg">
                        CGPA must be between 0 and 10
                      </div>
                    )}
                </div>
              </div>
              <div
                style={{
                  marginTop: "1rem",
                  padding: "0.75rem 1rem",
                  background: "var(--primary-l)",
                  borderRadius: "var(--r2)",
                  fontSize: "0.82rem",
                  color: "var(--primary)",
                }}
              >
                💡 Skip if not enrolled. 10th and 12th marks are the primary
                inputs for the ANN prediction model.
              </div>
            </div>
          )}

          {/* Step 1: 10th Board & Subjects */}
          {step === 1 && (
            <div className="fade-up" style={card}>
              <div style={sHead}>
                <span>📗</span> 10th Standard — Board & Subjects
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <label className="label">
                  Select Your Board{" "}
                  <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(180px, 1fr))",
                    gap: "0.75rem",
                  }}
                >
                  {Object.keys(BOARDS_10).map((b) => (
                    <div
                      key={b}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          board10: b,
                          subjects10: [],
                          marks10: {},
                        }))
                      }
                      style={{
                        padding: "12px 14px",
                        borderRadius: "var(--r2)",
                        border: `1.5px solid ${form.board10 === b ? "var(--primary)" : "var(--border)"}`,
                        background:
                          form.board10 === b
                            ? "var(--primary-l)"
                            : "var(--surface)",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        color:
                          form.board10 === b
                            ? "var(--primary)"
                            : "var(--text2)",
                        transition: "all 0.15s",
                        textAlign: "center",
                        boxShadow:
                          form.board10 === b ? "var(--sp)" : "var(--s1)",
                      }}
                    >
                      {form.board10 === b ? "✓ " : ""}
                      {b}
                    </div>
                  ))}
                </div>
              </div>
              {form.board10 && (
                <div className="slide-in">
                  <label className="label">
                    Select Subjects You Appeared For{" "}
                    <span style={{ color: "var(--red)" }}>*</span>
                  </label>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    {BOARDS_10[form.board10].map((s) => (
                      <div
                        key={s}
                        className={`chip${form.subjects10.includes(s) ? " selected" : ""}`}
                        onClick={() => toggleSubject("10", s)}
                      >
                        {form.subjects10.includes(s) ? "✓ " : ""}
                        {s}
                      </div>
                    ))}
                  </div>
                  {form.subjects10.length > 0 && (
                    <span className="badge badge-green">
                      ✓ {form.subjects10.length} subject
                      {form.subjects10.length > 1 ? "s" : ""} selected
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 2: 10th Marks */}
          {step === 2 && (
            <div className="fade-up" style={card}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  ...sHead,
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>📗</span> 10th Marks{" "}
                  <span
                    className="badge badge-primary"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {form.board10}
                  </span>
                </span>
                {avg10 !== null && (
                  <div style={{ textAlign: "right", marginBottom: "0.75rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                      Average
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.5rem",
                        color:
                          avg10 >= 75
                            ? "var(--green)"
                            : avg10 >= 50
                              ? "var(--accent)"
                              : "var(--red)",
                      }}
                    >
                      {avg10}%
                    </div>
                  </div>
                )}
              </div>
              <div className="form-grid-3">
                {form.subjects10.map((s) => (
                  <MarkInput
                    key={s}
                    label={s}
                    value={form.marks10[s] ?? ""}
                    onChange={(e) => setMark("10", s, e.target.value)}
                    required
                  />
                ))}
              </div>
              <div
                style={{
                  marginTop: "0.75rem",
                  padding: "0.7rem 1rem",
                  background: "var(--accent-l)",
                  borderRadius: "var(--r2)",
                  fontSize: "0.8rem",
                  color: "var(--accent-h)",
                }}
              >
                ⚠️ All marks must be 0–100. Fields shown in red have invalid
                entries.
              </div>
            </div>
          )}

          {/* Step 3: 12th Setup */}
          {step === 3 && (
            <div className="fade-up" style={card}>
              <div style={sHead}>
                <span>📘</span> 12th Standard — Stream, Board & Subjects
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <label className="label">
                  Select Your Stream{" "}
                  <span style={{ color: "var(--red)" }}>*</span>
                </label>
                <div
                  style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
                >
                  {STREAMS_12.map((s) => (
                    <div
                      key={s}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          stream12: s,
                          board12: "",
                          subjects12: [],
                          marks12: {},
                        }))
                      }
                      style={{
                        padding: "12px 20px",
                        borderRadius: "var(--r2)",
                        border: `1.5px solid ${form.stream12 === s ? "var(--primary)" : "var(--border)"}`,
                        background:
                          form.stream12 === s
                            ? "var(--primary-l)"
                            : "var(--surface)",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color:
                          form.stream12 === s
                            ? "var(--primary)"
                            : "var(--text2)",
                        transition: "all 0.15s",
                        boxShadow:
                          form.stream12 === s ? "var(--sp)" : "var(--s1)",
                      }}
                    >
                      {s === "Science" ? "🔬" : s === "Commerce" ? "💼" : "🎨"}{" "}
                      {s}
                    </div>
                  ))}
                  <div
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        stream12: "Not Appeared",
                        board12: "N/A",
                        subjects12: [],
                        marks12: {},
                      }))
                    }
                    style={{
                      padding: "12px 20px",
                      borderRadius: "var(--r2)",
                      border: `1.5px solid ${form.stream12 === "Not Appeared" ? "var(--muted)" : "var(--border)"}`,
                      background: "var(--surface)",
                      cursor: "pointer",
                      fontWeight: 500,
                      color: "var(--muted)",
                      transition: "all 0.15s",
                      fontSize: "0.85rem",
                    }}
                  >
                    Did not appear / Skip
                  </div>
                </div>
              </div>
              {form.stream12 && form.stream12 !== "Not Appeared" && (
                <div className="slide-in">
                  <div style={{ marginBottom: "1.5rem" }}>
                    <label className="label">
                      Select Your Board{" "}
                      <span style={{ color: "var(--red)" }}>*</span>
                    </label>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(180px, 1fr))",
                        gap: "0.75rem",
                      }}
                    >
                      {boards12list.map((b) => (
                        <div
                          key={b}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              board12: b,
                              subjects12: [],
                              marks12: {},
                            }))
                          }
                          style={{
                            padding: "12px 14px",
                            borderRadius: "var(--r2)",
                            border: `1.5px solid ${form.board12 === b ? "var(--primary)" : "var(--border)"}`,
                            background:
                              form.board12 === b
                                ? "var(--primary-l)"
                                : "var(--surface)",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            color:
                              form.board12 === b
                                ? "var(--primary)"
                                : "var(--text2)",
                            transition: "all 0.15s",
                            textAlign: "center",
                            boxShadow:
                              form.board12 === b ? "var(--sp)" : "var(--s1)",
                          }}
                        >
                          {form.board12 === b ? "✓ " : ""}
                          {b}
                        </div>
                      ))}
                    </div>
                  </div>
                  {form.board12 && avail12.length > 0 && (
                    <div className="slide-in">
                      <label className="label">
                        Select Subjects You Appeared For{" "}
                        <span style={{ color: "var(--red)" }}>*</span>
                      </label>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          marginBottom: "0.75rem",
                        }}
                      >
                        {avail12.map((s) => (
                          <div
                            key={s}
                            className={`chip${form.subjects12.includes(s) ? " selected" : ""}`}
                            onClick={() => toggleSubject("12", s)}
                          >
                            {form.subjects12.includes(s) ? "✓ " : ""}
                            {s}
                          </div>
                        ))}
                      </div>
                      {form.subjects12.length > 0 && (
                        <span className="badge badge-green">
                          ✓ {form.subjects12.length} subject
                          {form.subjects12.length > 1 ? "s" : ""} selected
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: 12th Marks */}
          {step === 4 && (
            <div className="fade-up" style={card}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  ...sHead,
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>📘</span> 12th Marks{" "}
                  {form.stream12 !== "Not Appeared" && (
                    <>
                      <span
                        className="badge badge-primary"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        {form.stream12}
                      </span>
                      <span
                        className="badge badge-teal"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        {form.board12}
                      </span>
                    </>
                  )}
                </span>
                {avg12 !== null && (
                  <div style={{ textAlign: "right", marginBottom: "0.75rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                      Average
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 800,
                        fontSize: "1.5rem",
                        color:
                          avg12 >= 75
                            ? "var(--green)"
                            : avg12 >= 50
                              ? "var(--accent)"
                              : "var(--red)",
                      }}
                    >
                      {avg12}%
                    </div>
                  </div>
                )}
              </div>
              {form.stream12 === "Not Appeared" ? (
                <div
                  style={{
                    padding: "2rem",
                    textAlign: "center",
                    color: "var(--muted)",
                    background: "var(--bg2)",
                    borderRadius: "var(--r3)",
                    fontStyle: "italic",
                  }}
                >
                  No 12th marks to enter. Prediction will be based on 10th data
                  only.
                </div>
              ) : (
                <div className="form-grid-3">
                  {form.subjects12.map((s) => (
                    <MarkInput
                      key={s}
                      label={s}
                      value={form.marks12[s] ?? ""}
                      onChange={(e) => setMark("12", s, e.target.value)}
                      required
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 5: Career Goal */}
          {step === 5 && (
            <div className="fade-up" style={card}>
              <div style={sHead}>
                <span>🎯</span> Preferred Career Field{" "}
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 400,
                    color: "var(--muted)",
                    marginLeft: 4,
                  }}
                >
                  (optional — improves prediction)
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
                  gap: "0.75rem",
                }}
              >
                {CAREER_OPTS.map((opt, i) => (
                  <div
                    key={opt}
                    onClick={() =>
                      setForm((f) => ({ ...f, career_preference: opt }))
                    }
                    style={{
                      padding: "1rem",
                      borderRadius: "var(--r3)",
                      border: `1.5px solid ${form.career_preference === opt ? "var(--primary)" : "var(--border)"}`,
                      background:
                        form.career_preference === opt
                          ? "var(--primary-l)"
                          : "var(--surface)",
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s",
                      boxShadow:
                        form.career_preference === opt
                          ? "var(--sp)"
                          : "var(--s1)",
                    }}
                  >
                    <div style={{ fontSize: "1.5rem", marginBottom: 6 }}>
                      {CAREER_ICONS[i]}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color:
                          form.career_preference === opt
                            ? "var(--primary)"
                            : "var(--text2)",
                        lineHeight: 1.3,
                      }}
                    >
                      {opt.replace("/", " / ")}
                    </div>
                  </div>
                ))}
              </div>
              {form.career_preference && (
                <div
                  style={{
                    marginTop: "1rem",
                    padding: "0.75rem 1rem",
                    background: "var(--green-l)",
                    borderRadius: "var(--r2)",
                    fontSize: "0.82rem",
                    color: "var(--green)",
                  }}
                >
                  ✓ Selected: <strong>{form.career_preference}</strong> — The
                  ANN model will calculate your alignment with this field.
                </div>
              )}
            </div>
          )}

          {/* Nav */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "1rem",
              marginTop: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={
                step === 0
                  ? () => navigate("/dashboard")
                  : () => setStep((s) => s - 1)
              }
            >
              {step === 0 ? "✕ Cancel" : "← Back"}
            </button>
            {step < steps.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={next}>
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ opacity: loading ? 0.7 : 1 }}
              >
                {loading ? "⏳ Saving..." : "✓ Save & Continue"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AcademicForm;
