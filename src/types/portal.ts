export type TierId = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4';

export type ShiftType = 'Flexible Student' | 'Day Shift' | 'Night Shift' | 'Full-Time';

export type WorkEnvironment = 'outdoor' | 'driving' | 'desk' | 'leadership';

export type CredentialLevel = 'school' | 'license' | 'diploma' | 'degree';

export type NavSection = 'jobs' | 'map' | 'social' | 'profile' | 'tiers' | 'matcher' | 'pdf';

export type WorkplaceType = 'company' | 'household';

export type SocialAuthorType = 'employee' | 'company' | 'household';

export type OpportunityIntent = 'giving' | 'finding';

export interface FamilyMember {
  id: string;
  name: string;
  relationOrRole: string;
  skillOrQualification: string;
}

export interface SocialProfile {
  authorType: SocialAuthorType;
  displayName: string;
  headline: string;
  cityOrArea: string;
  familyName: string;
  familyMembers: FamilyMember[];
}

export interface SocialPost {
  id: string;
  ownerId?: string;
  authorType: SocialAuthorType;
  authorName: string;
  authorHeadline: string;
  locationLabel: string;
  opportunityIntent: OpportunityIntent;
  postKind: 'Certificate' | 'Qualification' | 'Work Showcase' | 'Hiring Update';
  credentialTitle: string;
  issuerOrContext: string;
  caption: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  attachmentMime?: string;
  likes: number;
  likedByMe?: boolean;
  createdAtLabel: string;
  isUserCreated?: boolean;
}

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface CareerTier {
  id: TierId;
  tierNumber: string;
  name: string;
  shortLabel: string;
  tagline: string;
  exampleRoles: string[];
  typicalPayBand: string;
  entryQualification: string;
  schedulePattern: string;
  idealFor: string;
  dailyReality: string;
  nextStepSummary: string;
}

export interface JobListing {
  id: string;
  ownerId?: string;
  title: string;
  tierId: TierId;
  categoryLabel: string;
  employer: string;
  workplaceType?: WorkplaceType;
  location: string;
  coordinates?: LatLngPoint;
  placeId?: string;
  shiftType: ShiftType;
  hoursPerWeek: string;
  studentFriendly: boolean;
  payDisplay: string;
  payMinMonthly: number;
  payMaxMonthly: number;
  environment: WorkEnvironment;
  requiredCredential: CredentialLevel;
  summary: string;
  dailyDuties: string[];
  requirements: string[];
  documentsNeeded: string[];
  growthNextRole: string;
  growthTargetTier: TierId;
  postedLabel: string;
  isUserPosted?: boolean;
}

export interface StudentApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  applicantName: string;
  contact: string;
  collegeOrArea: string;
  preferredShift: string;
  note: string;
  submittedAt: string;
}

export interface QuizAnswers {
  availability: 'part-time-day' | 'night-weekend' | 'full-time' | '';
  environment: WorkEnvironment | '';
  credential: CredentialLevel | '';
  goal: 'quick-income' | 'skill-building' | 'management-track' | '';
}

export interface QuizMatchResult {
  job: JobListing;
  matchLabel: string;
  score: number;
  reasons: string[];
}

export interface HackathonPlanDraft {
  projectTitle: string;
  tagline: string;
  hackathonName: string;
  trackName: string;
  teamName: string;
  leaderName: string;
  teamMembers: string;
  collegeName: string;
  submissionDate: string;
  problemStatement: string;
  proposedSolution: string;
  targetUsers: string;
  futureScope: string;
}
