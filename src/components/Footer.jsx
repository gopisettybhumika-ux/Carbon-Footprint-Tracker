import { Leaf } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-16 border-t border-emerald-100 bg-[#1B4332] text-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2D6A4F]">
                <Leaf className="h-5 w-5 text-[#95D5B2]" />
              </span>
              <span className="font-display text-lg font-bold text-white">EcoTrack</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/80">
              Personal Carbon Footprint Tracker helping individuals measure daily transportation,
              electricity, and dietary impacts and build lower-carbon habits.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#95D5B2]">
              Quick Navigation
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {[
                ['home', 'Home'],
                ['calculator', 'Carbon Calculator'],
                ['dashboard', 'Analytics Dashboard'],
                ['suggestions', 'Eco-Friendly Tips'],
                ['profile', 'Profile & History'],
              ].map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(id)}
                    className="text-emerald-100/85 transition hover:text-white hover:underline"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#95D5B2]">
              Transparency Note
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
              All emissions shown in EcoTrack are planning-level estimates calculated using
              configurable emission factors (kg CO₂e per unit) and saved locally in your browser via
              localStorage.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-emerald-800 pt-6 text-xs text-emerald-200/75 sm:flex-row">
          <p>© {new Date().getFullYear()} EcoTrack – Carbon Footprint Tracker.</p>
          <p>Built with React, Vite, Tailwind CSS & Chart.js</p>
        </div>
      </div>
    </footer>
  );
}
