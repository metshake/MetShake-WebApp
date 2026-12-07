import React, { useState } from 'react';
import {
  Bookmark,
  Heart,
  MessageSquare,
  Play,
  Share2,
  Tv,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { r2StorageAdapter } from '../../services/adapters';
import { formatRelativeTime } from '../../utils/marketplaceLogic';
import { Avatar, SmartImage, VerifiedBadge } from '../common/BrandAssets';

/**
 * Watch / Videos & Reels view.
 * Supports vertical & landscape layouts, Save Video inside app,
 * Cloudflare R2 object storage abstraction, and intentionally omits any public download button.
 */
export function WatchReels() {
  const {
    reels,
    usersById,
    currentUser,
    showMatureContent,
    toggleReelLike,
    addReelComment,
    toggleSaveItem,
    isItemSaved,
    pushToast,
    openUserProfile,
  } = useMetShake();

  const [viewLayout, setViewLayout] = useState<'all' | 'vertical' | 'landscape'>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [openCommentsIds, setOpenCommentsIds] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const filteredReels = reels.filter(
    (r) =>
      (!r.isMature || showMatureContent) &&
      (viewLayout === 'all' ? true : r.orientation === viewLayout)
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
            <Tv className="w-4 h-4" />
            <span>MetTape · Video Walkthroughs & Reels</span>
          </div>
          <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white mt-0.5">
            Product Walkthroughs & Inspection Reels
          </h1>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] self-start">
          {(['all', 'vertical', 'landscape'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewLayout(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                viewLayout === mode
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B]/75 dark:text-white/80'
              }`}
            >
              {mode === 'all' ? 'All Videos' : mode === 'vertical' ? 'Reels (9:16)' : 'Landscape'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredReels.map((reel) => {
          const author = usersById[reel.authorId];
          const liked = currentUser ? reel.likes.includes(currentUser.id) : false;
          const saved = isItemSaved('video', reel.id);
          const isPlaying = playingId === reel.id;
          const commentsOpen = Boolean(openCommentsIds[reel.id]);
          const r2Uri = r2StorageAdapter.getPublicVideoUrl(reel.r2ObjectKey);

          return (
            <article
              key={reel.id}
              className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden"
            >
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openUserProfile(reel.authorId)}
                    className="cursor-pointer"
                  >
                    <Avatar user={author} size="md" showOnline />
                  </button>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                        {author?.fullName}
                      </span>
                      <VerifiedBadge user={author} />
                    </div>
                    <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                      {reel.category} · {reel.viewsCount.toLocaleString()} views · {formatRelativeTime(reel.createdAt)}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-mono-tabular text-[#064E3B]/60 dark:text-white/70">
                  {reel.durationLabel}
                </span>
              </div>

              <div className="px-4 pb-3">
                <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                  {reel.title}
                </h2>
                <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-1">
                  {reel.description}
                </p>
              </div>

              {/* Video Frame (Vertical Reels vs Landscape) */}
              <div className="bg-[#091C12] flex justify-center">
                <div
                  className={`relative overflow-hidden ${
                    reel.orientation === 'vertical'
                      ? 'w-full max-w-[340px] aspect-[9/14]'
                      : 'w-full aspect-video'
                  }`}
                >
                  <SmartImage
                    src={reel.thumbnailUrl}
                    alt={reel.title}
                    className={`w-full h-full object-cover ${
                      isPlaying ? 'scale-105 transition-transform duration-700' : ''
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

                  <button
                    type="button"
                    onClick={() => setPlayingId(isPlaying ? null : reel.id)}
                    className="absolute inset-0 flex flex-col items-center justify-center text-white cursor-pointer group"
                  >
                    <span className="w-14 h-14 rounded-full bg-[#0D9D4B]/90 group-hover:scale-105 transition-transform flex items-center justify-center shadow-xl">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </span>
                    <span className="mt-2 px-3 py-1 rounded-lg bg-black/65 text-xs font-semibold">
                      {isPlaying ? 'Playing Preview (Tap to Pause)' : 'Play Video Preview'}
                    </span>
                  </button>

                  {isPlaying && (
                    <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-black/75 text-white text-[11px] font-mono-tabular flex items-center justify-between">
                      <span>Cloudflare R2 Stream Ready</span>
                      <span className="truncate max-w-[160px] opacity-75">{r2Uri}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions (Bookmark/Save in app; no public download button) */}
              <div className="p-3 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReelLike(reel.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      liked
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600'
                        : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                    <span className="font-mono-tabular">{reel.likes.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenCommentsIds((prev) => ({
                        ...prev,
                        [reel.id]: !prev[reel.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#064E3B]/75 dark:text-white/85 hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-mono-tabular">{reel.comments.length}</span>
                    <span>Comment</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => pushToast('Video link copied!', 'info')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSaveItem('video', reel.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    saved
                      ? 'bg-[#0D9D4B] text-white'
                      : 'bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'Saved in App' : 'Save Video'}</span>
                </button>
              </div>

              {/* Comments (collapsed by default; opens on Comment click) */}
              {commentsOpen && (
                <div className="px-4 pb-4 space-y-2">
                  {reel.comments.map((c) => (
                    <div
                      key={c.id}
                      className="text-xs px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white"
                    >
                      <span className="font-bold">{usersById[c.authorId]?.fullName}: </span>
                      <span>{c.text}</span>
                    </div>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = commentDrafts[reel.id] || '';
                      if (!text.trim()) return;
                      addReelComment(reel.id, text);
                      setCommentDrafts((d) => ({ ...d, [reel.id]: '' }));
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={commentDrafts[reel.id] || ''}
                      onChange={(e) =>
                        setCommentDrafts((d) => ({ ...d, [reel.id]: e.target.value }))
                      }
                      placeholder="Comment on this video..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Post
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
