import React from 'react';
import {
  Check,
  Flame,
  Handshake,
  MessageSquare,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  formatPkr,
  getContactsForRole,
} from '../../utils/marketplaceLogic';
import { Avatar, SmartImage, VerifiedBadge } from '../common/BrandAssets';

/**
 * LEFT SIDEBAR (280px) — Live Activity & Community
 * Strictly mirrors role separation:
 * - Online contacts filtered by opposite role (Buyers see Sellers; Sellers see Buyers)
 * - Active ticker & Featured Deals aligned with active role
 */
export function LeftSidebar() {
  const {
    currentUser,
    activeRole,
    users,
    usersById,
    listings,
    requirements,
    friendRequests,
    tradeRequests,
    respondFriendRequest,
    respondTradeRequest,
    openChatWithUser,
    openUserProfile,
    setActiveTab,
  } = useMetShake();

  const oppositeContacts = currentUser
    ? getContactsForRole(activeRole, users, currentUser.id)
    : [];

  const sponsoredListings = listings.filter((l) => l.isSponsored && l.status === 'active');
  const openReqs = requirements.filter((r) => r.status === 'open').slice(0, 3);

  const incomingFriends = friendRequests.filter(
    (fr) => fr.toUserId === currentUser?.id && fr.status === 'pending'
  );
  const incomingTrades = tradeRequests.filter(
    (tr) => tr.toUserId === currentUser?.id && tr.status === 'pending'
  );

  return (
    <aside className="hidden lg:block w-[280px] shrink-0 space-y-4 sticky top-20 self-start max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-1">
      {/* Live Activity Ticker (Role-aware) */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white flex items-center gap-1.5 min-w-0">
            <Flame className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
            <span className="leading-snug">
              {activeRole === 'seller'
                ? 'Active Buyer Requests'
                : 'Sponsored Deals'}
            </span>
          </h3>
          <button
            type="button"
            onClick={() =>
              setActiveTab(activeRole === 'seller' ? 'reverse-requests' : 'marketplace')
            }
            className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all
          </button>
        </div>

        {activeRole === 'seller' ? (
          <div className="space-y-2.5">
            {openReqs.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => setActiveTab('reverse-requests')}
                className="w-full text-left p-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] hover:border-[#0D9D4B] border border-transparent transition-colors cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#064E3B] dark:text-white line-clamp-1">
                  {req.title}
                </p>
                <p className="text-[11px] text-[#0D9D4B] dark:text-[#34D399] font-mono-tabular font-semibold mt-1">
                  Budget {formatPkr(req.budgetPkr)} · {req.location.area}
                </p>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sponsoredListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  openChatWithUser(item.sellerId, item.title, item.id)
                }
                className="w-full flex items-center gap-2.5 text-left group cursor-pointer"
              >
                <SmartImage
                  src={item.images[0]}
                  alt={item.title}
                  className="w-14 h-12 rounded-lg object-cover shrink-0 border border-[#D1E7DD] dark:border-[#1E4631]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#064E3B] dark:text-white line-clamp-1 group-hover:text-[#0D9D4B]">
                    {item.title}
                  </p>
                  <p className="text-[11px] font-mono-tabular font-bold text-[#0D9D4B] dark:text-[#34D399]">
                    {formatPkr(item.pricePkr)}
                  </p>
                  <p className="text-[11px] text-[#064E3B]/60 dark:text-white/70 truncate">
                    Sponsored · {item.location.area}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Friend & Trade Requests */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white flex items-center gap-1.5 min-w-0">
            <UserPlus className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
            <span>Requests</span>
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab('friends')}
            className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            See all
          </button>
        </div>

        {incomingFriends.length === 0 && incomingTrades.length === 0 ? (
          <p className="text-xs text-[#064E3B]/65 dark:text-white/75">
            No pending friend or trade requests.
          </p>
        ) : (
          <div className="space-y-3">
            {incomingFriends.slice(0, 2).map((req) => {
              const sender = usersById[req.fromUserId];
              if (!sender) return null;
              return (
                <div
                  key={req.id}
                  className="pb-3 border-b border-[#D1E7DD]/60 dark:border-[#1E4631] last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar user={sender} size="sm" />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => openUserProfile(sender.id)}
                        className="text-xs font-bold text-[#064E3B] dark:text-white truncate hover:underline block cursor-pointer"
                      >
                        {sender.fullName}
                      </button>
                      <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75">
                        Friend Request · {sender.location.city}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => respondFriendRequest(req.id, true)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => respondFriendRequest(req.id, false)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {incomingTrades.slice(0, 1).map((tr) => {
              const sender = usersById[tr.fromUserId];
              if (!sender) return null;
              return (
                <div
                  key={tr.id}
                  className="pt-1"
                >
                  <div className="flex items-center gap-2">
                    <Handshake className="w-3.5 h-3.5 text-[#0D9D4B] shrink-0" />
                    <span className="text-xs font-bold text-[#064E3B] dark:text-white truncate">
                      {sender.fullName}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#064E3B]/75 dark:text-white/85 mt-1 line-clamp-2">
                    {tr.businessNote}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => respondTradeRequest(tr.id, true)}
                      className="flex-1 py-1.5 rounded-lg bg-[#064E3B] dark:bg-[#10B981] text-white text-xs font-semibold cursor-pointer"
                    >
                      Accept Trade
                    </button>
                    <button
                      type="button"
                      onClick={() => respondTradeRequest(tr.id, false)}
                      className="flex-1 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white text-xs font-semibold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Online Opposite-Role Contacts */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white min-w-0 truncate">
            {activeRole === 'buyer' ? 'Online Sellers' : 'Online Buyers'}
          </h3>
          <span className="text-[11px] font-mono-tabular text-[#0D9D4B] dark:text-[#34D399] font-semibold whitespace-nowrap shrink-0">
            {oppositeContacts.filter((u) => u.isOnline).length} active
          </span>
        </div>

        <div className="space-y-1.5">
          {oppositeContacts.map((contact) => (
            <button
              key={contact.id}
              type="button"
              onClick={() => openChatWithUser(contact.id)}
              className="w-full px-2 py-2 rounded-xl flex items-center gap-2.5 hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors text-left cursor-pointer"
            >
              <Avatar user={contact} size="sm" showOnline />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-semibold text-[#064E3B] dark:text-white truncate">
                    {contact.fullName}
                  </span>
                  <VerifiedBadge user={contact} />
                </div>
                <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75 truncate">
                  {contact.location.area}, {contact.location.city}
                </p>
              </div>
              <MessageSquare className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399] shrink-0 opacity-75" />
            </button>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex items-center justify-between text-[11px] text-[#064E3B]/70 dark:text-white/80">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#0D9D4B] shrink-0" />
            <span>Click any contact for MetChat</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
