import { useState } from 'react';
import { ArrowRight, Briefcase, Compass, TrendingUp } from 'lucide-react';
import { CAREER_TIERS } from '../data/careerData';
import { JobListing, TierId } from '../types/portal';

interface CareerTierExplorerProps {
  jobs: JobListing[];
  onExploreTierJobs: (tierId: TierId) => void;
}

const EXAMPLE_LADDERS = [
  {
    track: 'Security & Facility Track',
    steps: [
      { role: 'Campus Night Watchman', tier: 'Tier 01', pay: '₹15.5k/mo' },
      { role: 'Hostel Facility Coordinator', tier: 'Tier 03', pay: '₹26k/mo' },
      { role: 'City Hub Operations Manager', tier: 'Tier 04', pay: '₹58k+/mo' },
    ],
  },
  {
    track: 'Driving & Fleet Track',
    steps: [
      { role: 'Campus Parcel Rider', tier: 'Tier 02', pay: '₹18k/mo' },
      { role: 'Fleet Dispatch Coordinator', tier: 'Tier 03', pay: '₹28k/mo' },
      { role: 'Regional Fleet & Area Manager', tier: 'Tier 04', pay: '₹72k+/mo' },
    ],
  },
  {
    track: 'Warehouse & Retail Track',
    steps: [
      { role: 'Warehouse Packer / Store Staff', tier: 'Tier 01–02', pay: '₹15k/mo' },
      { role: 'Night Warehouse Supervisor', tier: 'Tier 03', pay: '₹30k/mo' },
      { role: 'Distribution Warehouse Manager', tier: 'Tier 04', pay: '₹65k+/mo' },
    ],
  },
];

export function CareerTierExplorer({ jobs, onExploreTierJobs }: CareerTierExplorerProps) {
  const [selectedTierId, setSelectedTierId] = useState<TierId>('tier-1');

  const activeTier = CAREER_TIERS.find((t) => t.id === selectedTierId) ?? CAREER_TIERS[0];
  const activeTierJobs = jobs.filter((j) => j.tierId === activeTier.id);

  return (
    <div className="space-y-8">
      {/* Intro section */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-medium text-blue-700">
          4-Tier Employment Ladder · Transparent Progression
        </p>
        <h1 className="headline-balance text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Compare every job tier—from Watchman &amp; Driver to Operations Manager
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          Students often only see corporate internships or unorganized classifieds. Select any
          career tier below to compare real pay ranges, entry qualifications, daily duties, and
          how frontline work grows into supervisory and management roles.
        </p>
      </section>

      {/* Interactive 4-Tier Selector Grid */}
      <section aria-label="Career tier selector" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CAREER_TIERS.map((tier) => {
          const isSelected = tier.id === selectedTierId;
          const count = jobs.filter((j) => j.tierId === tier.id).length;

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl p-5 border transition-colors flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={isSelected ? 'text-blue-300 font-medium' : 'text-blue-700 font-medium'}>
                    Tier {tier.tierNumber}
                  </span>
                  <span className={`tabular-nums-mono ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {count} open roles
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold leading-snug">{tier.name}</h2>
                <p className={`mt-1.5 text-xs leading-relaxed ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                  {tier.exampleRoles.join(' · ')}
                </p>
              </div>

              <div className={`pt-3 border-t text-xs tabular-nums-mono font-semibold ${isSelected ? 'border-slate-700 text-white' : 'border-slate-100 text-slate-800'}`}>
                {tier.typicalPayBand}
              </div>
            </button>
          );
        })}
      </section>

      {/* Focused Active Tier Breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Tier {activeTier.tierNumber} Breakdown · {activeTier.shortLabel}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{activeTier.name}</h2>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">{activeTier.tagline}</p>
          </div>
          <button
            type="button"
            onClick={() => onExploreTierJobs(activeTier.id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Browse {activeTierJobs.length} Tier {activeTier.tierNumber} Jobs</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">Typical Monthly Pay</p>
            <p className="text-base font-semibold text-slate-900 tabular-nums-mono">
              {activeTier.typicalPayBand}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{activeTier.schedulePattern}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">Minimum Entry Requirement</p>
            <p className="text-base font-semibold text-slate-900">{activeTier.entryQualification}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{activeTier.idealFor}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">Where It Leads Next</p>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              {activeTier.nextStepSummary}
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>Daily Reality in This Tier</span>
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{activeTier.dailyReality}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>Live Roles Currently Open</span>
            </h3>
            <div className="mt-2 space-y-2">
              {activeTierJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-3 text-sm py-1.5 border-b border-slate-100 last:border-b-0"
                >
                  <span className="font-medium text-slate-800 truncate">{job.title}</span>
                  <span className="text-xs text-slate-600 tabular-nums-mono shrink-0">
                    {job.payDisplay}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Upward Career Progression Ladders */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">
            Real Growth Pathways: Entry Shift to Management
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {EXAMPLE_LADDERS.map((ladder) => (
            <div
              key={ladder.track}
              className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 space-y-4"
            >
              <h3 className="text-sm font-semibold text-slate-900">{ladder.track}</h3>
              <ol className="space-y-3">
                {ladder.steps.map((step, idx) => (
                  <li key={step.role} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">
                        Step 0{idx + 1} · {step.tier}
                      </p>
                      <p className="font-medium text-slate-900">{step.role}</p>
                    </div>
                    <span className="text-xs font-semibold text-blue-700 tabular-nums-mono shrink-0 pt-0.5">
                      {step.pay}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Full Comparison Matrix Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">All-Tier Side-by-Side Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Tier</th>
                <th className="py-3 px-5">Common Job Titles</th>
                <th className="py-3 px-5">Entry Requirement</th>
                <th className="py-3 px-5">Shift Style</th>
                <th className="py-3 px-5 text-right">Monthly Pay Band</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {CAREER_TIERS.map((tier) => (
                <tr key={tier.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                    {tier.tierNumber}. {tier.shortLabel}
                  </td>
                  <td className="py-3.5 px-5 text-slate-700">{tier.exampleRoles.join(', ')}</td>
                  <td className="py-3.5 px-5 text-slate-600">{tier.entryQualification}</td>
                  <td className="py-3.5 px-5 text-slate-600">{tier.schedulePattern}</td>
                  <td className="py-3.5 px-5 text-right font-semibold text-slate-900 tabular-nums-mono whitespace-nowrap">
                    {tier.typicalPayBand}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
