import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Flag,
  Handshake,
  Heart,
  MapPin,
  Megaphone,
  MessageCircle,
  Package,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  Wrench,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  PRODUCT_CATEGORIES,
  SERVICE_CATEGORIES,
} from '../../data/locations';
import {
  buildWaterfallFeed,
  formatPkr,
  formatRelativeTime,
  getFilteredMarketplaceItems,
  getStoriesForRole,
} from '../../utils/marketplaceLogic';
import { BuyerRequirement, Listing } from '../../types/metshake';
import {
  Avatar,
  SmartImage,
  VerifiedBadge,
} from '../common/BrandAssets';
import { AnimatedLoopTabs } from '../common/AnimatedLoopTabs';
import { ContactMenuButton } from '../common/ContactMenuButton';
import { OpenStreetMapPreview } from '../common/OpenStreetMapPreview';

export function MarketplaceFeed({
  viewMode,
}: {
  viewMode: 'marketplace' | 'reverse-requests';
}) {
  const {
    currentUser,
    activeRole,
    switchRole,
    categoryType,
    setCategoryType,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    selectedLocation,
    setLocationModalOpen,
    showMatureContent,
    toggleMatureContent,
    listings,
    requirements,
    offers,
    usersById,
    stories,
    setActiveStoryId,
    setCreateStoryOpen,
    setCreateListingOpen,
    setCreateRequirementOpen,
    setOfferModalRequirement,
    setBoostTarget,
    toggleListingLike,
    toggleRequirementLike,
    toggleSaveItem,
    isItemSaved,
    openChatWithUser,
    openUserProfile,
    respondToOffer,
    reportItem,
    pushToast,
    trackMapOpen,
  } = useMetShake();

  const [visibleLevels, setVisibleLevels] = useState<number>(3);

  const categories =
    categoryType === 'products' ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES;

  const roleStories = currentUser
    ? getStoriesForRole(activeRole, stories, currentUser.id)
    : [];

  // If Buyer clicks "Reverse Requests" tab, show Buyer's own posted requirements & incoming offers
  const showBuyerOwnRequestsView =
    activeRole === 'buyer' && viewMode === 'reverse-requests';

  const myPostedRequirements = requirements.filter(
    (r) => r.buyerId === currentUser?.id
  );
  const incomingOffersForMe = offers.filter(
    (o) => o.recipientId === currentUser?.id
  );

  // Strict Role-Separated Main Feed
  const filteredResult = getFilteredMarketplaceItems({
    activeRole,
    categoryType,
    selectedCategory,
    searchQuery,
    showMatureContent,
    listings,
    requirements,
    usersById,
  });

  const waterfallSections =
    filteredResult.mode === 'buyer'
      ? buildWaterfallFeed(filteredResult.items, selectedLocation)
      : buildWaterfallFeed(filteredResult.items, selectedLocation);

  const shownSections = waterfallSections.slice(0, visibleLevels);
  const hasMoreLevels = visibleLevels < waterfallSections.length;

  return (
    <div className="space-y-4">
      {/* Page Heading, Location & Primary Role Action */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#0D9D4B] dark:text-[#34D399]">
              <span>
                {activeRole === 'buyer'
                  ? 'MetShop · Seller Listings Only'
                  : 'Reverse Marketplace · Buyer Requirements'}
              </span>
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-[#064E3B] dark:text-white hover:border-[#0D9D4B] cursor-pointer max-w-full"
              >
                <MapPin className="w-3 h-3 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
                <span className="truncate">
                  {selectedLocation.area}, {selectedLocation.city}, {selectedLocation.country}
                </span>
              </button>
            </div>

            <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#064E3B] dark:text-white leading-snug">
              {showBuyerOwnRequestsView
                ? 'My Posted Requirements & Offers'
                : activeRole === 'buyer'
                ? 'Explore Verified Products & Services'
                : 'Live Buyer Requirements & Leads'}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeRole === 'buyer' ? (
              <button
                type="button"
                onClick={() => setCreateRequirementOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Post a Requirement</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCreateListingOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#10B981] hover:opacity-95 text-white text-xs sm:text-sm font-semibold shadow-xs transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Post Product / Service</span>
              </button>
            )}
          </div>
        </div>

        {/* Products vs Services strict separator + Animated Looping Category chips */}
        {!showBuyerOwnRequestsView && (
          <div className="mt-4 pt-4 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryType('products');
                    setSelectedCategory('All');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    categoryType === 'products'
                      ? 'bg-white dark:bg-[#102A1D] text-[#0D9D4B] dark:text-[#34D399] shadow-xs'
                      : 'text-[#064E3B]/75 dark:text-white/80'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Products</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryType('services');
                    setSelectedCategory('All');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    categoryType === 'services'
                      ? 'bg-white dark:bg-[#102A1D] text-[#0D9D4B] dark:text-[#34D399] shadow-xs'
                      : 'text-[#064E3B]/75 dark:text-white/80'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Services</span>
                </button>
              </div>

              <span className="text-xs text-[#064E3B]/70 dark:text-white/80 font-mono-tabular">
                {filteredResult.items.length} matching {categoryType}
              </span>
            </div>

            <AnimatedLoopTabs
              items={categories.map((cat) => ({ id: cat, label: cat }))}
              activeId={selectedCategory}
              onChange={setSelectedCategory}
              variant="chips"
            />
          </div>
        )}
      </div>

      {/* Stories Strip (Role-separated) */}
      {!showBuyerOwnRequestsView && (
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-3.5">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs font-bold text-[#064E3B] dark:text-white">
              {activeRole === 'buyer' ? 'Seller Stories' : 'Buyer Stories'}
            </span>
            <span className="text-[11px] text-[#064E3B]/65 dark:text-white/75">
              24h live updates
            </span>
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCreateStoryOpen(true)}
              className="w-24 h-32 shrink-0 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-dashed border-[#0D9D4B] flex flex-col items-center justify-center gap-1.5 p-2 text-center hover:bg-emerald-50 dark:hover:bg-[#133322] transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#0D9D4B] text-white flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-[#064E3B] dark:text-white leading-tight">
                Create Story
              </span>
            </button>

            {roleStories.map((story) => {
              const author = usersById[story.authorId];
              const viewed = currentUser
                ? story.viewedBy.includes(currentUser.id)
                : false;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStoryId(story.id)}
                  className="relative w-24 h-32 shrink-0 rounded-xl overflow-hidden border border-[#D1E7DD] dark:border-[#1E4631] group text-left cursor-pointer"
                >
                  <SmartImage
                    src={story.mediaUrl}
                    alt={story.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div
                    className={`absolute top-2 left-2 rounded-full p-0.5 ${
                      viewed
                        ? 'bg-white/50'
                        : 'bg-[#0D9D4B]'
                    }`}
                  >
                    <Avatar user={author} size="xs" />
                  </div>
                  <p className="absolute bottom-1.5 left-1.5 right-1.5 text-[11px] font-semibold text-white line-clamp-2 leading-tight">
                    {author?.fullName}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Buyer's Own Requirements & Incoming Offers View */}
      {showBuyerOwnRequestsView ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-emerald-50/70 dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#064E3B] dark:text-white">
                Want to browse other buyers&apos; requirements as a seller?
              </p>
              <p className="text-xs text-[#064E3B]/75 dark:text-white/80">
                MetShake strictly separates buyer and seller feeds. Switch to Seller Mode to pitch offers on active buyer demands.
              </p>
            </div>
            <button
              type="button"
              onClick={() => switchRole('seller')}
              className="px-4 py-2 rounded-xl bg-[#064E3B] dark:bg-[#10B981] text-white text-xs font-semibold shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Switch to Seller Mode</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-4">
            <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Incoming Seller Offers ({incomingOffersForMe.length})
            </h2>
            {incomingOffersForMe.length === 0 ? (
              <p className="text-sm text-[#064E3B]/70 dark:text-white/80">
                No seller offers yet. Post a requirement to receive competitive PKR quotes.
              </p>
            ) : (
              <div className="space-y-3">
                {incomingOffersForMe.map((offer) => {
                  const seller = usersById[offer.senderId];
                  return (
                    <div
                      key={offer.id}
                      className="p-4 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399]">
                          {seller?.fullName} · {offer.status.toUpperCase()}
                        </p>
                        <p className="font-display font-bold text-sm text-[#064E3B] dark:text-white mt-0.5">
                          {offer.title}
                        </p>
                        <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-1">
                          {offer.message}
                        </p>
                        <p className="text-sm font-mono-tabular font-extrabold text-[#0D9D4B] dark:text-[#34D399] mt-1.5">
                          Quoted: {formatPkr(offer.amountPkr)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {offer.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => respondToOffer(offer.id, 'accepted')}
                              className="px-3.5 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                            >
                              Accept Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToOffer(offer.id, 'declined')}
                              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold dark:text-white cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            openChatWithUser(offer.senderId, offer.title)
                          }
                          className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          MetChat
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white px-1">
              Your Posted Requirements ({myPostedRequirements.length})
            </h2>
            {myPostedRequirements.map((req) => (
              <RequirementCard
                key={req.id}
                req={req}
                buyer={usersById[req.buyerId]}
                currentUserId={currentUser?.id}
                isSellerMode={false}
                isSaved={isItemSaved('requirement', req.id)}
                onToggleSave={() => toggleSaveItem('requirement', req.id)}
                onToggleLike={() => toggleRequirementLike(req.id)}
                onOpenChat={() => openChatWithUser(req.buyerId, req.title, undefined, req.id)}
                onSendOffer={() => {}}
                onShare={() => pushToast('Requirement link copied!', 'info')}
                onOpenProfile={() => openUserProfile(req.buyerId)}
                onMapOpen={trackMapOpen}
                onReport={() =>
                  reportItem({
                    targetType: 'requirement',
                    targetId: req.id,
                    targetTitle: req.title,
                    reason: 'Flagged by user for review',
                  })
                }
              />
            ))}
          </div>
        </div>
      ) : (
        /* 4-Level Geographic Waterfall Feed */
        <div className="space-y-6">
          {shownSections.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#0D9D4B] mx-auto opacity-75" />
              <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                No matching {categoryType} found
              </h3>
              <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
                Try clearing your search query or selecting &ldquo;All&rdquo; categories.
              </p>
              {!showMatureContent && selectedCategory === 'Wellness & Health' && (
                <button
                  type="button"
                  onClick={toggleMatureContent}
                  className="mt-2 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Enable 18+ Mature & Sensitive Content
                </button>
              )}
            </div>
          ) : (
            shownSections.map((section) => (
              <section key={section.level} className="space-y-3">
                {/* Waterfall Level Separator */}
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631]">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#064E3B] dark:text-white">
                      <MapPin className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399]" />
                      <span>{section.title}</span>
                    </div>
                    <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75 mt-0.5">
                      {section.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-tabular font-semibold text-[#0D9D4B] dark:text-[#34D399] shrink-0">
                    Level {section.level} · {section.items.length}
                  </span>
                </div>

                {/* Cards inside Level */}
                <div className="space-y-4">
                  {filteredResult.mode === 'buyer'
                    ? (section.items as Listing[]).map((listing) => (
                        <ListingCard
                          key={listing.id}
                          listing={listing}
                          seller={usersById[listing.sellerId]}
                          currentUserId={currentUser?.id}
                          isSaved={isItemSaved('listing', listing.id)}
                          onToggleSave={() => toggleSaveItem('listing', listing.id)}
                          onToggleLike={() => toggleListingLike(listing.id)}
                          onOpenChat={() =>
                            openChatWithUser(
                              listing.sellerId,
                              listing.title,
                              listing.id
                            )
                          }
                          onBoost={() =>
                            setBoostTarget({
                              type: 'listing',
                              id: listing.id,
                              title: listing.title,
                            })
                          }
                          onShare={() => pushToast('Listing link copied to clipboard!', 'info')}
                          onOpenProfile={() => openUserProfile(listing.sellerId)}
                          onMapOpen={trackMapOpen}
                          onReport={() =>
                            reportItem({
                              targetType: 'listing',
                              targetId: listing.id,
                              targetTitle: listing.title,
                              reason: 'Reported from marketplace feed',
                            })
                          }
                        />
                      ))
                    : (section.items as BuyerRequirement[]).map((req) => (
                        <RequirementCard
                          key={req.id}
                          req={req}
                          buyer={usersById[req.buyerId]}
                          currentUserId={currentUser?.id}
                          isSellerMode
                          isSaved={isItemSaved('requirement', req.id)}
                          onToggleSave={() => toggleSaveItem('requirement', req.id)}
                          onToggleLike={() => toggleRequirementLike(req.id)}
                          onOpenChat={() =>
                            openChatWithUser(
                              req.buyerId,
                              req.title,
                              undefined,
                              req.id
                            )
                          }
                          onSendOffer={() => setOfferModalRequirement(req)}
                          onShare={() => pushToast('Requirement link copied!', 'info')}
                          onOpenProfile={() => openUserProfile(req.buyerId)}
                          onMapOpen={trackMapOpen}
                          onReport={() =>
                            reportItem({
                              targetType: 'requirement',
                              targetId: req.id,
                              targetTitle: req.title,
                              reason: 'Reported from reverse marketplace',
                            })
                          }
                        />
                      ))}
                </div>
              </section>
            ))
          )}

          {hasMoreLevels && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLevels((v) => v + 1)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-xs font-bold text-[#064E3B] dark:text-white shadow-xs transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4 text-[#0D9D4B]" />
                <span>Load More Geographic Levels</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ListingCard({
  listing,
  seller,
  currentUserId,
  isSaved,
  onToggleSave,
  onToggleLike,
  onOpenChat,
  onBoost,
  onShare,
  onOpenProfile,
  onMapOpen,
  onReport,
}: {
  listing: Listing;
  seller?: import('../../types/metshake').User;
  currentUserId?: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onToggleLike: () => void;
  onOpenChat: () => void;
  onBoost: () => void;
  onShare: () => void;
  onOpenProfile: () => void;
  onMapOpen?: () => void;
  onReport: () => void;
}) {
  const liked = currentUserId ? listing.likes.includes(currentUserId) : false;
  const [showMap, setShowMap] = useState(false);

  return (
    <article className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-visible shadow-xs hover:shadow-md transition-shadow">
      {/* Header: Seller Info */}
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="cursor-pointer shrink-0"
          >
            <Avatar user={seller} size="md" showOnline />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-display font-bold text-sm text-[#064E3B] dark:text-white truncate hover:underline cursor-pointer"
              >
                {seller?.fullName || 'Verified Seller'}
              </button>
              <VerifiedBadge user={seller} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#064E3B]/70 dark:text-white/80">
              <button
                type="button"
                onClick={() => {
                  const next = !showMap;
                  setShowMap(next);
                  if (next && onMapOpen) onMapOpen();
                }}
                className="inline-flex items-center gap-1 hover:text-[#0D9D4B] dark:hover:text-[#34D399] cursor-pointer"
              >
                <MapPin className="w-3 h-3 text-[#0D9D4B] dark:text-[#34D399]" />
                <span>
                  {listing.location.area}, {listing.location.city}
                </span>
              </button>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(listing.createdAt)}</span>
              {seller && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#0D9D4B] dark:text-[#34D399] font-medium font-mono-tabular">
                    <ShieldCheck className="w-3 h-3" />
                    {seller.trustScore}% ({seller.rating}★)
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onReport}
          title="Report listing"
          className="p-1.5 rounded-lg text-[#064E3B]/60 dark:text-white/70 hover:text-rose-600 hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
        >
          <Flag className="w-4 h-4" />
        </button>
      </div>

      {/* Media */}
      <div className="relative aspect-[16/10] w-full bg-[#F2F8F5] dark:bg-[#091C12] overflow-hidden">
        <SmartImage
          src={listing.images[0]}
          alt={listing.title}
          fallbackTitle={listing.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between pointer-events-none gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-sm text-white font-mono-tabular text-sm font-extrabold">
            {formatPkr(listing.pricePkr)}
          </div>
          <div className="flex items-center gap-1.5">
            {listing.isMature && (
              <span className="px-2 py-1 rounded-lg bg-amber-600/95 text-white text-[11px] font-bold">
                18+
              </span>
            )}
            {listing.isSponsored && (
              <span className="px-2.5 py-1 rounded-lg bg-[#0D9D4B]/90 text-white text-[11px] font-semibold">
                Sponsored
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 text-xs text-[#064E3B]/70 dark:text-white/80">
              <span>{listing.category}</span>
              {listing.condition && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{listing.condition}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{listing.kind === 'product' ? 'Product' : 'Service'}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !showMap;
                setShowMap(next);
                if (next && onMapOpen) onMapOpen();
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-[11px] font-semibold text-[#064E3B] dark:text-white hover:border-[#0D9D4B] cursor-pointer shrink-0"
            >
              <MapPin className="w-3 h-3 text-[#0D9D4B] dark:text-[#34D399]" />
              <span>{showMap ? 'Hide Map' : 'Map'}</span>
            </button>
          </div>
          <h2 className="font-display font-bold text-base sm:text-lg text-[#064E3B] dark:text-white leading-snug">
            {listing.title}
          </h2>
          <p className="mt-1 text-sm text-[#064E3B]/85 dark:text-white/90 leading-relaxed line-clamp-3">
            {listing.description}
          </p>
        </div>

        {showMap && (
          <OpenStreetMapPreview location={listing.location} compact />
        )}

        {/* Action Buttons — Contact placed immediately BEFORE Like on both desktop & mobile (shown only if number provided) */}
        <div className="pt-2 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <ContactMenuButton
              whatsappNumber={
                listing.whatsappEnabled
                  ? listing.whatsappNumber || seller?.phone
                  : undefined
              }
              mobileNumber={
                listing.contactPhone ||
                (listing.whatsappEnabled ? seller?.phone : undefined)
              }
              contactName={seller?.fullName}
              userId={listing.sellerId}
              contextTitle={listing.title}
              listingId={listing.id}
            />

            <button
              type="button"
              onClick={onToggleLike}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                liked
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                  : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              <span className="font-mono-tabular">{listing.likes.length}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSave}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399]'
                  : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={onBoost}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Boost</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>MetChat</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function RequirementCard({
  req,
  buyer,
  currentUserId,
  isSellerMode,
  isSaved,
  onToggleSave,
  onToggleLike,
  onOpenChat,
  onSendOffer,
  onShare,
  onOpenProfile,
  onMapOpen,
  onReport,
}: {
  req: BuyerRequirement;
  buyer?: import('../../types/metshake').User;
  currentUserId?: string;
  isSellerMode: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
  onToggleLike: () => void;
  onOpenChat: () => void;
  onSendOffer: () => void;
  onShare: () => void;
  onOpenProfile: () => void;
  onMapOpen?: () => void;
  onReport: () => void;
}) {
  const liked = currentUserId ? req.likes.includes(currentUserId) : false;
  const [showMap, setShowMap] = useState(false);

  return (
    <article className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 sm:p-5 shadow-xs hover:shadow-md transition-shadow space-y-3 overflow-visible">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="cursor-pointer shrink-0"
          >
            <Avatar user={buyer} size="md" showOnline />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenProfile}
                className="font-display font-bold text-sm text-[#064E3B] dark:text-white truncate hover:underline cursor-pointer"
              >
                {buyer?.fullName || 'Verified Buyer'}
              </button>
              <VerifiedBadge user={buyer} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#064E3B]/70 dark:text-white/80">
              <button
                type="button"
                onClick={() => {
                  const next = !showMap;
                  setShowMap(next);
                  if (next && onMapOpen) onMapOpen();
                }}
                className="inline-flex items-center gap-1 hover:text-[#0D9D4B] dark:hover:text-[#34D399] cursor-pointer"
              >
                <MapPin className="w-3 h-3 text-[#0D9D4B] dark:text-[#34D399]" />
                <span>{req.location.area}, {req.location.city}</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(req.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{req.urgency}</span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="block text-[11px] font-medium text-[#064E3B]/70 dark:text-white/75">
            Target Budget
          </span>
          <span className="font-mono-tabular font-extrabold text-sm sm:text-base text-[#0D9D4B] dark:text-[#34D399]">
            {formatPkr(req.budgetPkr)}
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 text-xs text-[#064E3B]/70 dark:text-white/80">
            <span>Buyer Request</span>
            <span aria-hidden="true">·</span>
            <span>{req.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{req.offersCount} seller offers</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !showMap;
              setShowMap(next);
              if (next && onMapOpen) onMapOpen();
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-[11px] font-semibold text-[#064E3B] dark:text-white hover:border-[#0D9D4B] cursor-pointer shrink-0"
          >
            <MapPin className="w-3 h-3 text-[#0D9D4B] dark:text-[#34D399]" />
            <span>{showMap ? 'Hide Map' : 'Map'}</span>
          </button>
        </div>
        <h2 className="font-display font-bold text-base sm:text-lg text-[#064E3B] dark:text-white leading-snug">
          {req.title}
        </h2>
        <p className="mt-1.5 text-sm text-[#064E3B]/85 dark:text-white/90 leading-relaxed">
          {req.description}
        </p>
      </div>

      {showMap && (
        <OpenStreetMapPreview location={req.location} compact />
      )}

      {req.images.length > 0 && (
        <div className="rounded-xl overflow-hidden aspect-[16/8] bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD]/60 dark:border-[#1E4631]">
          <SmartImage
            src={req.images[0]}
            alt={req.title}
            fallbackTitle={req.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Action Buttons — Contact placed immediately BEFORE Like on both desktop & mobile (shown only if number provided) */}
      <div className="pt-2 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <ContactMenuButton
            whatsappNumber={
              req.contactPreference === 'MetChat & Phone' && buyer?.phone
                ? buyer.phone.replace(/\D/g, '')
                : undefined
            }
            mobileNumber={
              req.contactPreference === 'MetChat & Phone' ? buyer?.phone : undefined
            }
            contactName={buyer?.fullName}
            userId={req.buyerId}
            contextTitle={req.title}
            requirementId={req.id}
          />

          <button
            type="button"
            onClick={onToggleLike}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              liked
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
            <span className="font-mono-tabular">{req.likes.length}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              isSaved
                ? 'bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399]'
                : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B]/80 dark:text-white cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={onReport}
            title="Report requirement"
            className="p-1.5 rounded-lg text-[#064E3B]/60 dark:text-white/70 hover:text-rose-600 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold whitespace-nowrap text-[#064E3B] dark:text-white hover:border-[#0D9D4B] cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>MetChat</span>
          </button>
          {isSellerMode && (
            <button
              type="button"
              onClick={onSendOffer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Send Offer / Pitch</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
