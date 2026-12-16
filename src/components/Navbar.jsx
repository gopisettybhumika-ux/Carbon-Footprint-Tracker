import { Calculator, LayoutDashboard, Leaf, Lightbulb, Menu, User, X } from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Leaf },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'suggestions', label: 'Eco Tips', icon: Lightbulb },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function Navbar({ activePage, onNavigate, userName }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Leaf className="h-5 w-5 text-[#95D5B2]" />
          </span>
          <div>
            <span className="block font-display text-lg font-extrabold tracking-tight text-[#1B4332]">
              EcoTrack
            </span>
            <span className="block text-[11px] font-medium text-emerald-700">
              Carbon Footprint Tracker
            </span>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#D8F3DC]/60 hover:text-[#1B4332]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => handleSelect('profile')}
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-200 bg-[#F2FBF5] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] transition hover:border-emerald-400 hover:bg-[#D8F3DC]"
          >
            <span className="h-2 w-2 rounded-full bg-[#52B788]" />
            <span>{userName || 'Guest'}</span>
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center rounded-xl border border-emerald-200 p-2 text-[#1B4332] transition hover:bg-[#D8F3DC] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#1B4332] text-white'
                      : 'text-slate-700 hover:bg-[#D8F3DC]/60 hover:text-[#1B4332]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
