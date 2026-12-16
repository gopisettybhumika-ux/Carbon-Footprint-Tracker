import {
  ArrowRight,
  BarChart3,
  Bike,
  Car,
  Globe2,
  Leaf,
  Sparkles,
  TrendingDown,
  Utensils,
  Zap,
} from 'lucide-react';
import { CLIMATE_FACTS } from '../data/ecoTips.js';

export default function HomePage({ onNavigate, latestEntry }) {
  const latestMonthly = latestEntry?.result?.breakdown?.monthly?.total ?? 285;
  const latestScore = latestEntry?.result?.greenScore ?? 78;

  return (
    <div className="animate-fade-slide space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B4332] via-[#2D6A4F] to-[#40916C] px-6 py-12 text-white shadow-xl sm:px-10 sm:py-16 lg:px-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#95D5B2]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-[#52B788]/20 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#D8F3DC] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#95D5B2]" />
              <span>Track • Understand • Reduce Daily CO₂e</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Measure Your Daily Impact.{' '}
              <span className="text-[#95D5B2]">Build a Greener Tomorrow.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              EcoTrack helps you estimate your personal carbon footprint across everyday
              transportation, home electricity usage, and food habits—turning complex climate data
              into clear charts, a personal Green Score, and actionable reduction steps.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[#95D5B2] px-6 py-3.5 text-sm font-bold text-[#1B4332] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                <span>Calculate My Carbon Footprint</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200/40 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <BarChart3 className="h-4 w-4 text-[#95D5B2]" />
                <span>Explore Live Dashboard</span>
              </button>
            </div>
          </div>

          {/* Right Interactive Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#95D5B2]">
                    Active Snapshot
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">
                    {latestMonthly} kg CO₂e{' '}
                    <span className="text-sm font-normal text-emerald-100">/ month</span>
                  </p>
                </div>
                <div className="rounded-xl bg-[#D8F3DC] px-3.5 py-2 text-center text-[#1B4332]">
                  <span className="block text-[10px] font-bold uppercase">Green Score</span>
                  <span className="font-display text-xl font-extrabold">{latestScore}</span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    icon: Car,
                    title: 'Transportation',
                    desc: 'Car, Motorbike, Bus, Train, or Bicycle commutes',
                  },
                  {
                    icon: Zap,
                    title: 'Electricity Usage',
                    desc: 'Monthly kWh converted via configurable grid factors',
                  },
                  {
                    icon: Utensils,
                    title: 'Food Habits',
                    desc: 'Vegan, Vegetarian, Mixed, or Non-Veg daily estimates',
                  },
                ].map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="flex items-start gap-3 rounded-xl bg-white/10 p-3 transition hover:bg-white/15"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#52B788]/30 text-[#D8F3DC]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{pillar.title}</p>
                        <p className="text-xs text-emerald-100/80">{pillar.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Climate Change Statistics */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
              <Globe2 className="h-4 w-4" />
              Climate Change Context
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#1B4332] sm:text-3xl">
              Why Everyday Emissions Matter
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Personal choices across mobility, home energy, and food systems account for a major
            share of global greenhouse gas emissions.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CLIMATE_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="group rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#52B788] hover:shadow-md"
            >
              <p className="font-display text-2xl font-extrabold text-[#1B4332] group-hover:text-[#2D6A4F]">
                {fact.stat}
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-800">{fact.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{fact.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Environmental Awareness & How It Works */}
      <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
              <Leaf className="h-3.5 w-3.5" />
              Environmental Awareness
            </span>
            <h2 className="font-display text-2xl font-bold text-[#1B4332] sm:text-3xl">
              Small Habit Shifts Compound Into Measurable Climate Action
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Most people underestimate how much CO₂e comes from routine commutes, standby
              electricity, and weekly food choices. By visualizing your emissions transparently—with
              clear assumptions and configurable regional factors—EcoTrack empowers you to spot your
              top emission driver and track month-over-month progress.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('suggestions')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D8F3DC] px-4 py-2.5 text-sm font-semibold text-[#1B4332] transition hover:bg-[#95D5B2]"
              >
                <TrendingDown className="h-4 w-4" />
                <span>Browse Reduction Strategies</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50"
              >
                <span>View Saved History</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {[
              {
                step: '01',
                title: 'Enter Daily Activities',
                text: 'Input your daily commute distance, monthly electricity kWh, and diet type.',
                icon: Bike,
              },
              {
                step: '02',
                title: 'Analyze Interactive Charts',
                text: 'Inspect daily, weekly, and monthly breakdowns alongside your Green Score.',
                icon: BarChart3,
              },
              {
                step: '03',
                title: 'Act & Track Progress',
                text: 'Follow tailored tips for your top category, export PDF reports, and compare months.',
                icon: TrendingDown,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-[#F8FCF9] p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] font-display text-sm font-bold text-[#95D5B2]">
                    {item.step}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#2D6A4F]" />
                      <h3 className="font-display text-sm font-bold text-[#1B4332]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
