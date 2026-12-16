import {
  DAYS_PER_MONTH,
  DAYS_PER_WEEK,
  DEFAULT_EMISSION_FACTORS,
  DIET_OPTIONS,
  VEHICLE_OPTIONS,
} from '../data/emissionFactors.js';

function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

/**
 * Validates calculator inputs and returns an errors map plus validity flag.
 */
export function validateCalculatorInputs(inputs) {
  const errors = {};

  const vehicleIds = new Set(VEHICLE_OPTIONS.map((v) => v.id));
  if (!inputs?.vehicleType || !vehicleIds.has(inputs.vehicleType)) {
    errors.vehicleType = 'Please select a valid vehicle type.';
  }

  const distance = Number(inputs?.dailyDistanceKm);
  if (
    inputs?.dailyDistanceKm === '' ||
    inputs?.dailyDistanceKm === null ||
    inputs?.dailyDistanceKm === undefined ||
    Number.isNaN(distance)
  ) {
    errors.dailyDistanceKm = 'Please enter your daily travel distance in km.';
  } else if (distance < 0) {
    errors.dailyDistanceKm = 'Distance cannot be negative.';
  } else if (distance > 1500) {
    errors.dailyDistanceKm = 'Please enter a realistic daily distance (0 – 1,500 km).';
  }

  const electricity = Number(inputs?.monthlyElectricityKwh);
  if (
    inputs?.monthlyElectricityKwh === '' ||
    inputs?.monthlyElectricityKwh === null ||
    inputs?.monthlyElectricityKwh === undefined ||
    Number.isNaN(electricity)
  ) {
    errors.monthlyElectricityKwh = 'Please enter your monthly electricity usage in kWh.';
  } else if (electricity < 0) {
    errors.monthlyElectricityKwh = 'Electricity consumption cannot be negative.';
  } else if (electricity > 20000) {
    errors.monthlyElectricityKwh = 'Please enter a realistic monthly usage (0 – 20,000 kWh).';
  }

  const dietIds = new Set(DIET_OPTIONS.map((d) => d.id));
  if (!inputs?.dietType || !dietIds.has(inputs.dietType)) {
    errors.dietType = 'Please select a food habit option.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates custom emission factors so users cannot input negative or invalid numbers.
 */
export function sanitizeEmissionFactors(customFactors = {}) {
  const merged = {
    vehicles: { ...DEFAULT_EMISSION_FACTORS.vehicles, ...(customFactors.vehicles || {}) },
    electricityGridFactor:
      customFactors.electricityGridFactor ?? DEFAULT_EMISSION_FACTORS.electricityGridFactor,
    foodDaily: { ...DEFAULT_EMISSION_FACTORS.foodDaily, ...(customFactors.foodDaily || {}) },
  };

  for (const key of Object.keys(merged.vehicles)) {
    const val = Number(merged.vehicles[key]);
    merged.vehicles[key] =
      Number.isFinite(val) && val >= 0 ? val : DEFAULT_EMISSION_FACTORS.vehicles[key];
  }

  const gridVal = Number(merged.electricityGridFactor);
  merged.electricityGridFactor =
    Number.isFinite(gridVal) && gridVal >= 0
      ? gridVal
      : DEFAULT_EMISSION_FACTORS.electricityGridFactor;

  for (const key of Object.keys(merged.foodDaily)) {
    const val = Number(merged.foodDaily[key]);
    merged.foodDaily[key] =
      Number.isFinite(val) && val >= 0 ? val : DEFAULT_EMISSION_FACTORS.foodDaily[key];
  }

  return merged;
}

/**
 * Computes Green Score (0–100) from monthly total CO2e (kg).
 * Reference benchmark: ~190 kg/month (~2.3 t/yr sustainable target) scores ~90+,
 * global average ~390 kg/month scores ~55, >=850 kg/month approaches 0-10.
 */
export function calculateGreenScore(monthlyTotalKg) {
  const clamped = Math.max(0, Number(monthlyTotalKg) || 0);
  if (clamped <= 120) return 98;
  const raw = 100 - ((clamped - 120) / 730) * 90;
  return Math.max(5, Math.min(99, Math.round(raw)));
}

/**
 * Categorizes monthly total emissions into an environmental impact level.
 */
export function getImpactLevel(monthlyTotalKg) {
  const total = Number(monthlyTotalKg) || 0;
  if (total < 200) {
    return {
      level: 'Low Impact',
      badge: 'Eco Champion',
      color: 'emerald',
      summary: 'Well below the global per-person average (~390 kg/month). Keep inspiring others!',
    };
  }
  if (total < 350) {
    return {
      level: 'Moderate Impact',
      badge: 'Mindful Footprint',
      color: 'green',
      summary: 'Close to or slightly below the global average. Small daily shifts can reach Low Impact.',
    };
  }
  if (total < 550) {
    return {
      level: 'High Impact',
      badge: 'Action Recommended',
      color: 'amber',
      summary: 'Above sustainable targets. Targeting your highest emission category will yield quick wins.',
    };
  }
  return {
    level: 'Very High Impact',
    badge: 'High Priority',
    color: 'red',
    summary: 'Significantly above sustainable monthly targets. Focus on high-impact transport and energy changes.',
  };
}

/**
 * Core CO2 calculation function returning daily, weekly, and monthly breakdowns,
 * highest category, Green Score, impact level, and configured factor snapshot.
 */
export function calculateCarbonFootprint(inputs, rawFactors = DEFAULT_EMISSION_FACTORS) {
  const factors = sanitizeEmissionFactors(rawFactors);
  const distanceKm = Math.max(0, Number(inputs.dailyDistanceKm) || 0);
  const electricityKwh = Math.max(0, Number(inputs.monthlyElectricityKwh) || 0);

  const vehicleFactor =
    factors.vehicles[inputs.vehicleType] ?? DEFAULT_EMISSION_FACTORS.vehicles.car;
  const gridFactor = factors.electricityGridFactor;
  const foodDailyFactor =
    factors.foodDaily[inputs.dietType] ?? DEFAULT_EMISSION_FACTORS.foodDaily.mixed;

  // Daily values (kg CO2e)
  const travelDaily = distanceKm * vehicleFactor;
  const electricityMonthly = electricityKwh * gridFactor;
  const electricityDaily = electricityMonthly / DAYS_PER_MONTH;
  const foodDaily = foodDailyFactor;

  const dailyTotal = travelDaily + electricityDaily + foodDaily;
  const weeklyTotal = dailyTotal * DAYS_PER_WEEK;
  const monthlyTotal = travelDaily * DAYS_PER_MONTH + electricityMonthly + foodDaily * DAYS_PER_MONTH;

  const breakdown = {
    daily: {
      travel: roundTo(travelDaily),
      electricity: roundTo(electricityDaily),
      food: roundTo(foodDaily),
      total: roundTo(dailyTotal),
    },
    weekly: {
      travel: roundTo(travelDaily * DAYS_PER_WEEK),
      electricity: roundTo(electricityDaily * DAYS_PER_WEEK),
      food: roundTo(foodDaily * DAYS_PER_WEEK),
      total: roundTo(weeklyTotal),
    },
    monthly: {
      travel: roundTo(travelDaily * DAYS_PER_MONTH),
      electricity: roundTo(electricityMonthly),
      food: roundTo(foodDaily * DAYS_PER_MONTH),
      total: roundTo(monthlyTotal),
    },
  };

  const categoryTotals = [
    { key: 'travel', label: 'Transportation', value: breakdown.monthly.travel },
    { key: 'electricity', label: 'Electricity', value: breakdown.monthly.electricity },
    { key: 'food', label: 'Food Habits', value: breakdown.monthly.food },
  ].sort((a, b) => b.value - a.value);

  const highestCategory = categoryTotals[0];
  const greenScore = calculateGreenScore(breakdown.monthly.total);
  const impact = getImpactLevel(breakdown.monthly.total);

  return {
    inputs: {
      vehicleType: inputs.vehicleType,
      dailyDistanceKm: roundTo(distanceKm),
      monthlyElectricityKwh: roundTo(electricityKwh),
      dietType: inputs.dietType,
    },
    factorsApplied: {
      vehicleFactor,
      gridFactor,
      foodDailyFactor,
    },
    breakdown,
    highestCategory,
    greenScore,
    impact,
    annualProjectionKg: roundTo(breakdown.monthly.total * 12, 1),
  };
}

/**
 * Compares current calculation with a previous month's entry.
 */
export function compareMonthlyFootprints(currentEntry, previousEntry) {
  if (!currentEntry || !previousEntry) {
    return null;
  }

  const currentMonthly = currentEntry.result.breakdown.monthly.total;
  const previousMonthly = previousEntry.result.breakdown.monthly.total;
  const differenceKg = roundTo(currentMonthly - previousMonthly);
  const percentChange =
    previousMonthly > 0 ? roundTo((differenceKg / previousMonthly) * 100, 1) : 0;

  return {
    currentMonthly,
    previousMonthly,
    differenceKg,
    percentChange,
    improved: differenceKg <= 0,
    categoryDeltas: {
      travel: roundTo(
        currentEntry.result.breakdown.monthly.travel -
          previousEntry.result.breakdown.monthly.travel
      ),
      electricity: roundTo(
        currentEntry.result.breakdown.monthly.electricity -
          previousEntry.result.breakdown.monthly.electricity
      ),
      food: roundTo(
        currentEntry.result.breakdown.monthly.food -
          previousEntry.result.breakdown.monthly.food
      ),
    },
  };
}
