import { useState, type FormEvent } from 'react';
import {
  BatteryLow,
  CheckCircle2,
  CloudRain,
  Compass,
  Flame,
  Leaf,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ContextTag, CreateMoodInput, MoodEntry, MoodOption } from '../types/wellness';

interface MoodTrackerViewProps {
  entries: MoodEntry[];
  isLoading: boolean;
  onCreateEntry: (input: CreateMoodInput) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

const MOOD_OPTIONS: { value: MoodOption; subtitle: string; icon: typeof Leaf }[] = [
  { value: 'Calm', subtitle: 'Steady & grounded', icon: Leaf },
  { value: 'Hopeful', subtitle: 'Optimistic & open', icon: Sparkles },
  { value: 'Focused', subtitle: 'Engaged & clear', icon: Compass },
  { value: 'Tired', subtitle: 'Low energy or fatigued', icon: BatteryLow },
  { value: 'Stressed', subtitle: 'Tense or pressured', icon: CloudRain },
  { value: 'Overwhelmed', subtitle: 'Too much at once', icon: Flame },
];

const CONTEXT_TAGS: ContextTag[] = [
  'Exams',
  'Assignments',
  'Sleep',
  'Social',
  'Finances',
  'Rested',
];

function getStressDescription(value: number): { label: string; toneClass: string } {
  if (value <= 3) return { label: 'Low stress — manageable pace', toneClass: 'text-[#1E7A4C]' };
  if (value <= 6) return { label: 'Moderate stress — worth a mindful pause', toneClass: 'text-[#B45309]' };
  return { label: 'Elevated stress — prioritize rest or support', toneClass: 'text-[#B91C1C]' };
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })} · ${date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export default function MoodTrackerView({
  entries,
  isLoading,
  onCreateEntry,
  onDeleteEntry,
}: MoodTrackerViewProps) {
  const [selectedMood, setSelectedMood] = useState<MoodOption>('Calm');
  const [stressLevel, setStressLevel] = useState<number>(4);
  const [selectedTags, setSelectedTags] = useState<ContextTag[]>([]);
  const [journal, setJournal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodOption | 'All'>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const stressMeta = getStressDescription(stressLevel);

  function toggleTag(tag: ContextTag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSavedSuccess(false);
    setIsSubmitting(true);

    try {
      await onCreateEntry({
        mood: selectedMood,
        stressLevel,
        tags: selectedTags,
        journal: journal.trim(),
      });
      setJournal('');
      setSelectedTags([]);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to save entry.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDeleteEntry(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  const filteredEntries = entries.filter((entry) => {
    const matchesMood = moodFilter === 'All' || entry.mood === moodFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      entry.journal.toLowerCase().includes(q) ||
      entry.mood.toLowerCase().includes(q) ||
      entry.tags.some((t) => t.toLowerCase().includes(q));
    return matchesMood && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Check-In Form */}
      <section className="lg:col-span-5 bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#15221B]">New Daily Check-In</h2>
          <p className="text-sm text-[#4B5E53] mt-1">
            Take a quiet moment to note your current mood and stress load.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mood Selection */}
          <div>
            <label className="block text-sm font-medium text-[#15221B] mb-2.5">
              1. How are you feeling right now?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {MOOD_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = selectedMood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedMood(option.value)}
                    className={`text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246A4B] ${
                      active
                        ? 'bg-[#E3EFE8] border-[#246A4B] text-[#15221B]'
                        : 'bg-[#F7F9F7] border-[#DDE6DF] text-[#4B5E53] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-[#246A4B]' : 'text-[#687B70]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[#15221B] truncate">
                        {option.value}
                      </span>
                      <span className="block text-xs text-[#687B70] truncate">
                        {option.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stress Rating 1-10 */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label htmlFor="stress-slider" className="text-sm font-medium text-[#15221B]">
                2. Academic &amp; daily stress rating
              </label>
              <span className="text-sm font-semibold font-mono-tabular text-[#15221B]">
                {stressLevel} / 10
              </span>
            </div>

            <input
              id="stress-slider"
              type="range"
              min={1}
              max={10}
              step={1}
              value={stressLevel}
              onChange={(e) => setStressLevel(Number(e.target.value))}
              className="w-full accent-[#246A4B] cursor-pointer"
            />

            <div className="mt-2 grid grid-cols-10 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setStressLevel(num)}
                  aria-label={`Set stress level to ${num}`}
                  className={`py-1.5 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${
                    stressLevel === num
                      ? 'bg-[#246A4B] text-white border-[#246A4B] font-semibold'
                      : 'bg-[#F7F9F7] text-[#4B5E53] border-[#DDE6DF] hover:bg-[#EDF3EE]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <p className={`mt-2 text-xs font-medium ${stressMeta.toneClass}`}>
              {stressMeta.label}
            </p>
          </div>

          {/* Optional Context Factors */}
          <div>
            <span className="block text-sm font-medium text-[#15221B] mb-2">
              3. What is shaping your day? <span className="text-[#687B70] font-normal">(Optional)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {CONTEXT_TAGS.map((tag) => {
                const selected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#246A4B] text-white border-[#246A4B]'
                        : 'bg-[#F7F9F7] text-[#4B5E53] border-[#DDE6DF] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Journal Entry */}
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label htmlFor="journal-entry" className="text-sm font-medium text-[#15221B]">
                4. Journal reflection <span className="text-[#687B70] font-normal">(Optional)</span>
              </label>
              <span className="text-xs font-mono-tabular text-[#687B70]">
                {journal.length}/1000
              </span>
            </div>
            <textarea
              id="journal-entry"
              rows={4}
              maxLength={1000}
              value={journal}
              onChange={(e) => setJournal(e.target.value)}
              placeholder="Write down what is on your mind, upcoming deadlines, or one small win today..."
              className="w-full rounded-xl border border-[#DDE6DF] bg-[#F7F9F7] px-3.5 py-2.5 text-sm text-[#15221B] placeholder:text-[#687B70] focus:outline-none focus:bg-white focus:border-[#246A4B]"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]"
            >
              {formError}
            </div>
          )}

          {savedSuccess && (
            <div
              role="status"
              className="p-3 rounded-lg bg-[#E3EFE8] border border-[#B9D7C5] text-xs text-[#15221B] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#246A4B] shrink-0" aria-hidden="true" />
              <span>Daily mood check-in saved.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-xl bg-[#246A4B] text-white text-sm font-medium hover:bg-[#1C543B] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246A4B] focus-visible:ring-offset-2"
          >
            {isSubmitting ? 'Saving Check-In...' : 'Save Daily Record'}
          </button>
        </form>
      </section>

      {/* Saved History List */}
      <section className="lg:col-span-7 bg-white border border-[#DDE6DF] rounded-2xl">
        <div className="p-6 border-b border-[#DDE6DF] space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#15221B]">Mood History</h2>
              <p className="text-xs text-[#4B5E53] mt-0.5">
                {entries.length} {entries.length === 1 ? 'record' : 'records'} stored
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#687B70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, moods, or tags..."
                aria-label="Search mood history"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#DDE6DF] bg-[#F7F9F7] text-sm text-[#15221B] placeholder:text-[#687B70] focus:outline-none focus:bg-white focus:border-[#246A4B]"
              />
            </div>

            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value as MoodOption | 'All')}
              aria-label="Filter by mood"
              className="px-3 py-2 rounded-lg border border-[#DDE6DF] bg-[#F7F9F7] text-sm text-[#15221B] focus:outline-none focus:border-[#246A4B]"
            >
              <option value="All">All moods</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.value}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-20 rounded-xl bg-[#EDF3EE] animate-pulse" />
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#15221B]">
              {entries.length === 0
                ? 'No mood records saved yet'
                : 'No entries match your current filter'}
            </p>
            <p className="text-xs text-[#4B5E53] mt-1">
              {entries.length === 0
                ? 'Use the form on the left to record your first emotional check-in.'
                : 'Try clearing the search box or selecting All moods.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#DDE6DF]">
            {filteredEntries.map((entry) => {
              const stressInfo = getStressDescription(entry.stressLevel);
              const isConfirming = confirmDeleteId === entry.id;
              return (
                <li key={entry.id} className="p-6 hover:bg-[#F7F9F7] transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-[#15221B]">
                          {entry.mood}
                        </span>
                        <span aria-hidden="true" className="text-[#687B70]">·</span>
                        <span className={`text-xs font-medium font-mono-tabular ${stressInfo.toneClass}`}>
                          Stress {entry.stressLevel}/10
                        </span>
                        {entry.tags.length > 0 && (
                          <>
                            <span aria-hidden="true" className="text-[#687B70]">·</span>
                            <span className="text-xs text-[#4B5E53]">
                              {entry.tags.join(', ')}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-[#687B70] font-mono-tabular">
                        {formatDateTime(entry.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === entry.id}
                            onClick={() => handleConfirmDelete(entry.id)}
                            className="px-2.5 py-1 rounded-md bg-[#B91C1C] text-white text-xs font-medium hover:bg-[#991B1B] cursor-pointer"
                          >
                            {deletingId === entry.id ? 'Removing...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-md border border-[#DDE6DF] bg-white text-xs font-medium text-[#4B5E53] hover:text-[#15221B] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          aria-label={`Delete mood entry from ${formatDateTime(entry.createdAt)}`}
                          className="p-1.5 rounded-lg text-[#687B70] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {entry.journal && (
                    <p className="mt-3 text-sm text-[#15221B] leading-relaxed whitespace-pre-line">
                      {entry.journal}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
