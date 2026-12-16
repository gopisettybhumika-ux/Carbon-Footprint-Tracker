import {
  AlertCircle,
  Bike,
  Bus,
  Calculator,
  Car,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  Settings2,
  TrainFront,
  Utensils,
  Zap,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  DEFAULT_EMISSION_FACTORS,
  DIET_OPTIONS,
  METHODOLOGY_ASSUMPTIONS,
  VEHICLE_OPTIONS,
} from '../data/emissionFactors.js';
import { DEFAULT_CALCULATOR_INPUTS } from '../data/sampleData.js';
import {
  calculateCarbonFootprint,
  sanitizeEmissionFactors,
  validateCalculatorInputs,
} from '../utils/carbonCalculations.js';

const VEHICLE_ICONS = {
  car: Car,
  bike: Bike,
  bus: Bus,
  train: TrainFront,
  bicycle: Bike,
};

export default function CarbonCalculator({
  emissionFactors,
  onUpdateFactors,
  onResetFactors,
  onCalculateSave,
}) {
  const [formState, setFormState] = useState(DEFAULT_CALCULATOR_INPUTS);
  const [errors, setErrors] = useState({});
  const [showFactors, setShowFactors] = useState(false);
  const dailyDistanceRef = useRef(null);
  const electricityRef = useRef(null);

  const livePreview = useMemo(() => {
    const safeInputs = {
      vehicleType: formState.vehicleType || 'car',
      dailyDistanceKm: Math.max(0, Number(formState.dailyDistanceKm) || 0),
      monthlyElectricityKwh: Math.max(0, Number(formState.monthlyElectricityKwh) || 0),
      dietType: formState.dietType || 'mixed',
    };
    return calculateCarbonFootprint(safeInputs, emissionFactors);
  }, [formState, emissionFactors]);

  const handleFieldChange = (field, value) => {
    const nextState = { ...formState, [field]: value };
    setFormState(nextState);
    if (errors[field]) {
      const check = validateCalculatorInputs(nextState);
      if (!check.errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    }
  };

  const handleFieldBlur = (field) => {
    const check = validateCalculatorInputs(formState);
    if (check.errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: check.errors[field] }));
    }
  };

  const handleFactorChange = (group, key, value) => {
    const numeric = value === '' ? 0 : Math.max(0, Number(value));
    if (group === 'electricityGridFactor') {
      onUpdateFactors(
        sanitizeEmissionFactors({
          ...emissionFactors,
          electricityGridFactor: numeric,
        })
      );
      return;
    }
    onUpdateFactors(
      sanitizeEmissionFactors({
        ...emissionFactors,
        [group]: {
          ...emissionFactors[group],
          [key]: numeric,
        },
      })
    );
  };

  const handleReset = () => {
    setFormState(DEFAULT_CALCULATOR_INPUTS);
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateCalculatorInputs(formState);
    if (!validation.isValid) {
      setErrors(validation.errors);
      if (validation.errors.dailyDistanceKm) {
        dailyDistanceRef.current?.focus();
      } else if (validation.errors.monthlyElectricityKwh) {
        electricityRef.current?.focus();
      }
      return;
    }
    const result = calculateCarbonFootprint(formState, emissionFactors);
    onCalculateSave(result);
  };

  return (
    <div className="animate-fade-slide space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
            <Calculator className="h-3.5 w-3.5" />
            Interactive Carbon Calculator
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#1B4332] sm:text-3xl">
            Estimate Your Personal CO₂e Footprint
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your daily commute, monthly electricity consumption, and food habits to generate
            personalized charts and reduction insights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFactors((prev) => !prev)}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-[#1B4332] shadow-sm transition hover:border-[#52B788] hover:bg-[#F2FBF5]"
        >
          <Settings2 className="h-4 w-4 text-[#2D6A4F]" />
          <span>Configure Emission Factors</span>
          {showFactors ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* Configurable Emission Factors Panel */}
      {showFactors && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#1B4332]">
                Configurable Emission Factors
              </h2>
              <p className="text-xs text-slate-600">
                Customize factors to match your local power grid or specific vehicle fuel economy.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetFactors}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#D8F3DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Factors to Default
            </button>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-3">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                Vehicles (kg CO₂e / km)
              </h3>
              {VEHICLE_OPTIONS.map((v) => (
                <label key={v.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700">{v.label.split(' (')[0]}</span>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={emissionFactors.vehicles[v.id]}
                    onChange={(e) => handleFactorChange('vehicles', v.id, e.target.value)}
                    className="w-24 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-right font-semibold text-slate-800 focus:border-[#2D6A4F] focus:outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                Electricity Grid (kg CO₂e / kWh)
              </h3>
              <label className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-700">Grid Intensity Factor</span>
                <input
                  type="number"
                  step="0.005"
                  min="0"
                  value={emissionFactors.electricityGridFactor}
                  onChange={(e) =>
                    handleFactorChange('electricityGridFactor', null, e.target.value)
                  }
                  className="w-24 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-right font-semibold text-slate-800 focus:border-[#2D6A4F] focus:outline-none"
                />
              </label>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Default is {DEFAULT_EMISSION_FACTORS.electricityGridFactor} kg CO₂e/kWh (mixed
                grid average). Regions with hydro/solar grids may be ~0.05–0.20; coal-heavy grids
                ~0.70–0.90.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                Food Habits (kg CO₂e / day)
              </h3>
              {DIET_OPTIONS.map((d) => (
                <label key={d.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700">{d.label}</span>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={emissionFactors.foodDaily[d.id]}
                    onChange={(e) => handleFactorChange('foodDaily', d.id, e.target.value)}
                    className="w-24 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-right font-semibold text-slate-800 focus:border-[#2D6A4F] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form Left Column */}
        <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-8">
          {/* 1. Travel Details */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-emerald-50 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F3DC] text-[#1B4332]">
                <Car className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B4332]">
                  1. Travel Details
                </h2>
                <p className="text-xs text-slate-500">
                  Formula: Travel Emissions = Daily Distance (km) × Vehicle Factor (kg CO₂e/km)
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Primary Vehicle Type
                </label>
                <div
                  role="radiogroup"
                  aria-label="Primary Vehicle Type"
                  className="mt-2.5 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
                >
                  {VEHICLE_OPTIONS.map((option) => {
                    const Icon = VEHICLE_ICONS[option.id] || Car;
                    const selected = formState.vehicleType === option.id;
                    const activeFactor = emissionFactors.vehicles[option.id];
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleFieldChange('vehicleType', option.id)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                          selected
                            ? 'border-[#1B4332] bg-[#D8F3DC]/60 ring-2 ring-[#52B788]/40'
                            : 'border-emerald-100 bg-[#FAFDFB] hover:border-emerald-300'
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${
                            selected ? 'text-[#1B4332]' : 'text-slate-500'
                          }`}
                        />
                        <span className="mt-2 text-xs font-bold text-slate-800">
                          {option.label.split(' (')[0]}
                        </span>
                        <span className="mt-0.5 text-[11px] font-medium text-emerald-700">
                          {activeFactor} kg/km
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.vehicleType && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.vehicleType}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="dailyDistanceKm"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Daily Distance Travelled (km / day)
                  </label>
                  <span className="text-xs font-bold text-[#2D6A4F]">
                    {livePreview.breakdown.daily.travel} kg CO₂e / day
                  </span>
                </div>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    ref={dailyDistanceRef}
                    id="dailyDistanceKm"
                    name="dailyDistanceKm"
                    type="number"
                    min="0"
                    max="1500"
                    step="0.5"
                    aria-invalid={errors.dailyDistanceKm ? 'true' : 'false'}
                    aria-describedby={errors.dailyDistanceKm ? 'dailyDistanceKm-error' : undefined}
                    value={formState.dailyDistanceKm}
                    onChange={(e) => handleFieldChange('dailyDistanceKm', e.target.value)}
                    onBlur={() => handleFieldBlur('dailyDistanceKm')}
                    placeholder="e.g., 18"
                    className={`w-full rounded-xl border px-4 py-2.5 text-base font-semibold text-slate-800 focus:outline-none sm:w-40 sm:text-sm ${
                      errors.dailyDistanceKm
                        ? 'border-red-400 bg-red-50/40'
                        : 'border-emerald-200 focus:border-[#2D6A4F]'
                    }`}
                  />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    aria-label="Daily distance slider"
                    value={Math.min(100, Number(formState.dailyDistanceKm) || 0)}
                    onChange={(e) => handleFieldChange('dailyDistanceKm', Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-[#2D6A4F]"
                  />
                </div>
                {errors.dailyDistanceKm && (
                  <p
                    id="dailyDistanceKm-error"
                    className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"
                  >
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.dailyDistanceKm}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 2. Electricity Usage */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-emerald-50 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F3DC] text-[#1B4332]">
                <Zap className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B4332]">
                  2. Electricity Usage
                </h2>
                <p className="text-xs text-slate-500">
                  Formula: Electricity Emissions = Monthly Usage (kWh) × Grid Factor (
                  {emissionFactors.electricityGridFactor} kg CO₂e/kWh)
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="monthlyElectricityKwh"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Monthly Electricity Consumption (kWh / month)
                </label>
                <span className="text-xs font-bold text-[#2D6A4F]">
                  {livePreview.breakdown.monthly.electricity} kg CO₂e / month
                </span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  ref={electricityRef}
                  id="monthlyElectricityKwh"
                  name="monthlyElectricityKwh"
                  type="number"
                  min="0"
                  max="20000"
                  step="1"
                  aria-invalid={errors.monthlyElectricityKwh ? 'true' : 'false'}
                  aria-describedby={
                    errors.monthlyElectricityKwh ? 'monthlyElectricityKwh-error' : undefined
                  }
                  value={formState.monthlyElectricityKwh}
                  onChange={(e) => handleFieldChange('monthlyElectricityKwh', e.target.value)}
                  onBlur={() => handleFieldBlur('monthlyElectricityKwh')}
                  placeholder="e.g., 240"
                  className={`w-full rounded-xl border px-4 py-2.5 text-base font-semibold text-slate-800 focus:outline-none sm:w-48 sm:text-sm ${
                    errors.monthlyElectricityKwh
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-emerald-200 focus:border-[#2D6A4F]'
                  }`}
                />
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Low (120 kWh)', val: 120 },
                    { label: 'Average (240 kWh)', val: 240 },
                    { label: 'High AC (450 kWh)', val: 450 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => handleFieldChange('monthlyElectricityKwh', preset.val)}
                      className="rounded-lg border border-emerald-200 bg-[#F2FBF5] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#D8F3DC]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              {errors.monthlyElectricityKwh && (
                <p
                  id="monthlyElectricityKwh-error"
                  className="flex items-center gap-1 text-xs font-medium text-red-600"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.monthlyElectricityKwh}
                </p>
              )}
            </div>
          </div>

          {/* 3. Food Habits */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-emerald-50 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F3DC] text-[#1B4332]">
                <Utensils className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B4332]">3. Food Habits</h2>
                <p className="text-xs text-slate-500">
                  Formula: Food Emissions = Estimated daily dietary average (kg CO₂e/day) × 30 days
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Food Habits"
              className="mt-5 grid gap-3 sm:grid-cols-2"
            >
              {DIET_OPTIONS.map((diet) => {
                const selected = formState.dietType === diet.id;
                const factor = emissionFactors.foodDaily[diet.id];
                return (
                  <button
                    key={diet.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleFieldChange('dietType', diet.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#1B4332] bg-[#D8F3DC]/60 ring-2 ring-[#52B788]/40'
                        : 'border-emerald-100 bg-[#FAFDFB] hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#1B4332]">{diet.label}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#2D6A4F] shadow-xs">
                        {factor} kg/day
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{diet.description}</p>
                  </button>
                );
              })}
            </div>
            {errors.dietType && (
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.dietType}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Form</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#2D6A4F]"
            >
              <Calculator className="h-4 w-4 text-[#95D5B2]" />
              <span>Calculate & View Dashboard</span>
            </button>
          </div>
        </form>

        {/* Live Preview & Assumptions Right Column */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <div className="rounded-2xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] p-6 text-white shadow-lg">
              <p className="text-xs font-bold uppercase tracking-wider text-[#95D5B2]">
                Live Estimate Preview
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold">
                  {livePreview.breakdown.monthly.total}
                </span>
                <span className="text-sm text-emerald-100">kg CO₂e / month</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white/10 p-3 text-xs">
                <div>
                  <span className="block text-emerald-100/80">Daily Estimate</span>
                  <span className="font-bold text-white">
                    {livePreview.breakdown.daily.total} kg
                  </span>
                </div>
                <div>
                  <span className="block text-emerald-100/80">Weekly Estimate</span>
                  <span className="font-bold text-white">
                    {livePreview.breakdown.weekly.total} kg
                  </span>
                </div>
                <div>
                  <span className="block text-emerald-100/80">Green Score</span>
                  <span className="font-bold text-[#95D5B2]">{livePreview.greenScore} / 100</span>
                </div>
                <div>
                  <span className="block text-emerald-100/80">Impact Level</span>
                  <span className="font-bold text-white">{livePreview.impact.level}</span>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-xs">
                <p className="font-semibold text-[#D8F3DC]">Monthly Category Split</p>
                {[
                  { label: 'Transportation', value: livePreview.breakdown.monthly.travel },
                  { label: 'Electricity', value: livePreview.breakdown.monthly.electricity },
                  { label: 'Food Habits', value: livePreview.breakdown.monthly.food },
                ].map((cat) => {
                  const pct =
                    livePreview.breakdown.monthly.total > 0
                      ? Math.round((cat.value / livePreview.breakdown.monthly.total) * 100)
                      : 0;
                  return (
                    <div key={cat.label}>
                      <div className="flex justify-between text-emerald-50">
                        <span>{cat.label}</span>
                        <span className="font-semibold">
                          {cat.value} kg ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-[#95D5B2] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <Info className="h-4 w-4 text-[#2D6A4F]" />
                <h3 className="font-display text-sm font-bold">Assumptions & Units</h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                {METHODOLOGY_ASSUMPTIONS.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#52B788]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
