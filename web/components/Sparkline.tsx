export function Sparkline({ points, width = 120, height = 36, up }: { points: number[]; width?: number; height?: number; up?: boolean }) {
  const clean = points.filter((p) => typeof p === "number" && !isNaN(p));
  if (clean.length < 2) return <svg width={width} height={height} />;
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const range = max - min || 1;
  const stepX = width / (clean.length - 1);
  const d = clean
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i * stepX).toFixed(1)},${(height - ((p - min) / range) * height).toFixed(1)}`)
    .join(" ");
  const stroke = up === undefined ? "#60a5fa" : up ? "#34d399" : "#f87171";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}
