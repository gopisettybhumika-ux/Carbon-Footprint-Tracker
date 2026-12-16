import { DEFAULT_EMISSION_FACTORS } from '../data/emissionFactors.js';
import { createSampleData } from '../data/sampleData.js';
import { sanitizeEmissionFactors } from './carbonCalculations.js';

const STORAGE_KEYS = {
  PROFILE: 'ecotrack_user_profile_v1',
  HISTORY: 'ecotrack_footprint_history_v1',
  FACTORS: 'ecotrack_emission_factors_v1',
};

const DEFAULT_PROFILE = {
  name: 'Alex Green',
  monthlyGoalKg: 250,
  locationNote: 'Urban Commuter',
};

export function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : DEFAULT_PROFILE.name,
      monthlyGoalKg:
        Number(parsed.monthlyGoalKg) > 0 ? Number(parsed.monthlyGoalKg) : DEFAULT_PROFILE.monthlyGoalKg,
      locationNote: typeof parsed.locationNote === 'string' ? parsed.locationNote : DEFAULT_PROFILE.locationNote,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      const sample = createSampleData();
      saveHistory(sample);
      return sample;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [];
    }
    return parsed;
  } catch {
    return createSampleData();
  }
}

export function saveHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadEmissionFactors() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FACTORS);
    if (!raw) return DEFAULT_EMISSION_FACTORS;
    return sanitizeEmissionFactors(JSON.parse(raw));
  } catch {
    return DEFAULT_EMISSION_FACTORS;
  }
}

export function saveEmissionFactors(factors) {
  try {
    localStorage.setItem(STORAGE_KEYS.FACTORS, JSON.stringify(sanitizeEmissionFactors(factors)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetAllStorage() {
  const sample = createSampleData();
  saveProfile(DEFAULT_PROFILE);
  saveHistory(sample);
  saveEmissionFactors(DEFAULT_EMISSION_FACTORS);
  return {
    profile: DEFAULT_PROFILE,
    history: sample,
    factors: DEFAULT_EMISSION_FACTORS,
  };
}
