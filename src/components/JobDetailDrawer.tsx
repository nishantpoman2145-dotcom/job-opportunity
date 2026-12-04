import { FormEvent, useEffect, useState } from 'react';
import { AdvancedMarker, Map as GoogleMap, Pin } from '@vis.gl/react-google-maps';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  MapPin,
  X,
} from 'lucide-react';
import { TIER_MAP } from '../data/careerData';
import { JobListing, StudentApplication } from '../types/portal';

interface JobDetailDrawerProps {
  job: JobListing | null;
  hasMapsKey: boolean;
  isSaved: boolean;
  existingApplication?: StudentApplication;
  onClose: () => void;
  onToggleSave: (jobId: string) => void;
  onSubmitApplication: (application: Omit<StudentApplication, 'id' | 'submittedAt'>) => void;
}

export function JobDetailDrawer({
  job,
  hasMapsKey,
  isSaved,
  existingApplication,
  onClose,
  onToggleSave,
  onSubmitApplication,
}: JobDetailDrawerProps) {
  const [applicantName, setApplicantName] = useState('');
  const [contact, setContact] = useState('');
  const [collegeOrArea, setCollegeOrArea] = useState('');
  const [preferredShift, setPreferredShift] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!job) return;
    setPreferredShift(job.shiftType);
    setErrorMsg('');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [job, onClose]);

  if (!job) return null;

  const tier = TIER_MAP[job.tierId];
  const targetTier = TIER_MAP[job.growthTargetTier];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!job) return;
    if (applicantName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (contact.trim().length < 5) {
      setErrorMsg('Please enter a valid phone number or email address.');
      return;
    }
    if (collegeOrArea.trim().length < 2) {
      setErrorMsg('Please enter your college name or residential area.');
      return;
    }

    onSubmitApplication({
      jobId: job.id,
      jobTitle: job.title,
      employer: job.employer,
      applicantName: applicantName.trim(),
      contact: contact.trim(),
      collegeOrArea: collegeOrArea.trim(),
      preferredShift: preferredShift || job.shiftType,
      note: note.trim(),
    });

    setApplicantName('');
    setContact('');
    setCollegeOrArea('');
    setNote('');
    setErrorMsg('');
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white h-full overflow-y-auto border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          {/* Top bar */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-blue-700">
                Tier {tier.tierNumber} · {tier.name} · {job.postedLabel}
              </p>
              <h2
                id="job-drawer-title"
                className="mt-1.5 text-2xl font-bold text-slate-900 leading-tight"
              >
                {job.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {job.employer} · {job.location}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(job.id)}
                aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                className={`p-2 rounded-lg border transition-colors ${
                  isSaved
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close job details"
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Key facts grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-1">
            <div>
              <p className="text-xs text-slate-500">Monthly / Shift Pay</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums-mono">
                {job.payDisplay}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Shift &amp; Weekly Hours</p>
              <p className="mt-1 text-sm font-medium text-slate-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="tabular-nums-mono">
                  {job.shiftType} · {job.hoursPerWeek}
                </span>
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-500">Student Flexibility</p>
              <p
                className={`mt-1 text-sm font-medium ${
                  job.studentFriendly ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {job.studentFriendly ? 'Flexible for Students' : 'Fixed Roster Shift'}
              </p>
            </div>
          </div>

          {/* Role Overview */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">Role Overview</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{job.summary}</p>
          </div>

          {/* Pinned Google Map Location (if provided by employer/house) */}
          {job.coordinates && (
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Pinned Workplace Location ({job.workplaceType === 'household' ? 'Small House' : 'Company'})
                </h3>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${job.coordinates.lat},${job.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              {hasMapsKey && (
                <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <GoogleMap
                    center={job.coordinates}
                    zoom={15}
                    mapId="DEMO_MAP_ID"
                    disableDefaultUI={true}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    className="w-full h-full"
                  >
                    <AdvancedMarker position={job.coordinates} title={job.employer}>
                      <Pin
                        background={job.workplaceType === 'household' ? '#059669' : '#2563eb'}
                        borderColor={job.workplaceType === 'household' ? '#065f46' : '#1e40af'}
                        glyphColor="#ffffff"
                      />
                    </AdvancedMarker>
                  </GoogleMap>
                </div>
              )}
            </div>
          )}

          {/* Daily Duties */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">What You Will Do Daily</h3>
            <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
              {job.dailyDuties.map((duty) => (
                <li key={duty} className="leading-relaxed">
                  {duty}
                </li>
              ))}
            </ul>
          </div>

          {/* Requirements & Documents */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">Eligibility</h3>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                {job.requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <span>Documents Needed</span>
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                {job.documentsNeeded.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Career Progression */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Career Growth Path</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {job.title} → {job.growthNextRole} (Tier {targetTier.tierNumber})
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
          </div>

          {/* Quick Application Form */}
          <div className="pt-5 border-t border-slate-200">
            {existingApplication ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Application Submitted</span>
                </div>
                <p className="text-sm text-emerald-900">
                  Applied as <strong>{existingApplication.applicantName}</strong> ({existingApplication.contact}) for{' '}
                  <strong>{existingApplication.preferredShift}</strong>.
                </p>
                <p className="text-xs text-emerald-700 tabular-nums-mono">
                  Submitted {existingApplication.submittedAt} · Tracked in your Saved drawer
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Quick Student Application
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    No lengthy resume upload needed—submit basic contact details directly.
                  </p>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                  >
                    {errorMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="apply-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="apply-name"
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Aarav Kulkarni"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-contact"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Phone or Email
                    </label>
                    <input
                      id="apply-contact"
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. 9876543210 or email"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="apply-college"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      College or Area
                    </label>
                    <input
                      id="apply-college"
                      type="text"
                      value={collegeOrArea}
                      onChange={(e) => setCollegeOrArea(e.target.value)}
                      placeholder="e.g. SY BCom · Kothrud"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-shift"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Preferred Shift
                    </label>
                    <select
                      id="apply-shift"
                      value={preferredShift}
                      onChange={(e) => setPreferredShift(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="Flexible Student">Flexible Student</option>
                      <option value="Day Shift">Day Shift</option>
                      <option value="Night Shift">Night Shift</option>
                      <option value="Full-Time">Full-Time</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apply-note"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Quick Note (Optional)
                  </label>
                  <textarea
                    id="apply-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Mention license, college hours, or prior part-time experience..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
