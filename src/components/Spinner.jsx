import { colors } from "../theme/colors";

/** A quiet placeholder while cards load. No spinning wheel, no fuss. */
let stylesAdded = false;

function addStyles() {
  if (stylesAdded || typeof document === "undefined") return;
  stylesAdded = true;
  const tag = document.createElement("style");
  tag.id = "nobe-skeleton-styles";
  tag.textContent = `
    @keyframes nobeSkeletonPulse { 0%, 100% { opacity: 0.55 } 50% { opacity: 1 } }
    .nobe-skeleton { animation: nobeSkeletonPulse 1.4s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .nobe-skeleton { animation: none; opacity: 0.7; } }
  `;
  document.head.appendChild(tag);
}

const Bar = ({ height, width = "100%", marginBottom = 0 }) => (
  <div
    className="nobe-skeleton"
    style={{
      height,
      width,
      background: colors.sand,
      borderRadius: 8,
      marginBottom,
    }}
  />
);

export const LoadingSkeleton = () => {
  addStyles();
  return (
    <div
      aria-label="Loading"
      role="status"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 24,
        padding: "8px 0",
      }}
    >
      {[0, 1, 2].map((n) => (
        <div
          key={n}
          style={{
            background: "#fff",
            border: `1px solid ${colors.sand}`,
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <Bar height={170} />
          <div style={{ padding: 18 }}>
            <Bar height={11} width="35%" marginBottom={12} />
            <Bar height={19} width="78%" marginBottom={12} />
            <Bar height={11} width="100%" marginBottom={8} />
            <Bar height={11} width="58%" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Existing pages still import `Spinner`. The name stays, the look does not.
export const Spinner = LoadingSkeleton;

export default LoadingSkeleton;
