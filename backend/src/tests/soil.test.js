import { estimateYieldPct } from '../services/soil.js';

describe('soil', () => {
  test('yield 100 at optimal', () => {
    expect(estimateYieldPct(6.5, 6.5)).toBe(100);
  });
  test('lower at distance', () => {
    expect(estimateYieldPct(5.5, 6.5)).toBeLessThan(100);
  });
});
