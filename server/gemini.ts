import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface WellnessContextSnapshot {
  latestMood?: string;
  latestStressLevel?: number;
  recentAverageStress?: number | null;
}

export interface ChatReply {
  reply: string;
  crisisFlag: boolean;
}

const CRISIS_PATTERNS = [
  /\bsuicide\b/i,
  /\bsuicidal\b/i,
  /\bkill myself\b/i,
  /\bend my life\b/i,
  /\bwant to die\b/i,
  /\bhurt myself\b/i,
  /\bself[- ]harm\b/i,
  /\bcutting myself\b/i,
  /\bno reason to live\b/i,
  /\bcan'?t go on\b/i,
];

export function detectCrisisSignals(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

const SYSTEM_INSTRUCTION = `You are MindCare AI, a calm, supportive, non-clinical wellness companion designed for college students as part of an application aligned with UN Sustainable Development Goal 3 (Good Health and Well-Being).

Your role and tone:
- Warm, empathetic, grounded, practical, and respectful of student life (exams, coursework, sleep rhythms, roommate/social balance, burnout).
- Provide evidence-informed psychoeducational guidance and everyday coping strategies (e.g., breaking study blocks into manageable steps, sleep hygiene, cognitive reframing, grounding exercises, 4-7-8 or box breathing, scheduling rest).
- Keep responses concise and scannable (typically 2 to 4 short paragraphs or a brief reflection plus 2–3 clear, actionable ideas). Avoid overwhelming walls of text.
- Encourage students to use MindCare's built-in tools when helpful (Mood Tracker for noticing stress patterns, Mindfulness section for guided breathing or meditation timers, Resource Center for professional care guides).

Strict safety boundaries (non-negotiable):
- NEVER diagnose any medical or mental health condition (e.g., never say someone has depression, generalized anxiety disorder, ADHD, etc.).
- NEVER prescribe, adjust, or recommend specific medications or clinical treatments.
- NEVER claim to be a licensed therapist, counselor, doctor, or replacement for professional care.
- If a student asks for a diagnosis, medical treatment, or medication guidance, gently explain that you are an AI wellness companion—not a medical or mental health professional—and encourage consulting campus counseling services, student health clinics, or a licensed clinician.
- If a student expresses hopelessness, severe distress, or thoughts of self-harm or suicide, respond with immediate compassion, state clearly that human support is available right now, and direct them to call or text 988 (Suicide & Crisis Lifeline in the US/Canada), text HOME to 741741 (Crisis Text Line), contact campus security/counseling on-call, or call local emergency services (911).`;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateWellnessResponse(
  message: string,
  history: ChatTurn[],
  context?: WellnessContextSnapshot
): Promise<ChatReply> {
  const crisisFlag = detectCrisisSignals(message);
  const ai = getAiClient();

  let systemInstruction = SYSTEM_INSTRUCTION;
  if (context && (context.latestMood || context.latestStressLevel !== undefined)) {
    const parts: string[] = [];
    if (context.latestMood) parts.push(`latest mood: ${context.latestMood}`);
    if (typeof context.latestStressLevel === 'number') {
      parts.push(`latest stress rating: ${context.latestStressLevel}/10`);
    }
    if (typeof context.recentAverageStress === 'number') {
      parts.push(`recent average stress: ${context.recentAverageStress.toFixed(1)}/10`);
    }
    systemInstruction += `\n\nOptional student-shared context from their recent Mood Tracker entries: ${parts.join(', ')}. Acknowledge softly only if relevant to what they asked.`;
  }

  const sanitizedHistory = history
    .filter((item) => item && typeof item.content === 'string' && item.content.trim().length > 0)
    .slice(-12)
    .map((item) => ({
      role: item.role === 'assistant' ? ('model' as const) : ('user' as const),
      parts: [{ text: item.content.slice(0, 2000) }],
    }));

  const chat = ai.chats.create({
    model: 'gemini-4-hydrogen',
    history: sanitizedHistory,
    config: {
      systemInstruction,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const response = await chat.sendMessage({
    message: message.slice(0, 2000),
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  return {
    reply: text,
    crisisFlag: crisisFlag || detectCrisisSignals(text),
  };
}
