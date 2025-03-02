import { useTheme } from "next-themes";

const AgentSvg = ({ width = 16, height = 16, isActive = false, }) => {
  const { theme } = useTheme();

  return isActive ? (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5.3335 5.33333V8M10.6668 5.33333V8M2.30124 14.0968H13.6991C14.2336 14.0968 14.6668 13.6635 14.6668 13.129V2.96774C14.6668 2.43327 14.2336 2 13.6991 2H2.30124C1.76677 2 1.3335 2.43327 1.3335 2.96774V13.129C1.3335 13.6635 1.76677 14.0968 2.30124 14.0968Z"
        stroke={theme === "dark" ? "#1CC7FE" : "#3541ED"}
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ): (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5.3335 5.33333V8M10.6668 5.33333V8M2.30124 14.0968H13.6991C14.2336 14.0968 14.6668 13.6635 14.6668 13.129V2.96774C14.6668 2.43327 14.2336 2 13.6991 2H2.30124C1.76677 2 1.3335 2.43327 1.3335 2.96774V13.129C1.3335 13.6635 1.76677 14.0968 2.30124 14.0968Z"
        stroke={theme === "dark" ? "#ffffff" : "#111827"}
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default AgentSvg;
