import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { STUDENT_PLANNING_IMAGE, TIER_MAP, scoreJobMatches } from '../data/careerData';
import { JobListing, QuizAnswers } from '../types/portal';

interface JobMatcherQuizProps {
  jobs: JobListing[];
  answers: QuizAnswers;
  onChangeAnswers: (answers: QuizAnswers) => void;
  savedJobIds: string[];
  appliedJobIds: string[];
  onToggleSaveJob: (jobId: string) => void;
  onSelectJob: (job: JobListing) => void;
}

const STEPS = [
  {
    key: 'availability' as const,
    question: 'When can you comfortably work each week?',
    helper: 'We prioritize shifts that protect your class or study schedule.',
    options: [
      {
        value: 'part-time-day',
        title: 'Part-Time Daytime or Split Hours',
        desc: '20–30 hrs/week around morning or afternoon lectures',
      },
      {
        value: 'night-weekend',
        title: 'Night Shifts or Weekends',
        desc: 'Evening gate duties, night warehouse shifts, or Fri–Sun events',
      },
      {
        value: 'full-time',
        title: 'Full-Time Availability',
        desc: '40–50 hrs/week for maximum salary or management roles',
      },
    ],
  },
  {
    key: 'environment' as const,
    question: 'What kind of daily work environment suits you best?',
    helper: 'Every tier offers hands-on, transit, desk, or leadership options.',
    options: [
      {
        value: 'outdoor',
        title: 'Active Campus, Gate Security & Field Work',
        desc: 'Watchman, warehouse packing, event setup, or field technician',
      },
      {
        value: 'driving',
        title: 'Driving, Delivery & Transit Routes',
        desc: 'Two-wheeler parcel rider, campus shuttle, or light commercial van',
      },
      {
        value: 'desk',
        title: 'Retail Floor, Helpdesk & Dispatch Desk',
        desc: 'Billing counters, student office support, or route coordination',
      },
      {
        value: 'leadership',
        title: 'Team Supervision & Store/Hub Management',
        desc: 'Leading shift workers, managing rosters, and owning operations',
      },
    ],
  },
  {
    key: 'credential' as const,
    question: 'Which qualification or license do you currently hold?',
    helper: 'We only recommend jobs you are immediately eligible to apply for.',
    options: [
      {
        value: 'school',
        title: '10th / 12th Pass or Current College ID',
        desc: 'Ready for immediate entry roles with zero prior experience',
      },
      {
        value: 'license',
        title: 'Valid Two-Wheeler or LMV Driving License',
        desc: 'Unlocks higher-paying campus rider and commercial driver jobs',
      },
      {
        value: 'diploma',
        title: 'ITI, Diploma, or Final-Year Undergraduate',
        desc: 'Unlocks skilled technical, dispatch, and shift supervisor roles',
      },
      {
        value: 'degree',
        title: 'Bachelor’s or Master’s Degree',
        desc: 'Eligible for Assistant Manager, Operations, and Area Manager tracks',
      },
    ],
  },
  {
    key: 'goal' as const,
    question: 'What matters most to you in this job right now?',
    helper: 'We rank your top matches by speed of hiring and upward growth.',
    options: [
      {
        value: 'quick-income',
        title: 'Fast Onboarding & Immediate Monthly Pay',
        desc: 'Start earning quickly to cover tuition, hostel, or family needs',
      },
      {
        value: 'skill-building',
        title: 'Structured Experience & Steady Progression',
        desc: 'Build logistics, customer, or technical skills with clear promotions',
      },
      {
        value: 'management-track',
        title: 'Supervision & Long-Term Management Career',
        desc: 'Step into team leadership, budgeting, and multi-site operations',
      },
    ],
  },
];

export function JobMatcherQuiz({
  jobs,
  answers,
  onChangeAnswers,
  savedJobIds,
  appliedJobIds,
  onToggleSaveJob,
  onSelectJob,
}: JobMatcherQuizProps) {
  const isAlreadyComplete = Boolean(
    answers.availability && answers.environment && answers.credential && answers.goal
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [showResults, setShowResults] = useState(isAlreadyComplete);
  const [imgError, setImgError] = useState(false);

  const currentStep = STEPS[stepIndex];
  const currentValue = answers[currentStep.key];

  const results = useMemo(() => {
    if (!showResults) return [];
    return scoreJobMatches(jobs, answers);
  }, [jobs, answers, showResults]);

  function handleSelectOption(val: string) {
    onChangeAnswers({
      ...answers,
      [currentStep.key]: val,
    });
  }

  function handleNext() {
    if (!currentValue) return;
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      setShowResults(true);
    }
  }

  function handleRetake() {
    onChangeAnswers({
      availability: '',
      environment: '',
      credential: '',
      goal: '',
    });
    setStepIndex(0);
    setShowResults(false);
  }

  if (showResults) {
    return (
      <div className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">Personalized Student Job Matches</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Top {results.length} Recommended Openings for Your Profile
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Ranked transparently by shift compatibility, credential eligibility, and career goals.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetake}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Retake Quiz</span>
          </button>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {results.map(({ job, matchLabel, score, reasons }) => {
            const tier = TIER_MAP[job.tierId];
            const isSaved = savedJobIds.includes(job.id);
            const isApplied = appliedJobIds.includes(job.id);

            return (
              <article
                key={job.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      Tier {tier.tierNumber} · {job.shiftType} · {job.employer}
                    </span>
                    <span className="font-semibold text-blue-700 tabular-nums-mono shrink-0">
                      {matchLabel} · {score}%
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                    <p className="mt-1 text-sm font-semibold text-slate-800 tabular-nums-mono">
                      {job.payDisplay} · {job.hoursPerWeek}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                    {reasons.map((reason) => (
                      <li key={reason} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-colors ${
                      isApplied
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isApplied ? 'Applied · View Details' : 'View & Quick Apply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSaveJob(job.id)}
                    aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
                    className={`p-2 rounded-lg border transition-colors ${
                      isSaved
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left editorial panel */}
        <div className="lg:col-span-5 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
          <div className="p-6 sm:p-8 space-y-3">
            <p className="text-xs font-medium text-blue-700">Smart Student Job Matcher</p>
            <h1 className="headline-balance text-2xl font-bold text-slate-900">
              Find the right role in 60 seconds
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Whether you want a part-time hostel watchman shift, a delivery route, or a full-time
              management trainee track, answer 4 quick questions to see your best fits.
            </p>
          </div>

          <div className="relative h-56 lg:h-72 border-t border-slate-200 bg-slate-100">
            {!imgError ? (
              <img
                src={STUDENT_PLANNING_IMAGE}
                alt="Students comparing part-time work schedules and career pathways"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                <Compass className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-600">
                  Tailored across all 4 career tiers
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right interactive quiz panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Step progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700 tabular-nums-mono">
                  Question {stepIndex + 1} of {STEPS.length}
                </span>
                <span className="tabular-nums-mono">
                  {Math.round(((stepIndex + 1) / STEPS.length) * 100)}% complete
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-200"
                  style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">{currentStep.question}</h2>
              <p className="mt-1 text-sm text-slate-600">{currentStep.helper}</p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label={currentStep.question}>
              {currentStep.options.map((opt) => {
                const selected = currentValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectOption(opt.value)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      selected
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{opt.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!currentValue}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors"
            >
              <span>{stepIndex === STEPS.length - 1 ? 'Show My Job Matches' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
