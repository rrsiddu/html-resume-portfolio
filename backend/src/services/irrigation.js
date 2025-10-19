// Simplified ET and soil moisture trend model
import dayjs from 'dayjs';

export function calculateReferenceET(tempC, windMs = 2, humidityPct = 60, solarRadMj = 18) {
  // Hargreaves-Samani approximation variant
  const td = Math.max(5, 10); // assumed diurnal temp range if unknown
  const et0 = 0.0023 * (tempC + 17.8) * Math.sqrt(td) * (solarRadMj);
  return Math.max(et0 / 10, 0); // convert to mm/day-ish scale
}

export function cropAdjustedET(et0, kc = 1.0) {
  return et0 * kc;
}

export function forecastIrrigationSchedule({ kcSeries = [], forecastTempsC = [], historicalEt0Means = [] }) {
  const et0Series = forecastTempsC.map((t) => calculateReferenceET(t));
  const etcSeries = et0Series.map((et0, i) => cropAdjustedET(et0, kcSeries[i] ?? kcSeries[kcSeries.length - 1] ?? 1));
  // naive bias correction using provided historical means
  const corrected = etcSeries.map((v, i) => {
    const bias = historicalEt0Means[i] != null ? (v - historicalEt0Means[i]) : 0;
    return v - 0.4 * bias;
  });
  return corrected.map((mm, idx) => ({ date: dayjs().add(idx, 'day').format('YYYY-MM-DD'), requirement_mm: Math.max(0, Number(mm.toFixed(2))) }));
}
