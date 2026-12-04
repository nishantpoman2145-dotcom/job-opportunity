import { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Trash2, X } from 'lucide-react';
import { TIER_MAP } from '../data/careerData';
import { JobListing, StudentApplication } from '../types/portal';

interface SavedDrawerProps {
  isOpen: boolean;
  savedJobs: JobListing[];
  applications: StudentApplication[];
  onClose: () => void;
  onSelectJob: (job: JobListing) => void;
  onRemoveSaved: (jobId: string) => void;
}

export function SavedDrawer({
  isOpen,
  savedJobs,
  applications,
  onClose,
  onSelectJob,
  onRemoveSaved,
}: SavedDrawerProps) {
  const [activeTab, setActiveTab] = useState<'saved' | 'applied'>('saved');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full overflow-y-auto border-l border-slate-200 p-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 id="saved-drawer-title" className="text-lg font-bold text-slate-900">
            My Job Tracker
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job tracker"
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mt-4">
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Saved Jobs ({savedJobs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('applied')}
            className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'applied'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Applications ({applications.length})
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-3">
          {activeTab === 'saved' ? (
            savedJobs.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Bookmark className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-800">No saved openings yet</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Bookmark any watchman, driver, worker, or manager job card to compare them here.
                </p>
              </div>
            ) : (
              savedJobs.map((job) => {
                const tier = TIER_MAP[job.tierId];
                return (
                  <div
                    key={job.id}
                    className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        Tier {tier.tierNumber} · {job.shiftType}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectJob(job);
                        }}
                        className="mt-1 text-sm font-semibold text-slate-900 hover:text-blue-600 text-left block truncate max-w-full"
                      >
                        {job.title}
                      </button>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">{job.employer}</p>
                      <p className="text-xs font-medium text-slate-800 tabular-nums-mono mt-1.5">
                        {job.payDisplay}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveSaved(job.id)}
                      aria-label={`Remove ${job.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )
          ) : applications.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-800">No applications submitted yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Click any job card and submit the quick student form to track your applications.
              </p>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="border border-slate-200 rounded-xl p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-700">Submitted</span>
                  <span className="text-xs text-slate-400 tabular-nums-mono">{app.submittedAt}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{app.jobTitle}</p>
                <p className="text-xs text-slate-600">
                  {app.employer} · {app.preferredShift}
                </p>
                <p className="text-xs text-slate-500 pt-1">
                  Applicant: {app.applicantName} ({app.contact})
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
