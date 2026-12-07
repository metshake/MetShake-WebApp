import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Handshake,
  Package,
  Trash2,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { formatPkr, formatRelativeTime } from '../../utils/marketplaceLogic';
import { SmartImage } from '../common/BrandAssets';

export function SavedDealsView() {
  const {
    savedItems,
    listings,
    requirements,
    posts,
    reels,
    toggleSaveItem,
  } = useMetShake();

  const [filter, setFilter] = useState<'all' | 'listing' | 'requirement' | 'post' | 'video'>('all');

  const items = savedItems.filter((s) =>
    filter === 'all' ? true : s.itemType === filter
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white">
            Saved Deals & Wishlist ({savedItems.length})
          </h1>
          <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
            Bookmarked products, services, buyer requirements, posts, and videos
          </p>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {(['all', 'listing', 'requirement', 'post', 'video'] as const).map(
            (f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  filter === f
                    ? 'bg-[#0D9D4B] text-white'
                    : 'bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white'
                }`}
              >
                {f}
              </button>
            )
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-10 text-center">
          <Bookmark className="w-8 h-8 text-[#0D9D4B] mx-auto mb-2 opacity-75" />
          <p className="text-sm font-bold">No saved items in this filter</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((sav) => {
            if (sav.itemType === 'listing') {
              const l = listings.find((x) => x.id === sav.itemId);
              if (!l) return null;
              return (
                <div
                  key={sav.id}
                  className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SmartImage
                      src={l.images[0]}
                      alt={l.title}
                      className="w-16 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-[#0D9D4B]">
                        Listing · {l.category}
                      </span>
                      <p className="font-bold text-sm truncate">{l.title}</p>
                      <p className="text-xs font-mono-tabular font-bold">
                        {formatPkr(l.pricePkr)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveItem('listing', l.id)}
                    className="p-2 rounded-xl hover:bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            if (sav.itemType === 'requirement') {
              const r = requirements.find((x) => x.id === sav.itemId);
              if (!r) return null;
              return (
                <div
                  key={sav.id}
                  className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#0D9D4B]">
                      Buyer Requirement · {r.category}
                    </span>
                    <p className="font-bold text-sm">{r.title}</p>
                    <p className="text-xs font-mono-tabular font-bold">
                      Budget {formatPkr(r.budgetPkr)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveItem('requirement', r.id)}
                    className="p-2 rounded-xl hover:bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            if (sav.itemType === 'post') {
              const p = posts.find((x) => x.id === sav.itemId);
              if (!p) return null;
              return (
                <div
                  key={sav.id}
                  className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#0D9D4B]">
                      Social Post
                    </span>
                    <p className="text-sm line-clamp-2">{p.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveItem('post', p.id)}
                    className="p-2 rounded-xl hover:bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            const v = reels.find((x) => x.id === sav.itemId);
            if (!v) return null;
            return (
              <div
                key={sav.id}
                className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SmartImage
                    src={v.thumbnailUrl}
                    alt={v.title}
                    className="w-16 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#0D9D4B]">
                      Saved Video · {v.durationLabel}
                    </span>
                    <p className="text-sm font-bold truncate">{v.title}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSaveItem('video', v.id)}
                  className="p-2 rounded-xl hover:bg-rose-50 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PersonalDashboardView() {
  const {
    currentUser,
    activeRole,
    listings,
    requirements,
    offers,
    deals,
    deleteListing,
    deleteRequirement,
    respondToOffer,
    setCreateListingOpen,
    setCreateRequirementOpen,
    usersById,
  } = useMetShake();

  if (!currentUser) return null;

  const myListings = listings.filter((l) => l.sellerId === currentUser.id);
  const myRequirements = requirements.filter(
    (r) => r.buyerId === currentUser.id
  );
  const myOffers = offers.filter(
    (o) => o.senderId === currentUser.id || o.recipientId === currentUser.id
  );
  const activeDeals = deals.filter(
    (d) =>
      (d.buyerId === currentUser.id || d.sellerId === currentUser.id) &&
      d.status !== 'completed' &&
      d.status !== 'cancelled'
  );
  const completedDeals = deals.filter(
    (d) =>
      (d.buyerId === currentUser.id || d.sellerId === currentUser.id) &&
      d.status === 'completed'
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white">
            {activeRole === 'buyer'
              ? 'Buyer Personal Dashboard'
              : 'Seller Personal Dashboard'}
          </h1>
          <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
            Manage your {activeRole === 'buyer' ? 'requirements, offers, and active deals' : 'listings, buyer requests, and deals'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            activeRole === 'buyer'
              ? setCreateRequirementOpen(true)
              : setCreateListingOpen(true)
          }
          className="px-4 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
        >
          {activeRole === 'buyer' ? '+ Post Requirement' : '+ Post Listing'}
        </button>
      </div>

      {/* Role-specific Primary Inventory */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
        <h2 className="font-display font-bold text-sm flex items-center gap-2">
          <Package className="w-4 h-4 text-[#0D9D4B]" />
          <span>
            {activeRole === 'buyer'
              ? `My Requirements (${myRequirements.length})`
              : `My Listings (${myListings.length})`}
          </span>
        </h2>

        {activeRole === 'buyer' ? (
          myRequirements.length === 0 ? (
            <p className="text-xs opacity-65">No posted buyer requirements yet.</p>
          ) : (
            myRequirements.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold">{r.title}</p>
                  <p className="text-xs font-mono-tabular text-[#0D9D4B]">
                    Budget {formatPkr(r.budgetPkr)} · {r.offersCount} offers · {r.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRequirement(r.id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )
        ) : myListings.length === 0 ? (
          <p className="text-xs opacity-65">No active seller listings yet.</p>
        ) : (
          myListings.map((l) => (
            <div
              key={l.id}
              className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold">{l.title}</p>
                <p className="text-xs font-mono-tabular text-[#0D9D4B]">
                  {formatPkr(l.pricePkr)} · {l.location.area} · {l.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteListing(l.id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Offers */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
        <h2 className="font-display font-bold text-sm flex items-center gap-2">
          <Handshake className="w-4 h-4 text-[#0D9D4B]" />
          <span>Offers & Quotations ({myOffers.length})</span>
        </h2>
        {myOffers.length === 0 ? (
          <p className="text-xs opacity-65">No active offers yet.</p>
        ) : (
          myOffers.map((o) => {
            const counterpart =
              usersById[
                o.senderId === currentUser.id ? o.recipientId : o.senderId
              ];
            return (
              <div
                key={o.id}
                className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-[#0D9D4B]">
                    {o.senderId === currentUser.id ? 'Sent to' : 'Received from'}{' '}
                    {counterpart?.fullName} · {o.status.toUpperCase()}
                  </p>
                  <p className="text-sm font-bold">{o.title}</p>
                  <p className="text-xs font-mono-tabular font-bold mt-0.5">
                    {formatPkr(o.amountPkr)}
                  </p>
                </div>
                {o.recipientId === currentUser.id && o.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondToOffer(o.id, 'accepted')}
                      className="px-3 py-1.5 rounded-lg bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respondToOffer(o.id, 'declined')}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#102A1D] border border-[#D1E7DD] text-xs font-semibold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Active & Completed Deals */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
        <h2 className="font-display font-bold text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0D9D4B]" />
          <span>
            Active & Completed Deals ({activeDeals.length + completedDeals.length})
          </span>
        </h2>
        {activeDeals.concat(completedDeals).map((d) => (
          <div
            key={d.id}
            className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-bold">{d.title}</p>
              <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
                {d.locationLabel} · {formatRelativeTime(d.updatedAt)} · Status:{' '}
                <strong className="text-[#0D9D4B] dark:text-[#34D399] uppercase">{d.status}</strong>
              </p>
            </div>
            <span className="font-mono-tabular font-bold text-sm text-[#0D9D4B]">
              {d.amountPkr > 0 ? formatPkr(d.amountPkr) : 'Agreed'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
