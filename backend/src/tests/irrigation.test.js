import { calculateReferenceET, cropAdjustedET, forecastIrrigationSchedule } from '../services/irrigation.js';

describe('irrigation', () => {
  test('calculateReferenceET returns positive', () => {
    const et0 = calculateReferenceET(25);
    expect(et0).toBeGreaterThan(0);
  });
  test('cropAdjustedET scales by kc', () => {
    const val = cropAdjustedET(4, 1.2);
    expect(val).toBeCloseTo(4.8, 1);
  });
  test('forecastIrrigationSchedule length matches inputs', () => {
    const result = forecastIrrigationSchedule({ kcSeries: [1,1,1], forecastTempsC: [25,26,27], historicalEt0Means: [4,4,4] });
    expect(result).toHaveLength(3);
  });
});
