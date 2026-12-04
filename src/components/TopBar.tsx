import { User } from 'firebase/auth';
import { Bookmark, LogIn, UserCheck } from 'lucide-react';
import { NavSection } from '../types/portal';

interface TopBarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  savedCount: number;
  appliedCount: number;
  onOpenSaved: () => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'jobs', label: 'Jobs' },
  { id: 'map', label: 'Post & Map' },
  { id: 'social', label: 'Social Media' },
  { id: 'profile', label: 'My Profile' },
  { id: 'tiers', label: 'Career Tiers' },
  { id: 'matcher', label: 'Job Matcher' },
  { id: 'pdf', label: 'Plan PDF' },
];

export function TopBar({
  activeSection,
  onNavigate,
  savedCount,
  appliedCount,
  onOpenSaved,
  user,
  authReady,
  onSignIn,
}: TopBarProps) {
  const totalTracked = savedCount + appliedCount;
  const firstName = user?.displayName?.split(' ')[0] || 'Account';

  return (
    <header className="no-print bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          StepUp
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account trigger & Saved CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          {authReady &&
            (user ? (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>{firstName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Sign in</span>
              </button>
            ))}

          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Saved ({totalTracked})</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
