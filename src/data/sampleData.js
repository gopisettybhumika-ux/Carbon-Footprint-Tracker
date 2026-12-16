import { calculateCarbonFootprint } from '../utils/carbonCalculations.js';
import { DEFAULT_EMISSION_FACTORS } from './emissionFactors.js';

export const DEFAULT_CALCULATOR_INPUTS = {
  vehicleType: 'car',
  dailyDistanceKm: 18,
  monthlyElectricityKwh: 240,
  dietType: 'mixed',
};

/**
 * Generates sample historical entries for first-time visitors so charts,
 * month-over-month comparison, and progress tracking work out of the box.
 */
export function createSampleData() {
  const entriesConfig = [
    {
      id: 'sample-1',
      label: '3 Months Ago',
      dateOffsetDays: 90,
      monthLabel: 'Sep 2026',
      inputs: {
        vehicleType: 'car',
        dailyDistanceKm: 28,
        monthlyElectricityKwh: 340,
        dietType: 'non_vegetarian',
      },
    },
    {
      id: 'sample-2',
      label: '2 Months Ago',
      dateOffsetDays: 60,
      monthLabel: 'Oct 2026',
      inputs: {
        vehicleType: 'car',
        dailyDistanceKm: 22,
        monthlyElectricityKwh: 295,
        dietType: 'mixed',
      },
    },
    {
      id: 'sample-3',
      label: 'Previous Month',
      dateOffsetDays: 30,
      monthLabel: 'Nov 2026',
      inputs: {
        vehicleType: 'bus',
        dailyDistanceKm: 20,
        monthlyElectricityKwh: 260,
        dietType: 'mixed',
      },
    },
    {
      id: 'sample-4',
      label: 'Current Month',
      dateOffsetDays: 0,
      monthLabel: 'Dec 2026',
      inputs: {
        vehicleType: 'bus',
        dailyDistanceKm: 16,
        monthlyElectricityKwh: 220,
        dietType: 'vegetarian',
      },
    },
  ];

  const now = Date.now();
  return entriesConfig.map((item) => {
    const dateObj = new Date(now - item.dateOffsetDays * 24 * 60 * 60 * 1000);
    return {
      id: item.id,
      date: dateObj.toISOString(),
      monthLabel: dateObj.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
      isSample: true,
      result: calculateCarbonFootprint(item.inputs, DEFAULT_EMISSION_FACTORS),
    };
  });
}
