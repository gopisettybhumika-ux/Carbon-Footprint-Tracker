/**
 * Default configurable emission factors for EcoTrack.
 * Values represent widely used planning-level averages (in kg CO2e per unit)
 * and are explicitly presented as estimates rather than exact measurements.
 */

export const DAYS_PER_WEEK = 7;
export const DAYS_PER_MONTH = 30;

export const VEHICLE_OPTIONS = [
  {
    id: 'car',
    label: 'Car (Average Petrol/Diesel)',
    factor: 0.192,
    unit: 'kg CO₂e / km',
    description: 'Average passenger car single-occupancy estimate',
  },
  {
    id: 'bike',
    label: 'Motorbike / Scooter',
    factor: 0.103,
    unit: 'kg CO₂e / km',
    description: 'Average two-wheeler motorized commute estimate',
  },
  {
    id: 'bus',
    label: 'Public Bus',
    factor: 0.089,
    unit: 'kg CO₂e / km',
    description: 'Per-passenger urban bus transit estimate',
  },
  {
    id: 'train',
    label: 'Train / Metro Rail',
    factor: 0.041,
    unit: 'kg CO₂e / km',
    description: 'Per-passenger electric/commuter rail estimate',
  },
  {
    id: 'bicycle',
    label: 'Bicycle / Walking',
    factor: 0.0,
    unit: 'kg CO₂e / km',
    description: 'Zero direct tailpipe emissions',
  },
];

export const DIET_OPTIONS = [
  {
    id: 'vegan',
    label: 'Vegan',
    dailyFactor: 2.89,
    unit: 'kg CO₂e / day',
    description: '100% plant-based diet (no meat, dairy, or eggs)',
  },
  {
    id: 'vegetarian',
    label: 'Vegetarian',
    dailyFactor: 3.81,
    unit: 'kg CO₂e / day',
    description: 'Plant-forward diet including dairy/eggs, no meat',
  },
  {
    id: 'mixed',
    label: 'Mixed Diet',
    dailyFactor: 5.63,
    unit: 'kg CO₂e / day',
    description: 'Moderate meat, poultry, fish, and plant foods',
  },
  {
    id: 'non_vegetarian',
    label: 'Non-Vegetarian (High Meat)',
    dailyFactor: 7.19,
    unit: 'kg CO₂e / day',
    description: 'Frequent red meat and animal-protein meals',
  },
];

export const DEFAULT_EMISSION_FACTORS = {
  vehicles: {
    car: 0.192,
    bike: 0.103,
    bus: 0.089,
    train: 0.041,
    bicycle: 0.0,
  },
  electricityGridFactor: 0.475, // kg CO2e per kWh (global/mixed grid average estimate)
  foodDaily: {
    vegan: 2.89,
    vegetarian: 3.81,
    mixed: 5.63,
    non_vegetarian: 7.19,
  },
};

export const METHODOLOGY_ASSUMPTIONS = [
  'Travel emissions = Daily distance (km) × Selected vehicle emission factor (kg CO₂e/km).',
  'Monthly travel & food emissions are scaled using a standard 30-day month (Weekly = Daily × 7; Monthly = Daily × 30).',
  'Electricity emissions = Monthly consumption (kWh) × Grid emission factor (default 0.475 kg CO₂e/kWh); daily electricity = Monthly ÷ 30.',
  'Food emissions use estimated daily dietary averages (kg CO₂e/day) covering typical agricultural & supply-chain footprints.',
  'All values are educational estimates based on public lifecycle averages—not exact scientific or utility-metered measurements.',
];
