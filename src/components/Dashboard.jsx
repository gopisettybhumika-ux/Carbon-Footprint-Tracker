import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Calculator,
  Download,
  Flame,
  Info,
  Lightbulb,
  Target,
  TrendingDown,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { DIET_OPTIONS, VEHICLE_OPTIONS } from '../data/emissionFactors.js';
import { compareMonthlyFootprints } from '../utils/carbonCalculations.js';
import { downloadFootprintPdf } from '../utils/pdfReport.js';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const PERIOD_LABELS = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

const IMPACT_STYLES = {
  emerald: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  green: 'bg-[#D8F3DC] text-[#1B4332] border-[#95D5B2]',
  amber: 'bg-amber-100 text-amber-900 border-amber-300',
  red: 'bg-red-100 text-red-900 border-red-300',
};

export default function Dashboard({
  activeEntry,
  previousEntry,
  history,
  profile,
  onNavigate,
  onSelectEntry,
}) {
  const [period, setPeriod] = useState('monthly');

  const result = activeEntry?.result;
  const comparison = useMemo(
    () => compareMonthlyFootprints(activeEntry, previousEntry),
    [activeEntry, previousEntry]
  );

  if (!result) {
    return (
      <div className="rounded-3xl border border-emerald-100 bg-white p-10 text-center shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#1B4332]">No Calculations Yet</h2>
        <p className="mt-2 text-sm text-slate-600">
          Use the Carbon Calculator to compute your daily, weekly, and monthly CO₂e emissions.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2D6A4F]"
        >
          <Calculator className="h-4 w-4" />
          Open Calculator
        </button>
      </div>
    );
  }

  const activeData = result.breakdown[period];
  const monthlyTotal = result.breakdown.monthly.total;
  const goalKg = profile?.monthlyGoalKg || 250;
  const goalRatio = Math.min(100, Math.round((monthlyTotal / goalKg) * 100));
  const withinGoal = monthlyTotal <= goalKg;

  const vehicleName =
    VEHICLE_OPTIONS.find((v) => v.id === result.inputs.vehicleType)?.label.split(' (')[0] ||
    result.inputs.vehicleType;
  const dietName =
    DIET_OPTIONS.find((d) => d.id === result.inputs.dietType)?.label || result.inputs.dietType;

  // Pie / Doughnut chart data
  const doughnutData = {
    labels: ['Transportation', 'Electricity', 'Food Habits'],
    datasets: [
      {
        data: [activeData.travel, activeData.electricity, activeData.food],
        backgroundColor: ['#1B4332', '#52B788', '#95D5B2'],
        borderColor: ['#ffffff', '#ffffff', '#ffffff'],
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  // Bar chart data for selected period
  const barData = {
    labels: ['Transportation', 'Electricity', 'Food Habits'],
    datasets: [
      {
        label: `${PERIOD_LABELS[period]} Emissions (kg CO₂e)`,
        data: [activeData.travel, activeData.electricity, activeData.food],
        backgroundColor: ['#1B4332', '#2D6A4F', '#52B788'],
        borderRadius: 10,
        barThickness: 42,
      },
    ],
  };

  // Previous vs Current Month Comparison Bar Chart
  const currentMonthTag =
    activeEntry?.monthLabel || new Date(activeEntry.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const previousMonthTag = previousEntry
    ? previousEntry.monthLabel ||
      new Date(previousEntry.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : '';

  const comparisonChartData = comparison
    ? {
        labels: ['Travel', 'Electricity', 'Food', 'Total Monthly'],
        datasets: [
          {
            label: `Previous (${previousMonthTag})`,
            data: [
              previousEntry.result.breakdown.monthly.travel,
              previousEntry.result.breakdown.monthly.electricity,
              previousEntry.result.breakdown.monthly.food,
              previousEntry.result.breakdown.monthly.total,
            ],
            backgroundColor: '#95D5B2',
            borderRadius: 8,
          },
          {
            label: `Current (${currentMonthTag})`,
            data: [
              result.breakdown.monthly.travel,
              result.breakdown.monthly.electricity,
              result.breakdown.monthly.food,
              result.breakdown.monthly.total,
            ],
            backgroundColor: '#1B4332',
            borderRadius: 8,
          },
        ],
      }
    : null;

  // Multi-entry progress trend chart (oldest -> newest)
  const orderedHistory = [...(history || [])].slice(0, 8).reverse();
  const trendChartData = {
    labels: orderedHistory.map(
      (item) =>
        item.monthLabel ||
        new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Monthly Total (kg CO₂e)',
        data: orderedHistory.map((item) => item.result.breakdown.monthly.total),
        borderColor: '#1B4332',
        backgroundColor: 'rgba(82, 183, 136, 0.22)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#1B4332',
        pointRadius: 5,
      },
    ],
  };

  return (
    <div className="animate-fade-slide space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
              {activeEntry.isSample ? 'Sample / Demo Entry' : 'Saved Calculation'}
            </span>
            <span className="text-xs text-slate-500">
              Recorded {new Date(activeEntry.date).toLocaleDateString()} • {vehicleName} (
              {result.inputs.dailyDistanceKm} km/day) • {result.inputs.monthlyElectricityKwh}{' '}
              kWh/mo • {dietName}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#1B4332] sm:text-3xl">
            {profile?.name ? `${profile.name}'s` : 'Your'} Carbon Footprint Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {history.length > 1 && onSelectEntry && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="sr-only">Select saved entry</span>
              <select
                value={activeEntry.id}
                onChange={(e) => onSelectEntry(e.target.value)}
                aria-label="Select saved calculation entry"
                className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-[#1B4332] focus:border-[#2D6A4F] focus:outline-none"
              >
                {history.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.monthLabel || new Date(item.date).toLocaleDateString()} —{' '}
                    {item.result.breakdown.monthly.total} kg
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Period Toggle */}
          <div
            role="group"
            aria-label="Report period"
            className="inline-flex rounded-xl border border-emerald-200 bg-[#F2FBF5] p-1"
          >
            {Object.entries(PERIOD_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  period === key
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#1B4332]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => downloadFootprintPdf({ entry: activeEntry, profile, comparison })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#2D6A4F]"
          >
            <Download className="h-4 w-4 text-[#95D5B2]" />
            <span>Download PDF Report</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-[#1B4332] transition hover:bg-[#D8F3DC]"
          >
            <Calculator className="h-4 w-4" />
            <span>New Calculation</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Emissions Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] p-6 text-white shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-[#95D5B2]">
            {PERIOD_LABELS[period]} Total CO₂e
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold">
            {activeData.total}{' '}
            <span className="text-base font-medium text-emerald-100">kg CO₂e</span>
          </p>
          <p className="mt-3 text-xs text-emerald-100/85">
            Daily: <strong>{result.breakdown.daily.total} kg</strong> • Weekly:{' '}
            <strong>{result.breakdown.weekly.total} kg</strong> • Monthly:{' '}
            <strong>{result.breakdown.monthly.total} kg</strong>
          </p>
        </div>

        {/* Green Score Card */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Green Score</p>
            <Award className="h-5 w-5 text-[#2D6A4F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold text-[#1B4332]">
              {result.greenScore}
            </span>
            <span className="text-sm font-semibold text-slate-400">/ 100</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#52B788] to-[#1B4332] transition-all duration-500"
              style={{ width: `${result.greenScore}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Higher scores reflect lower monthly emissions vs sustainable targets.
          </p>
        </div>

        {/* Impact Level Card */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Environmental Impact
            </p>
            <TrendingDown className="h-5 w-5 text-[#2D6A4F]" />
          </div>
          <div className="mt-3">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
                IMPACT_STYLES[result.impact.color] || IMPACT_STYLES.green
              }`}
            >
              {result.impact.level} • {result.impact.badge}
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">{result.impact.summary}</p>
        </div>

        {/* Highest Category Card */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Highest Emission Driver
            </p>
            <Flame className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#1B4332]">
            {result.highestCategory.label}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#2D6A4F]">
            {result.highestCategory.value} kg CO₂e / month (
            {monthlyTotal > 0
              ? Math.round((result.highestCategory.value / monthlyTotal) * 100)
              : 0}
            % of total)
          </p>
          <button
            type="button"
            onClick={() => onNavigate('suggestions')}
            className="mt-3 inline-flex items-center gap-1.5 text-left text-xs font-bold text-[#1B4332] underline decoration-[#52B788] underline-offset-4 hover:text-[#2D6A4F]"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            See personalized tips for {result.highestCategory.label}
          </button>
        </div>
      </div>

      {/* Category Breakdown Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: 'Transportation Breakdown',
            daily: result.breakdown.daily.travel,
            weekly: result.breakdown.weekly.travel,
            monthly: result.breakdown.monthly.travel,
            sub: `${vehicleName} • ${result.inputs.dailyDistanceKm} km/day`,
          },
          {
            title: 'Electricity Breakdown',
            daily: result.breakdown.daily.electricity,
            weekly: result.breakdown.weekly.electricity,
            monthly: result.breakdown.monthly.electricity,
            sub: `${result.inputs.monthlyElectricityKwh} kWh/month • ${result.factorsApplied.gridFactor} kg/kWh`,
          },
          {
            title: 'Food Habits Breakdown',
            daily: result.breakdown.daily.food,
            weekly: result.breakdown.weekly.food,
            monthly: result.breakdown.monthly.food,
            sub: `${dietName} • ${result.factorsApplied.foodDailyFactor} kg/day`,
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
          >
            <h3 className="font-display text-sm font-bold text-[#1B4332]">{item.title}</h3>
            <p className="mt-0.5 text-xs text-slate-500">{item.sub}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F2FBF5] p-3 text-center">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">Daily</span>
                <span className="font-display text-sm font-extrabold text-[#1B4332]">
                  {item.daily} kg
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  Weekly
                </span>
                <span className="font-display text-sm font-extrabold text-[#1B4332]">
                  {item.weekly} kg
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  Monthly
                </span>
                <span className="font-display text-sm font-extrabold text-[#2D6A4F]">
                  {item.monthly} kg
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Charts Row: Pie + Bar */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-[#1B4332]">
            {PERIOD_LABELS[period]} Emission Share (Pie Chart)
          </h2>
          <p className="text-xs text-slate-500">
            Proportional contribution across Transportation, Electricity, and Food
          </p>
          <div className="mx-auto mt-5 h-72 max-w-sm">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '58%',
                plugins: {
                  legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => `${ctx.label}: ${ctx.parsed} kg CO₂e`,
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-[#1B4332]">
            {PERIOD_LABELS[period]} Category Comparison (Bar Chart)
          </h2>
          <p className="text-xs text-slate-500">
            Estimated CO₂e in kilograms per category for the selected timeframe
          </p>
          <div className="mt-5 h-72">
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => `${ctx.parsed.y} kg CO₂e`,
                    },
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    title: { display: true, text: 'kg CO₂e' },
                    grid: { color: '#ecfdf5' },
                  },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Progress Tracker & Month-over-Month Comparison */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Progress Tracker */}
        <div className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B4332]">
                Goal & Progress Tracker
              </h2>
              <p className="text-xs text-slate-500">
                Tracking your monthly emissions against your {goalKg} kg CO₂e target
              </p>
            </div>
            <Target className="h-5 w-5 text-[#2D6A4F]" />
          </div>

          <div className="rounded-xl bg-[#F2FBF5] p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#1B4332]">
                Current: {monthlyTotal} kg / Target: {goalKg} kg
              </span>
              <span className={withinGoal ? 'text-emerald-700' : 'text-amber-700'}>
                {withinGoal
                  ? `${(goalKg - monthlyTotal).toFixed(1)} kg under target`
                  : `${(monthlyTotal - goalKg).toFixed(1)} kg over target`}
              </span>
            </div>
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-emerald-200/70">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  withinGoal ? 'bg-[#2D6A4F]' : 'bg-amber-500'
                }`}
                style={{ width: `${goalRatio}%` }}
              />
            </div>
          </div>

          <div className="h-56">
            <Line
              data={trendChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Monthly kg CO₂e' },
                    grid: { color: '#ecfdf5' },
                  },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>

        {/* Previous vs Current Month Comparison */}
        <div className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B4332]">
                Previous vs Current Month Comparison
              </h2>
              <p className="text-xs text-slate-500">
                Compare your active footprint against your prior saved record
              </p>
            </div>
            {comparison && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  comparison.improved
                    ? 'bg-[#D8F3DC] text-[#1B4332]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {comparison.improved ? (
                  <ArrowDownRight className="h-4 w-4" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
                {comparison.differenceKg > 0 ? '+' : ''}
                {comparison.differenceKg} kg ({comparison.percentChange}%)
              </span>
            )}
          </div>

          {comparison ? (
            <>
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                {[
                  ['Travel Delta', comparison.categoryDeltas.travel],
                  ['Electricity Delta', comparison.categoryDeltas.electricity],
                  ['Food Delta', comparison.categoryDeltas.food],
                ].map(([label, delta]) => (
                  <div key={label} className="rounded-xl border border-emerald-100 bg-[#FAFDFB] p-3">
                    <span className="block text-[11px] text-slate-500">{label}</span>
                    <span
                      className={`mt-1 block font-display text-sm font-bold ${
                        delta <= 0 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {delta > 0 ? '+' : ''}
                      {delta} kg
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-56">
                <Bar
                  data={comparisonChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom', labels: { usePointStyle: true } },
                    },
                    scales: {
                      y: { beginAtZero: true, grid: { color: '#ecfdf5' } },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </>
          ) : (
            <div className="flex h-60 flex-col items-center justify-center rounded-xl bg-[#F2FBF5] p-6 text-center">
              <p className="text-sm font-semibold text-[#1B4332]">
                Save one more calculation to unlock month-over-month comparison!
              </p>
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="mt-3 rounded-xl bg-[#1B4332] px-4 py-2 text-xs font-bold text-white"
              >
                Add Another Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Assumptions Footer Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-[#F2FBF5] p-4 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A4F]" />
        <p>
          <strong>Estimate Disclaimer:</strong> These figures are planning-level estimates using
          configurable emission factors ({result.factorsApplied.vehicleFactor} kg/km for{' '}
          {vehicleName}, {result.factorsApplied.gridFactor} kg/kWh electricity grid, and{' '}
          {result.factorsApplied.foodDailyFactor} kg/day for {dietName}). Adjust emission factors in
          the Calculator to reflect your local utility or vehicle specifications.
        </p>
      </div>
    </div>
  );
}
