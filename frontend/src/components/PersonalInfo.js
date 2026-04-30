import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { NexoriaLogo } from "../brand";
import { api } from "../services/api";
import toast from "react-hot-toast";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const calcAge = (dob) => {
  if (!dob) return "";
  const t = new Date(),
    b = new Date(dob);
  if (isNaN(b.getTime())) return "";
  let a = t.getFullYear() - b.getFullYear();
  if (
    t.getMonth() - b.getMonth() < 0 ||
    (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())
  )
    a--;
  return a > 0 ? a : 0;
};

const SectionCard = ({ icon, title, children }) => (
  <div className="card" style={{ marginBottom: "1.25rem" }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: "1.25rem",
        paddingBottom: ".75rem",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "var(--r2)",
          background: "var(--primary-l)",
          border: "1px solid var(--primary-m)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.05rem",
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: ".95rem",
          color: "var(--text)",
        }}
      >
        {title}
      </span>
    </div>
    {children}
  </div>
);

const Field = ({ label, required, children }) => (
  <div>
    <label className="label">
      {label}
      {required && <span style={{ color: "var(--red)" }}> *</span>}
    </label>
    {children}
  </div>
);

const PersonalInfo = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    dob: "",
    age: "",
    gender: "",
    mobile: "",
    parent_mobile: "",
    email: "",
    blood_group: "",
    nationality: "Indian",
    religion: "",
    category: "",
    address_line1: "",
    address_line2: "",
    state: "",
    district: "",
    taluka: "",
    pincode: "",
    emergency_contact: "",
    emergency_relation: "",
  });

  useEffect(() => {
    api
      .get("/personal/info")
      .then((r) => {
        if (r.data) setForm((f) => ({ ...f, ...r.data }));
      })
      .catch(() => {});
  }, []);

  const set = (e) => {
    const { name, value } = e.target;
    if (name === "dob")
      setForm((f) => ({ ...f, dob: value, age: calcAge(value) }));
    else setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.dob || !form.gender || !form.mobile) {
      toast.error("Please fill all required fields");
      return;
    }
    if (form.mobile.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    const ageVal = calcAge(form.dob);
    if (ageVal === 0 || ageVal === "") {
      toast.error("Please enter a valid date of birth");
      return;
    }
    if (ageVal < 15) {
      toast.error("You must be at least 15 years old to use Nexoria");
      return;
    }
    if (ageVal > 60) {
      toast.error("Please enter a valid date of birth");
      return;
    }
    setLoading(true);
    try {
      await api.post("/personal/info", form);
      toast.success("Personal information saved!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save");
    }
    setLoading(false);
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
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <NexoriaLogo size={30} showText />
          <span style={{ color: "var(--border2)" }}>|</span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: ".9rem",
              color: "var(--primary)",
            }}
          >
            Personal Information
          </span>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>
      </div>

      <div style={{ maxWidth: 880, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {/* Page header */}
        <div style={{ marginBottom: "1.75rem" }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.5rem",
              color: "var(--text)",
              marginBottom: 4,
            }}
          >
            Personal Information
          </h1>
          <p style={{ color: "var(--muted)", fontSize: ".875rem" }}>
            Fill in your details to personalise your career prediction. Fields
            marked * are required.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <SectionCard icon="🪪" title="Basic Information">
            <div className="form-grid">
              <Field label="Full Name" required>
                <input
                  className="input"
                  name="name"
                  value={form.name}
                  onChange={set}
                  placeholder="Enter your full name"
                  required
                />
              </Field>
              <Field label="Date of Birth" required>
                <input
                  className="input"
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={set}
                  max={
                    new Date(
                      new Date().setFullYear(new Date().getFullYear() - 15),
                    )
                      .toISOString()
                      .split("T")[0]
                  }
                  required
                  style={{
                    borderColor:
                      form.dob &&
                      calcAge(form.dob) < 15 &&
                      calcAge(form.dob) !== ""
                        ? "var(--red)"
                        : undefined,
                  }}
                />
                {form.dob &&
                  calcAge(form.dob) !== "" &&
                  calcAge(form.dob) < 15 && (
                    <div
                      style={{
                        color: "var(--red)",
                        fontSize: ".75rem",
                        marginTop: 4,
                        fontWeight: 600,
                      }}
                    >
                      ⚠️ Must be at least 15 years old to register
                    </div>
                  )}
              </Field>
              <Field label="Age (auto-calculated)">
                <input
                  className="input"
                  value={form.age ? `${form.age} years` : ""}
                  readOnly
                  placeholder="Auto-calculated"
                  style={{
                    opacity: 0.65,
                    cursor: "not-allowed",
                    background: "var(--bg2)",
                  }}
                />
              </Field>
              <Field label="Gender" required>
                <select
                  className="input"
                  name="gender"
                  value={form.gender}
                  onChange={set}
                  required
                >
                  <option value="">Select gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </Field>
              <Field label="Blood Group">
                <select
                  className="input"
                  name="blood_group"
                  value={form.blood_group}
                  onChange={set}
                >
                  <option value="">Select blood group</option>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                    (b) => (
                      <option key={b}>{b}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Category">
                <select
                  className="input"
                  name="category"
                  value={form.category}
                  onChange={set}
                >
                  <option value="">Select category</option>
                  {["General", "OBC", "SC", "ST", "NT", "EWS"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Nationality">
                <input
                  className="input"
                  name="nationality"
                  value={form.nationality}
                  onChange={set}
                />
              </Field>
              <Field label="Religion (optional)">
                <input
                  className="input"
                  name="religion"
                  value={form.religion}
                  onChange={set}
                  placeholder="Optional"
                />
              </Field>
            </div>
          </SectionCard>

          {/* Contact */}
          <SectionCard icon="📞" title="Contact Information">
            <div className="form-grid">
              <Field label="Mobile Number" required>
                <input
                  className="input"
                  name="mobile"
                  value={form.mobile}
                  onChange={set}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  required
                />
              </Field>
              <Field label="Parent's / Guardian's Mobile">
                <input
                  className="input"
                  name="parent_mobile"
                  value={form.parent_mobile}
                  onChange={set}
                  placeholder="Parent/Guardian mobile"
                  maxLength={10}
                />
              </Field>
              <Field label="Email Address">
                <input
                  className="input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={set}
                  placeholder="your@email.com"
                />
              </Field>
              <Field label="Emergency Contact Number">
                <input
                  className="input"
                  name="emergency_contact"
                  value={form.emergency_contact}
                  onChange={set}
                  placeholder="Emergency contact number"
                  maxLength={10}
                />
              </Field>
              <Field label="Emergency Contact Relation">
                <input
                  className="input"
                  name="emergency_relation"
                  value={form.emergency_relation}
                  onChange={set}
                  placeholder="e.g. Father, Mother, Sibling"
                />
              </Field>
            </div>
          </SectionCard>

          {/* Address */}
          <SectionCard icon="📍" title="Address Details">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <Field label="Address Line 1">
                <input
                  className="input"
                  name="address_line1"
                  value={form.address_line1}
                  onChange={set}
                  placeholder="House No., Street, Area"
                />
              </Field>
              <Field label="Address Line 2">
                <input
                  className="input"
                  name="address_line2"
                  value={form.address_line2}
                  onChange={set}
                  placeholder="Landmark, Locality (optional)"
                />
              </Field>
            </div>
            <div className="form-grid">
              <Field label="State" required>
                <select
                  className="input"
                  name="state"
                  value={form.state}
                  onChange={set}
                  required
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="District">
                <input
                  className="input"
                  name="district"
                  value={form.district}
                  onChange={set}
                  placeholder="Enter district"
                />
              </Field>
              <Field label="Taluka / Tehsil">
                <input
                  className="input"
                  name="taluka"
                  value={form.taluka}
                  onChange={set}
                  placeholder="Enter taluka/tehsil"
                />
              </Field>
              <Field label="Pincode">
                <input
                  className="input"
                  name="pincode"
                  value={form.pincode}
                  onChange={set}
                  placeholder="6-digit pincode"
                  maxLength={6}
                />
              </Field>
            </div>
          </SectionCard>

          {/* Buttons */}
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
              ← Back
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ minWidth: 160 }}
            >
              {loading ? "⏳ Saving..." : "✓ Save & Continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalInfo;
