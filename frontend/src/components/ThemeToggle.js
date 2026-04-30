import React from "react";
import { useTheme } from "../contexts/ThemeContext";

const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      style={{
        background: "var(--surface2)",
        border: "1.5px solid var(--border)",
        borderRadius: "50px",
        padding: "7px 14px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.82rem",
        fontWeight: 600,
        color: "var(--text2)",
        transition: "all 0.2s",
        fontFamily: "var(--font-body)",
        boxShadow: "var(--s1)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--primary)";
        e.currentTarget.style.color = "var(--primary)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--text2)";
      }}
    >
      {theme === "light" ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
};
export default ThemeToggle;
