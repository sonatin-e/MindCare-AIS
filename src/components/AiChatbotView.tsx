import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Info,
  Loader2,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { sendWellnessMessage } from '../services/chatClient';
import type { AppSection, ChatMessage, MoodSummary } from '../types/wellness';

interface AiChatbotViewProps {
  summary: MoodSummary;
  onNavigate: (section: AppSection) => void;
}

const STARTER_PROMPTS = [
  'I have multiple deadlines this week and feel overwhelmed. How can I break this down?',
  'Help me plan a calm 20-minute study reset between classes.',
  'My mind keeps racing at night before exams. What sleep wind-down habits help?',
  'Walk me through a quick grounding technique I can use in the library.',
];

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function renderFormattedText(text: string) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, idx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const isBulletList = lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l));
        if (isBulletList) {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{line.replace(/^[-*•]\s+/, '')}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    'Hello. I am the MindCare AI Wellness Companion. You can share what is weighing on your week—like exam pressure, study burnout, or trouble resting—and we can explore practical coping steps or mindfulness pauses together.\n\nRemember that I offer supportive psychoeducational guidance only, not medical diagnosis or therapy.',
  timestamp: new Date().toISOString(),
};

export default function AiChatbotView({ summary, onNavigate }: AiChatbotViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [shareMoodContext, setShareMoodContext] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  async function submitPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendWellnessMessage(
        trimmed,
        messages.filter((m) => m.id !== 'welcome-msg'),
        shareMoodContext ? summary : undefined
      );

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toISOString(),
        crisisFlag: response.crisisFlag,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to reach the AI Wellness Companion right now.';
      setErrorMsg(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitPrompt(input);
  }

  function handleResetChat() {
    setMessages([
      {
        ...INITIAL_WELCOME,
        timestamp: new Date().toISOString(),
      },
    ]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
  }

  return (
    <div className="space-y-4">
      {/* Safety Boundaries & Disclaimer Notice */}
      <div className="bg-[#EDF3EE] border border-[#DDE6DF] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#246A4B] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-[#15221B] leading-relaxed">
            <span className="font-semibold">AI Wellness Boundaries:</span> MindCare AI provides
            supportive study-stress reflections and mindfulness ideas. It is{' '}
            <span className="font-medium">not</span> a licensed therapist, cannot diagnose medical
            conditions, and is not monitored for emergencies.
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('resources')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#246A4B] hover:text-[#1C543B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Crisis &amp; Campus Care
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Chat Container */}
      <section className="bg-white border border-[#DDE6DF] rounded-2xl flex flex-col h-[calc(100vh-260px)] min-h-[520px] max-h-[760px]">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-[#DDE6DF] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#15221B]">
              MindCare AI Wellness Companion
            </h2>
            <p className="text-xs text-[#4B5E53] mt-0.5">
              Powered by Google Gemini · Psychoeducational &amp; mindfulness guidance
            </p>
          </div>

          <div className="flex items-center gap-3">
            {summary.latestEntry && (
              <label className="inline-flex items-center gap-2 text-xs text-[#4B5E53] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={shareMoodContext}
                  onChange={(e) => setShareMoodContext(e.target.checked)}
                  className="rounded border-[#DDE6DF] accent-[#246A4B]"
                />
                <span>
                  Include latest check-in ({summary.latestEntry.mood}, {summary.latestEntry.stressLevel}/10)
                </span>
              </label>
            )}
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE6DF] text-xs font-medium text-[#4B5E53] hover:text-[#15221B] hover:bg-[#F7F9F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              New Chat
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className="space-y-3">
                <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3.5 ${
                      isUser
                        ? 'bg-[#246A4B] text-white'
                        : 'bg-[#F7F9F7] border border-[#DDE6DF] text-[#15221B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span
                        className={`text-[11px] font-medium ${
                          isUser ? 'text-[#D6EAE0]' : 'text-[#687B70]'
                        }`}
                      >
                        {isUser ? 'You' : 'MindCare Companion'}
                      </span>
                      <span
                        className={`text-[11px] font-mono-tabular ${
                          isUser ? 'text-[#D6EAE0]' : 'text-[#687B70]'
                        }`}
                      >
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                    {renderFormattedText(msg.content)}
                  </div>
                </div>

                {msg.crisisFlag && (
                  <div
                    role="alert"
                    className="max-w-[90%] sm:max-w-[80%] rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-[#7F1D1D] space-y-2"
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <ShieldAlert className="w-4 h-4 text-[#B91C1C] shrink-0" aria-hidden="true" />
                      <span>Immediate Human Support Is Available</span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      If you are feeling unsafe or thinking about harming yourself, please reach
                      out to someone right now. You do not have to carry this alone.
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs font-medium">
                      <span className="inline-flex items-center gap-1.5 text-[#991B1B]">
                        <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                        Tawag Paglaum Cebu (24/7): 0966-467-9626 / 0939-936-5433
                      </span>
                      <span>·</span>
                      <span>NCMH Crisis Hotline: 1553 / 0919-057-1553 / 0917-899-8727</span>
                      <span>·</span>
                      <span>Emergency: 911</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('resources')}
                        className="underline hover:text-[#15221B] cursor-pointer"
                      >
                        Open Cebu &amp; PH Resources
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-[#F7F9F7] border border-[#DDE6DF] text-xs text-[#4B5E53] inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#246A4B]" aria-hidden="true" />
                <span>Thinking through a supportive response...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void submitPrompt(lastFailedPrompt)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#FECACA] text-[#991B1B] font-medium hover:bg-[#FEE2E2] cursor-pointer"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Starter Prompts */}
        {messages.length <= 2 && (
          <div className="px-6 py-3 border-t border-[#DDE6DF] bg-[#F7F9F7]">
            <p className="text-xs font-medium text-[#687B70] mb-2">Suggested topics</p>
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void submitPrompt(prompt)}
                  className="text-left px-3 py-1.5 rounded-lg bg-white border border-[#DDE6DF] text-xs text-[#15221B] hover:border-[#246A4B] hover:bg-[#EDF3EE] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleFormSubmit}
          className="p-4 sm:px-6 border-t border-[#DDE6DF] flex items-end gap-3"
        >
          <label htmlFor="ai-chat-input" className="sr-only">
            Message MindCare AI Wellness Companion
          </label>
          <textarea
            id="ai-chat-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void submitPrompt(input);
              }
            }}
            placeholder="Share what is causing stress today or ask for a mindfulness suggestion..."
            className="flex-1 resize-none rounded-xl border border-[#DDE6DF] bg-[#F7F9F7] px-3.5 py-2.5 text-sm text-[#15221B] placeholder:text-[#687B70] focus:outline-none focus:bg-white focus:border-[#246A4B]"
          />
          <button
            type="submit"
            disabled={isLoading || input.trim().length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#246A4B] text-white text-sm font-medium hover:bg-[#1C543B] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
