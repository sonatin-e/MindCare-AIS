import type { CreateMoodInput, MoodEntry, MoodOption, MoodSummary } from '../types/wellness';

export interface MoodRepository {
  listEntries(): Promise<MoodEntry[]>;
  createEntry(input: CreateMoodInput): Promise<MoodEntry>;
  deleteEntry(id: string): Promise<void>;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const LOCAL_STORAGE_KEY = 'mindcare_mood_entries_v1';

function readLocalEntries(): MoodEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as MoodEntry[]).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

function writeLocalEntries(entries: MoodEntry[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

function isJsonResponse(res: Response): boolean {
  const contentType = res.headers.get('content-type') || '';
  return contentType.includes('application/json');
}

class ResilientMoodRepository implements MoodRepository {
  private useLocalFallback = false;

  async listEntries(): Promise<MoodEntry[]> {
    if (this.useLocalFallback) {
      return readLocalEntries();
    }

    try {
      const res = await fetch(`${API_BASE}/api/moods`);
      if (!isJsonResponse(res)) {
        this.useLocalFallback = true;
        return readLocalEntries();
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to load mood entries.');
      }
      return Array.isArray(data.entries) ? data.entries : [];
    } catch (error) {
      if (error instanceof TypeError) {
        this.useLocalFallback = true;
        return readLocalEntries();
      }
      throw error;
    }
  }

  async createEntry(input: CreateMoodInput): Promise<MoodEntry> {
    if (!this.useLocalFallback) {
      try {
        const res = await fetch(`${API_BASE}/api/moods`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (isJsonResponse(res)) {
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Unable to save mood entry.');
          }
          return data.entry as MoodEntry;
        }
        this.useLocalFallback = true;
      } catch (error) {
        if (!(error instanceof TypeError)) {
          throw error;
        }
        this.useLocalFallback = true;
      }
    }

    const entry: MoodEntry = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mood: input.mood,
      stressLevel: input.stressLevel,
      tags: input.tags,
      journal: input.journal,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...readLocalEntries()];
    writeLocalEntries(next);
    return entry;
  }

  async deleteEntry(id: string): Promise<void> {
    if (!this.useLocalFallback) {
      try {
        const res = await fetch(`${API_BASE}/api/moods/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (isJsonResponse(res)) {
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Unable to delete mood entry.');
          }
          return;
        }
        this.useLocalFallback = true;
      } catch (error) {
        if (!(error instanceof TypeError)) {
          throw error;
        }
        this.useLocalFallback = true;
      }
    }

    const filtered = readLocalEntries().filter((item) => item.id !== id);
    writeLocalEntries(filtered);
  }
}

export const moodRepository: MoodRepository = new ResilientMoodRepository();

export function computeMoodSummary(entries: MoodEntry[]): MoodSummary {
  if (entries.length === 0) {
    return {
      totalEntries: 0,
      averageStress: null,
      latestEntry: null,
      topMood: null,
      activeDaysCount: 0,
    };
  }

  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const recentEntries = entries.filter(
    (e) => now - new Date(e.createdAt).getTime() <= sevenDaysMs
  );
  const pool = recentEntries.length > 0 ? recentEntries : entries;
  const avg =
    pool.reduce((sum, item) => sum + item.stressLevel, 0) / pool.length;

  const moodCounts = new Map<MoodOption, number>();
  const uniqueDays = new Set<string>();

  for (const entry of entries) {
    moodCounts.set(entry.mood, (moodCounts.get(entry.mood) ?? 0) + 1);
    const dayKey = new Date(entry.createdAt).toLocaleDateString('en-CA');
    uniqueDays.add(dayKey);
  }

  let topMood: MoodOption | null = null;
  let maxCount = 0;
  for (const [mood, count] of moodCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topMood = mood;
    }
  }

  return {
    totalEntries: entries.length,
    averageStress: Number(avg.toFixed(1)),
    latestEntry: entries[0],
    topMood,
    activeDaysCount: uniqueDays.size,
  };
}
