import React, { useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  LogOut,
  MessageCircle,
  Moon,
  Package,
  Search,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Store,
  Sun,
  Tv,
  User as UserIcon,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  formatRelativeTime,
  isAuthorizedAdmin,
} from '../../utils/marketplaceLogic';
import { useClickOutside } from '../../utils/useClickOutside';
import { Avatar, MetShakeLogo } from '../common/BrandAssets';

export function TopNavbar() {
  const {
    currentUser,
    activeRole,
    switchRole,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    isDarkMode,
    toggleDarkMode,
    showMatureContent,
    toggleMatureContent,
    conversations,
    messengerDropdownOpen,
    setMessengerDropdownOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openChatWithUser,
    usersById,
    logout,
  } = useMetShake();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const desktopMetChatRef = useRef<HTMLDivElement>(null);
  const mobileMetChatRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useClickOutside(
    desktopMetChatRef,
    messengerDropdownOpen,
    () => {
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        setMessengerDropdownOpen(false);
      }
    }
  );
  useClickOutside(
    mobileMetChatRef,
    messengerDropdownOpen,
    () => {
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setMessengerDropdownOpen(false);
      }
    }
  );
  useClickOutside(notifRef, notifOpen, () => setNotifOpen(false));
  useClickOutside(profileRef, profileOpen, () => setProfileOpen(false));
  useClickOutside(mobileSearchRef, mobileSearchOpen, () =>
    setMobileSearchOpen(false)
  );

  const unreadMessagesCount = conversations.reduce(
    (sum, c) => sum + c.unreadCount,
    0
  );
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const renderMetChatPanel = () => (
    <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-xl overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2">
        <span className="font-display font-bold text-sm text-[#064E3B] dark:text-white whitespace-nowrap">
          MetChat
        </span>
        <span className="text-xs text-[#064E3B]/65 dark:text-white/75 whitespace-nowrap">
          {conversations.length} threads
        </span>
      </div>
      <div className="max-h-72 overflow-y-auto divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
        {conversations.map((conv) => {
          const otherId = conv.participantIds.find(
            (id) => id !== currentUser?.id
          );
          const other = otherId ? usersById[otherId] : undefined;
          if (!other) return null;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => openChatWithUser(other.id, conv.contextTitle)}
              className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors cursor-pointer"
            >
              <Avatar user={other} size="sm" showOnline />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#064E3B] dark:text-white truncate">
                    {other.fullName}
                  </p>
                  <span className="text-[11px] text-[#064E3B]/60 dark:text-white/70 shrink-0 whitespace-nowrap">
                    {formatRelativeTime(conv.updatedAt)}
                  </span>
                </div>
                <p className="text-xs text-[#064E3B]/70 dark:text-white/80 truncate">
                  {conv.contextTitle || 'Direct MetChat'}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#0D9D4B] shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#102A1D]/95 backdrop-blur-md border-b border-[#D1E7DD] dark:border-[#1E4631]">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 h-14 md:h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* LEFT SECTION: Transparent Logo (Home / Social Feed) + Search */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            title="MetShake Home Feed"
            className="inline-flex items-center shrink-0 cursor-pointer focus:outline-none"
          >
            <MetShakeLogo size="sm" />
          </button>

          <div className="hidden lg:flex items-center relative w-48 xl:w-64">
            <Search className="w-4 h-4 text-[#064E3B]/50 dark:text-white/60 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search MetShake..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs text-[#064E3B] dark:text-white placeholder:text-[#064E3B]/50 dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
            />
          </div>
        </div>

        {/* CENTER SECTION (Desktop): Buyer/Seller BEFORE MetShop -> MetShop -> MetTape -> MetChat */}
        <nav className="hidden md:flex items-center justify-center gap-1 lg:gap-2 h-full min-w-0">
          {/* 1. Buyer / Seller Switcher FIRST */}
          <div className="mr-1 lg:mr-2 inline-flex items-center p-0.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] shrink-0">
            <button
              type="button"
              onClick={() => switchRole('buyer')}
              className={`inline-flex items-center gap-1 px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeRole === 'buyer'
                  ? 'bg-[#0D9D4B] text-white shadow-xs'
                  : 'text-[#064E3B]/70 dark:text-white/80 hover:text-[#064E3B] dark:hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Buyer</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole('seller')}
              className={`inline-flex items-center gap-1 px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeRole === 'seller'
                  ? 'bg-[#064E3B] dark:bg-[#10B981] text-white shadow-xs'
                  : 'text-[#064E3B]/70 dark:text-white/80 hover:text-[#064E3B] dark:hover:text-white'
              }`}
            >
              <Store className="w-3.5 h-3.5 shrink-0" />
              <span>Seller</span>
            </button>
          </div>

          {/* 2. MetShop */}
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className={`relative h-full px-2.5 lg:px-3.5 inline-flex items-center gap-1.5 text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'marketplace'
                ? 'text-[#0D9D4B] dark:text-[#34D399]'
                : 'text-[#064E3B]/75 dark:text-white/85 hover:text-[#064E3B] dark:hover:text-white'
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>MetShop</span>
            {activeTab === 'marketplace' && (
              <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t bg-[#0D9D4B] dark:bg-[#10B981]" />
            )}
          </button>

          {/* 3. MetTape */}
          <button
            type="button"
            onClick={() => setActiveTab('watch')}
            className={`relative h-full px-2.5 lg:px-3.5 inline-flex items-center gap-1.5 text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'watch'
                ? 'text-[#0D9D4B] dark:text-[#34D399]'
                : 'text-[#064E3B]/75 dark:text-white/85 hover:text-[#064E3B] dark:hover:text-white'
            }`}
          >
            <Tv className="w-4 h-4 shrink-0" />
            <span>MetTape</span>
            {activeTab === 'watch' && (
              <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t bg-[#0D9D4B] dark:bg-[#10B981]" />
            )}
          </button>

          {/* 4. MetChat */}
          <div className="relative h-full flex items-center" ref={desktopMetChatRef}>
            <button
              type="button"
              onClick={() => {
                setMessengerDropdownOpen(!messengerDropdownOpen);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              aria-label="MetChat"
              className={`relative h-full px-2.5 lg:px-3.5 inline-flex items-center gap-1.5 text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                messengerDropdownOpen
                  ? 'text-[#0D9D4B] dark:text-[#34D399]'
                  : 'text-[#064E3B]/75 dark:text-white/85 hover:text-[#064E3B] dark:hover:text-white'
              }`}
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>MetChat</span>
              {unreadMessagesCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0D9D4B] text-white text-[10px] font-bold inline-flex items-center justify-center font-mono-tabular">
                  {unreadMessagesCount}
                </span>
              )}
              {messengerDropdownOpen && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t bg-[#0D9D4B] dark:bg-[#10B981]" />
              )}
            </button>

            {messengerDropdownOpen && (
              <div className="absolute right-0 top-full">
                {renderMetChatPanel()}
              </div>
            )}
          </div>
        </nav>

        {/* RIGHT SECTION: Mobile Role Switch, Search icon, Mobile MetChat, Bell, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mobile compact Buyer/Seller switch */}
          <div className="md:hidden inline-flex items-center p-0.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]">
            <button
              type="button"
              onClick={() => switchRole('buyer')}
              aria-label="Buyer Mode"
              className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                activeRole === 'buyer'
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B]/70 dark:text-white/80'
              }`}
            >
              Buyer
            </button>
            <button
              type="button"
              onClick={() => switchRole('seller')}
              aria-label="Seller Mode"
              className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                activeRole === 'seller'
                  ? 'bg-[#064E3B] dark:bg-[#10B981] text-white'
                  : 'text-[#064E3B]/70 dark:text-white/80'
              }`}
            >
              Seller
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((s) => !s)}
            aria-label="Search MetShake"
            className="lg:hidden p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-[#064E3B] dark:text-white cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Mobile MetChat Icon Dropdown */}
          <div className="relative md:hidden" ref={mobileMetChatRef}>
            <button
              type="button"
              onClick={() => {
                setMessengerDropdownOpen(!messengerDropdownOpen);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              aria-label="MetChat"
              className="relative p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-[#064E3B] dark:text-white cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0D9D4B] text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                  {unreadMessagesCount}
                </span>
              )}
            </button>

            {messengerDropdownOpen && renderMetChatPanel()}
          </div>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen);
                setMessengerDropdownOpen(false);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="relative p-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] text-[#064E3B] dark:text-white cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-[#064E3B] dark:text-white whitespace-nowrap">
                    Notifications ({unreadNotifsCount})
                  </span>
                  {unreadNotifsCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.targetTab) setActiveTab(n.targetTab);
                        setNotifOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        !n.read ? 'bg-[#0D9D4B]/8 dark:bg-[#10B981]/15' : 'opacity-80'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#064E3B] dark:text-white">
                          {n.title}
                        </p>
                        <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-0.5">
                          {n.body}
                        </p>
                        <p className="text-[11px] text-[#064E3B]/55 dark:text-white/65 mt-1">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </div>
                      {!n.read && (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-[#0D9D4B] shrink-0 mt-1"
                          title="Unread"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Avatar & Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setMessengerDropdownOpen(false);
                setNotifOpen(false);
              }}
              aria-label="Open profile menu"
              className="inline-flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors cursor-pointer"
            >
              <Avatar user={currentUser} size="xs" showOnline />
              <ChevronDown className="w-3.5 h-3.5 text-[#064E3B]/70 dark:text-white/80 hidden sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#D1E7DD] dark:border-[#1E4631]">
                  <p className="font-display font-bold text-sm text-[#064E3B] dark:text-white truncate">
                    {currentUser?.fullName}
                  </p>
                  <p className="text-xs text-[#064E3B]/70 dark:text-white/80 truncate">
                    {activeRole === 'buyer' ? 'Buyer Mode' : 'Seller Mode'} · Trust {currentUser?.trustScore}%
                  </p>
                </div>

                <div className="py-1.5 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('profile');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-[#0D9D4B]" />
                    <span>View Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchRole(activeRole === 'buyer' ? 'seller' : 'buyer');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    {activeRole === 'buyer' ? (
                      <Store className="w-4 h-4 text-[#0D9D4B]" />
                    ) : (
                      <ShoppingBag className="w-4 h-4 text-[#0D9D4B]" />
                    )}
                    <span>
                      Switch to {activeRole === 'buyer' ? 'Seller' : 'Buyer'} Mode
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('dashboard');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#0D9D4B]" />
                    <span>My Listings & Deals</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('dashboard');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#0D9D4B]" />
                    <span>My Requirements</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('saved');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-[#0D9D4B]" />
                    <span>Saved Deals</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('profile');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-[#0D9D4B]" />
                    <span>Account Settings</span>
                  </button>

                  {isAuthorizedAdmin(currentUser) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('admin');
                        setProfileOpen(false);
                      }}
                      className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Master Admin Console</span>
                    </button>
                  )}

                  {/* 18+ / Mature & Sensitive Content Setting (like X.com) */}
                  <button
                    type="button"
                    onClick={toggleMatureContent}
                    className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {showMatureContent ? (
                        <Eye className="w-4 h-4 text-amber-500" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#064E3B]/60 dark:text-white/70" />
                      )}
                      <span>
                        18+ Mature & Sensitive
                        <span className="block text-[10px] opacity-65">
                          Adult items, wellness & sensitive listings
                        </span>
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                        showMatureContent
                          ? 'bg-amber-500 text-white'
                          : 'bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B]/70 dark:text-white/80'
                      }`}
                    >
                      {showMatureContent ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  {/* Light / Dark Mode inside Profile Menu */}
                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="w-full px-4 py-2 flex items-center justify-between gap-2 text-left text-xs font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {isDarkMode ? (
                        <Sun className="w-4 h-4 text-[#34D399]" />
                      ) : (
                        <Moon className="w-4 h-4 text-[#0D9D4B]" />
                      )}
                      <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                    </span>
                    <span className="text-[10px] font-semibold opacity-70">
                      {isDarkMode ? 'Dark' : 'Light'}
                    </span>
                  </button>
                </div>

                <div className="border-t border-[#D1E7DD] dark:border-[#1E4631] py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Search Bar (Mobile / Tablet) */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="lg:hidden px-3 pb-3 pt-1 border-t border-[#D1E7DD]/60 dark:border-[#1E4631]"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-[#064E3B]/50 dark:text-white/60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, services, requirements, users..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
            />
          </div>
        </div>
      )}
    </header>
  );
}
