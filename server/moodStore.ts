import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type { CreateMoodInput, MoodEntry, MoodOption, ContextTag } from '../src/types/wellness.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'mood-entries.json');

const VALID_MOODS: ReadonlySet<string> = new Set([
  'Calm',
  'Hopeful',
  'Focused',
  'Tired',
  'Stressed',
  'Overwhelmed',
]);

const VALID_TAGS: ReadonlySet<string> = new Set([
  'Exams',
  'Assignments',
  'Sleep',
  'Social',
  'Finances',
  'Rested',
]);

async function ensureStoreFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

export async function readMoodEntries(): Promise<MoodEntry[]> {
  await ensureStoreFile();
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as MoodEntry[]).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function createMoodEntry(input: CreateMoodInput): Promise<MoodEntry> {
  if (!VALID_MOODS.has(input.mood)) {
    throw new Error('Invalid mood selection.');
  }
  const stress = Number(input.stressLevel);
  if (!Number.isInteger(stress) || stress < 1 || stress > 10) {
    throw new Error('Stress level must be an integer between 1 and 10.');
  }

  const tags = Array.isArray(input.tags)
    ? input.tags.filter((tag): tag is ContextTag => VALID_TAGS.has(tag)).slice(0, 6)
    : [];

  const journal =
    typeof input.journal === 'string' ? input.journal.trim().slice(0, 1000) : '';

  const entry: MoodEntry = {
    id: crypto.randomUUID(),
    mood: input.mood as MoodOption,
    stressLevel: stress,
    tags,
    journal,
    createdAt: new Date().toISOString(),
  };

  const existing = await readMoodEntries();
  const updated = [entry, ...existing];
  await ensureStoreFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return entry;
}

export async function deleteMoodEntry(id: string): Promise<boolean> {
  const existing = await readMoodEntries();
  const filtered = existing.filter((item) => item.id !== id);
  if (filtered.length === existing.length) {
    return false;
  }
  await ensureStoreFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return true;
}
