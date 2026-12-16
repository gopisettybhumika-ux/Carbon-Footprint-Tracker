import {
  Check,
  Eye,
  History,
  RotateCcw,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DIET_OPTIONS, VEHICLE_OPTIONS } from '../data/emissionFactors.js';

export default function UserProfile({
  profile,
  onSaveProfile,
  history,
  activeEntryId,
  onSelectEntry,
  onDeleteEntry,
  onRestoreDemoData,
}) {
  const [name, setName] = useState(profile.name || '');
  const [monthlyGoalKg, setMonthlyGoalKg] = useState(profile.monthlyGoalKg || 250);
  const [locationNote, setLocationNote] = useState(profile.locationNote || '');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const nameInputRef = useRef(null);
  const goalInputRef = useRef(null);

  useEffect(() => {
    setName(profile.name || '');
    setMonthlyGoalKg(profile.monthlyGoalKg || 250);
    setLocationNote(profile.locationNote || '');
    setProfileErrors({});
  }, [profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    const goalNum = Number(monthlyGoalKg);
    const nextErrors = {};

    if (!trimmed) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!Number.isFinite(goalNum) || goalNum < 50 || goalNum > 5000) {
      nextErrors.monthlyGoalKg = 'Monthly CO₂ target must be between 50 and 5,000 kg.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setProfileErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.monthlyGoalKg) {
        goalInputRef.current?.focus();
      }
      return;
    }

    setProfileErrors({});
    onSaveProfile({
      name: trimmed,
      monthlyGoalKg: goalNum,
      locationNote: locationNote.trim(),
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="animate-fade-slide space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
          <User className="h-3.5 w-3.5" />
          User Profile & History
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#1B4332] sm:text-3xl">
          Your Profile & Saved Footprint History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Personalize your profile, set a monthly reduction target, and revisit any previous
          calculation saved in browser localStorage.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-4"
        >
          <h2 className="font-display text-lg font-bold text-[#1B4332]">Profile Settings</h2>

          <div>
            <label htmlFor="profileName" className="block text-xs font-bold text-slate-700">
              Your Name <span aria-hidden="true" className="text-emerald-700">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="profileName"
              name="profileName"
              type="text"
              required
              autoComplete="name"
              aria-invalid={profileErrors.name ? 'true' : 'false'}
              aria-describedby={profileErrors.name ? 'profileName-error' : undefined}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (profileErrors.name && e.target.value.trim()) {
                  setProfileErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="Enter your name"
              className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-base font-medium text-slate-800 focus:outline-none sm:text-sm ${
                profileErrors.name
                  ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                  : 'border-emerald-200 focus:border-[#2D6A4F]'
              }`}
            />
            {profileErrors.name && (
              <p id="profileName-error" className="mt-1 text-xs font-semibold text-red-700">
                {profileErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="monthlyGoalKg" className="block text-xs font-bold text-slate-700">
              Monthly CO₂e Goal (kg / month)
            </label>
            <input
              ref={goalInputRef}
              id="monthlyGoalKg"
              name="monthlyGoalKg"
              type="number"
              min="50"
              max="5000"
              aria-invalid={profileErrors.monthlyGoalKg ? 'true' : 'false'}
              aria-describedby={
                profileErrors.monthlyGoalKg
                  ? 'monthlyGoalKg-help monthlyGoalKg-error'
                  : 'monthlyGoalKg-help'
              }
              value={monthlyGoalKg}
              onChange={(e) => {
                setMonthlyGoalKg(e.target.value);
                const val = Number(e.target.value);
                if (profileErrors.monthlyGoalKg && Number.isFinite(val) && val >= 50 && val <= 5000) {
                  setProfileErrors((prev) => ({ ...prev, monthlyGoalKg: undefined }));
                }
              }}
              className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-base font-medium text-slate-800 focus:outline-none sm:text-sm ${
                profileErrors.monthlyGoalKg
                  ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                  : 'border-emerald-200 focus:border-[#2D6A4F]'
              }`}
            />
            <p id="monthlyGoalKg-help" className="mt-1 text-[11px] text-slate-500">
              Tip: ~190 kg/month aligns closely with 1.5°C annual per-capita targets.
            </p>
            {profileErrors.monthlyGoalKg && (
              <p id="monthlyGoalKg-error" className="mt-1 text-xs font-semibold text-red-700">
                {profileErrors.monthlyGoalKg}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="locationNote" className="block text-xs font-bold text-slate-700">
              Lifestyle / City Note (Optional)
            </label>
            <input
              id="locationNote"
              name="locationNote"
              type="text"
              value={locationNote}
              onChange={(e) => setLocationNote(e.target.value)}
              placeholder="e.g., College Student, Metro Commuter"
              className="mt-1.5 w-full rounded-xl border border-emerald-200 px-4 py-2.5 text-base font-medium text-slate-800 focus:border-[#2D6A4F] focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2D6A4F]"
          >
            {savedFeedback ? (
              <>
                <Check className="h-4 w-4 text-[#95D5B2]" />
                <span>Profile Saved!</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-[#95D5B2]" />
                <span>Save Profile</span>
              </>
            )}
          </button>

          <div className="border-t border-emerald-100 pt-4">
            <button
              type="button"
              onClick={onRestoreDemoData}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#F2FBF5] px-4 py-2.5 text-xs font-bold text-[#1B4332] transition hover:bg-[#D8F3DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset & Restore Sample Data</span>
            </button>
          </div>
        </form>

        {/* History List */}
        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-4">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-[#2D6A4F]" />
              <h2 className="font-display text-lg font-bold text-[#1B4332]">
                Calculation History ({history.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500">Persisted automatically in localStorage</span>
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl bg-[#F2FBF5] p-8 text-center">
              <p className="text-sm font-semibold text-[#1B4332]">
                Your calculation history is empty.
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Calculate a new footprint or restore sample data to populate charts.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((entry) => {
                const isSelected = entry.id === activeEntryId;
                const { inputs, breakdown, greenScore, impact } = entry.result;
                const vehicleLabel =
                  VEHICLE_OPTIONS.find((v) => v.id === inputs.vehicleType)?.label.split(' (')[0] ||
                  inputs.vehicleType;
                const dietLabel =
                  DIET_OPTIONS.find((d) => d.id === inputs.dietType)?.label || inputs.dietType;

                return (
                  <div
                    key={entry.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                      isSelected
                        ? 'border-[#2D6A4F] bg-[#F2FBF5]'
                        : 'border-emerald-100 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-extrabold text-[#1B4332]">
                          {breakdown.monthly.total} kg CO₂e / mo
                        </span>
                        <span className="rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-bold text-[#1B4332]">
                          Score: {greenScore}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {impact.level}
                        </span>
                        {entry.isSample && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Sample ({entry.monthLabel})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">
                        {new Date(entry.date).toLocaleString()} • {vehicleLabel} (
                        {inputs.dailyDistanceKm} km/day) • {inputs.monthlyElectricityKwh} kWh/mo •{' '}
                        {dietLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => onSelectEntry(entry.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#2D6A4F]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Dashboard</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete calculation entry"
                        className="rounded-xl border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
