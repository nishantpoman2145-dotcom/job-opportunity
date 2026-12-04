import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  FamilyMember,
  HackathonPlanDraft,
  JobListing,
  QuizAnswers,
  SocialPost,
  SocialProfile,
  StudentApplication,
} from '../types/portal';

// Blueprint-synchronized string truncation helpers
function clampString(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function clampStringList(items: string[] | undefined, maxItems: number, maxLen: number): string[] {
  const cleaned = (items ?? [])
    .map((item) => item.trim().slice(0, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : ['Standard requirement'];
}

function sanitizeQuiz(quiz: QuizAnswers): QuizAnswers {
  return {
    availability: quiz.availability || '',
    environment: quiz.environment || '',
    credential: quiz.credential || '',
    goal: quiz.goal || '',
  };
}

function sanitizePlanDraft(plan: HackathonPlanDraft): HackathonPlanDraft {
  return {
    projectTitle: (plan.projectTitle ?? '').slice(0, 160),
    tagline: (plan.tagline ?? '').slice(0, 260),
    hackathonName: (plan.hackathonName ?? '').slice(0, 160),
    trackName: (plan.trackName ?? '').slice(0, 160),
    teamName: (plan.teamName ?? '').slice(0, 120),
    leaderName: (plan.leaderName ?? '').slice(0, 120),
    teamMembers: (plan.teamMembers ?? '').slice(0, 400),
    collegeName: (plan.collegeName ?? '').slice(0, 160),
    submissionDate: (plan.submissionDate ?? '').slice(0, 80),
    problemStatement: (plan.problemStatement ?? '').slice(0, 2000),
    proposedSolution: (plan.proposedSolution ?? '').slice(0, 2000),
    targetUsers: (plan.targetUsers ?? '').slice(0, 2000),
    futureScope: (plan.futureScope ?? '').slice(0, 2000),
  };
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  return 0;
}

export interface WorkspaceSnapshotData {
  profileIdentity: Omit<SocialProfile, 'familyMembers'>;
  savedJobIds: string[];
  quizAnswers?: QuizAnswers;
  planDraft?: HackathonPlanDraft;
}

export async function ensureUserWorkspace(
  user: User,
  localProfile: SocialProfile,
  localSavedJobIds: string[],
  localQuiz: QuizAnswers,
  localPlan: HackathonPlanDraft
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        authorType: localProfile.authorType,
        displayName: clampString(localProfile.displayName || user.displayName || '', 80),
        headline: clampString(localProfile.headline, 140),
        cityOrArea: clampString(localProfile.cityOrArea, 100),
        familyName: clampString(localProfile.familyName, 80),
        savedJobIds: localSavedJobIds.map(sanitizeId).slice(0, 50),
        quizAnswers: sanitizeQuiz(localQuiz),
        planDraft: sanitizePlanDraft(localPlan),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserWorkspace(
  uid: string,
  onData: (data: WorkspaceSnapshotData) => void
): () => void {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        profileIdentity: {
          authorType: d.authorType ?? 'employee',
          displayName: d.displayName ?? '',
          headline: d.headline ?? '',
          cityOrArea: d.cityOrArea ?? '',
          familyName: d.familyName ?? '',
        },
        savedJobIds: Array.isArray(d.savedJobIds) ? (d.savedJobIds as string[]) : [],
        quizAnswers: d.quizAnswers as QuizAnswers | undefined,
        planDraft: d.planDraft as HackathonPlanDraft | undefined,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveWorkspaceProfile(uid: string, profile: SocialProfile): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      authorType: profile.authorType,
      displayName: (profile.displayName ?? '').slice(0, 80),
      headline: (profile.headline ?? '').slice(0, 140),
      cityOrArea: (profile.cityOrArea ?? '').slice(0, 100),
      familyName: (profile.familyName ?? '').slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveWorkspaceSavedJobs(uid: string, savedJobIds: string[]): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      savedJobIds: savedJobIds.map(sanitizeId).slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveWorkspaceQuiz(uid: string, quiz: QuizAnswers): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      quizAnswers: sanitizeQuiz(quiz),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveWorkspacePlan(uid: string, plan: HackathonPlanDraft): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      planDraft: sanitizePlanDraft(plan),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeFamilyMembers(
  uid: string,
  onData: (members: FamilyMember[]) => void
): () => void {
  const path = `users/${uid}/familyMembers`;
  const q = query(collection(db, 'users', uid, 'familyMembers'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: FamilyMember[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: d.name ?? '',
          relationOrRole: d.relationOrRole ?? '',
          skillOrQualification: d.skillOrQualification ?? '',
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createFamilyMemberDoc(uid: string, member: FamilyMember): Promise<void> {
  const memberId = sanitizeId(member.id);
  const path = `users/${uid}/familyMembers/${memberId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'familyMembers', memberId), {
      ownerId: uid,
      name: clampString(member.name, 80),
      relationOrRole: clampString(member.relationOrRole, 80),
      skillOrQualification: clampString(member.skillOrQualification || 'Active Member', 120),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFamilyMemberDoc(uid: string, memberId: string): Promise<void> {
  const safeId = sanitizeId(memberId);
  const path = `users/${uid}/familyMembers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'familyMembers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeApplications(
  uid: string,
  onData: (apps: StudentApplication[]) => void
): () => void {
  const path = `users/${uid}/applications`;
  const q = query(collection(db, 'users', uid, 'applications'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: StudentApplication[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          jobId: d.jobId ?? '',
          jobTitle: d.jobTitle ?? '',
          employer: d.employer ?? '',
          applicantName: d.applicantName ?? '',
          contact: d.contact ?? '',
          collegeOrArea: d.collegeOrArea ?? '',
          preferredShift: d.preferredShift ?? '',
          note: d.note ?? '',
          submittedAt: d.submittedAt ?? '',
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createApplicationDoc(uid: string, app: StudentApplication): Promise<void> {
  const appId = sanitizeId(app.id);
  const path = `users/${uid}/applications/${appId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'applications', appId), {
      ownerId: uid,
      jobId: sanitizeId(app.jobId),
      jobTitle: clampString(app.jobTitle, 120),
      employer: clampString(app.employer, 120),
      applicantName: clampString(app.applicantName, 80),
      contact: clampString(app.contact, 80),
      collegeOrArea: clampString(app.collegeOrArea, 120),
      preferredShift: clampString(app.preferredShift, 60),
      note: clampString(app.note, 500),
      submittedAt: clampString(app.submittedAt, 40),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribePublicJobs(
  uid: string,
  onData: (jobs: JobListing[]) => void
): () => void {
  const path = 'jobs';
  const q = query(collection(db, 'jobs'), where('visibility', '==', 'public'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const createdAtMs = timestampToMs(d.createdAt);
          const job: JobListing & { _createdAtMs: number } = {
            id: docSnap.id,
            ownerId: d.ownerId,
            title: d.title ?? '',
            tierId: d.tierId ?? 'tier-1',
            categoryLabel: d.categoryLabel ?? 'Local Hiring',
            employer: d.employer ?? '',
            workplaceType: d.workplaceType ?? 'company',
            location: d.location ?? '',
            coordinates:
              typeof d.lat === 'number' && typeof d.lng === 'number'
                ? { lat: d.lat, lng: d.lng }
                : undefined,
            placeId: d.placeId || undefined,
            shiftType: d.shiftType ?? 'Flexible Student',
            hoursPerWeek: d.hoursPerWeek ?? '30 hrs / wk',
            studentFriendly: Boolean(d.studentFriendly),
            payDisplay: d.payDisplay ?? '',
            payMinMonthly: Number(d.payMinMonthly ?? 0),
            payMaxMonthly: Number(d.payMaxMonthly ?? 0),
            environment: d.environment ?? 'outdoor',
            requiredCredential: d.requiredCredential ?? 'school',
            summary: d.summary ?? '',
            dailyDuties: Array.isArray(d.dailyDuties) ? d.dailyDuties : [],
            requirements: Array.isArray(d.requirements) ? d.requirements : [],
            documentsNeeded: Array.isArray(d.documentsNeeded) ? d.documentsNeeded : [],
            growthNextRole: d.growthNextRole ?? 'Senior Role',
            growthTargetTier: d.growthTargetTier ?? 'tier-3',
            postedLabel: d.postedLabel ?? 'Pinned live',
            isUserPosted: d.ownerId === uid,
            _createdAtMs: createdAtMs,
          };
          return job;
        })
        .sort((a, b) => b._createdAtMs - a._createdAtMs)
        .map(({ _createdAtMs: _unused, ...job }) => job);
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createJobPinDoc(uid: string, job: JobListing): Promise<void> {
  const jobId = sanitizeId(job.id);
  const path = `jobs/${jobId}`;
  const minPay = Math.max(0, Math.min(1000000, Math.round(job.payMinMonthly)));
  const maxPay = Math.max(minPay, Math.min(1000000, Math.round(job.payMaxMonthly)));
  try {
    await setDoc(doc(db, 'jobs', jobId), {
      ownerId: uid,
      visibility: 'public',
      title: clampString(job.title, 120),
      tierId: job.tierId,
      categoryLabel: clampString(job.categoryLabel, 80),
      employer: clampString(job.employer, 100),
      workplaceType: job.workplaceType ?? 'company',
      location: clampString(job.location, 160),
      lat: job.coordinates?.lat ?? 18.5204,
      lng: job.coordinates?.lng ?? 73.8567,
      placeId: clampString(job.placeId, 200),
      shiftType: job.shiftType,
      hoursPerWeek: clampString(job.hoursPerWeek, 40),
      studentFriendly: Boolean(job.studentFriendly),
      payDisplay: clampString(job.payDisplay, 60),
      payMinMonthly: minPay,
      payMaxMonthly: maxPay,
      environment: job.environment,
      requiredCredential: job.requiredCredential,
      summary: clampString(job.summary, 600),
      dailyDuties: clampStringList(job.dailyDuties, 10, 300),
      requirements: clampStringList(job.requirements, 10, 300),
      documentsNeeded: clampStringList(job.documentsNeeded, 10, 150),
      growthNextRole: clampString(job.growthNextRole, 100),
      growthTargetTier: job.growthTargetTier,
      postedLabel: clampString(job.postedLabel || 'Pinned live', 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJobPinDoc(jobId: string): Promise<void> {
  const safeId = sanitizeId(jobId);
  const path = `jobs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'jobs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribePublicSocialPosts(
  uid: string,
  onData: (posts: SocialPost[]) => void
): () => void {
  const path = 'socialPosts';
  const q = query(collection(db, 'socialPosts'), where('visibility', '==', 'public'));
  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const mapped = await Promise.all(
          snapshot.docs.map(async (docSnap) => {
            const d = docSnap.data();
            let likedByMe = false;
            try {
              const likeSnap = await getDoc(doc(db, 'socialPosts', docSnap.id, 'likes', uid));
              likedByMe = likeSnap.exists();
            } catch {
              likedByMe = false;
            }
            const post: SocialPost & { _createdAtMs: number } = {
              id: docSnap.id,
              ownerId: d.ownerId,
              authorType: d.authorType ?? 'employee',
              authorName: d.authorName ?? '',
              authorHeadline: d.authorHeadline ?? '',
              locationLabel: d.locationLabel ?? '',
              opportunityIntent: d.opportunityIntent ?? 'finding',
              postKind: d.postKind ?? 'Certificate',
              credentialTitle: d.credentialTitle ?? '',
              issuerOrContext: d.issuerOrContext ?? '',
              caption: d.caption ?? '',
              attachmentName: d.attachmentName || undefined,
              attachmentMime: d.attachmentMime || undefined,
              attachmentDataUrl: d.attachmentDataUrl || undefined,
              likes: Number(d.likesCount ?? 0),
              likedByMe,
              createdAtLabel: d.createdAtLabel ?? 'Just now',
              isUserCreated: d.ownerId === uid,
              _createdAtMs: timestampToMs(d.createdAt),
            };
            return post;
          })
        );
        const sorted = mapped
          .sort((a, b) => b._createdAtMs - a._createdAtMs)
          .map(({ _createdAtMs: _unused, ...post }) => post);
        onData(sorted);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createSocialPostDoc(uid: string, post: SocialPost): Promise<void> {
  const postId = sanitizeId(post.id);
  const path = `socialPosts/${postId}`;
  try {
    await setDoc(doc(db, 'socialPosts', postId), {
      ownerId: uid,
      visibility: 'public',
      authorType: post.authorType,
      authorName: clampString(post.authorName, 80),
      authorHeadline: clampString(post.authorHeadline, 140),
      locationLabel: clampString(post.locationLabel || 'Local Area', 120),
      opportunityIntent: post.opportunityIntent,
      postKind: post.postKind,
      credentialTitle: clampString(post.credentialTitle, 140),
      issuerOrContext: clampString(post.issuerOrContext, 140),
      caption: clampString(post.caption, 600),
      attachmentName: clampString(post.attachmentName, 140),
      attachmentMime: clampString(post.attachmentMime, 80),
      attachmentDataUrl: (post.attachmentDataUrl ?? '').slice(0, 650000),
      likesCount: 0,
      createdAtLabel: clampString(post.createdAtLabel || 'Just now', 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSocialPostDoc(postId: string): Promise<void> {
  const safeId = sanitizeId(postId);
  const path = `socialPosts/${safeId}`;
  try {
    await deleteDoc(doc(db, 'socialPosts', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleSocialPostLikeBatch(
  uid: string,
  postId: string,
  currentlyLiked: boolean
): Promise<void> {
  const safeId = sanitizeId(postId);
  const path = `socialPosts/${safeId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'socialPosts', safeId, 'likes', uid);
    const postRef = doc(db, 'socialPosts', safeId);

    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
