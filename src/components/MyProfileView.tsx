import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  Building2,
  Check,
  Cloud,
  FileCheck2,
  Home,
  ImagePlus,
  LogIn,
  LogOut,
  Plus,
  Share2,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  FamilyMember,
  NavSection,
  OpportunityIntent,
  SocialAuthorType,
  SocialPost,
  SocialProfile,
} from '../types/portal';

interface MyProfileViewProps {
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  profile: SocialProfile;
  posts: SocialPost[];
  onChangeProfile: (profile: SocialProfile) => void;
  onAddFamilyMember: (member: FamilyMember) => void;
  onRemoveFamilyMember: (memberId: string) => void;
  onCreatePost: (post: SocialPost) => void;
  onDeletePost: (postId: string) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (msg: string) => void;
}

const AUTHOR_TYPE_META: Record<
  SocialAuthorType,
  { label: string; shortLabel: string; defaultHeadline: string; familyLabel: string }
> = {
  employee: {
    label: 'Student / Employee',
    shortLabel: 'Student / Employee',
    defaultHeadline: 'Student seeking flexible work & skill growth',
    familyLabel: 'My Family Members',
  },
  company: {
    label: 'Company / Shop',
    shortLabel: 'Company',
    defaultHeadline: 'Local employer hiring frontline & supervisory staff',
    familyLabel: 'Company Team / Work Family',
  },
  household: {
    label: 'Small House / Family',
    shortLabel: 'Small House',
    defaultHeadline: 'Residential household hiring trusted gate & support staff',
    familyLabel: 'Household Family Members',
  },
};

export function MyProfileView({
  user,
  authReady,
  onSignIn,
  onSignOut,
  profile,
  posts,
  onChangeProfile,
  onAddFamilyMember,
  onRemoveFamilyMember,
  onCreatePost,
  onDeletePost,
  onNavigate,
  onNotify,
}: MyProfileViewProps) {
  // Family member form state
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberSkill, setMemberSkill] = useState('');
  const [familyError, setFamilyError] = useState('');

  // Opportunity post & certificate composer state
  const [opportunityIntent, setOpportunityIntent] = useState<OpportunityIntent>(
    profile.authorType === 'employee' ? 'finding' : 'giving'
  );
  const [postKind, setPostKind] = useState<SocialPost['postKind']>('Certificate');
  const [credentialTitle, setCredentialTitle] = useState('');
  const [issuerOrContext, setIssuerOrContext] = useState('');
  const [caption, setCaption] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(undefined);
  const [attachmentMime, setAttachmentMime] = useState<string | undefined>(undefined);
  const [postError, setPostError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const myPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.isUserCreated ||
          (profile.displayName.trim().length > 0 &&
            p.authorName.toLowerCase() === profile.displayName.trim().toLowerCase())
      ),
    [posts, profile.displayName]
  );

  function handleAddFamilyMember(e: FormEvent) {
    e.preventDefault();
    if (memberName.trim().length < 2) {
      setFamilyError('Enter member name.');
      return;
    }
    if (memberRole.trim().length < 2) {
      setFamilyError('Enter relation or team role.');
      return;
    }

    const newMember: FamilyMember = {
      id: `fam-${Date.now()}`,
      name: memberName.trim(),
      relationOrRole: memberRole.trim(),
      skillOrQualification: memberSkill.trim() || 'Active Member',
    };

    onAddFamilyMember(newMember);

    setMemberName('');
    setMemberRole('');
    setMemberSkill('');
    setFamilyError('');
  }

  function handleRemoveFamilyMember(id: string) {
    onRemoveFamilyMember(id);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 450 * 1024) {
      setPostError('Please upload an image or PDF smaller than 450 KB for cloud storage.');
      return;
    }

    setPostError('');
    setAttachmentName(file.name);
    setAttachmentMime(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (reader.result.length > 650000) {
          setPostError('Encoded file exceeds 650 KB limit. Please pick a smaller image or PDF.');
          clearAttachment();
          return;
        }
        setAttachmentDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function clearAttachment() {
    setAttachmentName(undefined);
    setAttachmentDataUrl(undefined);
    setAttachmentMime(undefined);
  }

  function handlePublishPost(e: FormEvent) {
    e.preventDefault();
    if (profile.displayName.trim().length < 2) {
      setPostError('Please enter your Name, Company, or House Name in the profile card first.');
      return;
    }
    if (credentialTitle.trim().length < 2) {
      setPostError('Please enter a title for your post or certificate.');
      return;
    }
    if (caption.trim().length < 4) {
      setPostError('Please write a short description for your post.');
      return;
    }

    const newPost: SocialPost = {
      id: `social-post-${Date.now()}`,
      authorType: profile.authorType,
      authorName: profile.displayName.trim(),
      authorHeadline:
        profile.headline.trim() || AUTHOR_TYPE_META[profile.authorType].defaultHeadline,
      locationLabel: profile.cityOrArea.trim() || 'Local Area',
      opportunityIntent,
      postKind,
      credentialTitle: credentialTitle.trim(),
      issuerOrContext:
        issuerOrContext.trim() ||
        (opportunityIntent === 'giving' ? 'Offering Opportunity' : 'Seeking Opportunity'),
      caption: caption.trim(),
      attachmentName,
      attachmentDataUrl,
      attachmentMime,
      likes: 0,
      likedByMe: false,
      createdAtLabel: 'Just now',
      isUserCreated: true,
    };

    onCreatePost(newPost);
    setCredentialTitle('');
    setIssuerOrContext('');
    setCaption('');
    clearAttachment();
    setPostError('');
  }

  async function handleSharePost(post: SocialPost) {
    const intentLabel =
      post.opportunityIntent === 'giving' ? 'Giving Opportunity' : 'Finding Opportunity';
    const text = `${post.authorName} (${intentLabel}) on StepUp: "${post.credentialTitle}" — ${post.caption}`;
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title: post.credentialTitle, text, url });
        onNotify('Shared via system share sheet');
        return;
      } catch {
        // Fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopiedId(post.id);
      onNotify('Post text & link copied for social media');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onNotify('Unable to copy automatically');
    }
  }

  const meta = AUTHOR_TYPE_META[profile.authorType];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-blue-700">
            My Profile &amp; Family Builder · Opportunity Posts
          </p>
          <h1 className="headline-balance text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Create your profile, build your family, and post opportunities
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Students, companies, and households can set up their profile, add family or team
            members, upload certificates, and publish posts marked with a{' '}
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
              <span
                className="inline-block rounded-full bg-blue-600"
                style={{ width: '2mm', height: '2mm' }}
                aria-hidden="true"
              />
              Blue dot (Giving Opportunity)
            </span>{' '}
            or a{' '}
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
              <span
                className="inline-block rounded-full bg-emerald-600"
                style={{ width: '2mm', height: '2mm' }}
                aria-hidden="true"
              />
              Green dot (Finding Opportunity)
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('social')}
          className="px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          View Social Media Feed
        </button>
      </section>

      {/* Main 2-column grid: Left Profile & Family | Right Create Opportunity Post + My Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Firebase Account Sync + Identity + Create Your Family */}
        <div className="lg:col-span-5 space-y-6">
          {/* Firebase Account & Cloud Sync Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-bold text-slate-900">Firebase Cloud Sync</h2>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {!authReady ? 'Checking...' : user ? 'Connected' : 'Local Only'}
              </span>
            </div>

            {user ? (
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user.displayName || 'Signed-in User'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sign in with Google to save your profile, family members, certificates, pinned map
                  jobs, and applications to Firebase Firestore.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={!authReady}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              </div>
            )}
          </section>

          {/* Identity Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Profile Identity</h2>
              <span className="text-xs text-slate-500">{meta.shortLabel}</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Account type">
              {(['employee', 'company', 'household'] as const).map((type) => {
                const active = profile.authorType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      onChangeProfile({ ...profile, authorType: type });
                      setOpportunityIntent(type === 'employee' ? 'finding' : 'giving');
                    }}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {type === 'employee' && <UserCheck className="w-4 h-4" aria-hidden="true" />}
                    {type === 'company' && <Building2 className="w-4 h-4" aria-hidden="true" />}
                    {type === 'household' && <Home className="w-4 h-4" aria-hidden="true" />}
                    <span className="whitespace-nowrap">
                      {type === 'employee'
                        ? 'Student'
                        : type === 'company'
                          ? 'Company'
                          : 'Small House'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="my-profile-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {profile.authorType === 'employee'
                    ? 'Your Full Name'
                    : profile.authorType === 'company'
                      ? 'Company / Shop Name'
                      : 'House / Residence Name'}
                </label>
                <input
                  id="my-profile-name"
                  type="text"
                  value={profile.displayName}
                  onChange={(e) =>
                    onChangeProfile({ ...profile, displayName: e.target.value })
                  }
                  placeholder={
                    profile.authorType === 'employee'
                      ? 'e.g. Rohan Patil'
                      : profile.authorType === 'company'
                        ? 'e.g. QuickCart Logistics'
                        : 'e.g. Kulkarni Residence'
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="my-profile-headline"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Role / Headline
                  </label>
                  <input
                    id="my-profile-headline"
                    type="text"
                    value={profile.headline}
                    onChange={(e) =>
                      onChangeProfile({ ...profile, headline: e.target.value })
                    }
                    placeholder="e.g. BCom Student · Driver"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="my-profile-area"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Area / City
                  </label>
                  <input
                    id="my-profile-area"
                    type="text"
                    value={profile.cityOrArea}
                    onChange={(e) =>
                      onChangeProfile({ ...profile, cityOrArea: e.target.value })
                    }
                    placeholder="e.g. Kothrud, Pune"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Create Your Family / Team Section */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">{meta.familyLabel}</h2>
              </div>
              <span className="text-xs text-slate-500 tabular-nums-mono">
                {profile.familyMembers.length} members
              </span>
            </div>

            <div>
              <label
                htmlFor="family-group-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                {profile.authorType === 'company' ? 'Company Team / Branch Name' : 'Family Name'}
              </label>
              <input
                id="family-group-name"
                type="text"
                value={profile.familyName}
                onChange={(e) =>
                  onChangeProfile({ ...profile, familyName: e.target.value })
                }
                placeholder={
                  profile.authorType === 'company'
                    ? 'e.g. Pune Central Hub Team'
                    : 'e.g. Patil Family'
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <form onSubmit={handleAddFamilyMember} className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-700">Add Family or Team Member</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Member name"
                  aria-label="Member name"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder={
                    profile.authorType === 'company'
                      ? 'Role (e.g. Watchman, Manager)'
                      : 'Relation (e.g. Brother, Father)'
                  }
                  aria-label="Relation or role"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={memberSkill}
                  onChange={(e) => setMemberSkill(e.target.value)}
                  placeholder="Skill or qualification (e.g. LMV License, 12th Pass)"
                  aria-label="Skill or qualification"
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {familyError && <p className="text-xs text-red-700">{familyError}</p>}
            </form>

            {profile.familyMembers.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No members added yet. Add family members or company staff to build your trusted
                network profile.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 pt-1">
                {profile.familyMembers.map((member) => (
                  <div
                    key={member.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {member.relationOrRole} · {member.skillOrQualification}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFamilyMember(member.id)}
                      aria-label={`Remove ${member.name}`}
                      className="p-1 text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Post Opportunity (Blue 2mm / Green 2mm) + My Profile Posts */}
        <div className="lg:col-span-7 space-y-6">
          {/* Post Opportunity & Certificate Upload */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                Publish Certificate or Opportunity Post
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose the 2mm color dot matching your post intent before publishing to your
                profile and the Social Media feed.
              </p>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-4">
              {/* 2mm Opportunity Dot Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-700">
                  What are you posting?
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOpportunityIntent('giving')}
                    aria-pressed={opportunityIntent === 'giving'}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                      opportunityIntent === 'giving'
                        ? 'bg-blue-50/80 border-blue-600 ring-1 ring-blue-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="inline-block rounded-full bg-blue-600 shrink-0"
                      style={{ width: '2mm', height: '2mm' }}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Giving Opportunity</p>
                      <p className="text-xs text-slate-600">
                        Blue 2mm dot · Hiring workers, drivers, watchmen, or managers
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpportunityIntent('finding')}
                    aria-pressed={opportunityIntent === 'finding'}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                      opportunityIntent === 'finding'
                        ? 'bg-emerald-50/80 border-emerald-600 ring-1 ring-emerald-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="inline-block rounded-full bg-emerald-600 shrink-0"
                      style={{ width: '2mm', height: '2mm' }}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Finding Opportunity</p>
                      <p className="text-xs text-slate-600">
                        Green 2mm dot · Sharing certificates &amp; seeking a job
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-post-kind"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Post Category
                  </label>
                  <select
                    id="profile-post-kind"
                    value={postKind}
                    onChange={(e) => setPostKind(e.target.value as SocialPost['postKind'])}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="Certificate">Certificate Upload</option>
                    <option value="Qualification">Education / License Qualification</option>
                    <option value="Work Showcase">Work Showcase</option>
                    <option value="Hiring Update">Hiring / Opportunity Post</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-issuer"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Issued By / Shift Note (Optional)
                  </label>
                  <input
                    id="profile-issuer"
                    type="text"
                    value={issuerOrContext}
                    onChange={(e) => setIssuerOrContext(e.target.value)}
                    placeholder="e.g. RTO Pune / Evening Shift"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-post-title"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Certificate or Post Title
                </label>
                <input
                  id="profile-post-title"
                  type="text"
                  value={credentialTitle}
                  onChange={(e) => setCredentialTitle(e.target.value)}
                  placeholder="e.g. LMV Driving License / Night Gate Watchman Needed"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-post-caption"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Post Details
                </label>
                <textarea
                  id="profile-post-caption"
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Describe your qualification, availability, or the role your company/house is offering..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-700">
                  Attach Certificate Image or PDF (Optional, max 450 KB)
                </span>
                {attachmentName ? (
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {attachmentName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearAttachment}
                      aria-label="Remove attachment"
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 border border-dashed border-slate-300 hover:border-blue-500 rounded-lg py-3 px-4 text-xs font-medium text-slate-600 hover:text-blue-700 cursor-pointer bg-slate-50 transition-colors">
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Upload Certificate Image or PDF</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              {postError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {postError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Publish Post to Profile &amp; Social Media
              </button>
            </form>
          </section>

          {/* User's Saved Certificates & Posts */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                My Certificates &amp; Published Posts ({myPosts.length})
              </h2>
              {profile.familyName && (
                <span className="text-xs text-slate-600 font-medium">{profile.familyName}</span>
              )}
            </div>

            {myPosts.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Award className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-800">
                  No certificates or posts uploaded yet
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Publish a post above with a blue or green 2mm dot to display it on your profile
                  and in the Social Media feed.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myPosts.map((post) => {
                  const isGiving = post.opportunityIntent === 'giving';
                  return (
                    <article
                      key={post.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <span
                              className={`inline-block rounded-full shrink-0 ${
                                isGiving ? 'bg-blue-600' : 'bg-emerald-600'
                              }`}
                              style={{ width: '2mm', height: '2mm' }}
                              aria-hidden="true"
                            />
                            <span>
                              {isGiving ? 'Giving Opportunity' : 'Finding Opportunity'}
                            </span>
                          </span>
                          <span className="text-slate-400">{post.createdAtLabel}</span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900">{post.credentialTitle}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{post.caption}</p>

                        {post.attachmentDataUrl && post.attachmentMime?.startsWith('image/') && (
                          <img
                            src={post.attachmentDataUrl}
                            alt={post.credentialTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-32 object-cover rounded-lg border border-slate-200"
                          />
                        )}
                        {post.attachmentName && !post.attachmentMime?.startsWith('image/') && (
                          <p className="text-xs text-blue-700 flex items-center gap-1.5">
                            <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{post.attachmentName}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => void handleSharePost(post)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                        >
                          {copiedId === post.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Share</span>
                            </>
                          )}
                        </button>
                        {post.isUserCreated && (
                          <button
                            type="button"
                            onClick={() => onDeletePost(post.id)}
                            aria-label={`Delete ${post.credentialTitle}`}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
