import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Send, Users, X } from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { formatRelativeTime } from '../../utils/marketplaceLogic';
import { Avatar, SmartImage } from '../common/BrandAssets';

export function GroupsView() {
  const {
    groups,
    currentUser,
    usersById,
    toggleGroupMembership,
    createGroup,
    addGroupPost,
  } = useMetShake();

  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Local Trade');
  const [locationLabel, setLocationLabel] = useState('Karachi, Pakistan');
  const [postText, setPostText] = useState('');

  useEffect(() => {
    if (!createOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCreateOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createOpen]);

  const yourGroups = groups.filter(
    (g) => currentUser && g.memberIds.includes(currentUser.id)
  );
  const discoverGroups = groups.filter(
    (g) => !currentUser || !g.memberIds.includes(currentUser.id)
  );

  const selectedGroup = groups.find((g) => g.id === activeGroupId) || null;

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    createGroup({
      name: name.trim(),
      description: description.trim(),
      category,
      locationLabel,
    });
    setName('');
    setDescription('');
    setCreateOpen(false);
  };

  if (selectedGroup) {
    const isMember = currentUser
      ? selectedGroup.memberIds.includes(currentUser.id)
      : false;
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setActiveGroupId(null)}
          className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline cursor-pointer"
        >
          ← Back to all Groups
        </button>

        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden">
          <div className={`h-36 bg-gradient-to-r ${selectedGroup.coverTone} relative`}>
            {selectedGroup.coverImage && (
              <SmartImage
                src={selectedGroup.coverImage}
                alt={selectedGroup.name}
                className="w-full h-full object-cover opacity-65"
              />
            )}
          </div>
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                {selectedGroup.category} · {selectedGroup.locationLabel}
              </p>
              <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white mt-0.5">
                {selectedGroup.name}
              </h1>
              <p className="text-sm text-[#064E3B]/75 dark:text-white/85 mt-1">
                {selectedGroup.description}
              </p>
              <p className="text-xs font-mono-tabular text-[#064E3B]/65 dark:text-white/75 mt-2">
                {selectedGroup.memberIds.length} members
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleGroupMembership(selectedGroup.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                isMember
                  ? 'bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-[#064E3B] dark:text-white'
                  : 'bg-[#0D9D4B] text-white'
              }`}
            >
              {isMember ? 'Leave Group' : 'Join Group'}
            </button>
          </div>
        </div>

        {/* Group Post Composer */}
        {isMember && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!postText.trim()) return;
              addGroupPost(selectedGroup.id, postText);
              setPostText('');
            }}
            className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex gap-2"
          >
            <input
              type="text"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder={`Start a discussion in ${selectedGroup.name}...`}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm dark:text-white dark:placeholder:text-white/60"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </form>
        )}

        {/* Group Discussions */}
        <div className="space-y-3">
          {selectedGroup.posts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-8 text-center text-sm text-[#064E3B]/70 dark:text-white/80">
              No discussions yet. Join and start the first thread!
            </div>
          ) : (
            selectedGroup.posts.map((gp) => {
              const author = usersById[gp.authorId];
              return (
                <div
                  key={gp.id}
                  className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar user={author} size="sm" />
                    <div>
                      <p className="text-xs font-bold text-[#064E3B] dark:text-white">
                        {author?.fullName}
                      </p>
                      <p className="text-[11px] text-[#064E3B]/60 dark:text-white/70">
                        {formatRelativeTime(gp.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#064E3B]/90 dark:text-white">
                    {gp.text}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white">
            MetShake Groups & Communities
          </h1>
          <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-0.5">
            Local trade circles, city buyer clubs, and professional skill guilds
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Group</span>
        </button>
      </div>

      {/* Your Groups */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white px-1">
          Your Groups ({yourGroups.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {yourGroups.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden flex flex-col"
            >
              <div className={`h-24 bg-gradient-to-r ${g.coverTone} relative`}>
                {g.coverImage && (
                  <SmartImage
                    src={g.coverImage}
                    alt={g.name}
                    className="w-full h-full object-cover opacity-70"
                  />
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                    {g.category}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGroupId(g.id)}
                    className="font-display font-bold text-sm text-[#064E3B] dark:text-white hover:underline text-left mt-0.5 cursor-pointer"
                  >
                    {g.name}
                  </button>
                  <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-1 line-clamp-2">
                    {g.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#D1E7DD]/60 dark:border-[#1E4631] text-xs">
                  <span className="inline-flex items-center gap-1 text-[#064E3B]/65 dark:text-white/75 font-mono-tabular">
                    <Users className="w-3.5 h-3.5" />
                    {g.memberIds.length} members
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveGroupId(g.id)}
                    className="font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline cursor-pointer"
                  >
                    Open Discussions
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Discover Groups */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white px-1">
          Discover Groups ({discoverGroups.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {discoverGroups.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#064E3B]/65 dark:text-white/75">
                  <MapPin className="w-3 h-3 text-[#0D9D4B]" />
                  <span>{g.locationLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGroupId(g.id)}
                  className="font-display font-bold text-sm text-[#064E3B] dark:text-white hover:underline text-left mt-1 cursor-pointer"
                >
                  {g.name}
                </button>
                <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-1 line-clamp-2">
                  {g.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#D1E7DD]/60 dark:border-[#1E4631]">
                <span className="text-xs font-mono-tabular text-[#064E3B]/65 dark:text-white/75">
                  {g.memberIds.length} members
                </span>
                <button
                  type="button"
                  onClick={() => toggleGroupMembership(g.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                >
                  Join Group
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {createOpen && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCreateOpen(false);
          }}
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                Create Community Group
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Group Name (e.g., Malir Solar & Tech Circle)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm dark:text-white dark:placeholder:text-white/60"
              />
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will members buy, sell, or discuss?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm dark:text-white dark:placeholder:text-white/60"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                  className="px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60"
                />
                <input
                  type="text"
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  placeholder="City / Region"
                  className="px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
