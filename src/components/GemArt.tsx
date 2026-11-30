/**
 * A faceted, top-down gemstone drawn in the current text color. Minas Gerais is
 * known for its gems, so this is the page's one recurring illustration.
 */
const outer: [number, number][] = [
  [60, 8],
  [140, 8],
  [192, 60],
  [192, 140],
  [140, 192],
  [60, 192],
  [8, 140],
  [8, 60],
];
const inner: [number, number][] = [
  [82, 58],
  [118, 58],
  [142, 82],
  [142, 118],
  [118, 142],
  [82, 142],
  [58, 118],
  [58, 82],
];
const shade = [0.22, 0.1, 0.2, 0.08, 0.24, 0.1, 0.18, 0.08];

const points = (list: [number, number][]) => list.map((p) => p.join(",")).join(" ");

export function GemArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="currentColor" aria-hidden="true" className={className}>
      {outer.map((o, k) => {
        const n = (k + 1) % outer.length;
        return (
          <polygon
            key={k}
            points={points([o, outer[n]!, inner[n]!, inner[k]!])}
            fillOpacity={shade[k]}
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
        );
      })}
      <polygon
        points={points(inner)}
        fillOpacity="0.32"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}
