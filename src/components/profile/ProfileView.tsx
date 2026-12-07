import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  MapPin,
  MessageCircle,
  Moon,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { IMG_SHOWROOM } from '../../data/seedData';
import { imgbbAdapter } from '../../services/adapters';
import { formatPkr, formatRelativeTime } from '../../utils/marketplaceLogic';
import { Avatar, SmartImage, VerifiedBadge } from '../common/BrandAssets';
import { AnimatedLoopTabs } from '../common/AnimatedLoopTabs';

type ProfileTab =
  | 'posts'
  | 'listings'
  | 'requirements'
  | 'about'
  | 'friends'
  | 'photos'
  | 'videos';

export function ProfileView() {
  const {
    currentUser,
    viewedProfileUserId,
    usersById,
    users,
    posts,
    listings,
    requirements,
    reels,
    friendIds,
    updateProfile,
    verifyDemoMethod,
    setCreateStoryOpen,
    openChatWithUser,
    pushToast,
    isDarkMode,
    toggleDarkMode,
    showMatureContent,
    toggleMatureContent,
    setLocationModalOpen,
    selectedLocation,
  } = useMetShake();

  const profileUser =
    (viewedProfileUserId && usersById[viewedProfileUserId]) || currentUser;

  const [tab, setTab] = useState<ProfileTab>('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(profileUser?.fullName || '');
  const [editBio, setEditBio] = useState(profileUser?.bio || '');
  const [editPhone, setEditPhone] = useState(profileUser?.phone || '');

  useEffect(() => {
    if (!editOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editOpen]);

  if (!profileUser) return null;

  const isOwnProfile = currentUser?.id === profileUser.id;
  const userPosts = posts.filter(
    (p) => p.authorId === profileUser.id && (!p.isMature || showMatureContent)
  );
  const userListings = listings.filter(
    (l) => l.sellerId === profileUser.id && (!l.isMature || showMatureContent)
  );
  const userReqs = requirements.filter(
    (r) => r.buyerId === profileUser.id && (!r.isMature || showMatureContent)
  );
  const userVideos = reels.filter(
    (v) => v.authorId === profileUser.id && (!v.isMature || showMatureContent)
  );
  const userPhotos = [
    ...userListings.flatMap((l) => l.images),
    ...userPosts.map((p) => p.image).filter(Boolean),
  ] as string[];

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await imgbbAdapter.uploadImageFile(file);
    updateProfile({ coverPhoto: res.url });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: editName.trim() || profileUser.fullName,
      bio: editBio.trim(),
      phone: editPhone.trim(),
    });
    setEditOpen(false);
  };

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'posts', label: 'Posts' },
    { id: 'listings', label: 'Listings' },
    { id: 'requirements', label: 'Buyer Requirements' },
    { id: 'about', label: 'About & Settings' },
    { id: 'friends', label: 'Friends' },
    { id: 'photos', label: 'Photos' },
    { id: 'videos', label: 'Videos' },
  ];

  return (
    <div className="space-y-4">
      {/* Cover + Avatar + Identity Header (Clean non-overlapping layout across all viewports) */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden">
        <div className="relative h-40 sm:h-52 bg-gradient-to-r from-[#064E3B] to-[#0D9D4B]">
          <SmartImage
            src={profileUser.coverPhoto || IMG_SHOWROOM}
            alt="Profile cover"
            className="w-full h-full object-cover opacity-85"
          />
          {isOwnProfile && (
            <label className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-xs text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-black/80 shadow-md z-10">
              <Camera className="w-3.5 h-3.5" />
              <span>Edit Cover Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="px-4 sm:px-5 pb-5">
          {/* Avatar overlaps bottom-left of cover cleanly; name & actions stay below cover edge */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4 min-w-0">
              <div className="-mt-10 sm:-mt-12 w-fit rounded-full p-1 bg-white dark:bg-[#102A1D] shadow-md relative z-10 shrink-0">
                <Avatar user={profileUser} size="xl" showOnline />
              </div>
              <div className="pt-1 sm:pt-3 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#064E3B] dark:text-white leading-tight break-words">
                    {profileUser.fullName}
                  </h1>
                  <VerifiedBadge user={profileUser} />
                </div>
                <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-0.5 break-words">
                  @{profileUser.username} ·{' '}
                  {profileUser.primaryRole === 'buyer' ? 'Buyer' : 'Seller'} Account ·{' '}
                  {profileUser.friendsCount} friends
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pb-0.5">
              {isOwnProfile ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCreateStoryOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Story</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(profileUser.fullName);
                      setEditBio(profileUser.bio);
                      setEditPhone(profileUser.phone || '');
                      setEditOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openChatWithUser(profileUser.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>MetChat</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => pushToast('Profile link copied!', 'info')}
                className="p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] cursor-pointer"
                title="Share profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Trust & Verification Strip */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD]/60 dark:border-[#1E4631]">
              <span className="text-[11px] text-[#064E3B]/65 dark:text-white/80 block">
                Trust Score
              </span>
              <span className="font-mono-tabular font-bold text-sm text-[#0D9D4B] dark:text-[#34D399] inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                {profileUser.trustScore}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD]/60 dark:border-[#1E4631]">
              <span className="text-[11px] text-[#064E3B]/65 dark:text-white/80 block">
                Deal Rating
              </span>
              <span className="font-mono-tabular font-bold text-sm text-[#064E3B] dark:text-white inline-flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                {profileUser.rating} / 5.0
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD]/60 dark:border-[#1E4631]">
              <span className="text-[11px] text-[#064E3B]/65 dark:text-white/80 block">
                Completed Deals
              </span>
              <span className="font-mono-tabular font-bold text-sm text-[#064E3B] dark:text-white">
                {profileUser.completedDeals} Deals
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD]/60 dark:border-[#1E4631]">
              <span className="text-[11px] text-[#064E3B]/65 dark:text-white/80 block">
                Verification Status
              </span>
              <span className="text-xs font-bold text-[#064E3B] dark:text-white">
                {profileUser.isGoogleVerified && profileUser.isPhoneVerified
                  ? 'Google + Phone'
                  : profileUser.isGoogleVerified
                  ? 'Google Only'
                  : profileUser.isPhoneVerified
                  ? 'Phone Only'
                  : 'Unverified'}
              </span>
            </div>
          </div>

          {/* Demo Verification Adapter Actions for Own Profile */}
          {isOwnProfile &&
            (!profileUser.isGoogleVerified || !profileUser.isPhoneVerified) && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-amber-900 dark:text-amber-200 font-medium">
                  Complete verification adapters to unlock your verified badge (Demo Mode):
                </span>
                <div className="flex gap-2">
                  {!profileUser.isGoogleVerified && (
                    <button
                      type="button"
                      onClick={() => verifyDemoMethod('google')}
                      className="px-3 py-1.5 rounded-lg bg-[#0D9D4B] text-white font-semibold cursor-pointer"
                    >
                      Verify Google (Demo)
                    </button>
                  )}
                  {!profileUser.isPhoneVerified && (
                    <button
                      type="button"
                      onClick={() => verifyDemoMethod('phone')}
                      className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-semibold cursor-pointer"
                    >
                      Verify Phone OTP (Demo)
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Animated Looping Profile Tabs */}
          <div className="mt-4 pt-3 border-t border-[#D1E7DD] dark:border-[#1E4631]">
            <AnimatedLoopTabs
              items={tabs}
              activeId={tab}
              onChange={(id) => setTab(id as ProfileTab)}
              variant="tabs"
            />
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5">
        {tab === 'about' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                About {profileUser.fullName}
              </h2>
              <p className="text-sm text-[#064E3B]/80 dark:text-white/90 leading-relaxed mt-1">
                {profileUser.bio}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 text-[#064E3B] dark:text-white">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0D9D4B]" />
                  <span>
                    {profileUser.location.area}, {profileUser.location.city},{' '}
                    {profileUser.location.country}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9D4B]" />
                  <span>Member since {profileUser.memberSince}</span>
                </div>
              </div>
            </div>

            {isOwnProfile && (
              <div className="pt-4 border-t border-[#D1E7DD] dark:border-[#1E4631] space-y-2.5">
                <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                  Account & Content Preferences
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={toggleMatureContent}
                    className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {showMatureContent ? (
                        <Eye className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#064E3B]/60 dark:text-white/80 shrink-0" />
                      )}
                      <span>
                        <span className="block text-xs font-bold text-[#064E3B] dark:text-white">
                          18+ Mature & Sensitive
                        </span>
                        <span className="block text-[11px] text-[#064E3B]/65 dark:text-white/75">
                          Adult wellness & sensitive goods
                        </span>
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        showMatureContent
                          ? 'bg-amber-500 text-white'
                          : 'bg-white dark:bg-[#102A1D] text-[#064E3B]/70 dark:text-white/85'
                      }`}
                    >
                      {showMatureContent ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {isDarkMode ? (
                        <Sun className="w-4 h-4 text-[#34D399] shrink-0" />
                      ) : (
                        <Moon className="w-4 h-4 text-[#0D9D4B] shrink-0" />
                      )}
                      <span>
                        <span className="block text-xs font-bold text-[#064E3B] dark:text-white">
                          Display Theme
                        </span>
                        <span className="block text-[11px] text-[#064E3B]/65 dark:text-white/75">
                          Switch Light or Dark Mode
                        </span>
                      </span>
                    </span>
                    <span className="text-xs font-bold text-[#0D9D4B] dark:text-[#34D399]">
                      {isDarkMode ? 'Dark' : 'Light'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="w-full p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
                    <span>
                      <span className="block text-xs font-bold text-[#064E3B] dark:text-white">
                        Worldwide Feed Location
                      </span>
                      <span className="block text-[11px] text-[#064E3B]/65 dark:text-white/75">
                        {selectedLocation.area}, {selectedLocation.city},{' '}
                        {selectedLocation.country}
                      </span>
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                    Change
                  </span>
                </button>
              </div>
            )}

            {/* Customer Reviews */}
            <div className="pt-4 border-t border-[#D1E7DD] dark:border-[#1E4631] space-y-3">
              <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                Customer Deal Reviews
              </h3>
              {profileUser.reviews && profileUser.reviews.length > 0 ? (
                profileUser.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#064E3B] dark:text-white">{rev.authorName}</span>
                      <span className="text-amber-500 font-bold">
                        {rev.rating}.0 ★ · {rev.dealTitle}
                      </span>
                    </div>
                    <p className="text-xs text-[#064E3B]/80 dark:text-white/85 mt-1">
                      {rev.comment}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                  No written deal reviews yet.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'posts' && (
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Posts ({userPosts.length})
            </h2>
            {userPosts.length === 0 ? (
              <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                No social posts yet.
              </p>
            ) : (
              userPosts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]"
                >
                  <p className="text-sm text-[#064E3B] dark:text-white">{p.text}</p>
                  <p className="text-[11px] text-[#064E3B]/60 dark:text-white/75 mt-2">
                    {formatRelativeTime(p.createdAt)} · {Object.keys(p.reactions).length}{' '}
                    reactions
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'listings' && (
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Listings ({userListings.length})
            </h2>
            {userListings.length === 0 ? (
              <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                No active seller listings.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {userListings.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden"
                  >
                    <SmartImage
                      src={l.images[0]}
                      alt={l.title}
                      className="w-full h-32 object-cover"
                    />
                    <div className="p-3">
                      <p className="text-xs font-bold line-clamp-1 text-[#064E3B] dark:text-white">{l.title}</p>
                      <p className="text-xs font-mono-tabular font-bold text-[#0D9D4B] dark:text-[#34D399] mt-1">
                        {formatPkr(l.pricePkr)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'requirements' && (
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Buyer Requirements ({userReqs.length})
            </h2>
            {userReqs.length === 0 ? (
              <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                No buyer requirements posted.
              </p>
            ) : (
              userReqs.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]"
                >
                  <p className="text-sm font-bold text-[#064E3B] dark:text-white">{r.title}</p>
                  <p className="text-xs font-mono-tabular text-[#0D9D4B] dark:text-[#34D399] mt-1">
                    Budget {formatPkr(r.budgetPkr)} · {r.urgency}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'friends' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {users
              .filter((u) => friendIds.includes(u.id))
              .map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center gap-2.5"
                >
                  <Avatar user={f} size="sm" showOnline />
                  <div>
                    <p className="text-xs font-bold">{f.fullName}</p>
                    <p className="text-[11px] opacity-70">{f.location.city}</p>
                  </div>
                </div>
              ))}
          </div>
        )}

        {tab === 'photos' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {userPhotos.length === 0 ? (
              <p className="text-xs opacity-65 col-span-3">No photos uploaded yet.</p>
            ) : (
              userPhotos.map((src, i) => (
                <SmartImage
                  key={i}
                  src={src}
                  alt="User photo"
                  className="w-full h-32 object-cover rounded-xl"
                />
              ))
            )}
          </div>
        )}

        {tab === 'videos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {userVideos.length === 0 ? (
              <p className="text-xs opacity-65">No video reels uploaded yet.</p>
            ) : (
              userVideos.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl overflow-hidden bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]"
                >
                  <SmartImage
                    src={v.thumbnailUrl}
                    alt={v.title}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-3 text-xs font-bold">{v.title}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Modal with backdrop click-outside */}
      {editOpen && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditOpen(false);
          }}
          className="fixed inset-0 z-[85] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
              />
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
              />
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Bio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
