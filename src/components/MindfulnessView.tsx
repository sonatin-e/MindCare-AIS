import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import sanctuaryImg from '../assets/images/mindcare_breathing_sanctuary_1795883267575.jpg';

interface BreathingPattern {
  id: string;
  name: string;
  summary: string;
  phases: { label: string; seconds: number; scale: number }[];
}

const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'box',
    name: 'Box Breathing (4-4-4-4)',
    summary: 'Balances focus and calms pre-exam nervous energy.',
    phases: [
      { label: 'Inhale', seconds: 4, scale: 1.25 },
      { label: 'Hold', seconds: 4, scale: 1.25 },
      { label: 'Exhale', seconds: 4, scale: 0.85 },
      { label: 'Rest', seconds: 4, scale: 0.85 },
    ],
  },
  {
    id: '478',
    name: '4-7-8 Calming Breath',
    summary: 'Lengthens the exhale to settle evening tension and support sleep.',
    phases: [
      { label: 'Inhale', seconds: 4, scale: 1.25 },
      { label: 'Hold', seconds: 7, scale: 1.25 },
      { label: 'Exhale', seconds: 8, scale: 0.82 },
    ],
  },
  {
    id: 'resonant',
    name: 'Resonant Pace (5-5)',
    summary: 'Steady, effortless rhythm for mid-day study breaks.',
    phases: [
      { label: 'Inhale', seconds: 5, scale: 1.22 },
      { label: 'Exhale', seconds: 5, scale: 0.85 },
    ],
  },
];

const GROUNDING_STEPS = [
  { count: 5, prompt: 'Notice 5 things you can see around your desk or room right now.' },
  { count: 4, prompt: 'Feel 4 physical sensations (chair support, feet on floor, fabric, cool air).' },
  { count: 3, prompt: 'Listen for 3 distinct sounds in the background or outside.' },
  { count: 2, prompt: 'Identify 2 gentle scents nearby (fresh air, tea, paper, soap).' },
  { count: 1, prompt: 'Name 1 steady, supportive thing you can do in the next 10 minutes.' },
];

const PMR_STEPS = [
  {
    area: 'Shoulders & Neck',
    instruction:
      'Gently raise your shoulders toward your ears for 5 seconds, notice the tension, then let them drop completely as you exhale.',
  },
  {
    area: 'Hands & Forearms',
    instruction:
      'Close both hands into soft fists for 5 seconds, then release your fingers open onto your lap and feel the warmth.',
  },
  {
    area: 'Jaw & Forehead',
    instruction:
      'Unclench your teeth, soften the space between your eyebrows, and let your tongue rest comfortably away from the roof of your mouth.',
  },
  {
    area: 'Full Posture Reset',
    instruction:
      'Take one unhurried breath, roll your neck slowly side to side, and release any residual tightness.',
  },
];

function playSoftTone(frequency = 440) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Audio playback optional
  }
}

export default function MindfulnessView() {
  const [imgFailed, setImgFailed] = useState(false);

  // Breathing exercise state
  const [patternId, setPatternId] = useState<string>('box');
  const [isBreathing, setIsBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(BREATHING_PATTERNS[0].phases[0].seconds);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const activePattern =
    BREATHING_PATTERNS.find((p) => p.id === patternId) ?? BREATHING_PATTERNS[0];
  const currentPhase = activePattern.phases[phaseIdx] ?? activePattern.phases[0];

  // Meditation timer state
  const [selectedMinutes, setSelectedMinutes] = useState(5);
  const [secondsRemaining, setSecondsRemaining] = useState(5 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // Grounding & PMR state
  const [checkedGrounding, setCheckedGrounding] = useState<number[]>([]);
  const [pmrStep, setPmrStep] = useState(0);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  function selectPattern(nextId: string) {
    const next = BREATHING_PATTERNS.find((p) => p.id === nextId) ?? BREATHING_PATTERNS[0];
    setPatternId(nextId);
    setIsBreathing(false);
    setPhaseIdx(0);
    setPhaseSecondsLeft(next.phases[0].seconds);
    setCyclesCompleted(0);
  }

  useEffect(() => {
    if (!isBreathing) return;
    const timer = window.setInterval(() => {
      setPhaseSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setPhaseIdx((curIdx) => {
          const nextIdx = (curIdx + 1) % activePattern.phases.length;
          if (nextIdx === 0) {
            setCyclesCompleted((c) => c + 1);
          }
          if (soundRef.current) {
            playSoftTone(nextIdx === 0 ? 528 : 396);
          }
          setPhaseSecondsLeft(activePattern.phases[nextIdx].seconds);
          return nextIdx;
        });

        return prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isBreathing, activePattern]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setTimerCompleted(true);
          if (soundRef.current) {
            playSoftTone(528);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  function selectDuration(minutes: number) {
    setSelectedMinutes(minutes);
    setSecondsRemaining(minutes * 60);
    setIsTimerRunning(false);
    setTimerCompleted(false);
  }

  function resetTimer() {
    setIsTimerRunning(false);
    setSecondsRemaining(selectedMinutes * 60);
    setTimerCompleted(false);
  }

  function toggleGrounding(count: number) {
    setCheckedGrounding((prev) =>
      prev.includes(count) ? prev.filter((item) => item !== count) : [...prev, count]
    );
  }

  const totalDuration = selectedMinutes * 60;
  const progressFraction = totalDuration > 0 ? 1 - secondsRemaining / totalDuration : 0;
  const ringCircumference = 2 * Math.PI * 56;
  const strokeOffset = ringCircumference * (1 - progressFraction);

  const formattedMin = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const formattedSec = String(secondsRemaining % 60).padStart(2, '0');

  return (
    <div className="space-y-8">
      {/* Sanctuary Header Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE6DF] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#4B5E53]">
              Mindfulness Studio · Guided Pauses &amp; Grounding
            </p>
            <h2 className="text-2xl font-semibold text-[#15221B] text-balance">
              Slow down your nervous system between lectures and study sessions.
            </h2>
            <p className="text-sm text-[#4B5E53] leading-relaxed max-w-xl">
              Short, intentional breathing and quiet stillness help lower cortisol and restore
              working memory when academic deadlines stack up.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DDE6DF] bg-[#F7F9F7] text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[#246A4B]" aria-hidden="true" />
                  <span>Gentle Chimes On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-[#687B70]" aria-hidden="true" />
                  <span>Gentle Chimes Off</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-[#EDF3EE]">
          {!imgFailed ? (
            <img
              src={sanctuaryImg}
              alt="Fresh eucalyptus and fern leaves resting on pale river stones in soft morning mist"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#E3EFE8] to-[#EDF3EE]">
              <Wind className="w-10 h-10 text-[#246A4B]" aria-hidden="true" />
            </div>
          )}
        </div>
      </section>

      {/* Guided Breathing & Meditation Timer Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Guided Breathing */}
        <div className="lg:col-span-7 bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#15221B]">Guided Breathing Exercise</h3>
              <p className="text-xs text-[#4B5E53] mt-0.5">{activePattern.summary}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {BREATHING_PATTERNS.map((pattern) => (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => selectPattern(pattern.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    patternId === pattern.id
                      ? 'bg-[#246A4B] text-white border-[#246A4B]'
                      : 'bg-[#F7F9F7] text-[#4B5E53] border-[#DDE6DF] hover:bg-[#EDF3EE]'
                  }`}
                >
                  {pattern.name}
                </button>
              ))}
            </div>
          </div>

          {/* Animated Breathing Circle */}
          <div className="py-6 flex flex-col items-center justify-center gap-6">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div
                style={{
                  transform: `scale(${isBreathing ? currentPhase.scale : 1})`,
                  transitionDuration: `${currentPhase.seconds}s`,
                }}
                className="w-36 h-36 rounded-full bg-[#E3EFE8] border border-[#B9D7C5] flex flex-col items-center justify-center transition-transform ease-in-out"
              >
                <span className="text-sm font-semibold text-[#15221B]">
                  {isBreathing ? currentPhase.label : 'Ready'}
                </span>
                <span className="mt-1 text-2xl font-semibold font-mono-tabular text-[#246A4B]">
                  {phaseSecondsLeft}s
                </span>
              </div>
            </div>

            <div className="text-xs text-[#4B5E53] font-mono-tabular">
              Completed cycles: <span className="font-semibold text-[#15221B]">{cyclesCompleted}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-[#DDE6DF]">
            <button
              type="button"
              onClick={() => setIsBreathing((b) => !b)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#246A4B] text-white text-sm font-medium hover:bg-[#1C543B] transition-colors cursor-pointer"
            >
              {isBreathing ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Start Breathing
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => selectPattern(patternId)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDE6DF] bg-[#F7F9F7] text-sm font-medium text-[#4B5E53] hover:text-[#15221B] hover:bg-[#EDF3EE] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Meditation Timer */}
        <div className="lg:col-span-5 bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#15221B]">Meditation Timer</h3>
              <p className="text-xs text-[#4B5E53] mt-0.5">
                Choose a quiet pause duration before returning to coursework.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[3, 5, 10, 15].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => selectDuration(mins)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium font-mono-tabular border transition-colors cursor-pointer ${
                    selectedMinutes === mins
                      ? 'bg-[#246A4B] text-white border-[#246A4B]'
                      : 'bg-[#F7F9F7] text-[#4B5E53] border-[#DDE6DF] hover:bg-[#EDF3EE]'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* Progress Ring */}
          <div className="py-4 flex flex-col items-center justify-center gap-3">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#EDF3EE"
                  strokeWidth="8"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#246A4B"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute text-2xl font-semibold font-mono-tabular text-[#15221B]">
                {formattedMin}:{formattedSec}
              </span>
            </div>

            {timerCompleted && (
              <p role="status" className="text-xs font-medium text-[#1E7A4C]">
                Session complete. Take one unhurried breath before moving on.
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-3 pt-2 border-t border-[#DDE6DF]">
            <button
              type="button"
              onClick={() => {
                if (secondsRemaining === 0) {
                  setSecondsRemaining(selectedMinutes * 60);
                  setTimerCompleted(false);
                }
                setIsTimerRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#246A4B] text-white text-sm font-medium hover:bg-[#1C543B] transition-colors cursor-pointer"
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  {secondsRemaining === 0 ? 'Restart' : 'Start Timer'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDE6DF] bg-[#F7F9F7] text-sm font-medium text-[#4B5E53] hover:text-[#15221B] hover:bg-[#EDF3EE] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Relaxation & Grounding Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 5-4-3-2-1 Sensory Grounding */}
        <div className="lg:col-span-6 bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#15221B]">
                5-4-3-2-1 Sensory Grounding
              </h3>
              <p className="text-xs text-[#4B5E53] mt-0.5">
                Check off each step slowly to bring attention back to the present room.
              </p>
            </div>
            {checkedGrounding.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedGrounding([])}
                className="text-xs font-medium text-[#246A4B] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <ul className="divide-y divide-[#DDE6DF]">
            {GROUNDING_STEPS.map((step) => {
              const done = checkedGrounding.includes(step.count);
              return (
                <li key={step.count} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => toggleGrounding(step.count)}
                    className="w-full text-left flex items-start gap-3 group cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#246A4B] border-[#246A4B] text-white'
                          : 'border-[#DDE6DF] bg-[#F7F9F7] group-hover:border-[#246A4B]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span
                      className={`text-sm leading-relaxed ${
                        done ? 'line-through text-[#687B70]' : 'text-[#15221B]'
                      }`}
                    >
                      <strong className="font-mono-tabular mr-1.5">{step.count}.</strong>
                      {step.prompt}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Progressive Muscle Relaxation */}
        <div className="lg:col-span-6 bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-[#15221B]">
              Desk-Friendly Muscle Release
            </h3>
            <p className="text-xs text-[#4B5E53] mt-0.5">
              Release physical tension from prolonged laptop study in 4 gentle steps.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#F7F9F7] border border-[#DDE6DF] space-y-2">
            <p className="text-xs font-mono-tabular text-[#687B70]">
              Step {pmrStep + 1} of {PMR_STEPS.length}
            </p>
            <h4 className="text-base font-semibold text-[#15221B]">
              {PMR_STEPS[pmrStep].area}
            </h4>
            <p className="text-sm text-[#4B5E53] leading-relaxed">
              {PMR_STEPS[pmrStep].instruction}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setPmrStep((prev) => (prev - 1 + PMR_STEPS.length) % PMR_STEPS.length)
              }
              className="px-4 py-2 rounded-lg border border-[#DDE6DF] text-xs font-medium text-[#4B5E53] hover:text-[#15221B] hover:bg-[#F7F9F7] cursor-pointer"
            >
              Previous Step
            </button>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {PMR_STEPS.map((s, idx) => (
                <span
                  key={s.area}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === pmrStep ? 'w-5 bg-[#246A4B]' : 'w-1.5 bg-[#DDE6DF]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPmrStep((prev) => (prev + 1) % PMR_STEPS.length)}
              className="px-4 py-2 rounded-lg bg-[#246A4B] text-white text-xs font-medium hover:bg-[#1C543B] cursor-pointer"
            >
              Next Step
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
