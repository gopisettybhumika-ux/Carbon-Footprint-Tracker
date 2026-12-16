import { useMemo, useState } from 'react';
import CarbonCalculator from './components/CarbonCalculator.jsx';
import Dashboard from './components/Dashboard.jsx';
import EcoChatbot from './components/EcoChatbot.jsx';
import EcoSuggestions from './components/EcoSuggestions.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './components/HomePage.jsx';
import Navbar from './components/Navbar.jsx';
import UserProfile from './components/UserProfile.jsx';
import { DEFAULT_EMISSION_FACTORS } from './data/emissionFactors.js';
import {
  loadEmissionFactors,
  loadHistory,
  loadProfile,
  resetAllStorage,
  saveEmissionFactors,
  saveHistory,
  saveProfile,
} from './utils/storage.js';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [profile, setProfile] = useState(() => loadProfile());
  const [history, setHistory] = useState(() => loadHistory());
  const [emissionFactors, setEmissionFactors] = useState(() => loadEmissionFactors());
  const [activeEntryId, setActiveEntryId] = useState(() => {
    const initial = loadHistory();
    return initial[0]?.id || null;
  });

  // Ensure newest entry is first when sorting by date or keeping chronological order
  const orderedHistory = useMemo(
    () => [...history].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [history]
  );

  const activeIndex = useMemo(() => {
    const idx = orderedHistory.findIndex((item) => item.id === activeEntryId);
    return idx >= 0 ? idx : 0;
  }, [orderedHistory, activeEntryId]);

  const activeEntry = orderedHistory[activeIndex] || null;
  const previousEntry = orderedHistory[activeIndex + 1] || null;

  const handleNavigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateFactors = (nextFactors) => {
    setEmissionFactors(nextFactors);
    saveEmissionFactors(nextFactors);
  };

  const handleResetFactors = () => {
    setEmissionFactors(DEFAULT_EMISSION_FACTORS);
    saveEmissionFactors(DEFAULT_EMISSION_FACTORS);
  };

  const handleCalculateSave = (result) => {
    const now = new Date();
    const newEntry = {
      id: `entry-${Date.now()}`,
      date: now.toISOString(),
      monthLabel: now.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
      isSample: false,
      result,
    };
    const updated = [newEntry, ...orderedHistory];
    setHistory(updated);
    saveHistory(updated);
    setActiveEntryId(newEntry.id);
    handleNavigate('dashboard');
  };

  const handleSaveProfile = (nextProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
  };

  const handleSelectEntry = (entryId) => {
    setActiveEntryId(entryId);
    handleNavigate('dashboard');
  };

  const handleDeleteEntry = (entryId) => {
    const updated = orderedHistory.filter((item) => item.id !== entryId);
    setHistory(updated);
    saveHistory(updated);
    if (activeEntryId === entryId) {
      setActiveEntryId(updated[0]?.id || null);
    }
  };

  const handleRestoreDemoData = () => {
    const restored = resetAllStorage();
    setProfile(restored.profile);
    setHistory(restored.history);
    setEmissionFactors(restored.factors);
    const newest = [...restored.history].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    setActiveEntryId(newest?.id || null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6FBF7]">
      <Navbar activePage={activePage} onNavigate={handleNavigate} userName={profile.name} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activePage === 'home' && (
          <HomePage onNavigate={handleNavigate} latestEntry={activeEntry} />
        )}
        {activePage === 'calculator' && (
          <CarbonCalculator
            emissionFactors={emissionFactors}
            onUpdateFactors={handleUpdateFactors}
            onResetFactors={handleResetFactors}
            onCalculateSave={handleCalculateSave}
          />
        )}
        {activePage === 'dashboard' && (
          <Dashboard
            activeEntry={activeEntry}
            previousEntry={previousEntry}
            history={orderedHistory}
            profile={profile}
            onNavigate={handleNavigate}
            onSelectEntry={handleSelectEntry}
          />
        )}
        {activePage === 'suggestions' && (
          <EcoSuggestions latestEntry={activeEntry} onNavigate={handleNavigate} />
        )}
        {activePage === 'profile' && (
          <UserProfile
            profile={profile}
            onSaveProfile={handleSaveProfile}
            history={orderedHistory}
            activeEntryId={activeEntry?.id}
            onSelectEntry={handleSelectEntry}
            onDeleteEntry={handleDeleteEntry}
            onRestoreDemoData={handleRestoreDemoData}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
      <EcoChatbot latestEntry={activeEntry} profile={profile} />
    </div>
  );
}
