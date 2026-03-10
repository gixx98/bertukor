import { PERCENTILES_2026 } from '../data/percentiles-2026';

const DATA = PERCENTILES_2026;

/**
 * Returns the estimated percentile (0–100) for a given gross monthly salary.
 * Uses linear interpolation between KSH data points.
 */
export function getPercentile(grossSalary: number): number {
  if (grossSalary <= 0 || DATA.length === 0) return 0;

  const first = DATA[0]!;
  const last = DATA[DATA.length - 1]!;

  // Below the lowest data point
  if (grossSalary <= first[1]) {
    return Math.round((grossSalary / first[1]) * first[0]);
  }

  // Above the highest data point
  if (grossSalary >= last[1]) {
    return 99;
  }

  // Find surrounding bracket and interpolate
  for (let i = 1; i < DATA.length; i++) {
    const prev = DATA[i - 1]!;
    const curr = DATA[i]!;
    const [pLow, salLow] = prev;
    const [pHigh, salHigh] = curr;
    if (grossSalary >= salLow && grossSalary <= salHigh) {
      const t = (grossSalary - salLow) / (salHigh - salLow);
      return Math.round(pLow + t * (pHigh - pLow));
    }
  }

  return 50; // fallback
}
