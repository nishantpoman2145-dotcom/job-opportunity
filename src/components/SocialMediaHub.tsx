import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  FileCheck2,
  Heart,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  NavSection,
  OpportunityIntent,
  SocialAuthorType,
  SocialPost,
  SocialProfile,
} from '../types/portal';

interface SocialMediaHubProps {
  profile: SocialProfile;
  posts: SocialPost[];
  onToggleLike: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (msg: string) => void;
}

const AUTHOR_LABELS: Record<SocialAuthorType, string> = {
  employee: 'Student / Employee',
  company: 'Company',
  household: 'Small House',
};

export function SocialMediaHub({
  profile,
  posts,
  onToggleLike,
  onDeletePost,
  onNavigate,
  onNotify,
}: SocialMediaHubProps) {
  const [authorFilter, setAuthorFilter] = useState<'all' | SocialAuthorType>('all');
  const [intentFilter, setIntentFilter] = useState<'all' | OpportunityIntent>('all');
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [openSharePostId, setOpenSharePostId] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (authorFilter !== 'all' && post.authorType !== authorFilter) return false;
      if (intentFilter !== 'all' && post.opportunityIntent !== intentFilter) return false;
      return true;
    });
  }, [posts, authorFilter, intentFilter]);

  function buildShareText(post: SocialPost): string {
    const intentLabel =
      post.opportunityIntent === 'giving' ? 'Giving Opportunity' : 'Finding Opportunity';
    return `${post.authorName} (${intentLabel}) shared on StepUp: "${post.credentialTitle}" — ${post.caption}`;
  }

  async function handleNativeShare(post: SocialPost) {
    const shareText = buildShareText(post);
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${post.credentialTitle} · StepUp`,
          text: shareText,
          url: shareUrl,
        });
        onNotify('Shared via system share sheet');
        return;
      } catch {
        // Fall back to copy
      }
    }

    await handleCopyShareText(post);
  }

  async function handleCopyShareText(post: SocialPost) {
    const shareText = `${buildShareText(post)} ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedPostId(post.id);
      onNotify('Post text & link copied—ready to paste on social media');
      window.setTimeout(() => setCopiedPostId(null), 2200);
    } catch {
      onNotify('Copy failed—use the WhatsApp, LinkedIn, or X buttons');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Overview (Profile creation moved to My Profile) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <p className="text-xs font-medium text-blue-700">
            Community Feed &amp; Social Sharing · Certificates &amp; Opportunities
          </p>
          <h1 className="headline-balance text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Browse opportunities &amp; verified certificates across the community
          </h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600 pt-1">
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block rounded-full bg-blue-600 shrink-0"
                style={{ width: '2mm', height: '2mm' }}
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-slate-900">Blue 2mm dot</strong> = Giving
                Opportunity
              </span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block rounded-full bg-emerald-600 shrink-0"
                style={{ width: '2mm', height: '2mm' }}
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-slate-900">Green 2mm dot</strong> = Finding
                Opportunity
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
          {profile.displayName && (
            <span className="text-xs text-slate-500">
              Active profile: <strong className="text-slate-800">{profile.displayName}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>Go to My Profile &amp; Post</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by account type">
          {(
            [
              { id: 'all', label: 'All Profiles' },
              { id: 'employee', label: 'Students & Employees' },
              { id: 'company', label: 'Companies' },
              { id: 'household', label: 'Small Houses' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAuthorFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                authorFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by opportunity intent">
          <button
            type="button"
            onClick={() => setIntentFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              intentFilter === 'all'
                ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Intents
          </button>
          <button
            type="button"
            onClick={() => setIntentFilter('giving')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              intentFilter === 'giving'
                ? 'bg-blue-50 border-blue-500 text-blue-900 font-semibold'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span
              className="inline-block rounded-full bg-blue-600 shrink-0"
              style={{ width: '2mm', height: '2mm' }}
              aria-hidden="true"
            />
            <span>Giving Opportunity</span>
          </button>
          <button
            type="button"
            onClick={() => setIntentFilter('finding')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              intentFilter === 'finding'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span
              className="inline-block rounded-full bg-emerald-600 shrink-0"
              style={{ width: '2mm', height: '2mm' }}
              aria-hidden="true"
            />
            <span>Finding Opportunity</span>
          </button>
        </div>
      </section>

      {/* Feed Cards Grid */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No posts match this filter</p>
          <p className="text-sm text-slate-600">
            Create a new opportunity or certificate post in <strong>My Profile</strong> or clear
            your filters.
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthorFilter('all');
                setIntentFilter('all');
              }}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Show All Posts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Create Post in My Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredPosts.map((post) => {
            const isGiving = post.opportunityIntent === 'giving';
            const shareTextEncoded = encodeURIComponent(buildShareText(post));
            const pageUrlEncoded = encodeURIComponent(
              typeof window !== 'undefined' ? window.location.href : ''
            );
            const isShareOpen = openSharePostId === post.id;

            return (
              <article
                key={post.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* Header with 2mm Opportunity Dot + Unboxed Metadata */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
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
                        <span aria-hidden="true">·</span>
                        <span>{AUTHOR_LABELS[post.authorType]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.locationLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.createdAtLabel}</span>
                        {!post.isUserCreated && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Sample Profile</span>
                          </>
                        )}
                      </div>

                      <h2 className="text-base font-bold text-slate-900">{post.authorName}</h2>
                      <p className="text-xs text-slate-600">{post.authorHeadline}</p>
                    </div>

                    {post.isUserCreated && (
                      <button
                        type="button"
                        onClick={() => onDeletePost(post.id)}
                        aria-label={`Delete post ${post.credentialTitle}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Certificate / Qualification Highlight */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-blue-700">
                          {post.postKind} · {post.issuerOrContext}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {post.credentialTitle}
                        </p>
                      </div>
                      <Award className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                    </div>

                    {post.attachmentDataUrl && post.attachmentMime?.startsWith('image/') && (
                      <img
                        src={post.attachmentDataUrl}
                        alt={`${post.credentialTitle} uploaded by ${post.authorName}`}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-60 object-contain bg-white rounded-md border border-slate-200"
                      />
                    )}

                    {post.attachmentName && !post.attachmentMime?.startsWith('image/') && (
                      <p className="text-xs font-medium text-slate-700 flex items-center gap-1.5 pt-1">
                        <FileCheck2
                          className="w-4 h-4 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Attached Document: {post.attachmentName}</span>
                      </p>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{post.caption}</p>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        aria-pressed={Boolean(post.likedByMe)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          post.likedByMe
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Heart
                          className="w-3.5 h-3.5"
                          fill={post.likedByMe ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums-mono">Endorse ({post.likes})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenSharePostId((curr) => (curr === post.id ? null : post.id))
                        }
                        aria-expanded={isShareOpen}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Share to Social Media</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyShareText(post)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      {copiedPostId === post.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Post</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isShareOpen && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-500 mr-1">Share directly to:</span>
                      <a
                        href={`https://wa.me/?text=${shareTextEncoded}%20${pageUrlEncoded}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${pageUrlEncoded}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors"
                      >
                        LinkedIn
                      </a>
                      <a
                        href={`https://twitter.com/intent/tweet?text=${shareTextEncoded}&url=${pageUrlEncoded}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors"
                      >
                        X (Twitter)
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleNativeShare(post)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors"
                      >
                        Device Share Sheet
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
