import { Printer, RotateCcw } from 'lucide-react';
import { CAREER_TIERS, DEFAULT_PLAN_DRAFT } from '../data/careerData';
import { HackathonPlanDraft } from '../types/portal';

interface Round1PlanPdfStudioProps {
  draft: HackathonPlanDraft;
  onChangeDraft: (draft: HackathonPlanDraft) => void;
}

export function Round1PlanPdfStudio({ draft, onChangeDraft }: Round1PlanPdfStudioProps) {
  function updateField<K extends keyof HackathonPlanDraft>(key: K, value: HackathonPlanDraft[K]) {
    onChangeDraft({
      ...draft,
      [key]: value,
    });
  }

  function handleExportPdf() {
    window.print();
  }

  return (
    <div className="space-y-6">
      {/* Studio Action Header (Hidden in Print) */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-700">
            Hackathon Round 1 Submission Ready · Vector A4 Layout
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Round 1 Project Plan PDF Studio
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Customize your team details and proposal sections on the left, review the live A4
            project plan on the right, and click <strong>Download / Print PDF</strong> (choose{' '}
            <em>Save as PDF</em> in the print dialog).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeDraft(DEFAULT_PLAN_DRAFT)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Template</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Download / Print PDF</span>
          </button>
        </div>
      </section>

      {/* Split Editor + Live A4 Document Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Editor Panel (Hidden when printing) */}
        <aside className="no-print lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Edit Team &amp; Proposal Details
          </h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="plan-hackathon" className="block text-xs font-medium text-slate-700 mb-1">
                Hackathon Name
              </label>
              <input
                id="plan-hackathon"
                type="text"
                value={draft.hackathonName}
                onChange={(e) => updateField('hackathonName', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="plan-team" className="block text-xs font-medium text-slate-700 mb-1">
                  Team Name
                </label>
                <input
                  id="plan-team"
                  type="text"
                  value={draft.teamName}
                  onChange={(e) => updateField('teamName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label htmlFor="plan-leader" className="block text-xs font-medium text-slate-700 mb-1">
                  Team Leader Name
                </label>
                <input
                  id="plan-leader"
                  type="text"
                  value={draft.leaderName}
                  onChange={(e) => updateField('leaderName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="plan-college" className="block text-xs font-medium text-slate-700 mb-1">
                  College / Institute
                </label>
                <input
                  id="plan-college"
                  type="text"
                  value={draft.collegeName}
                  onChange={(e) => updateField('collegeName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label htmlFor="plan-track" className="block text-xs font-medium text-slate-700 mb-1">
                  Track / Theme
                </label>
                <input
                  id="plan-track"
                  type="text"
                  value={draft.trackName}
                  onChange={(e) => updateField('trackName', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="plan-members" className="block text-xs font-medium text-slate-700 mb-1">
                Team Members &amp; Roles
              </label>
              <input
                id="plan-members"
                type="text"
                value={draft.teamMembers}
                onChange={(e) => updateField('teamMembers', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="plan-title" className="block text-xs font-medium text-slate-700 mb-1">
                Project Title
              </label>
              <input
                id="plan-title"
                type="text"
                value={draft.projectTitle}
                onChange={(e) => updateField('projectTitle', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="plan-problem" className="block text-xs font-medium text-slate-700 mb-1">
                Problem Statement
              </label>
              <textarea
                id="plan-problem"
                rows={4}
                value={draft.problemStatement}
                onChange={(e) => updateField('problemStatement', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="plan-solution" className="block text-xs font-medium text-slate-700 mb-1">
                Proposed Solution
              </label>
              <textarea
                id="plan-solution"
                rows={4}
                value={draft.proposedSolution}
                onChange={(e) => updateField('proposedSolution', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="plan-users" className="block text-xs font-medium text-slate-700 mb-1">
                Target Beneficiaries
              </label>
              <textarea
                id="plan-users"
                rows={3}
                value={draft.targetUsers}
                onChange={(e) => updateField('targetUsers', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="plan-future" className="block text-xs font-medium text-slate-700 mb-1">
                Phase 2 &amp; Future Scope
              </label>
              <textarea
                id="plan-future"
                rows={3}
                value={draft.futureScope}
                onChange={(e) => updateField('futureScope', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
              />
            </div>
          </div>
        </aside>

        {/* Right Live A4 Printable Proposal Sheet */}
        <article className="lg:col-span-7 print-only-sheet bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6 text-slate-900">
          {/* Document Header */}
          <header className="pb-5 border-b-2 border-slate-900 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-blue-700">
              <span>{draft.hackathonName}</span>
              <span className="tabular-nums-mono text-slate-500">{draft.submissionDate}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
              {draft.projectTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{draft.tagline}</p>

            {/* Clean metadata grid */}
            <div className="pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-slate-200">
              <div>
                <span className="text-slate-500 block">Team Name</span>
                <span className="font-semibold text-slate-900">{draft.teamName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Team Lead</span>
                <span className="font-semibold text-slate-900">{draft.leaderName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Track</span>
                <span className="font-semibold text-slate-900">{draft.trackName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Institute</span>
                <span className="font-semibold text-slate-900">{draft.collegeName}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Team Roles: <span className="text-slate-800 font-medium">{draft.teamMembers}</span>
            </p>
          </header>

          {/* 01. Problem Statement */}
          <section className="print-avoid-break space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              01. Problem Statement
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{draft.problemStatement}</p>
          </section>

          {/* 02. Proposed Solution */}
          <section className="print-avoid-break space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              02. Proposed Solution &amp; Innovation
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{draft.proposedSolution}</p>
          </section>

          {/* 03. 4-Tier Spectrum Table */}
          <section className="print-avoid-break space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              03. All-Inclusive 4-Tier Job Architecture
            </h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <th className="py-2 px-3">Tier</th>
                    <th className="py-2 px-3">Sample Roles</th>
                    <th className="py-2 px-3">Qualification</th>
                    <th className="py-2 px-3 text-right">Pay Band</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CAREER_TIERS.map((tier) => (
                    <tr key={tier.id}>
                      <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {tier.tierNumber}. {tier.shortLabel}
                      </td>
                      <td className="py-2 px-3 text-slate-700">{tier.exampleRoles.join(', ')}</td>
                      <td className="py-2 px-3 text-slate-600">{tier.entryQualification}</td>
                      <td className="py-2 px-3 text-right font-medium text-slate-900 tabular-nums-mono whitespace-nowrap">
                        {tier.typicalPayBand}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 04. Key Modules & System Flow */}
          <section className="print-avoid-break space-y-2">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              04. Core Product Modules &amp; Architecture
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="font-semibold text-slate-900">1. Multi-Tier Job Board &amp; Quick Apply</p>
                <p className="mt-1 leading-relaxed">
                  Real-time search, shift filtering (flexible student, night, day, full-time), pay
                  transparency, and one-form quick applications.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="font-semibold text-slate-900">2. Career Tier Ladder Explorer</p>
                <p className="mt-1 leading-relaxed">
                  Side-by-side comparison showing how watchman, worker, and driver roles advance into
                  supervisor and manager careers.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="font-semibold text-slate-900">3. Smart Student Job Matcher Quiz</p>
                <p className="mt-1 leading-relaxed">
                  4-step eligibility &amp; preference matcher scoring roles by shift fit, driving
                  license/education, and income goals.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="font-semibold text-slate-900">4. Google Maps House &amp; Company Pinning</p>
                <p className="mt-1 leading-relaxed">
                  Companies and small households can search addresses or click Google Maps to pin
                  exact worker locations, built on React, TypeScript, Tailwind CSS, and Vite.
                </p>
              </div>
            </div>
          </section>

          {/* 05. Target Audience & Future Scope */}
          <section className="print-avoid-break grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                05. Target Beneficiaries
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{draft.targetUsers}</p>
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                06. Phase 2 Future Roadmap
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{draft.futureScope}</p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
