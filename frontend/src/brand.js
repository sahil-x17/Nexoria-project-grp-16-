// Nexoria - Brand Identity
export const BRAND = {
  name: "Nexoria",
  tagline: "Your Career. Predicted. Perfected.",
  tagline2: "AI-powered career guidance for every student",
  description:
    "Nexoria uses Artificial Neural Networks and comprehensive assessments to predict your ideal career path — personalized just for you.",
  year: 2024,
};

// SVG Logo as React component
// color prop: pass "#fff" when logo is on a dark/colored background so text is white
export const NexoriaLogo = ({
  size = 36,
  showText = false,
  textSize = "md",
  color = null,
}) => {
  const s = size;
  // When on dark/colored background (color="#fff"), use white+gold SVG tones
  const onDark = color === "#fff" || color === "white";

  return (
    <div
      style={{ display: "flex", alignItems: "center", gap: showText ? 10 : 0 }}
    >
      <svg
        width={s}
        height={s}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer hexagon */}
        <path
          d="M24 2L44 13.5V34.5L24 46L4 34.5V13.5L24 2Z"
          fill={onDark ? "rgba(255,255,255,0.15)" : "url(#grad1)"}
          opacity={onDark ? 1 : 0.15}
          stroke={onDark ? "rgba(255,255,255,0.6)" : "url(#grad1)"}
          strokeWidth="1.5"
        />
        {/* Compass circle */}
        <circle
          cx="24"
          cy="24"
          r="13"
          fill="none"
          stroke={onDark ? "rgba(255,255,255,0.55)" : "url(#grad1)"}
          strokeWidth="1.5"
          opacity={onDark ? 1 : 0.6}
        />
        {/* North arrow (up-right) */}
        <path
          d="M24 24L29.5 14"
          stroke={onDark ? "#fbbf24" : "url(#grad2)"}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* South arm */}
        <path
          d="M24 24L18.5 34"
          stroke={onDark ? "rgba(255,255,255,0.45)" : "url(#grad1)"}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={onDark ? 1 : 0.5}
        />
        {/* Horizontal arm */}
        <path
          d="M14 24L34 24"
          stroke={onDark ? "rgba(255,255,255,0.25)" : "url(#grad1)"}
          strokeWidth="1"
          strokeLinecap="round"
          opacity={onDark ? 1 : 0.3}
        />
        {/* Center dot */}
        <circle
          cx="24"
          cy="24"
          r="2.5"
          fill={onDark ? "#fbbf24" : "url(#grad2)"}
        />
        {/* Diamond tip */}
        <path
          d="M29.5 14L31 11L27.5 13.5Z"
          fill={onDark ? "#fbbf24" : "url(#grad2)"}
        />
        {/* Dot nodes */}
        <circle
          cx="24"
          cy="11"
          r="1.5"
          fill={onDark ? "rgba(255,255,255,0.6)" : "#2563eb"}
          opacity={onDark ? 1 : 0.5}
        />
        <circle
          cx="24"
          cy="37"
          r="1.5"
          fill={onDark ? "rgba(255,255,255,0.4)" : "#2563eb"}
          opacity={onDark ? 1 : 0.3}
        />
        <circle
          cx="11"
          cy="24"
          r="1.5"
          fill={onDark ? "rgba(255,255,255,0.4)" : "#2563eb"}
          opacity={onDark ? 1 : 0.3}
        />
        <circle
          cx="37"
          cy="24"
          r="1.5"
          fill={onDark ? "rgba(255,255,255,0.4)" : "#2563eb"}
          opacity={onDark ? 1 : 0.3}
        />
        <defs>
          <linearGradient
            id="grad1"
            x1="4"
            y1="2"
            x2="44"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient
            id="grad2"
            x1="18"
            y1="11"
            x2="32"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
      </svg>

      {showText && (
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize:
              textSize === "lg"
                ? "1.35rem"
                : textSize === "md"
                  ? "1.05rem"
                  : "0.9rem",
            letterSpacing: "-0.5px",
            // On dark backgrounds: solid white text
            // On light backgrounds: gradient text
            ...(onDark
              ? { color: "#ffffff" }
              : {
                  background:
                    "linear-gradient(135deg, var(--primary), var(--purple))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }),
          }}
        >
          Nexoria
        </span>
      )}
    </div>
  );
};
