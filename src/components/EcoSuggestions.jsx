import {
  Bike,
  Bus,
  CheckCircle2,
  Circle,
  Lightbulb,
  Sparkles,
  Utensils,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { ECO_TIPS } from '../data/ecoTips.js';

const CATEGORY_META = {
  travel: {
    label: 'Transportation',
    icon: Bus,
    accent: 'bg-emerald-100 text-[#1B4332]',
  },
  electricity: {
    label: 'Electricity Usage',
    icon: Zap,
    accent: 'bg-amber-100 text-amber-900',
  },
  food: {
    label: 'Food Habits',
    icon: Utensils,
    accent: 'bg-teal-100 text-teal-900',
  },
};

const ACTION_SIMULATOR_ITEMS = [
  {
    id: 'sim-transit',
    label: 'Use public bus or metro rail 3 days/week instead of driving solo',
    savingsKg: 48,
    category: 'Transportation',
  },
  {
    id: 'sim-cycle',
    label: 'Cycle or walk for short neighborhood trips under 5 km',
    savingsKg: 24,
    category: 'Active Mobility',
  },
  {
    id: 'sim-electricity',
    label: 'Cut home electricity by ~15% (LEDs, smart strips, +1°C AC setpoint)',
    savingsKg: 22,
    category: 'Electricity',
  },
  {
    id: 'sim-food-waste',
    label: 'Plan weekly meals to reduce household food waste & adopt 2 plant-based days',
    savingsKg: 32,
    category: 'Food & Zero Waste',
  },
];

export default function EcoSuggestions({ latestEntry, onNavigate }) {
  const [filter, setFilter] = useState('all');
  const [checkedActions, setCheckedActions] = useState(['sim-transit', 'sim-food-waste']);

  const highest = latestEntry?.result?.highestCategory || {
    key: 'travel',
    label: 'Transportation',
    value: 115,
  };
  const personalizedTips = ECO_TIPS[highest.key] || ECO_TIPS.travel;

  const toggleAction = (id) => {
    setCheckedActions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalSimulatedSavings = ACTION_SIMULATOR_ITEMS.reduce(
    (sum, item) => (checkedActions.includes(item.id) ? sum + item.savingsKg : sum),
    0
  );

  const visibleCategories =
    filter === 'all' ? ['travel', 'electricity', 'food'] : [filter];

  return (
    <div className="animate-fade-slide space-y-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
            <Lightbulb className="h-3.5 w-3.5" />
            Eco-Friendly Suggestions
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#1B4332] sm:text-3xl">
            Personalized Actions to Shrink Your Footprint
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tailored recommendations covering public transit, cycling & walking, electricity
            savings, and reducing food waste.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All Tips'],
            ['travel', 'Transit & Cycling'],
            ['electricity', 'Electricity'],
            ['food', 'Food & Waste'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                filter === key
                  ? 'bg-[#1B4332] text-white shadow-xs'
                  : 'border border-emerald-200 bg-white text-slate-700 hover:bg-[#D8F3DC]/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Personalized Priority Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#95D5B2]">
              <Sparkles className="h-3.5 w-3.5" />
              Personalized Focus: {highest.label}
            </span>
            <h2 className="font-display text-2xl font-bold">
              Your Highest Emission Category is {highest.label} ({highest.value} kg CO₂e/month)
            </h2>
            <p className="max-w-2xl text-sm text-emerald-100/90">
              Focusing on your #1 contributor delivers the fastest carbon reductions. Start with the
              high-impact steps below tailored to {highest.label.toLowerCase()}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="shrink-0 rounded-xl bg-[#95D5B2] px-5 py-3 text-xs font-bold text-[#1B4332] transition hover:bg-white"
          >
            Test Changes in Calculator
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {personalizedTips.map((tip) => (
            <div
              key={tip.id}
              className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
            >
              <span className="inline-block rounded-full bg-[#95D5B2]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#D8F3DC]">
                {tip.tag}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-white">{tip.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/85">
                {tip.description}
              </p>
              <p className="mt-3 text-xs font-bold text-[#95D5B2]">
                Est. Savings: {tip.potentialSavings}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Monthly Savings Simulator */}
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1B4332]">
              Interactive Reduction Simulator
            </h2>
            <p className="text-xs text-slate-600">
              Check eco-friendly habits you plan to adopt this month to estimate combined CO₂e
              savings.
            </p>
          </div>
          <div className="rounded-xl bg-[#D8F3DC] px-4 py-2 text-right">
            <span className="block text-[10px] font-bold uppercase text-[#2D6A4F]">
              Estimated Monthly Savings
            </span>
            <span className="font-display text-xl font-extrabold text-[#1B4332]">
              -{totalSimulatedSavings} kg CO₂e
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {ACTION_SIMULATOR_ITEMS.map((item) => {
            const active = checkedActions.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAction(item.id)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-[#2D6A4F] bg-[#F2FBF5]'
                    : 'border-emerald-100 bg-white hover:border-emerald-300'
                }`}
              >
                {active ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2D6A4F]" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                  <p className="mt-1 text-xs font-bold text-[#2D6A4F]">
                    {item.category} • ~{item.savingsKg} kg CO₂e saved/month
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Complete Category Library */}
      <div className="space-y-8">
        {visibleCategories.map((catKey) => {
          const meta = CATEGORY_META[catKey];
          const Icon = meta.icon;
          const tips = ECO_TIPS[catKey];
          return (
            <section key={catKey} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${meta.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="font-display text-xl font-bold text-[#1B4332]">{meta.label}</h2>
                {catKey === 'travel' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                    <Bike className="h-3 w-3" /> Includes Transit & Cycling
                  </span>
                )}
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {tips.map((tip) => (
                  <article
                    key={tip.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#52B788] hover:shadow-md"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-[#F2FBF5] px-2.5 py-1 text-[11px] font-bold text-[#2D6A4F]">
                        {tip.tag}
                      </span>
                      <h3 className="mt-3 font-display text-base font-bold text-[#1B4332]">
                        {tip.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {tip.description}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-emerald-50 pt-3 text-xs font-bold text-[#2D6A4F]">
                      Potential Impact: {tip.potentialSavings}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
