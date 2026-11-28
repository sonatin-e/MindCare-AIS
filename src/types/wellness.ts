export type MoodOption =
  | 'Calm'
  | 'Hopeful'
  | 'Focused'
  | 'Tired'
  | 'Stressed'
  | 'Overwhelmed';

export type ContextTag =
  | 'Exams'
  | 'Assignments'
  | 'Sleep'
  | 'Social'
  | 'Finances'
  | 'Rested';

export interface MoodEntry {
  id: string;
  mood: MoodOption;
  stressLevel: number; // 1 to 10
  tags: ContextTag[];
  journal: string;
  createdAt: string; // ISO timestamp
  userId?: string;
}

export interface CreateMoodInput {
  mood: MoodOption;
  stressLevel: number;
  tags: ContextTag[];
  journal: string;
}

export interface MoodSummary {
  totalEntries: number;
  averageStress: number | null;
  latestEntry: MoodEntry | null;
  topMood: MoodOption | null;
  activeDaysCount: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  crisisFlag?: boolean;
}

export type AppSection =
  | 'dashboard'
  | 'mood-tracker'
  | 'ai-companion'
  | 'mindfulness'
  | 'resources';
