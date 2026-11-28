import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  MessageSquareHeart,
  Plus,
  SmilePlus,
  Wind,
} from 'lucide-react';
import welcomeBannerImg from '../assets/images/mindcare_welcome_banner_1795883267145.jpg';
import type { AppSection, MoodEntry, MoodSummary } from '../types/wellness';

interface DashboardViewProps {
  entries: MoodEntry[];
  summary: MoodSummary;
  isLoading: boolean;
  onNavigate: (section: AppSection) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getStressBand(level: number | null): { label: string; colorClass: string } {
  if (level === null) return { label: 'No data yet', colorClass: 'text-[#687B70]' };
  if (level <= 3) return { label: 'Low load', colorClass: 'text-[#1E7A4C]' };
  if (level <= 6) return { label: 'Moderate load', colorClass: 'text-[#B45309]' };
  return { label: 'Elevated load', colorClass: 'text-[#B91C1C]' };
}

function formatEntryDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  }) +
    ' · ' +
    date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
}

export default function DashboardView({
  entries,
  summary,
  isLoading,
  onNavigate,
}: DashboardViewProps) {
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const stressBand = getStressBand(summary.averageStress);
  const recentEntries = entries.slice(0, 5);
  const chartEntries = [...entries.slice(0, 10)].reverse();
  const hoveredEntry = chartEntries.find((e) => e.id === hoveredId) ?? null;

  return (
    <div className="space-y-8">
      {/* Welcome Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE6DF] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#4B5E53]">
              UN SDG 3 · Good Health &amp; Well-Being · Student Support Workspace
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#15221B] text-balance">
              {getGreeting()}. Check in with how your week is feeling.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#4B5E53] max-w-2xl">
              MindCare helps you track daily academic stress, notice emotional patterns over time,
              and take practical pauses between lectures, study blocks, and exams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('mood-tracker')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#246A4B] text-white text-sm font-medium hover:bg-[#1C543B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246A4B] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Log Daily Check-In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mindfulness')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F7F9F7] text-[#15221B] border border-[#DDE6DF] text-sm font-medium hover:bg-[#EDF3EE] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246A4B] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wind className="w-4 h-4 text-[#246A4B]" aria-hidden="true" />
              Start Guided Breathing
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#EDF3EE]">
          {!bannerImgFailed ? (
            <img
              src={welcomeBannerImg}
              alt="Calm sunlit college study nook with green indoor plants and a warm mug"
              referrerPolicy="no-referrer"
              onError={() => setBannerImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E3EFE8] to-[#EDF3EE]">
              <HeartHandshake className="w-10 h-10 text-[#246A4B] mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-[#15221B]">Restorative Study Space</p>
            </div>
          )}
        </div>
      </section>

      {/* Daily Wellness Overview Metrics Strip */}
      <section aria-label="Daily wellness overview">
        <div className="bg-white border border-[#DDE6DF] rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#DDE6DF]">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#687B70]">Total Check-Ins</p>
            <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#15221B] font-mono-tabular">
              {isLoading ? '—' : summary.totalEntries}
            </p>
            <p className="mt-1 text-xs text-[#4B5E53]">
              {summary.totalEntries === 1 ? '1 mood record saved' : 'Saved across sessions'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#687B70]">7-Day Avg Stress</p>
            <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#15221B] font-mono-tabular">
              {isLoading || summary.averageStress === null ? '—' : `${summary.averageStress}/10`}
            </p>
            <p className={`mt-1 text-xs font-medium ${stressBand.colorClass}`}>
              {stressBand.label}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#687B70]">Frequent Mood</p>
            <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#15221B]">
              {isLoading || !summary.topMood ? '—' : summary.topMood}
            </p>
            <p className="mt-1 text-xs text-[#4B5E53]">
              {summary.latestEntry
                ? `Latest: ${summary.latestEntry.mood}`
                : 'Log a check-in to begin'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#687B70]">Active Days</p>
            <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#15221B] font-mono-tabular">
              {isLoading ? '—' : summary.activeDaysCount}
            </p>
            <p className="mt-1 text-xs text-[#4B5E53]">Consistent reflection days</p>
          </div>
        </div>
      </section>

      {/* Main Split: Recent Entries + Stress Trend */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Mood Entries */}
        <div className="lg:col-span-7 bg-white border border-[#DDE6DF] rounded-2xl flex flex-col">
          <div className="px-6 py-5 border-b border-[#DDE6DF] flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#15221B]">Recent Mood Entries</h3>
              <p className="text-xs text-[#4B5E53] mt-0.5">
                Your latest emotional check-ins and stress reflections
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mood-tracker')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#246A4B] hover:text-[#1C543B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Mood Tracker
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((row) => (
                <div key={row} className="h-14 rounded-lg bg-[#EDF3EE] animate-pulse" />
              ))}
            </div>
          ) : recentEntries.length === 0 ? (
            <div className="p-8 sm:p-10 text-center flex-1 flex flex-col items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-[#E3EFE8] flex items-center justify-center mb-3">
                <SmilePlus className="w-5 h-5 text-[#246A4B]" aria-hidden="true" />
              </div>
              <h4 className="text-sm font-semibold text-[#15221B]">No mood check-ins yet</h4>
              <p className="text-sm text-[#4B5E53] mt-1 max-w-sm">
                Record how you are feeling today, rate your academic stress from 1 to 10, and add
                an optional reflection note.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('mood-tracker')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#246A4B] text-white text-xs font-medium hover:bg-[#1C543B] transition-colors cursor-pointer"
              >
                Log First Entry
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#DDE6DF]">
              {recentEntries.map((entry) => {
                const band = getStressBand(entry.stressLevel);
                return (
                  <li key={entry.id} className="px-6 py-4 hover:bg-[#F7F9F7] transition-colors">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-[#15221B]">{entry.mood}</span>
                        <span aria-hidden="true" className="text-[#687B70]">·</span>
                        <span className={`text-xs font-medium font-mono-tabular ${band.colorClass}`}>
                          Stress {entry.stressLevel}/10 ({band.label})
                        </span>
                      </div>
                      <span className="text-xs text-[#687B70] font-mono-tabular">
                        {formatEntryDate(entry.createdAt)}
                      </span>
                    </div>

                    {entry.tags.length > 0 && (
                      <p className="mt-1 text-xs text-[#4B5E53]">
                        {entry.tags.join(' · ')}
                      </p>
                    )}

                    {entry.journal && (
                      <p className="mt-1.5 text-sm text-[#4B5E53] line-clamp-2">
                        {entry.journal}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Stress Trend Chart */}
        <div className="lg:col-span-5 bg-white border border-[#DDE6DF] rounded-2xl flex flex-col">
          <div className="px-6 py-5 border-b border-[#DDE6DF]">
            <h3 className="text-base font-semibold text-[#15221B]">Recent Stress Trajectory</h3>
            <p className="text-xs text-[#4B5E53] mt-0.5">
              {hoveredEntry
                ? `${hoveredEntry.mood} · Stress ${hoveredEntry.stressLevel}/10 · ${formatEntryDate(hoveredEntry.createdAt)}`
                : 'Last 10 check-ins (scale 1–10)'}
            </p>
          </div>

          <div className="p-6 flex-1 flex flex-col justify-center">
            {chartEntries.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-[#4B5E53]">
                  Your stress trend chart will populate automatically after your first mood entry.
                </p>
              </div>
            ) : (
              <div>
                <div className="h-44 flex items-end gap-2 pt-4 pb-2 border-b border-[#DDE6DF]">
                  {chartEntries.map((entry) => {
                    const heightPct = Math.max(12, (entry.stressLevel / 10) * 100);
                    const barColor =
                      entry.stressLevel <= 3
                        ? 'bg-[#246A4B]'
                        : entry.stressLevel <= 6
                        ? 'bg-[#D97706]'
                        : 'bg-[#DC2626]';
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() => setHoveredId(entry.id)}
                        onFocus={() => setHoveredId(entry.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        aria-label={`${entry.mood}, stress ${entry.stressLevel} out of 10`}
                        className="flex-1 h-full flex flex-col justify-end items-center group focus:outline-none cursor-pointer"
                      >
                        <span className="text-[11px] font-mono-tabular text-[#687B70] mb-1 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity">
                          {entry.stressLevel}
                        </span>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full max-w-[28px] rounded-t-md transition-opacity ${barColor} ${
                            hoveredId && hoveredId !== entry.id ? 'opacity-50' : 'opacity-90'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[#687B70]">
                  <span>1–3 Low</span>
                  <span>4–6 Moderate</span>
                  <span>7–10 Elevated</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Navigation Across Sections */}
      <section aria-label="Quick navigation">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-[#15221B]">Explore MindCare Tools</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('mood-tracker')}
            className="text-left p-5 bg-white border border-[#DDE6DF] rounded-xl hover:border-[#246A4B] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div>
              <SmilePlus className="w-5 h-5 text-[#246A4B] mb-3" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#15221B]">Mood Tracker</h4>
              <p className="mt-1 text-xs text-[#4B5E53] leading-relaxed">
                Select your mood, rate stress 1–10, and save daily reflections.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#246A4B]">
              Check in <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-companion')}
            className="text-left p-5 bg-white border border-[#DDE6DF] rounded-xl hover:border-[#246A4B] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div>
              <MessageSquareHeart className="w-5 h-5 text-[#246A4B] mb-3" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#15221B]">AI Wellness Companion</h4>
              <p className="mt-1 text-xs text-[#4B5E53] leading-relaxed">
                Talk through study pressure and explore grounded coping strategies.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#246A4B]">
              Start conversation <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mindfulness')}
            className="text-left p-5 bg-white border border-[#DDE6DF] rounded-xl hover:border-[#246A4B] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div>
              <Wind className="w-5 h-5 text-[#246A4B] mb-3" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#15221B]">Mindfulness Studio</h4>
              <p className="mt-1 text-xs text-[#4B5E53] leading-relaxed">
                Guided breathing cadence, meditation timer, and 5-4-3-2-1 grounding.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#246A4B]">
              Practice now <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="text-left p-5 bg-white border border-[#DDE6DF] rounded-xl hover:border-[#246A4B] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div>
              <BookOpen className="w-5 h-5 text-[#246A4B] mb-3" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#15221B]">Resource Center</h4>
              <p className="mt-1 text-xs text-[#4B5E53] leading-relaxed">
                Evidence-informed student guides, counseling pathways, and crisis lines.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#246A4B]">
              View guides <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
