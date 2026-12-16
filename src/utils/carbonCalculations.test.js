import { describe, expect, it } from 'vitest';
import { DEFAULT_EMISSION_FACTORS } from '../data/emissionFactors.js';
import {
  calculateCarbonFootprint,
  calculateGreenScore,
  compareMonthlyFootprints,
  getImpactLevel,
  validateCalculatorInputs,
} from './carbonCalculations.js';
import { generateEcoBotReply } from './chatbotEngine.js';

describe('EcoTrack Carbon Calculation Engine', () => {
  it('calculates travel, electricity, and food emissions accurately from factors', () => {
    const result = calculateCarbonFootprint(
      {
        vehicleType: 'car',
        dailyDistanceKm: 10,
        monthlyElectricityKwh: 300,
        dietType: 'vegetarian',
      },
      DEFAULT_EMISSION_FACTORS
    );

    // Travel daily = 10 * 0.192 = 1.92 -> monthly = 57.6
    expect(result.breakdown.daily.travel).toBe(1.92);
    expect(result.breakdown.monthly.travel).toBe(57.6);

    // Electricity monthly = 300 * 0.475 = 142.5 -> daily = 4.75
    expect(result.breakdown.monthly.electricity).toBe(142.5);
    expect(result.breakdown.daily.electricity).toBe(4.75);

    // Food daily = 3.81 -> monthly = 114.3
    expect(result.breakdown.daily.food).toBe(3.81);
    expect(result.breakdown.monthly.food).toBe(114.3);

    // Totals
    expect(result.breakdown.daily.total).toBe(10.48);
    expect(result.breakdown.weekly.total).toBe(73.36);
    expect(result.breakdown.monthly.total).toBe(314.4);
    expect(result.highestCategory.key).toBe('electricity');
  });

  it('respects custom emission factors', () => {
    const customFactors = {
      ...DEFAULT_EMISSION_FACTORS,
      electricityGridFactor: 0.2,
      vehicles: {
        ...DEFAULT_EMISSION_FACTORS.vehicles,
        car: 0.1,
      },
    };
    const result = calculateCarbonFootprint(
      {
        vehicleType: 'car',
        dailyDistanceKm: 20,
        monthlyElectricityKwh: 100,
        dietType: 'vegan',
      },
      customFactors
    );

    expect(result.breakdown.daily.travel).toBe(2);
    expect(result.breakdown.monthly.electricity).toBe(20);
    expect(result.breakdown.monthly.food).toBe(86.7);
  });

  it('validates negative and missing form inputs', () => {
    const invalid = validateCalculatorInputs({
      vehicleType: 'car',
      dailyDistanceKm: -5,
      monthlyElectricityKwh: '',
      dietType: 'invalid',
    });

    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.dailyDistanceKm).toBeDefined();
    expect(invalid.errors.monthlyElectricityKwh).toBeDefined();
    expect(invalid.errors.dietType).toBeDefined();

    const valid = validateCalculatorInputs({
      vehicleType: 'bicycle',
      dailyDistanceKm: 0,
      monthlyElectricityKwh: 150,
      dietType: 'vegan',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toEqual({});
  });

  it('computes Green Score and impact level within expected ranges', () => {
    expect(calculateGreenScore(100)).toBeGreaterThanOrEqual(90);
    expect(calculateGreenScore(900)).toBeLessThanOrEqual(15);
    expect(getImpactLevel(150).level).toBe('Low Impact');
    expect(getImpactLevel(280).level).toBe('Moderate Impact');
    expect(getImpactLevel(450).level).toBe('High Impact');
    expect(getImpactLevel(650).level).toBe('Very High Impact');
  });

  it('compares current and previous month footprints', () => {
    const prev = {
      result: calculateCarbonFootprint({
        vehicleType: 'car',
        dailyDistanceKm: 25,
        monthlyElectricityKwh: 300,
        dietType: 'mixed',
      }),
    };
    const curr = {
      result: calculateCarbonFootprint({
        vehicleType: 'bus',
        dailyDistanceKm: 25,
        monthlyElectricityKwh: 200,
        dietType: 'vegetarian',
      }),
    };

    const comparison = compareMonthlyFootprints(curr, prev);
    expect(comparison.improved).toBe(true);
    expect(comparison.differenceKg).toBeLessThan(0);
    expect(comparison.percentChange).toBeLessThan(0);
  });

  it('generates personalized EcoBot responses when context is provided', () => {
    const result = calculateCarbonFootprint({
      vehicleType: 'car',
      dailyDistanceKm: 30,
      monthlyElectricityKwh: 150,
      dietType: 'vegetarian',
    });
    const reply = generateEcoBotReply('Explain my Green Score', {
      currentResult: result,
      userName: 'Maya',
      monthlyGoalKg: 250,
    });
    expect(reply).toContain('Maya');
    expect(reply).toContain('Transportation');
  });
});
