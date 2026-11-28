import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  Leaf,
  Menu,
  MessageSquareHeart,
  Plus,
  SmilePlus,
  Wind,
  X,
} from 'lucide-react';
import AiChatbotView from './components/AiChatbotView';
import DashboardView from './components/DashboardView';
import MindfulnessView from './components/MindfulnessView';
import MoodTrackerView from './components/MoodTrackerView';
import ResourceCenterView from './components/ResourceCenterView';
import { computeMoodSummary, moodRepository } from './services/moodRepository';
import type { AppSection, CreateMoodInput, MoodEntry } from './types/wellness';

interface NavItem {
  id: AppSection;
  label: string;
  title: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', title: 'Daily Wellness Overview', icon: LayoutDashboard },
  { id: 'mood-tracker', label: 'Mood Tracker', title: 'Mood & Stress Tracker', icon: SmilePlus },
  { id: 'ai-companion', label: 'AI Companion', title: 'AI Wellness Companion', icon: MessageSquareHeart },
  { id: 'mindfulness', label: 'Mindfulness', title: 'Mindfulness Studio', icon: Wind },
  { id: 'resources', label: 'Resource Center', title: 'Mental Wellness Resources', icon: BookOpen },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoadingEntries, setIsLoadingEntries] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    setIsLoadingEntries(true);
    setLoadError(null);
    try {
      const data = await moodRepository.listEntries();
      setEntries(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load mood history.');
    } finally {
      setIsLoadingEntries(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  async function handleCreateEntry(input: CreateMoodInput) {
    const created = await moodRepository.createEntry(input);
    setEntries((prev) => [created, ...prev]);
  }

  async function handleDeleteEntry(id: string) {
    await moodRepository.deleteEntry(id);
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }

  function handleNavigate(section: AppSection) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const summary = computeMoodSummary(entries);
  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-[#15221B] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#DDE6DF] sticky top-0 h-screen justify-between">
        <div className="p-6 space-y-8">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246A4B] rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-[#246A4B] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#15221B] whitespace-nowrap">
              MindCare
            </span>
          </button>

          <nav aria-label="Main navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E3EFE8] text-[#15221B]'
                      : 'text-[#4B5E53] hover:bg-[#F7F9F7] hover:text-[#15221B]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#246A4B]' : 'text-[#687B70]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6 border-t border-[#DDE6DF] space-y-2">
          <p className="text-xs font-semibold text-[#15221B]">
            SDG 3 · Cebu, Philippines
          </p>
          <p className="text-[11px] leading-relaxed text-[#687B70]">
            Supportive self-tracking and educational guidance only. Not a substitute for licensed
            medical or mental health care.
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#DDE6DF] px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 -ml-2 rounded-lg text-[#15221B] hover:bg-[#F7F9F7] cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="font-display text-base font-bold text-[#15221B] whitespace-nowrap">
            MindCare
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('mood-tracker')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#246A4B] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Check In
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/30"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#DDE6DF] p-5 flex flex-col justify-between z-50">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#246A4B] text-white flex items-center justify-center">
                    <Leaf className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-lg font-bold text-[#15221B]">MindCare</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-[#4B5E53] hover:bg-[#F7F9F7] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#E3EFE8] text-[#15221B]'
                          : 'text-[#4B5E53] hover:bg-[#F7F9F7]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#246A4B]' : 'text-[#687B70]'}`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <p className="text-[11px] leading-relaxed text-[#687B70] border-t border-[#DDE6DF] pt-4">
              MindCare provides student wellness tracking and educational guidance, not medical
              diagnosis or clinical care.
            </p>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Workspace Top Header */}
        <header className="hidden lg:flex items-center justify-between gap-8 px-8 py-5 bg-white border-b border-[#DDE6DF]">
          <div>
            <h1 className="text-xl font-semibold text-[#15221B] tracking-tight">
              {currentNav.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('mood-tracker')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#246A4B] text-white text-xs font-medium hover:bg-[#1C543B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Log Check-In
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto space-y-6">
          {loadError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center justify-between gap-3"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void loadEntries()}
                className="px-3 py-1 rounded-md bg-white border border-[#FECACA] font-medium cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              entries={entries}
              summary={summary}
              isLoading={isLoadingEntries}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'mood-tracker' && (
            <MoodTrackerView
              entries={entries}
              isLoading={isLoadingEntries}
              onCreateEntry={handleCreateEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          )}

          {activeSection === 'ai-companion' && (
            <AiChatbotView summary={summary} onNavigate={handleNavigate} />
          )}

          {activeSection === 'mindfulness' && <MindfulnessView />}

          {activeSection === 'resources' && <ResourceCenterView />}
        </main>
      </div>
    </div>
  );
}
