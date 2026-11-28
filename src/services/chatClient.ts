import type { ChatMessage, MoodSummary } from '../types/wellness';

export interface SendChatResponse {
  reply: string;
  crisisFlag: boolean;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export async function sendWellnessMessage(
  message: string,
  history: ChatMessage[],
  summary?: MoodSummary
): Promise<SendChatResponse> {
  const payload = {
    message,
    history: history.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    context: summary?.latestEntry
      ? {
          latestMood: summary.latestEntry.mood,
          latestStressLevel: summary.latestEntry.stressLevel,
          recentAverageStress: summary.averageStress,
        }
      : undefined,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Unable to reach the MindCare backend server. If you deployed this frontend to GitHub Pages, deploy server.ts to a Node.js host (such as Render, Railway, or Cloud Run) and set VITE_API_BASE_URL.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'The AI Wellness Companion backend (/api/chat) is not running on this host. GitHub Pages only serves static files—run the Express backend on a Node.js host and set VITE_API_BASE_URL to enable AI chat.'
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to get a response from the AI Wellness Companion.');
  }

  return {
    reply: String(data.reply ?? ''),
    crisisFlag: Boolean(data.crisisFlag),
  };
}
