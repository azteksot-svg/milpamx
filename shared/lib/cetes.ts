export const CETES_ANNUAL_RATE = 0.104;

export type CetesTenor = 28 | 91 | 182 | 364;

export function estimateCetesGrowth(
  principal: number,
  days: number,
  annualRate: number,
): { future: number; gain: number } {
  if (principal === 0) return { future: 0, gain: 0 };
  const years = days / 365;
  const future = principal * Math.pow(1 + annualRate, years);
  return { future, gain: future - principal };
}
