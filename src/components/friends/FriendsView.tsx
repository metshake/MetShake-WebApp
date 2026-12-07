import React, { useState } from 'react';
import {
  Check,
  Handshake,
  MessageCircle,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { getContactsForRole } from '../../utils/marketplaceLogic';
import { Avatar, VerifiedBadge } from '../common/BrandAssets';

export function FriendsView() {
  const {
    currentUser,
    activeRole,
    users,
    usersById,
    friendIds,
    friendRequests,
    tradeRequests,
    respondFriendRequest,
    sendFriendRequest,
    respondTradeRequest,
    sendTradeRequest,
    openChatWithUser,
    openUserProfile,
  } = useMetShake();

  const [query, setQuery] = useState('');
  const [tradeNote, setTradeNote] = useState('');

  if (!currentUser) return null;

  const incomingFriends = friendRequests.filter(
    (fr) => fr.toUserId === currentUser.id && fr.status === 'pending'
  );
  const incomingTrades = tradeRequests.filter(
    (tr) => tr.toUserId === currentUser.id && tr.status === 'pending'
  );

  const roleContacts = getContactsForRole(activeRole, users, currentUser.id);

  const peopleYouMayKnow = roleContacts.filter(
    (u) =>
      !friendIds.includes(u.id) &&
      (query.trim() === '' ||
        u.fullName.toLowerCase().includes(query.toLowerCase()) ||
        u.location.city.toLowerCase().includes(query.toLowerCase()))
  );

  const allFriends = users.filter(
    (u) =>
      friendIds.includes(u.id) &&
      (query.trim() === '' ||
        u.fullName.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white">
            Friends, Trade Connections & Contacts
          </h1>
          <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-0.5">
            Showing {activeRole === 'buyer' ? 'Seller' : 'Buyer'} contacts aligned with your active role
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#064E3B]/50 dark:text-white/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search friends or cities..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white dark:placeholder:text-white/60"
          />
        </div>
      </div>

      {/* Incoming Friend Requests */}
      <section className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#0D9D4B]" />
          <span>Incoming Friend Requests ({incomingFriends.length})</span>
        </h2>

        {incomingFriends.length === 0 ? (
          <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
            You&apos;re all caught up on friend requests.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {incomingFriends.map((req) => {
              const sender = usersById[req.fromUserId];
              if (!sender) return null;
              return (
                <div
                  key={req.id}
                  className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar user={sender} size="md" showOnline />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openUserProfile(sender.id)}
                          className="text-sm font-bold text-[#064E3B] dark:text-white truncate hover:underline cursor-pointer"
                        >
                          {sender.fullName}
                        </button>
                        <VerifiedBadge user={sender} />
                      </div>
                      <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
                        {sender.location.area}, {sender.location.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondFriendRequest(req.id, true)}
                      className="flex-1 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => respondFriendRequest(req.id, false)}
                      className="flex-1 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Trade Requests */}
      <section className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white flex items-center gap-2">
          <Handshake className="w-4 h-4 text-[#0D9D4B]" />
          <span>Business & Trade Requests ({incomingTrades.length})</span>
        </h2>

        {incomingTrades.length === 0 ? (
          <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
            No pending business trade connections.
          </p>
        ) : (
          <div className="space-y-2.5">
            {incomingTrades.map((tr) => {
              const sender = usersById[tr.fromUserId];
              if (!sender) return null;
              return (
                <div
                  key={tr.id}
                  className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <Avatar user={sender} size="md" showOnline />
                    <div>
                      <p className="text-sm font-bold text-[#064E3B] dark:text-white">
                        {sender.fullName}
                      </p>
                      <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-0.5">
                        {tr.businessNote}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => respondTradeRequest(tr.id, true)}
                      className="px-3.5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#10B981] text-white text-xs font-semibold cursor-pointer"
                    >
                      Accept Trade
                    </button>
                    <button
                      type="button"
                      onClick={() => respondTradeRequest(tr.id, false)}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* People You May Know (Role-filtered) */}
      <section className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
            {activeRole === 'buyer'
              ? 'Verified Sellers You May Connect With'
              : 'Active Buyers You May Connect With'}
          </h2>
          <input
            type="text"
            value={tradeNote}
            onChange={(e) => setTradeNote(e.target.value)}
            placeholder="Optional trade request note..."
            className="px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs sm:w-64 dark:text-white dark:placeholder:text-white/60"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {peopleYouMayKnow.map((person) => (
            <div
              key={person.id}
              className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <Avatar user={person} size="md" showOnline />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openUserProfile(person.id)}
                      className="text-sm font-bold text-[#064E3B] dark:text-white truncate hover:underline cursor-pointer"
                    >
                      {person.fullName}
                    </button>
                    <VerifiedBadge user={person} />
                  </div>
                  <p className="text-xs text-[#064E3B]/65 dark:text-white/75 truncate">
                    {person.location.area}, {person.location.city} · Trust {person.trustScore}%
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => sendFriendRequest(person.id)}
                  className="flex-1 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Friend
                </button>
                <button
                  type="button"
                  onClick={() => sendTradeRequest(person.id, tradeNote)}
                  className="flex-1 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold cursor-pointer"
                >
                  Trade Connect
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* All Friends */}
      <section className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-[#0D9D4B]" />
          <span>All Friends & Online Contacts ({allFriends.length})</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {allFriends.map((friend) => (
            <div
              key={friend.id}
              className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar user={friend} size="sm" showOnline />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => openUserProfile(friend.id)}
                    className="text-xs font-bold text-[#064E3B] dark:text-white truncate hover:underline block cursor-pointer"
                  >
                    {friend.fullName}
                  </button>
                  <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75 truncate">
                    {friend.isOnline ? 'Online now' : `Active ${friend.lastActive || 'recently'}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openChatWithUser(friend.id)}
                className="p-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-[#0D9D4B] cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
