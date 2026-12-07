import React from 'react';
import {
  Bookmark,
  ChevronRight,
  FileText,
  Handshake,
  Home,
  MapPin,
  Megaphone,
  Package,
  ShieldAlert,
  ShieldCheck,
  Store,
  Tv,
  Users,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { MainTab } from '../../types/metshake';
import { isAuthorizedAdmin } from '../../utils/marketplaceLogic';
import { Avatar, VerifiedBadge } from '../common/BrandAssets';

/**
 * RIGHT SIDEBAR (280px) — Profile Summary, Worldwide Location Selector & Navigation
 */
export function RightSidebar() {
  const {
    currentUser,
    activeRole,
    activeTab,
    setActiveTab,
    selectedLocation,
    setLocationModalOpen,
    savedItems,
    listings,
    requirements,
  } = useMetShake();

  const myListingCount = listings.filter(
    (l) => l.sellerId === currentUser?.id
  ).length;
  const myRequirementCount = requirements.filter(
    (r) => r.buyerId === currentUser?.id
  ).length;

  const navTools: {
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'home',
      label: 'Home Feed',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'marketplace',
      label: 'MetShop',
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'reverse-requests',
      label: 'Reverse Requests',
      icon: <Handshake className="w-4 h-4" />,
    },
    {
      id: 'dashboard',
      label: activeRole === 'seller' ? 'My Listings' : 'My Requirements',
      icon:
        activeRole === 'seller' ? (
          <Package className="w-4 h-4" />
        ) : (
          <FileText className="w-4 h-4" />
        ),
      badge: activeRole === 'seller' ? myListingCount : myRequirementCount,
    },
    {
      id: 'saved',
      label: 'Saved Deals / Wishlist',
      icon: <Bookmark className="w-4 h-4" />,
      badge: savedItems.length,
    },
    {
      id: 'friends',
      label: 'Friends & Trade',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'watch',
      label: 'MetTape',
      icon: <Tv className="w-4 h-4" />,
    },
    {
      id: 'groups',
      label: 'Groups',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'ads',
      label: 'Ads Manager',
      icon: <Megaphone className="w-4 h-4" />,
    },
  ];

  const showAdmin = isAuthorizedAdmin(currentUser);

  return (
    <aside className="hidden lg:block w-[280px] shrink-0 space-y-4 sticky top-20 self-start max-h-[calc(100vh-5.5rem)] overflow-y-auto pl-1">
      {/* Current User Profile Card + Worldwide Address Selector */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="w-full flex items-center gap-3 text-left group cursor-pointer"
        >
          <Avatar user={currentUser} size="md" showOnline />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <p className="font-display font-bold text-sm text-[#064E3B] dark:text-white truncate group-hover:text-[#0D9D4B]">
                {currentUser?.fullName}
              </p>
              <VerifiedBadge user={currentUser} />
            </div>
            <p className="text-xs text-[#064E3B]/70 dark:text-white/80 truncate">
              {activeRole === 'buyer' ? 'Buyer Mode' : 'Seller Mode'} · @{currentUser?.username}
            </p>
          </div>
        </button>

        {/* Address / Worldwide Location Selector right under profile name */}
        <button
          type="button"
          onClick={() => setLocationModalOpen(true)}
          title="Change worldwide city or neighborhood"
          className="mt-3 w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer group"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
            <span className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wide text-[#064E3B]/60 dark:text-white/70 font-semibold">
                Location
              </span>
              <span className="block text-xs font-semibold text-[#064E3B] dark:text-white truncate">
                {selectedLocation.area}, {selectedLocation.city}, {selectedLocation.country}
              </span>
            </span>
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#064E3B]/50 dark:text-white/60 group-hover:text-[#0D9D4B] shrink-0" />
        </button>

        <div className="mt-3 pt-3 border-t border-[#D1E7DD]/70 dark:border-[#1E4631] grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12]">
            <span className="text-[11px] text-[#064E3B]/65 dark:text-white/75 block">
              Trust Score
            </span>
            <span className="font-mono-tabular font-bold text-[#0D9D4B] dark:text-[#34D399] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {currentUser?.trustScore}%
            </span>
          </div>
          <div className="p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12]">
            <span className="text-[11px] text-[#064E3B]/65 dark:text-white/75 block">
              Completed Deals
            </span>
            <span className="font-mono-tabular font-bold text-[#064E3B] dark:text-white">
              {currentUser?.completedDeals} ({currentUser?.rating}★)
            </span>
          </div>
        </div>
      </div>

      {/* Navigation & Tools */}
      <nav className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-2 space-y-0.5">
        {navTools.map((tool) => {
          const active = activeTab === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTab(tool.id)}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <span className="shrink-0">{tool.icon}</span>
                <span className="truncate whitespace-nowrap">{tool.label}</span>
              </span>
              {typeof tool.badge === 'number' && (
                <span
                  className={`font-mono-tabular text-[11px] px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F2F8F5] dark:bg-[#091C12] text-[#0D9D4B] dark:text-[#34D399]'
                  }`}
                >
                  {tool.badge}
                </span>
              )}
            </button>
          );
        })}

        {showAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer mt-1 border-t border-[#D1E7DD]/60 dark:border-[#1E4631] ${
              activeTab === 'admin'
                ? 'bg-[#064E3B] text-white'
                : 'text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Master Admin Panel</span>
            </span>
          </button>
        )}
      </nav>
    </aside>
  );
}
