import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { NexoriaLogo } from "../brand";
import { api } from "../services/api";
import toast from "react-hot-toast";

const Login = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }
    setOtpLoading(true);
    try {
      await api.post("/auth/send-otp", {
        email: formData.email,
        purpose: "login",
      });
      toast.success("OTP sent to your email!");
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to send OTP");
    }
    setOtpLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.otp) {
      toast.error("Please enter the OTP");
      return;
    }
    setLoading(true);
    const result = await login(formData.email, formData.password, formData.otp);
    if (result.success) {
      toast.success("Welcome back!");
      navigate("/dashboard");
    } else toast.error(result.error);
    setLoading(false);
  };

  const handleResendOTP = async () => {
    setOtpLoading(true);
    try {
      await api.post("/auth/send-otp", {
        email: formData.email,
        purpose: "login",
      });
      toast.success("OTP resent!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to resend OTP");
    }
    setOtpLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        fontFamily: "var(--font-body)",
        color: "var(--text)",
      }}
    >
      {/* Left decorative panel — hidden on small screens */}
      <div
        style={{
          flex: 1,
          background:
            "linear-gradient(160deg, var(--primary-dark) 0%, var(--purple) 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "2.5rem",
          minWidth: 0,
          position: "relative",
          overflow: "hidden",
        }}
        className="auth-panel"
      >
        {/* Decorative circles */}
        <div
          style={{
            position: "absolute",
            top: -80,
            right: -80,
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "rgba(255,255,255,.07)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -60,
            left: -60,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "rgba(255,255,255,.05)",
            pointerEvents: "none",
          }}
        />
        <NexoriaLogo size={38} showText textSize="lg" color="#fff" />
        <div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "clamp(1.4rem,2.5vw,2rem)",
              color: "#fff",
              lineHeight: 1.25,
              marginBottom: "1rem",
            }}
          >
            Your Career Journey
            <br />
            Starts Here
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,.7)",
              fontSize: ".9rem",
              lineHeight: 1.7,
              maxWidth: 320,
            }}
          >
            Sign in to access your personalised career prediction report,
            assessment results, and ANN-powered guidance.
          </p>
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              flexDirection: "column",
              gap: ".75rem",
            }}
          >
            {[
              "ANN-Powered Career Predictions",
              "Big Five Personality Profiling",
              "Downloadable PDF Report",
            ].map((feat, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  color: "rgba(255,255,255,.85)",
                  fontSize: ".85rem",
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: ".7rem",
                    flexShrink: 0,
                  }}
                >
                  ✓
                </div>
                {feat}
              </div>
            ))}
          </div>
        </div>
        <p style={{ color: "rgba(255,255,255,.35)", fontSize: ".72rem" }}>
          © 2024 Nexoria · Career Intelligence
        </p>
      </div>

      {/* Right auth form */}
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "2.5rem",
          position: "relative",
          flexShrink: 0,
        }}
      >
        {/* Top bar */}
        <div
          style={{
            position: "absolute",
            top: "1.5rem",
            left: "1.5rem",
            right: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate("/")}
            style={{ gap: 5, color: "var(--muted)", fontSize: ".8rem" }}
          >
            ← Home
          </button>
          <button
            onClick={toggle}
            style={{
              background: "var(--surface2)",
              border: "1.5px solid var(--border)",
              borderRadius: "var(--rf)",
              padding: "5px 12px",
              cursor: "pointer",
              fontSize: ".8rem",
              fontWeight: 600,
              color: "var(--text2)",
              fontFamily: "var(--font-body)",
            }}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </div>

        <div style={{ width: "100%", maxWidth: 380, margin: "0 auto" }}>
          {/* Header */}
          <div style={{ marginBottom: "2rem" }}>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "1.75rem",
                color: "var(--text)",
                marginBottom: 6,
              }}
            >
              {step === 1 ? "Welcome back" : "Check your email"}
            </h1>
            <p
              style={{
                color: "var(--muted)",
                fontSize: ".88rem",
                lineHeight: 1.6,
              }}
            >
              {step === 1
                ? "Sign in to continue your career assessment"
                : `We sent a 6-digit OTP to ${formData.email}`}
            </p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleSendOTP}>
              <div style={{ marginBottom: "1.125rem" }}>
                <label className="label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  required
                  autoFocus
                />
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 5,
                  }}
                >
                  <label className="label" style={{ margin: 0 }}>
                    Password
                  </label>
                </div>
                <div style={{ position: "relative" }}>
                  <input
                    className="input"
                    style={{ paddingRight: 44 }}
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "1rem",
                      color: "var(--muted)",
                      padding: 2,
                    }}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={otpLoading}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  padding: "12px",
                  fontSize: ".95rem",
                }}
              >
                {otpLoading ? "⏳ Sending OTP..." : "Continue →"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit}>
              <div
                style={{
                  padding: "1rem",
                  background: "var(--primary-l)",
                  border: "1px solid var(--primary-m)",
                  borderRadius: "var(--r3)",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>📧</span>
                <div>
                  <div
                    style={{
                      fontSize: ".75rem",
                      color: "var(--muted)",
                      fontWeight: 600,
                    }}
                  >
                    OTP sent to
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      color: "var(--primary)",
                      fontSize: ".88rem",
                    }}
                  >
                    {formData.email}
                  </div>
                </div>
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <label className="label">Enter 6-digit OTP</label>
                <input
                  className="input"
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  placeholder="000000"
                  maxLength={6}
                  required
                  autoFocus
                  style={{
                    textAlign: "center",
                    fontSize: "1.75rem",
                    fontFamily: "var(--font-display)",
                    letterSpacing: 10,
                    fontWeight: 700,
                  }}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  padding: "12px",
                  fontSize: ".95rem",
                  marginBottom: ".75rem",
                }}
              >
                {loading ? "⏳ Verifying..." : "✓ Verify & Sign In"}
              </button>
              <div style={{ display: "flex", gap: ".75rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleResendOTP}
                  disabled={otpLoading}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {otpLoading ? "⏳" : "🔄"} Resend
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep(1)}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  ← Back
                </button>
              </div>
            </form>
          )}

          <div
            style={{
              textAlign: "center",
              marginTop: "1.75rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid var(--border)",
              fontSize: ".875rem",
              color: "var(--muted)",
            }}
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              style={{
                color: "var(--primary)",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Create one →
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 700px) { .auth-panel { display: none !important; } }
      `}</style>
    </div>
  );
};

export default Login;
