import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  FileText,
  Handshake,
  HelpCircle,
  LogOut,
  MapPin,
  Megaphone,
  Moon,
  Package,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Store,
  Sun,
  Tv,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { MainTab } from '../../types/metshake';
import { isAuthorizedAdmin } from '../../utils/marketplaceLogic';
import { Avatar, VerifiedBadge } from '../common/BrandAssets';

/**
 * Native Facebook-style full-screen Menu screen for mobile & compact viewports.
 */
export function MobileMenuView() {
  const {
    currentUser,
    activeRole,
    switchRole,
    setActiveTab,
    isDarkMode,
    toggleDarkMode,
    showMatureContent,
    toggleMatureContent,
    selectedLocation,
    setLocationModalOpen,
    savedItems,
    listings,
    requirements,
    searchQuery,
    setSearchQuery,
    logout,
    pushToast,
  } = useMetShake();

  const [settingsOpen, setSettingsOpen] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  if (!currentUser) return null;

  const myCount =
    activeRole === 'seller'
      ? listings.filter((l) => l.sellerId === currentUser.id).length
      : requirements.filter((r) => r.buyerId === currentUser.id).length;

  const navigate = (tab: MainTab) => {
    setActiveTab(tab);
  };

  const shortcuts: {
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      id: 'marketplace',
      label: 'MetShop',
      icon: <Store className="w-5 h-5" />,
      accent: 'bg-emerald-100 text-[#0D9D4B] dark:bg-emerald-950 dark:text-[#34D399]',
    },
    {
      id: 'reverse-requests',
      label: 'Requests',
      icon: <Handshake className="w-5 h-5" />,
      accent: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
    },
    {
      id: 'watch',
      label: 'MetTape',
      icon: <Tv className="w-5 h-5" />,
      accent: 'bg-emerald-100 text-[#064E3B] dark:bg-emerald-900 dark:text-white',
    },
    {
      id: 'groups',
      label: 'Groups',
      icon: <Users className="w-5 h-5" />,
      accent: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: <Bookmark className="w-5 h-5" />,
      accent: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    },
    {
      id: 'ads',
      label: 'Ads',
      icon: <Megaphone className="w-5 h-5" />,
      accent: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    },
  ];

  const primaryRows: {
    id: MainTab;
    label: string;
    sub?: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'dashboard',
      label: activeRole === 'seller' ? 'Seller Dashboard & Listings' : 'Buyer Dashboard & Needs',
      icon:
        activeRole === 'seller' ? (
          <Package className="w-5 h-5 text-[#0D9D4B]" />
        ) : (
          <FileText className="w-5 h-5 text-[#0D9D4B]" />
        ),
      badge: myCount,
    },
    {
      id: 'saved',
      label: 'Saved Deals & Wishlist',
      icon: <Bookmark className="w-5 h-5 text-amber-500" />,
      badge: savedItems.length,
    },
    {
      id: 'friends',
      label: 'Friends & Trade Network',
      icon: <Users className="w-5 h-5 text-[#0D9D4B]" />,
    },
    {
      id: 'groups',
      label: 'Groups & Communities',
      icon: <Users className="w-5 h-5 text-sky-500" />,
    },
  ];

  const extraRows: {
    id: MainTab;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'marketplace',
      label: 'MetShop Marketplace',
      icon: <Store className="w-5 h-5 text-[#0D9D4B]" />,
    },
    {
      id: 'reverse-requests',
      label: 'Reverse Marketplace Requests',
      icon: <Handshake className="w-5 h-5 text-[#0D9D4B]" />,
    },
    {
      id: 'watch',
      label: 'MetTape Video Reels',
      icon: <Tv className="w-5 h-5 text-[#0D9D4B]" />,
    },
    {
      id: 'ads',
      label: 'Ads Manager',
      icon: <Megaphone className="w-5 h-5 text-purple-500" />,
    },
  ];

  return (
    <div className="space-y-4 pb-6">
      {/* Header Row: "Menu" + Search & Settings buttons */}
      <div className="flex items-center justify-between px-1">
        <h1 className="font-display font-extrabold text-2xl text-[#064E3B] dark:text-white">
          Menu
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Search MetShake"
            className="w-9 h-9 rounded-full bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-center text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-label="Settings and privacy"
            className="w-9 h-9 rounded-full bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-center text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#064E3B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search listings, users, or cities..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white focus:outline-none focus:border-[#0D9D4B]"
          />
        </div>
      )}

      {/* Profile & Quick Role Switcher Card */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
        >
          <Avatar user={currentUser} size="md" showOnline />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <p className="font-display font-bold text-sm text-[#064E3B] dark:text-white truncate">
                {currentUser.fullName}
              </p>
              <VerifiedBadge user={currentUser} />
            </div>
            <p className="text-xs text-[#064E3B]/70 dark:text-white/80 truncate">
              {activeRole === 'buyer' ? 'Buyer Mode' : 'Seller Mode'} · View profile
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => switchRole(activeRole === 'buyer' ? 'seller' : 'buyer')}
          title="Switch between Buyer and Seller mode"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] shrink-0 cursor-pointer"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>{activeRole === 'buyer' ? 'Seller' : 'Buyer'}</span>
        </button>
      </div>

      {/* Your Shortcuts Horizontal Strip */}
      <div className="space-y-2">
        <h2 className="px-1 font-display font-bold text-sm text-[#064E3B] dark:text-white">
          Your shortcuts
        </h2>
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {shortcuts.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => navigate(sc.id)}
              className="w-20 shrink-0 flex flex-col items-center gap-1.5 text-center cursor-pointer group"
            >
              <div
                className={`w-14 h-14 rounded-2xl ${sc.accent} border border-[#D1E7DD]/60 dark:border-[#1E4631] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform`}
              >
                {sc.icon}
              </div>
              <span className="text-[11px] font-semibold text-[#064E3B] dark:text-white truncate w-full">
                {sc.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Clean Menu Rows */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631] overflow-hidden">
        {primaryRows.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => navigate(row.id)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
          >
            <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#064E3B] dark:text-white">
              {row.icon}
              <span>{row.label}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              {typeof row.badge === 'number' && (
                <span className="px-2 py-0.5 rounded-md bg-[#F2F8F5] dark:bg-[#091C12] text-xs font-mono-tabular font-bold text-[#0D9D4B] dark:text-[#34D399]">
                  {row.badge}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#064E3B]/45 dark:text-white/60" />
            </span>
          </button>
        ))}

        {showAllRows &&
          extraRows.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => navigate(row.id)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
            >
              <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#064E3B] dark:text-white">
                {row.icon}
                <span>{row.label}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#064E3B]/45 dark:text-white/60" />
            </button>
          ))}

        {isAuthorizedAdmin(currentUser) && (
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
          >
            <span className="inline-flex items-center gap-3 text-sm font-semibold text-amber-800 dark:text-amber-300">
              <ShieldAlert className="w-5 h-5" />
              <span>Master Admin Panel</span>
            </span>
            <ChevronRight className="w-4 h-4 text-amber-700" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowAllRows((s) => !s)}
        className="w-full py-2.5 rounded-xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-bold text-[#064E3B] dark:text-white cursor-pointer"
      >
        {showAllRows ? 'See less' : 'See more'}
      </button>

      {/* Expandable Settings & Privacy Accordion */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden">
        <button
          type="button"
          onClick={() => setSettingsOpen((o) => !o)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-3 font-display font-bold text-sm text-[#064E3B] dark:text-white">
            <Settings className="w-5 h-5 text-[#0D9D4B]" />
            <span>Settings &amp; privacy</span>
          </span>
          {settingsOpen ? (
            <ChevronUp className="w-4 h-4 text-[#064E3B]/60 dark:text-white/75" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#064E3B]/60 dark:text-white/75" />
          )}
        </button>

        {settingsOpen && (
          <div className="px-3 pb-3 space-y-2 border-t border-[#D1E7DD]/60 dark:border-[#1E4631] pt-2.5">
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-[#0D9D4B]" />
                <span>Account Settings &amp; Verification</span>
              </span>
              <ChevronRight className="w-4 h-4 opacity-50" />
            </button>

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#0D9D4B] shrink-0" />
                <span className="min-w-0">
                  <span className="block">Worldwide Location</span>
                  <span className="block text-[11px] font-normal text-[#064E3B]/65 dark:text-white/75 truncate">
                    {selectedLocation.area}, {selectedLocation.city}, {selectedLocation.country}
                  </span>
                </span>
              </span>
              <span className="text-[#0D9D4B] dark:text-[#34D399] shrink-0">Change</span>
            </button>

            <button
              type="button"
              onClick={toggleMatureContent}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                {showMatureContent ? (
                  <Eye className="w-4 h-4 text-amber-500" />
                ) : (
                  <EyeOff className="w-4 h-4 text-[#064E3B]/60 dark:text-white/70" />
                )}
                <span>
                  18+ Mature &amp; Sensitive Content
                  <span className="block text-[11px] font-normal text-[#064E3B]/65 dark:text-white/75">
                    Show adult wellness &amp; sensitive items
                  </span>
                </span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                  showMatureContent
                    ? 'bg-amber-500 text-white'
                    : 'bg-white dark:bg-[#102A1D] text-[#064E3B]/70 dark:text-white/80'
                }`}
              >
                {showMatureContent ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] flex items-center justify-between text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-[#34D399]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0D9D4B]" />
                )}
                <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </span>
              <span className="text-[#0D9D4B] dark:text-[#34D399]">
                {isDarkMode ? 'Dark' : 'Light'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Help & Support Accordion */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] overflow-hidden">
        <button
          type="button"
          onClick={() => setHelpOpen((o) => !o)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-3 font-display font-bold text-sm text-[#064E3B] dark:text-white">
            <HelpCircle className="w-5 h-5 text-[#0D9D4B]" />
            <span>Help &amp; support</span>
          </span>
          {helpOpen ? (
            <ChevronUp className="w-4 h-4 text-[#064E3B]/60 dark:text-white/75" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#064E3B]/60 dark:text-white/75" />
          )}
        </button>

        {helpOpen && (
          <div className="px-4 pb-3.5 pt-2 border-t border-[#D1E7DD]/60 dark:border-[#1E4631] space-y-2 text-xs text-[#064E3B]/80 dark:text-white/90">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0D9D4B] shrink-0 mt-0.5" />
              <p>
                Always inspect physical items in public meetup points and confirm deal terms in MetChat before shaking hands.
              </p>
            </div>
            <button
              type="button"
              onClick={() => pushToast('MetShake Support Center ready 24/7.', 'info')}
              className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] font-semibold text-[#0D9D4B] dark:text-[#34D399] cursor-pointer"
            >
              Report a Safety Issue
            </button>
          </div>
        )}
      </div>

      {/* Logout Button */}
      <button
        type="button"
        onClick={logout}
        className="w-full py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Log out</span>
      </button>
    </div>
  );
}
