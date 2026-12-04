import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { CAREER_TIERS, HERO_SPECTRUM_IMAGE, TIER_MAP } from '../data/careerData';
import { JobListing, NavSection, ShiftType, TierId } from '../types/portal';

interface JobBoardProps {
  jobs: JobListing[];
  selectedTierFilter: TierId | 'all';
  onChangeTierFilter: (tier: TierId | 'all') => void;
  savedJobIds: string[];
  appliedJobIds: string[];
  onToggleSaveJob: (jobId: string) => void;
  onSelectJob: (job: JobListing) => void;
  onNavigate: (section: NavSection) => void;
}

type SortOption = 'tier-asc' | 'pay-desc' | 'pay-asc';

type ProfessionChoice =
  | 'all'
  | 'watchman'
  | 'worker'
  | 'driver'
  | 'retail-desk'
  | 'supervisor-tech'
  | 'manager';

type TimeChoice = 'all' | 'part-time-25' | 'mid-36' | 'day' | 'night' | 'full-time';

interface ManageChoiceState {
  minSalary: number;
  profession: ProfessionChoice;
  timePreference: TimeChoice;
}

const CHOICE_STORAGE_KEY = 'stepup_manage_choice_v1';

const DEFAULT_CHOICE: ManageChoiceState = {
  minSalary: 0,
  profession: 'all',
  timePreference: 'all',
};

function extractWeeklyHours(hoursText: string): number {
  const matches = hoursText.match(/\d+/g);
  if (!matches || matches.length === 0) return 40;
  const nums = matches.map(Number).filter((n) => !Number.isNaN(n));
  return nums.length > 0 ? Math.max(...nums) : 40;
}

function matchesProfessionChoice(job: JobListing, profession: ProfessionChoice): boolean {
  if (profession === 'all') return true;
  const text = `${job.title} ${job.categoryLabel} ${job.summary}`.toLowerCase();

  switch (profession) {
    case 'watchman':
      return text.includes('watchman') || text.includes('security') || text.includes('guard');
    case 'worker':
      return (
        text.includes('worker') ||
        text.includes('packer') ||
        text.includes('picker') ||
        text.includes('helper') ||
        text.includes('ground') ||
        text.includes('fulfillment')
      );
    case 'driver':
      return (
        text.includes('driver') ||
        text.includes('rider') ||
        text.includes('delivery') ||
        text.includes('shuttle') ||
        text.includes('fleet')
      );
    case 'retail-desk':
      return (
        text.includes('retail') ||
        text.includes('billing') ||
        text.includes('helpdesk') ||
        text.includes('office') ||
        text.includes('front-desk')
      );
    case 'supervisor-tech':
      return (
        text.includes('supervisor') ||
        text.includes('coordinator') ||
        text.includes('technician')
      );
    case 'manager':
      return text.includes('manager') || job.tierId === 'tier-4';
    default:
      return true;
  }
}

function matchesTimeChoice(job: JobListing, timePref: TimeChoice): boolean {
  if (timePref === 'all') return true;
  const maxHours = extractWeeklyHours(job.hoursPerWeek);

  switch (timePref) {
    case 'part-time-25':
      return maxHours <= 28 || job.shiftType === 'Flexible Student';
    case 'mid-36':
      return maxHours <= 36;
    case 'day':
      return job.shiftType === 'Day Shift' || job.shiftType === 'Flexible Student';
    case 'night':
      return job.shiftType === 'Night Shift';
    case 'full-time':
      return job.shiftType === 'Full-Time' || maxHours >= 40;
    default:
      return true;
  }
}

export function JobBoard({
  jobs,
  selectedTierFilter,
  onChangeTierFilter,
  savedJobIds,
  appliedJobIds,
  onToggleSaveJob,
  onSelectJob,
  onNavigate,
}: JobBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<ShiftType | 'all'>('all');
  const [studentOnly, setStudentOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('tier-asc');
  const [heroImageError, setHeroImageError] = useState(false);

  const [choice, setChoice] = useState<ManageChoiceState>(() => {
    try {
      const raw = window.localStorage.getItem(CHOICE_STORAGE_KEY);
      if (!raw) return DEFAULT_CHOICE;
      return { ...DEFAULT_CHOICE, ...(JSON.parse(raw) as Partial<ManageChoiceState>) };
    } catch {
      return DEFAULT_CHOICE;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHOICE_STORAGE_KEY, JSON.stringify(choice));
    } catch {
      // Ignore storage errors
    }
  }, [choice]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = jobs.filter((job) => {
      if (selectedTierFilter !== 'all' && job.tierId !== selectedTierFilter) {
        return false;
      }
      if (shiftFilter !== 'all' && job.shiftType !== shiftFilter) {
        return false;
      }
      if (studentOnly && !job.studentFriendly) {
        return false;
      }
      if (choice.minSalary > 0 && job.payMaxMonthly < choice.minSalary) {
        return false;
      }
      if (!matchesProfessionChoice(job, choice.profession)) {
        return false;
      }
      if (!matchesTimeChoice(job, choice.timePreference)) {
        return false;
      }
      if (q.length > 0) {
        const haystack = [
          job.title,
          job.categoryLabel,
          job.employer,
          job.location,
          job.summary,
          job.growthNextRole,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'pay-desc') {
        return b.payMaxMonthly - a.payMaxMonthly;
      }
      if (sortBy === 'pay-asc') {
        return a.payMinMonthly - b.payMinMonthly;
      }
      return a.tierId.localeCompare(b.tierId);
    });
  }, [jobs, searchQuery, selectedTierFilter, shiftFilter, studentOnly, sortBy, choice]);

  const tierCounts = useMemo(() => {
    return {
      total: jobs.length,
      tier1: jobs.filter((j) => j.tierId === 'tier-1').length,
      tier2: jobs.filter((j) => j.tierId === 'tier-2').length,
      tier34: jobs.filter((j) => j.tierId === 'tier-3' || j.tierId === 'tier-4').length,
    };
  }, [jobs]);

  const hasChoiceFilters =
    choice.minSalary > 0 || choice.profession !== 'all' || choice.timePreference !== 'all';

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedTierFilter !== 'all' ||
    shiftFilter !== 'all' ||
    studentOnly ||
    hasChoiceFilters;

  function resetAllFilters() {
    setSearchQuery('');
    onChangeTierFilter('all');
    setShiftFilter('all');
    setStudentOnly(false);
    setSortBy('tier-asc');
    setChoice(DEFAULT_CHOICE);
  }

  return (
    <div className="space-y-8">
      {/* Hero 2-column split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-blue-700 tracking-wide">
                Student Employment Spectrum · All 4 Career Tiers
              </p>
              <h1 className="headline-balance text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Every real job in one place—from watchman and driver to operations manager
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                Explore transparent pay bands, flexible student shifts, and exact daily duties
                across frontline, driving, supervisory, and management openings—with a clear
                ladder showing where each role leads next.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('matcher')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Take Job Matcher Quiz</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tiers')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Compare 4 Career Tiers</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pdf')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Round 1 Plan PDF</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            {!heroImageError ? (
              <img
                src={HERO_SPECTRUM_IMAGE}
                alt="Security coordinator, delivery driver, and operations manager collaborating at a campus logistics hub"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageError(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
                <Briefcase className="w-10 h-10 text-slate-400 mb-3" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-700">
                  Watchman · Worker · Driver · Supervisor · Manager
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Transparent roles across every campus and city hub
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary KPI strip */}
      <section aria-label="Job catalog overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Live Openings</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums-mono">
            {tierCounts.total} Roles
          </p>
          <p className="mt-1 text-xs text-slate-600">Updated for student &amp; graduate access</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tier 01 · Watchman &amp; Worker</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums-mono">
            {tierCounts.tier1} Roles
          </p>
          <p className="mt-1 text-xs text-slate-600">₹12,500 – ₹18,000 / mo typical</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tier 02 · Driver &amp; Retail</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums-mono">
            {tierCounts.tier2} Roles
          </p>
          <p className="mt-1 text-xs text-slate-600">₹15,000 – ₹26,000 / mo typical</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tier 03–04 · Supervisor &amp; Manager</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums-mono">
            {tierCounts.tier34} Roles
          </p>
          <p className="mt-1 text-xs text-slate-600">₹22,000 – ₹95,000 / mo typical</p>
        </div>
      </section>

      {/* Manage Your Choice: Salary, Profession & Time */}
      <section
        aria-label="Manage your choice"
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">Manage Your Choice</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter openings directly by your target monthly salary, profession, and available work time.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-600 tabular-nums-mono">
              {filteredJobs.length} matching jobs
            </span>
            {hasChoiceFilters && (
              <button
                type="button"
                onClick={() => setChoice(DEFAULT_CHOICE)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Choices</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1. Salary */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="choice-salary-range"
                className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
              >
                <IndianRupee className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                <span>Salary (Minimum Monthly)</span>
              </label>
              <span className="text-xs font-semibold text-slate-900 tabular-nums-mono">
                {choice.minSalary === 0
                  ? 'Any Pay'
                  : `₹${choice.minSalary.toLocaleString('en-IN')}+ / mo`}
              </span>
            </div>

            <input
              id="choice-salary-range"
              type="range"
              min={0}
              max={65000}
              step={2500}
              value={choice.minSalary}
              onChange={(e) =>
                setChoice((prev) => ({ ...prev, minSalary: Number(e.target.value) }))
              }
              className="w-full accent-blue-600 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'Any', value: 0 },
                { label: '₹12k+', value: 12000 },
                { label: '₹20k+', value: 20000 },
                { label: '₹35k+', value: 35000 },
                { label: '₹55k+', value: 55000 },
              ].map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setChoice((prev) => ({ ...prev, minSalary: preset.value }))}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors tabular-nums-mono ${
                    choice.minSalary === preset.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Profession */}
          <div className="space-y-2">
            <label
              htmlFor="choice-profession"
              className="block text-xs font-semibold text-slate-700"
            >
              Profession
            </label>
            <select
              id="choice-profession"
              value={choice.profession}
              onChange={(e) =>
                setChoice((prev) => ({
                  ...prev,
                  profession: e.target.value as ProfessionChoice,
                }))
              }
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
            >
              <option value="all">All Professions (Watchman to Manager)</option>
              <option value="watchman">Watchman &amp; Gate Security</option>
              <option value="worker">Worker, Picker &amp; Ground Support</option>
              <option value="driver">Driver, Shuttle &amp; Delivery Rider</option>
              <option value="retail-desk">Retail Floor, Billing &amp; Office Desk</option>
              <option value="supervisor-tech">Supervisor, Coordinator &amp; Technician</option>
              <option value="manager">Assistant, Operations &amp; Area Manager</option>
            </select>
            <p className="text-xs text-slate-500">
              Includes both preloaded roles and company/house postings.
            </p>
          </div>

          {/* 3. Time */}
          <div className="space-y-2">
            <label
              htmlFor="choice-time"
              className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              <span>Work Time &amp; Hours</span>
            </label>
            <select
              id="choice-time"
              value={choice.timePreference}
              onChange={(e) =>
                setChoice((prev) => ({
                  ...prev,
                  timePreference: e.target.value as TimeChoice,
                }))
              }
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
            >
              <option value="all">Any Shift or Weekly Hours</option>
              <option value="part-time-25">Part-Time Student (Up to 28 hrs/wk)</option>
              <option value="mid-36">Mid-Length Schedule (Up to 36 hrs/wk)</option>
              <option value="day">Daytime &amp; Flexible Hours</option>
              <option value="night">Night Shift (Evening / Overnight)</option>
              <option value="full-time">Full-Time Roster (40+ hrs/wk)</option>
            </select>
            <p className="text-xs text-slate-500">
              Match roles around college lectures, nights, or full-day availability.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="Job search and filters"
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any role (e.g. Watchman, Driver, Worker, Supervisor, Manager, Pune)..."
              aria-label="Search jobs by title, category, employer, or location"
              className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <select
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value as ShiftType | 'all')}
                aria-label="Filter by shift type"
                className="px-3 py-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="all">All Shifts</option>
                <option value="Flexible Student">Flexible Student</option>
                <option value="Day Shift">Day Shift</option>
                <option value="Night Shift">Night Shift</option>
                <option value="Full-Time">Full-Time</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setStudentOnly((prev) => !prev)}
              aria-pressed={studentOnly}
              className={`px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                studentOnly
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Student-Flexible Only
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort jobs"
              className="px-3 py-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="tier-asc">Sort: Watchman to Manager (Tier 01–04)</option>
              <option value="pay-desc">Sort: Highest Monthly Pay</option>
              <option value="pay-asc">Sort: Entry Pay First</option>
            </select>
          </div>
        </div>

        {/* Tier segmented filter buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Career tier filter">
            <button
              type="button"
              onClick={() => onChangeTierFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedTierFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Tiers ({jobs.length})
            </button>
            {CAREER_TIERS.map((tier) => {
              const active = selectedTierFilter === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onChangeTierFilter(tier.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tier.tierNumber}. {tier.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="tabular-nums-mono">
              Showing {filteredJobs.length} of {jobs.length} openings
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Job Cards Grid */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-lg font-semibold text-slate-900">No openings match your current filters</p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing the search query or switching to All Tiers to view roles from Watchman and
            Driver up to Operations Manager.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Job openings"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filteredJobs.map((job) => {
            const tier = TIER_MAP[job.tierId];
            const isSaved = savedJobIds.includes(job.id);
            const isApplied = appliedJobIds.includes(job.id);

            return (
              <article
                key={job.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  {/* Unboxed metadata line per Zero-Pill Discipline */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      Tier {tier.tierNumber} ·{' '}
                      {job.workplaceType === 'household'
                        ? 'Small House'
                        : job.workplaceType === 'company'
                          ? 'Company'
                          : job.categoryLabel}{' '}
                      · {job.shiftType}
                    </span>
                    <span className="shrink-0 tabular-nums-mono">{job.postedLabel}</span>
                  </div>

                  {/* Primary Job Title */}
                  <h2 className="mt-2.5 text-lg font-semibold text-slate-900 leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectJob(job)}
                      className="text-left hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {job.title}
                    </button>
                  </h2>

                  <p className="mt-1 text-sm text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {job.employer} · {job.location}
                    </span>
                  </p>

                  {/* Pay & Hours strip separated by subtle hairline */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 tabular-nums-mono">
                      {job.payDisplay}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums-mono shrink-0">
                      {job.hoursPerWeek}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {job.summary}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 truncate">
                      Next step: <strong className="font-medium text-slate-800">{job.growthNextRole}</strong>
                    </span>
                    {job.studentFriendly && (
                      <span className="text-emerald-700 font-medium shrink-0 ml-2">
                        Student-Flexible
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectJob(job)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isApplied
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Applied · View</span>
                        </>
                      ) : (
                        <span>View &amp; Apply</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job.id)}
                      aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
                      aria-pressed={isSaved}
                      className={`p-2 rounded-lg border transition-colors shrink-0 ${
                        isSaved
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
