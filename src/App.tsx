import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import { CareerTierExplorer } from './components/CareerTierExplorer';
import { JobBoard } from './components/JobBoard';
import { JobDetailDrawer } from './components/JobDetailDrawer';
import { JobMatcherQuiz } from './components/JobMatcherQuiz';
import { MyProfileView } from './components/MyProfileView';
import { PostAndMapView } from './components/PostAndMapView';
import { Round1PlanPdfStudio } from './components/Round1PlanPdfStudio';
import { SavedDrawer } from './components/SavedDrawer';
import { SocialMediaHub } from './components/SocialMediaHub';
import { TopBar } from './components/TopBar';
import { DEFAULT_PLAN_DRAFT, JOB_LISTINGS, SAMPLE_SOCIAL_POSTS } from './data/careerData';
import { auth, signInWithGoogle, signOutFirebase } from './firebase';
import {
  createApplicationDoc,
  createFamilyMemberDoc,
  createJobPinDoc,
  createSocialPostDoc,
  deleteFamilyMemberDoc,
  deleteJobPinDoc,
  deleteSocialPostDoc,
  ensureUserWorkspace,
  saveWorkspacePlan,
  saveWorkspaceProfile,
  saveWorkspaceQuiz,
  saveWorkspaceSavedJobs,
  subscribeApplications,
  subscribeFamilyMembers,
  subscribePublicJobs,
  subscribePublicSocialPosts,
  subscribeUserWorkspace,
  toggleSocialPostLikeBatch,
} from './services/firestoreSync';
import {
  FamilyMember,
  HackathonPlanDraft,
  JobListing,
  NavSection,
  QuizAnswers,
  SocialPost,
  SocialProfile,
  StudentApplication,
  TierId,
} from './types/portal';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

const STORAGE_KEYS = {
  saved: 'stepup_saved_jobs_v1',
  applications: 'stepup_applications_v1',
  quiz: 'stepup_quiz_answers_v1',
  plan: 'stepup_plan_draft_v1',
  customJobs: 'stepup_custom_jobs_v1',
  socialProfile: 'stepup_social_profile_v1',
  socialPosts: 'stepup_social_posts_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function MapsProviderWrapper({ children }: { children: ReactNode }) {
  if (!MAPS_API_KEY) {
    return <>{children}</>;
  }
  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['places', 'marker']}
      language="en"
      region="IN"
    >
      {children}
    </APIProvider>
  );
}

export default function App() {
  const hasMapsKey = Boolean(MAPS_API_KEY);
  const [activeSection, setActiveSection] = useState<NavSection>('jobs');
  const [selectedTierFilter, setSelectedTierFilter] = useState<TierId | 'all'>('all');
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Firebase Auth & real-time cloud state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [cloudJobs, setCloudJobs] = useState<JobListing[]>([]);
  const [cloudPosts, setCloudPosts] = useState<SocialPost[]>([]);
  const [cloudApplications, setCloudApplications] = useState<StudentApplication[]>([]);

  const [customJobs, setCustomJobs] = useState<JobListing[]>(() =>
    readStorage<JobListing[]>(STORAGE_KEYS.customJobs, [])
  );
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.saved, [])
  );
  const [applications, setApplications] = useState<StudentApplication[]>(() =>
    readStorage<StudentApplication[]>(STORAGE_KEYS.applications, [])
  );
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers>(() =>
    readStorage<QuizAnswers>(STORAGE_KEYS.quiz, {
      availability: '',
      environment: '',
      credential: '',
      goal: '',
    })
  );
  const [planDraft, setPlanDraft] = useState<HackathonPlanDraft>(() =>
    readStorage<HackathonPlanDraft>(STORAGE_KEYS.plan, DEFAULT_PLAN_DRAFT)
  );
  const [socialProfile, setSocialProfile] = useState<SocialProfile>(() => {
    const stored = readStorage<Partial<SocialProfile>>(STORAGE_KEYS.socialProfile, {});
    return {
      authorType: stored.authorType ?? 'employee',
      displayName: stored.displayName ?? '',
      headline: stored.headline ?? '',
      cityOrArea: stored.cityOrArea ?? '',
      familyName: stored.familyName ?? '',
      familyMembers: Array.isArray(stored.familyMembers) ? stored.familyMembers : [],
    };
  });
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(() => {
    const stored = readStorage<SocialPost[]>(STORAGE_KEYS.socialPosts, SAMPLE_SOCIAL_POSTS);
    return stored.map((post) => ({
      ...post,
      opportunityIntent:
        post.opportunityIntent ?? (post.authorType === 'employee' ? 'finding' : 'giving'),
    }));
  });

  const profileTimerRef = useRef<number | null>(null);
  const quizTimerRef = useRef<number | null>(null);
  const planTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setWorkspaceReady(false);
        setCloudJobs([]);
        setCloudPosts([]);
        setCloudApplications([]);
      }
    });
    return () => unsub();
  }, []);

  // Firestore Workspace initialization & real-time listeners (only when authenticated)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let cancelled = false;
    const unsubs: Array<() => void> = [];

    async function initCloudSync() {
      if (!firebaseUser) return;
      await ensureUserWorkspace(
        firebaseUser,
        socialProfile,
        savedJobIds,
        quizAnswers,
        planDraft
      );
      if (cancelled) return;
      setWorkspaceReady(true);

      unsubs.push(
        subscribeUserWorkspace(firebaseUser.uid, (data) => {
          if (!profileTimerRef.current) {
            setSocialProfile((prev) => ({
              ...prev,
              ...data.profileIdentity,
            }));
          }
          setSavedJobIds(data.savedJobIds);
          if (data.quizAnswers && !quizTimerRef.current) {
            setQuizAnswers(data.quizAnswers);
          }
          if (data.planDraft && !planTimerRef.current) {
            setPlanDraft(data.planDraft);
          }
        })
      );

      unsubs.push(
        subscribeFamilyMembers(firebaseUser.uid, (members) => {
          setSocialProfile((prev) => ({
            ...prev,
            familyMembers: members,
          }));
        })
      );

      unsubs.push(
        subscribeApplications(firebaseUser.uid, (apps) => {
          setCloudApplications(apps);
        })
      );

      unsubs.push(
        subscribePublicJobs(firebaseUser.uid, (jobs) => {
          setCloudJobs(jobs);
        })
      );

      unsubs.push(
        subscribePublicSocialPosts(firebaseUser.uid, (posts) => {
          setCloudPosts(posts);
        })
      );
    }

    void initCloudSync();

    return () => {
      cancelled = true;
      unsubs.forEach((fn) => fn());
    };
    // Intentionally keyed only on authReady + firebaseUser.uid so listeners attach once per session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customJobs, JSON.stringify(customJobs));
    } catch {
      // Ignore storage quota errors
    }
  }, [customJobs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedJobIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedJobIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.applications, JSON.stringify(applications));
    } catch {
      // Ignore storage quota errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.quiz, JSON.stringify(quizAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }, [quizAnswers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(planDraft));
    } catch {
      // Ignore storage quota errors
    }
  }, [planDraft]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.socialProfile, JSON.stringify(socialProfile));
    } catch {
      // Ignore storage quota errors
    }
  }, [socialProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.socialPosts, JSON.stringify(socialPosts));
    } catch {
      // Ignore storage quota errors
    }
  }, [socialPosts]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const allJobs = useMemo(() => {
    const seen = new Set<string>();
    const combined: JobListing[] = [];
    for (const job of [...cloudJobs, ...customJobs, ...JOB_LISTINGS]) {
      if (!seen.has(job.id)) {
        seen.add(job.id);
        combined.push(job);
      }
    }
    return combined;
  }, [cloudJobs, customJobs]);

  const allSocialPosts = useMemo(() => {
    const seen = new Set<string>();
    const combined: SocialPost[] = [];
    for (const post of [...cloudPosts, ...socialPosts]) {
      if (!seen.has(post.id)) {
        seen.add(post.id);
        combined.push(post);
      }
    }
    return combined;
  }, [cloudPosts, socialPosts]);

  const effectiveApplications = useMemo(
    () => (firebaseUser && workspaceReady ? cloudApplications : applications),
    [firebaseUser, workspaceReady, cloudApplications, applications]
  );

  const savedJobs = useMemo(
    () => allJobs.filter((job) => savedJobIds.includes(job.id)),
    [allJobs, savedJobIds]
  );

  const appliedJobIds = useMemo(
    () => effectiveApplications.map((a) => a.jobId),
    [effectiveApplications]
  );

  async function handleSignIn() {
    try {
      const cred = await signInWithGoogle();
      setToastMessage(`Signed in as ${cred.user.displayName || cred.user.email || 'Google user'}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed-by-user')) {
        setToastMessage('Unable to sign in right now. Please allow popups and try again.');
      }
    }
  }

  async function handleSignOut() {
    await signOutFirebase();
    setToastMessage('Signed out of Firebase');
  }

  function handleChangeProfile(nextProfile: SocialProfile) {
    setSocialProfile(nextProfile);
    if (firebaseUser && workspaceReady) {
      if (profileTimerRef.current) {
        window.clearTimeout(profileTimerRef.current);
      }
      profileTimerRef.current = window.setTimeout(() => {
        profileTimerRef.current = null;
        void saveWorkspaceProfile(firebaseUser.uid, nextProfile);
      }, 450);
    }
  }

  function handleAddFamilyMember(member: FamilyMember) {
    if (firebaseUser && workspaceReady) {
      void createFamilyMemberDoc(firebaseUser.uid, member);
    } else {
      setSocialProfile((prev) => ({
        ...prev,
        familyMembers: [...prev.familyMembers, member],
      }));
    }
    setToastMessage(`Added ${member.name} to your family`);
  }

  function handleRemoveFamilyMember(memberId: string) {
    if (firebaseUser && workspaceReady) {
      void deleteFamilyMemberDoc(firebaseUser.uid, memberId);
    } else {
      setSocialProfile((prev) => ({
        ...prev,
        familyMembers: prev.familyMembers.filter((m) => m.id !== memberId),
      }));
    }
  }

  function handleChangeQuiz(nextQuiz: QuizAnswers) {
    setQuizAnswers(nextQuiz);
    if (firebaseUser && workspaceReady) {
      if (quizTimerRef.current) {
        window.clearTimeout(quizTimerRef.current);
      }
      quizTimerRef.current = window.setTimeout(() => {
        quizTimerRef.current = null;
        void saveWorkspaceQuiz(firebaseUser.uid, nextQuiz);
      }, 300);
    }
  }

  function handleChangePlanDraft(nextDraft: HackathonPlanDraft) {
    setPlanDraft(nextDraft);
    if (firebaseUser && workspaceReady) {
      if (planTimerRef.current) {
        window.clearTimeout(planTimerRef.current);
      }
      planTimerRef.current = window.setTimeout(() => {
        planTimerRef.current = null;
        void saveWorkspacePlan(firebaseUser.uid, nextDraft);
      }, 500);
    }
  }

  function handleToggleSaveJob(jobId: string) {
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);
      const next = exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
      setToastMessage(exists ? 'Removed from saved jobs' : 'Saved job to your tracker');
      if (firebaseUser && workspaceReady) {
        void saveWorkspaceSavedJobs(firebaseUser.uid, next);
      }
      return next;
    });
  }

  function handleAddCustomJob(newJob: JobListing) {
    if (firebaseUser && workspaceReady) {
      void createJobPinDoc(firebaseUser.uid, newJob);
      setToastMessage(`Pinned ${newJob.title} at ${newJob.employer} to Firebase`);
    } else {
      setCustomJobs((prev) => [newJob, ...prev]);
      setToastMessage(`Pinned ${newJob.title} at ${newJob.employer} locally`);
    }
  }

  function handleDeleteCustomJob(jobId: string) {
    const isCloudJob = cloudJobs.some((j) => j.id === jobId);
    if (firebaseUser && isCloudJob) {
      void deleteJobPinDoc(jobId);
    } else {
      setCustomJobs((prev) => prev.filter((j) => j.id !== jobId));
    }
    setToastMessage('Removed pinned location');
  }

  function handleCreateSocialPost(newPost: SocialPost) {
    if (firebaseUser && workspaceReady) {
      void createSocialPostDoc(firebaseUser.uid, newPost);
      setToastMessage(`Published "${newPost.credentialTitle}" to Firebase & Social Feed`);
    } else {
      setSocialPosts((prev) => [newPost, ...prev]);
      setToastMessage(`Published "${newPost.credentialTitle}" to profile & social feed`);
    }
  }

  function handleToggleSocialLike(postId: string) {
    const cloudTarget = cloudPosts.find((p) => p.id === postId);
    if (firebaseUser && cloudTarget) {
      void toggleSocialPostLikeBatch(firebaseUser.uid, postId, Boolean(cloudTarget.likedByMe));
      return;
    }

    setSocialPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.likedByMe;
        return {
          ...post,
          likedByMe: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  }

  function handleDeleteSocialPost(postId: string) {
    const isCloudPost = cloudPosts.some((p) => p.id === postId);
    if (firebaseUser && isCloudPost) {
      void deleteSocialPostDoc(postId);
    } else {
      setSocialPosts((prev) => prev.filter((p) => p.id !== postId));
    }
    setToastMessage('Removed post from profile & feed');
  }

  function handleSubmitApplication(payload: Omit<StudentApplication, 'id' | 'submittedAt'>) {
    const newApp: StudentApplication = {
      ...payload,
      id: `app-${Date.now()}`,
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    if (firebaseUser && workspaceReady) {
      void createApplicationDoc(firebaseUser.uid, newApp);
    } else {
      setApplications((prev) => [newApp, ...prev]);
    }
    setToastMessage(`Application sent for ${payload.jobTitle}`);
  }

  function handleExploreTierJobs(tierId: TierId) {
    setSelectedTierFilter(tierId);
    setActiveSection('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNavigate(section: NavSection) {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const existingAppForSelected = selectedJob
    ? effectiveApplications.find((a) => a.jobId === selectedJob.id)
    : undefined;

  return (
    <MapsProviderWrapper>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {quotaExceeded && (
          <div className="no-print bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <TopBar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          savedCount={savedJobs.length}
          appliedCount={effectiveApplications.length}
          onOpenSaved={() => setIsSavedDrawerOpen(true)}
          user={firebaseUser}
          authReady={authReady}
          onSignIn={() => void handleSignIn()}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeSection === 'jobs' && (
            <JobBoard
              jobs={allJobs}
              selectedTierFilter={selectedTierFilter}
              onChangeTierFilter={setSelectedTierFilter}
              savedJobIds={savedJobIds}
              appliedJobIds={appliedJobIds}
              onToggleSaveJob={handleToggleSaveJob}
              onSelectJob={setSelectedJob}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'map' && (
            <PostAndMapView
              jobs={allJobs}
              hasApiKey={hasMapsKey}
              onAddJob={handleAddCustomJob}
              onDeleteCustomJob={handleDeleteCustomJob}
              onSelectJob={setSelectedJob}
            />
          )}

          {activeSection === 'social' && (
            <SocialMediaHub
              profile={socialProfile}
              posts={allSocialPosts}
              onToggleLike={handleToggleSocialLike}
              onDeletePost={handleDeleteSocialPost}
              onNavigate={handleNavigate}
              onNotify={(msg) => setToastMessage(msg)}
            />
          )}

          {activeSection === 'profile' && (
            <MyProfileView
              user={firebaseUser}
              authReady={authReady}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              profile={socialProfile}
              posts={allSocialPosts}
              onChangeProfile={handleChangeProfile}
              onAddFamilyMember={handleAddFamilyMember}
              onRemoveFamilyMember={handleRemoveFamilyMember}
              onCreatePost={handleCreateSocialPost}
              onDeletePost={handleDeleteSocialPost}
              onNavigate={handleNavigate}
              onNotify={(msg) => setToastMessage(msg)}
            />
          )}

          {activeSection === 'tiers' && (
            <CareerTierExplorer jobs={allJobs} onExploreTierJobs={handleExploreTierJobs} />
          )}

          {activeSection === 'matcher' && (
            <JobMatcherQuiz
              jobs={allJobs}
              answers={quizAnswers}
              onChangeAnswers={handleChangeQuiz}
              savedJobIds={savedJobIds}
              appliedJobIds={appliedJobIds}
              onToggleSaveJob={handleToggleSaveJob}
              onSelectJob={setSelectedJob}
            />
          )}

          {activeSection === 'pdf' && (
            <Round1PlanPdfStudio draft={planDraft} onChangeDraft={handleChangePlanDraft} />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 bg-white mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              <span className="font-semibold text-slate-800">StepUp</span> · Student Job Board &amp;
              Career Tier Explorer
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleNavigate('jobs')}
                className="hover:text-slate-900 transition-colors"
              >
                Browse Jobs
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('map')}
                className="hover:text-slate-900 transition-colors"
              >
                Post &amp; Map
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('social')}
                className="hover:text-slate-900 transition-colors"
              >
                Social Media
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="hover:text-slate-900 transition-colors"
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('tiers')}
                className="hover:text-slate-900 transition-colors"
              >
                Career Tiers
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('matcher')}
                className="hover:text-slate-900 transition-colors"
              >
                Job Matcher
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('pdf')}
                className="hover:text-slate-900 transition-colors"
              >
                Round 1 Plan PDF
              </button>
            </div>
          </div>
        </footer>

        <JobDetailDrawer
          job={selectedJob}
          hasMapsKey={hasMapsKey}
          isSaved={selectedJob ? savedJobIds.includes(selectedJob.id) : false}
          existingApplication={existingAppForSelected}
          onClose={() => setSelectedJob(null)}
          onToggleSave={handleToggleSaveJob}
          onSubmitApplication={handleSubmitApplication}
        />

        <SavedDrawer
          isOpen={isSavedDrawerOpen}
          savedJobs={savedJobs}
          applications={effectiveApplications}
          onClose={() => setIsSavedDrawerOpen(false)}
          onSelectJob={setSelectedJob}
          onRemoveSaved={handleToggleSaveJob}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </MapsProviderWrapper>
  );
}
