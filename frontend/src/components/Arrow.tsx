/** A thin arrow in the colour of the text around it. */
export function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 16"
      width="24"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        d={
          direction === "left" ? "M23 8H2M9 1 2 8l7 7" : "M1 8h21M15 1l7 7-7 7"
        }
      />
    </svg>
  );
}
