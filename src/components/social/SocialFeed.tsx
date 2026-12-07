import React, { useRef, useState } from 'react';
import {
  Bookmark,
  Globe,
  Image as ImageIcon,
  Lock,
  MapPin,
  Megaphone,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Send,
  Share2,
  Smile,
  Store,
  ThumbsUp,
  Video,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { ReactionType, SocialPost } from '../../types/metshake';
import {
  formatRelativeTime,
  getSocialPostsForRole,
  getStoriesForRole,
} from '../../utils/marketplaceLogic';
import { useClickOutside } from '../../utils/useClickOutside';
import {
  Avatar,
  REACTION_META,
  SmartImage,
  VerifiedBadge,
} from '../common/BrandAssets';
import { ContactMenuButton } from '../common/ContactMenuButton';

const ALL_REACTIONS: ReactionType[] = [
  'like',
  'love',
  'care',
  'haha',
  'wow',
  'sad',
  'angry',
];

export function SocialFeed() {
  const {
    currentUser,
    activeRole,
    posts,
    stories,
    usersById,
    searchQuery,
    showMatureContent,
    selectedLocation,
    setLocationModalOpen,
    setActiveTab,
    setCreateListingOpen,
    setCreateRequirementOpen,
    setCreatePostOpen,
    setCreateStoryOpen,
    setActiveStoryId,
    reactToPost,
    addPostComment,
    sharePost,
    toggleSaveItem,
    isItemSaved,
    setBoostTarget,
    openUserProfile,
  } = useMetShake();

  const roleStories = currentUser
    ? getStoriesForRole(activeRole, stories, currentUser.id)
    : [];
  const rolePosts = currentUser
    ? getSocialPostsForRole(
        activeRole,
        posts,
        currentUser.id,
        searchQuery,
        showMatureContent
      )
    : [];

  return (
    <div className="space-y-4">
      {/* Compact Home Context & Worldwide Location Strip */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-[#0D9D4B] dark:text-[#34D399]">
            {activeRole === 'buyer'
              ? 'Buyer Home Feed · Sellers & Shops'
              : 'Seller Home Feed · Buyer Demands'}
          </span>
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-xs font-medium text-[#064E3B] dark:text-white cursor-pointer max-w-full"
          >
            <MapPin className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
            <span className="truncate">
              {selectedLocation.area}, {selectedLocation.city}, {selectedLocation.country}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Store className="w-3.5 h-3.5 text-[#0D9D4B]" />
            <span>MetShop</span>
          </button>
          <button
            type="button"
            onClick={() =>
              activeRole === 'buyer'
                ? setCreateRequirementOpen(true)
                : setCreateListingOpen(true)
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeRole === 'buyer' ? 'Post Need' : 'Sell Item'}</span>
          </button>
        </div>
      </div>

      {/* Stories Carousel */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
            {activeRole === 'buyer' ? 'Seller Stories' : 'Buyer Stories'}
          </h2>
          <span className="text-xs text-[#064E3B]/65 dark:text-white/80">
            Tap to view
          </span>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCreateStoryOpen(true)}
            className="w-28 h-40 shrink-0 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-dashed border-[#0D9D4B] flex flex-col items-center justify-center gap-2 p-2 text-center hover:bg-emerald-50 dark:hover:bg-[#133322] cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-[#0D9D4B] text-white flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold text-[#064E3B] dark:text-white">
              Create Story
            </span>
          </button>

          {roleStories.map((story) => {
            const author = usersById[story.authorId];
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => setActiveStoryId(story.id)}
                className="relative w-28 h-40 shrink-0 rounded-xl overflow-hidden border border-[#D1E7DD] dark:border-[#1E4631] group text-left cursor-pointer"
              >
                <SmartImage
                  src={story.mediaUrl}
                  alt={story.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute top-2 left-2 rounded-full p-0.5 bg-[#0D9D4B]">
                  <Avatar user={author} size="xs" />
                </div>
                <p className="absolute bottom-2 left-2 right-2 text-xs font-semibold text-white line-clamp-2 leading-tight">
                  {author?.fullName}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Social Post Composer */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Avatar user={currentUser} size="md" showOnline />
          <button
            type="button"
            onClick={() => setCreatePostOpen(true)}
            className="flex-1 text-left px-4 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-sm text-[#064E3B]/70 dark:text-white/80 transition-colors cursor-pointer"
          >
            What&apos;s on your mind, {currentUser?.fullName.split(' ')[0]}?
          </button>
        </div>

        <div className="pt-2 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setCreatePostOpen(true)}
            className="py-2 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-[#0D9D4B]" />
            <span>Photo</span>
          </button>
          <button
            type="button"
            onClick={() => setCreatePostOpen(true)}
            className="py-2 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Video className="w-4 h-4 text-rose-500" />
            <span>Video URL</span>
          </button>
          <button
            type="button"
            onClick={() => setCreatePostOpen(true)}
            className="py-2 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Smile className="w-4 h-4 text-amber-500" />
            <span>Feeling</span>
          </button>
        </div>
      </div>

      {/* Posts Stream */}
      <div className="space-y-4">
        {rolePosts.map((post) => (
          <SocialPostCard
            key={post.id}
            post={post}
            author={usersById[post.authorId]}
            usersById={usersById}
            currentUserId={currentUser?.id}
            isSaved={isItemSaved('post', post.id)}
            onReact={(r) => reactToPost(post.id, r)}
            onComment={(txt, parentId) => addPostComment(post.id, txt, parentId)}
            onShare={() => sharePost(post.id)}
            onSave={() => toggleSaveItem('post', post.id)}
            onBoost={() =>
              setBoostTarget({
                type: 'post',
                id: post.id,
                title: post.text.slice(0, 48),
              })
            }
            onOpenProfile={() => openUserProfile(post.authorId)}
          />
        ))}
      </div>
    </div>
  );
}

function SocialPostCard({
  post,
  author,
  usersById,
  currentUserId,
  isSaved,
  onReact,
  onComment,
  onShare,
  onSave,
  onBoost,
  onOpenProfile,
}: {
  post: SocialPost;
  author?: import('../../types/metshake').User;
  usersById: Record<string, import('../../types/metshake').User>;
  currentUserId?: string;
  isSaved: boolean;
  onReact: (r: ReactionType) => void;
  onComment: (text: string, parentId?: string) => void;
  onShare: () => void;
  onSave: () => void;
  onBoost: () => void;
  onOpenProfile: () => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  useClickOutside(menuRef, menuOpen, () => setMenuOpen(false));
  useClickOutside(pickerRef, pickerOpen, () => setPickerOpen(false));

  const myReaction = currentUserId ? post.reactions[currentUserId] : undefined;
  const reactionEntries = Object.values(post.reactions);
  const totalReactions = reactionEntries.length;

  const uniqueEmojis = Array.from(new Set(reactionEntries)).slice(0, 3);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(commentText);
    setCommentText('');
    setCommentsOpen(true);
  };

  const handleSubmitReply = (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onComment(replyText, parentId);
    setReplyText('');
    setReplyingToId(null);
  };

  return (
    <article className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-visible shadow-xs">
      {/* Header */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="cursor-pointer shrink-0"
          >
            <Avatar user={author} size="md" showOnline />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-display font-bold text-sm text-[#064E3B] dark:text-white hover:underline cursor-pointer"
              >
                {author?.fullName}
              </button>
              <VerifiedBadge user={author} />
              {post.feeling && (
                <span className="text-xs text-[#064E3B]/70 dark:text-white/80">
                  is feeling {post.feeling}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#064E3B]/65 dark:text-white/80">
              <span>{formatRelativeTime(post.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {post.privacy === 'Public' ? (
                  <Globe className="w-3 h-3" />
                ) : post.privacy === 'Local Area' ? (
                  <MapPin className="w-3 h-3" />
                ) : (
                  <Lock className="w-3 h-3" />
                )}
                {post.privacy}
              </span>
            </div>
          </div>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((m) => !m)}
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer text-[#064E3B] dark:text-white"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-lg py-1 z-30">
              <button
                type="button"
                onClick={() => {
                  onSave();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
              >
                {isSaved ? 'Remove from Saved' : 'Save Post'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onBoost();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
              >
                Boost Post
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Text */}
      {post.text && (
        <p className="px-4 pb-3 text-sm text-[#064E3B] dark:text-white leading-relaxed whitespace-pre-line">
          {post.text}
        </p>
      )}

      {/* Media */}
      {post.image && (
        <div className="w-full max-h-[380px] overflow-hidden bg-[#F2F8F5] dark:bg-[#091C12]">
          <SmartImage
            src={post.image}
            alt="Post attachment"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Counts bar */}
      <div className="px-4 py-2.5 flex items-center justify-between text-xs text-[#064E3B]/70 dark:text-white border-b border-[#D1E7DD]/60 dark:border-[#1E4631]">
        <div className="flex items-center gap-1.5">
          {uniqueEmojis.length > 0 && (
            <span className="inline-flex -space-x-1">
              {uniqueEmojis.map((r) => (
                <span key={r}>{REACTION_META[r].emoji}</span>
              ))}
            </span>
          )}
          <span className="font-mono-tabular">
            {totalReactions} {totalReactions === 1 ? 'reaction' : 'reactions'}
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono-tabular">
          <button
            type="button"
            onClick={() => setCommentsOpen((o) => !o)}
            className="hover:underline cursor-pointer"
          >
            {post.comments.length} comments
          </button>
          <span>{post.sharesCount} shares</span>
        </div>
      </div>

      {/* Action Buttons: Contact BEFORE Like on both Mobile & Desktop */}
      <div className="px-2 py-1.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-1 relative overflow-visible">
        <ContactMenuButton
          mobileNumber={author?.phone}
          whatsappNumber={author?.phone ? author.phone.replace(/\D/g, '') : undefined}
          contactName={author?.fullName}
          userId={post.authorId}
          contextTitle={post.text.slice(0, 48)}
          align="left"
        />

        <div
          ref={pickerRef}
          className="relative flex-1 min-w-fit"
          onMouseEnter={() => setPickerOpen(true)}
          onMouseLeave={() => setPickerOpen(false)}
        >
          {pickerOpen && (
            <div className="absolute bottom-full left-0 mb-1.5 px-2 py-1.5 rounded-2xl bg-white dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] shadow-xl flex items-center gap-1 z-40">
              {ALL_REACTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  title={REACTION_META[r].label}
                  onClick={() => {
                    onReact(r);
                    setPickerOpen(false);
                  }}
                  className="w-8 h-8 rounded-full hover:scale-125 transition-transform flex items-center justify-center text-lg cursor-pointer"
                >
                  {REACTION_META[r].emoji}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onReact(myReaction || 'like')}
            onContextMenu={(e) => {
              e.preventDefault();
              setPickerOpen((o) => !o);
            }}
            className={`w-full py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer ${
              myReaction
                ? REACTION_META[myReaction].colorClass
                : 'text-[#064E3B]/80 dark:text-white'
            }`}
          >
            {myReaction ? (
              <span>{REACTION_META[myReaction].emoji}</span>
            ) : (
              <ThumbsUp className="w-4 h-4 shrink-0" />
            )}
            <span>{myReaction ? REACTION_META[myReaction].label : 'Like'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCommentsOpen((o) => !o)}
          className="flex-1 min-w-fit py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#064E3B]/80 dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="flex-1 min-w-fit py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#064E3B]/80 dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={onBoost}
          className="flex-1 min-w-fit py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#064E3B]/80 dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
        >
          <Megaphone className="w-4 h-4 shrink-0" />
          <span>Boost</span>
        </button>
      </div>

      {/* Expandable Comments & Nested Replies */}
      {commentsOpen && (
        <div className="px-4 pb-4 pt-2 border-t border-[#D1E7DD]/60 dark:border-[#1E4631] space-y-3">
          {post.comments.map((c) => {
            const cAuthor = usersById[c.authorId];
            return (
              <div key={c.id} className="space-y-2">
                <div className="flex items-start gap-2">
                  <Avatar user={cAuthor} size="xs" />
                  <div className="flex-1">
                    <div className="inline-block rounded-2xl bg-[#F2F8F5] dark:bg-[#091C12] px-3 py-2">
                      <p className="text-xs font-bold text-[#064E3B] dark:text-white">
                        {cAuthor?.fullName}
                      </p>
                      <p className="text-xs text-[#064E3B]/85 dark:text-white/90 mt-0.5">
                        {c.text}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-1 px-2 text-[11px] text-[#064E3B]/60 dark:text-white/75">
                      <span>{formatRelativeTime(c.createdAt)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setReplyingToId(replyingToId === c.id ? null : c.id)
                        }
                        className="font-semibold hover:underline cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>

                    {/* Nested replies */}
                    {c.replies.length > 0 && (
                      <div className="mt-2 pl-4 space-y-2 border-l border-[#D1E7DD] dark:border-[#1E4631]">
                        {c.replies.map((rep) => {
                          const rAuthor = usersById[rep.authorId];
                          return (
                            <div key={rep.id} className="flex items-start gap-2">
                              <Avatar user={rAuthor} size="xs" />
                              <div className="rounded-2xl bg-[#F2F8F5] dark:bg-[#091C12] px-3 py-1.5">
                                <p className="text-[11px] font-bold text-[#064E3B] dark:text-white">
                                  {rAuthor?.fullName}
                                </p>
                                <p className="text-xs text-[#064E3B]/85 dark:text-white/90">
                                  {rep.text}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {replyingToId === c.id && (
                      <form
                        onSubmit={(e) => handleSubmitReply(e, c.id)}
                        className="mt-2 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to ${cAuthor?.fullName}...`}
                          className="flex-1 px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60"
                        />
                        <button
                          type="submit"
                          className="p-1.5 rounded-lg bg-[#0D9D4B] text-white cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
