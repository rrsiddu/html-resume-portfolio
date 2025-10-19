export function estimateYieldPct(ph, optimal) {
  const diff = Math.abs(ph - optimal);
  const pct = Math.max(0, 100 - (diff * diff) * 12);
  return Number(pct.toFixed(1));
}
