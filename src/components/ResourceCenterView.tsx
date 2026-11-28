import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import studentSupportImg from '../assets/images/mindcare_student_support_1795883267797.jpg';

type ResourceCategory = 'All' | 'Academic Stress' | 'Sleep & Rest' | 'Burnout' | 'Seeking Care';

interface WellnessGuide {
  id: string;
  title: string;
  category: Exclude<ResourceCategory, 'All'>;
  readTime: string;
  summary: string;
  keyTakeaways: string[];
}

const WELLNESS_GUIDES: WellnessGuide[] = [
  {
    id: 'exam-stress',
    title: 'Managing Exam & Deadline Pressure Without All-Nighters',
    category: 'Academic Stress',
    readTime: '4 min read',
    summary:
      'Break large exam syllabi into focused 25–40 minute blocks paired with real recovery breaks so stress stays manageable.',
    keyTakeaways: [
      'List your upcoming deadlines by date and pick just two non-negotiable study targets for today.',
      'Alternate 35 minutes of active recall with 5–10 minutes away from screens (water, sunlight, stretching).',
      'Notice catastrophic "all-or-nothing" thoughts and replace them with one concrete next step.',
    ],
  },
  {
    id: 'sleep-rhythm',
    title: 'Protecting Sleep Quality During Heavy Coursework Weeks',
    category: 'Sleep & Rest',
    readTime: '3 min read',
    summary:
      'Consistent wake times and a 30-minute screen-light taper protect memory consolidation and emotional steadiness.',
    keyTakeaways: [
      'Anchor your wake-up time within a 60-minute window even on weekends to avoid Monday fatigue.',
      'Keep caffeine at least 8 hours before bedtime and move late-night worries onto a "tomorrow list."',
      'Use 4-7-8 breathing or low-light reading for 15 minutes before trying to sleep.',
    ],
  },
  {
    id: 'burnout-signs',
    title: 'Recognizing Academic Burnout vs. Everyday Tiredness',
    category: 'Burnout',
    readTime: '4 min read',
    summary:
      'When exhaustion feels persistent even after a full night of rest, or cynicism toward classes grows, early pacing helps.',
    keyTakeaways: [
      'Watch for ongoing emotional numbness, dread before routine tasks, or persistent headaches and tension.',
      'Reach out early to professors or teaching assistants about realistic extension policies before falling behind.',
      'Schedule ungraded restorative time—walking with a friend, cooking, or quiet downtime—without guilt.',
    ],
  },
  {
    id: 'campus-care',
    title: 'How to Connect With Campus Guidance & Professional Care in Cebu',
    category: 'Seeking Care',
    readTime: '3 min read',
    summary:
      'Under the Philippine Mental Health Act (RA 11036), schools and universities maintain student guidance and wellness support alongside public and community clinics across Cebu.',
    keyTakeaways: [
      'Visit or email your university Guidance and Counseling Office (or Student Wellness Center) for confidential academic and emotional check-ins.',
      'For public psychiatric and psychological care in Cebu City, Vicente Sotto Memorial Medical Center (VSMMC) Behavioral Sciences provides outpatient consultations.',
      'Reach out to 24/7 free hotlines like Tawag Paglaum – Centro Bisaya (Cebu) or NCMH (1553) anytime you need someone to talk to after hours.',
    ],
  },
];

const CATEGORIES: ResourceCategory[] = [
  'All',
  'Academic Stress',
  'Sleep & Rest',
  'Burnout',
  'Seeking Care',
];

export default function ResourceCenterView() {
  const [imgFailed, setImgFailed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(WELLNESS_GUIDES[0].id);

  const visibleGuides =
    selectedCategory === 'All'
      ? WELLNESS_GUIDES
      : WELLNESS_GUIDES.filter((g) => g.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Header Feature Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DDE6DF] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3">
          <p className="text-xs font-medium text-[#4B5E53]">
            Resource Center · Cebu, Philippines · SDG Target 3.4 Mental Health &amp; Well-Being
          </p>
          <h2 className="text-2xl font-semibold text-[#15221B] text-balance">
            Evidence-informed student guides and trusted support pathways.
          </h2>
          <p className="text-sm text-[#4B5E53] leading-relaxed max-w-xl">
            Explore practical strategies for academic resilience alongside clear paths to human
            counseling and 24/7 crisis care whenever you or a friend need real-time help.
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-[#EDF3EE]">
          {!imgFailed ? (
            <img
              src={studentSupportImg}
              alt="Peaceful sunlit campus wellness reading lounge with wooden tables and green plants"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#E3EFE8] to-[#EDF3EE]">
              <BookOpen className="w-10 h-10 text-[#246A4B]" aria-hidden="true" />
            </div>
          )}
        </div>
      </section>

      {/* Emergency & Crisis Guidance */}
      <section
        aria-label="Safety and emergency support"
        className="bg-white border border-[#DDE6DF] rounded-2xl p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-start gap-3">
          <HeartPulse className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-semibold text-[#15221B]">
              Safety &amp; Emergency Support
            </h3>
            <p className="text-sm text-[#4B5E53] mt-0.5">
              If you or someone near you is in immediate danger, experiencing severe distress, or
              having thoughts of self-harm, contact a live support line right away.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#991B1B]">
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tawag Paglaum – Centro Bisaya (Cebu)</span>
            </div>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              24/7 Cebu &amp; Central Visayas crisis line (DOH-7 / VSMMC). Call{' '}
              <strong className="font-mono-tabular">0966-467-9626</strong>,{' '}
              <strong className="font-mono-tabular">0939-936-5433</strong>, or{' '}
              <strong className="font-mono-tabular">0927-654-1629</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F9F7] border border-[#DDE6DF] space-y-1.5">
            <p className="text-sm font-semibold text-[#15221B]">NCMH Crisis Hotline (Philippines)</p>
            <p className="text-xs text-[#4B5E53] leading-relaxed">
              24/7 nationwide support: Landline{' '}
              <strong className="font-mono-tabular text-[#15221B]">1553</strong>, Smart/TNT{' '}
              <strong className="font-mono-tabular text-[#15221B]">0919-057-1553</strong>, or
              Globe/TM{' '}
              <strong className="font-mono-tabular text-[#15221B]">0917-899-8727</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F9F7] border border-[#DDE6DF] space-y-1.5">
            <p className="text-sm font-semibold text-[#15221B]">
              911 Emergency &amp; Cebu Local Care
            </p>
            <p className="text-xs text-[#4B5E53] leading-relaxed">
              Dial <strong className="font-mono-tabular">911</strong> for immediate emergency
              response, contact your campus guidance office, or visit{' '}
              <a
                href="https://findahelpline.com/countries/ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#246A4B] underline hover:text-[#1C543B]"
              >
                findahelpline.com/ph
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Educational Guides */}
      <section className="bg-white border border-[#DDE6DF] rounded-2xl">
        <div className="p-6 border-b border-[#DDE6DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-[#15221B]">
              Student Mental Wellness Library
            </h3>
            <p className="text-xs text-[#4B5E53] mt-0.5">
              Practical, non-clinical psychoeducation for university life
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-[#246A4B] text-white'
                    : 'bg-[#F7F9F7] text-[#4B5E53] hover:bg-[#EDF3EE] hover:text-[#15221B]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#DDE6DF]">
          {visibleGuides.map((guide) => {
            const isOpen = expandedId === guide.id;
            return (
              <article key={guide.id} className="p-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : guide.id)}
                  className="w-full text-left flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#687B70]">
                      <span>{guide.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{guide.readTime}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#15221B]">{guide.title}</h4>
                    <p className="text-sm text-[#4B5E53]">{guide.summary}</p>
                  </div>
                  <span className="p-1.5 rounded-lg text-[#687B70] shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-[#DDE6DF]">
                    <p className="text-xs font-semibold text-[#15221B] mb-2">
                      Practical takeaways
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B5E53]">
                      {guide.keyTakeaways.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Professional Support & AI Disclaimer */}
      <section className="bg-[#EDF3EE] border border-[#DDE6DF] rounded-2xl p-6 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-[#246A4B] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1.5 text-sm text-[#15221B]">
          <h3 className="font-semibold">Scope of MindCare &amp; Professional Care Guidance</h3>
          <p className="text-xs sm:text-sm text-[#4B5E53] leading-relaxed">
            MindCare is a self-reflection and educational wellness tool designed to support UN
            Sustainable Development Goal 3. Neither the mood tracker nor the Gemini AI Wellness
            Companion provides medical diagnoses, clinical therapy, or treatment plans. If stress,
            anxiety, or low mood persists for two weeks or interferes with classes, sleep, or
            safety, please consult your campus counseling center or a licensed healthcare clinician.
          </p>
        </div>
      </section>
    </div>
  );
}
