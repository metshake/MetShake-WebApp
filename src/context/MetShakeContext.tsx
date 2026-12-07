import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BuyerRequirement,
  Campaign,
  Conversation,
  Deal,
  FeedCategoryType,
  FriendRequest,
  Group,
  Listing,
  LocationData,
  MainTab,
  Message,
  Notification,
  Offer,
  ReactionType,
  Report,
  SavedItem,
  SavedItemType,
  SocialPost,
  Story,
  TradeRequest,
  User,
  UserRole,
  VideoReel,
} from '../types/metshake';
import {
  SEED_CAMPAIGNS,
  SEED_CONVERSATIONS,
  SEED_DEALS,
  SEED_FRIEND_REQUESTS,
  SEED_GROUPS,
  SEED_LISTINGS,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_OFFERS,
  SEED_POSTS,
  SEED_REELS,
  SEED_REPORTS,
  SEED_REQUIREMENTS,
  SEED_STORIES,
  SEED_TRADE_REQUESTS,
  SEED_USERS,
} from '../data/seedData';
import { geocodingAdapter } from '../services/adapters';
import {
  MASTER_ADMIN_EMAIL,
  isAuthorizedAdmin,
} from '../utils/marketplaceLogic';

const STORAGE_KEY = 'metshake_app_state_v1';

export interface AnalyticsStats {
  pageViews: number;
  sessionsStarted: number;
  offersSubmitted: number;
  dealsShaken: number;
  contactClicks: number;
  mapOpens: number;
  tabHits: Record<string, number>;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface MetShakeContextValue {
  // App & Auth State
  showSplash: boolean;
  isAuthenticated: boolean;
  isDemoSession: boolean;
  currentUser: User | null;
  activeRole: UserRole;
  isDarkMode: boolean;
  showMatureContent: boolean;
  activeTab: MainTab;
  categoryType: FeedCategoryType;
  selectedCategory: string;
  searchQuery: string;
  selectedLocation: LocationData;
  isDetectingLocation: boolean;
  locationNotice: string | null;

  // Entities
  users: User[];
  usersById: Record<string, User>;
  listings: Listing[];
  requirements: BuyerRequirement[];
  offers: Offer[];
  deals: Deal[];
  stories: Story[];
  posts: SocialPost[];
  reels: VideoReel[];
  groups: Group[];
  conversations: Conversation[];
  messages: Message[];
  friendRequests: FriendRequest[];
  tradeRequests: TradeRequest[];
  savedItems: SavedItem[];
  campaigns: Campaign[];
  notifications: Notification[];
  reports: Report[];
  friendIds: string[];

  // UI Overlays & Modals
  openChatIds: string[];
  messengerDropdownOpen: boolean;
  locationModalOpen: boolean;
  createListingOpen: boolean;
  createRequirementOpen: boolean;
  createPostOpen: boolean;
  createStoryOpen: boolean;
  offerModalRequirement: BuyerRequirement | null;
  boostTarget: { type: 'listing' | 'post'; id: string; title: string } | null;
  activeStoryId: string | null;
  viewedProfileUserId: string | null;
  toasts: ToastMessage[];
  gaMeasurementId: string;
  analyticsStats: AnalyticsStats;

  // Actions
  dismissSplash: () => void;
  toggleDarkMode: () => void;
  toggleMatureContent: () => void;
  setActiveTab: (tab: MainTab) => void;
  setCategoryType: (type: FeedCategoryType) => void;
  setSelectedCategory: (cat: string) => void;
  setSearchQuery: (q: string) => void;
  setLocationModalOpen: (open: boolean) => void;
  setMessengerDropdownOpen: (open: boolean) => void;
  setCreateListingOpen: (open: boolean) => void;
  setCreateRequirementOpen: (open: boolean) => void;
  setCreatePostOpen: (open: boolean) => void;
  setCreateStoryOpen: (open: boolean) => void;
  setOfferModalRequirement: (req: BuyerRequirement | null) => void;
  setBoostTarget: (
    target: { type: 'listing' | 'post'; id: string; title: string } | null
  ) => void;
  setActiveStoryId: (id: string | null) => void;
  openUserProfile: (userId: string) => void;
  pushToast: (text: string, tone?: 'success' | 'info' | 'warning') => void;

  // Auth & Role
  completeDemoSignIn: (params: {
    role: UserRole;
    fullName: string;
    email: string;
    phone?: string;
    isAdminDemo?: boolean;
  }) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  requestGpsLocation: () => Promise<void>;
  setManualLocation: (loc: LocationData) => void;

  // Marketplace & Reverse Marketplace
  createListing: (input: Omit<Listing, 'id' | 'sellerId' | 'status' | 'likes' | 'commentsCount' | 'sharesCount' | 'createdAt'>) => void;
  deleteListing: (id: string) => void;
  toggleListingLike: (id: string) => void;
  createRequirement: (input: Omit<BuyerRequirement, 'id' | 'buyerId' | 'status' | 'offersCount' | 'likes' | 'sharesCount' | 'createdAt'>) => void;
  deleteRequirement: (id: string) => void;
  toggleRequirementLike: (id: string) => void;
  submitOffer: (input: {
    requirementId: string;
    amountPkr: number;
    message: string;
    deliveryNote?: string;
  }) => void;
  respondToOffer: (offerId: string, decision: 'accepted' | 'declined') => void;

  // Social & Stories & Reels
  createStory: (input: { mediaUrl: string; caption: string }) => void;
  markStoryViewed: (storyId: string) => void;
  createSocialPost: (input: {
    text: string;
    image?: string;
    videoUrl?: string;
    feeling?: string;
    privacy: 'Public' | 'Friends' | 'Local Area';
    isMature?: boolean;
  }) => void;
  reactToPost: (postId: string, reaction: ReactionType) => void;
  addPostComment: (postId: string, text: string, parentCommentId?: string) => void;
  sharePost: (postId: string) => void;
  toggleReelLike: (reelId: string) => void;
  addReelComment: (reelId: string, text: string) => void;

  // Saved / Wishlist
  toggleSaveItem: (itemType: SavedItemType, itemId: string) => void;
  isItemSaved: (itemType: SavedItemType, itemId: string) => boolean;

  // Messenger & Deals
  openChatWithUser: (userId: string, contextTitle?: string, listingId?: string, requirementId?: string) => void;
  closeChatWindow: (conversationId: string) => void;
  sendMessage: (
    conversationId: string,
    payload: {
      text: string;
      type?: Message['type'];
      offerAmountPkr?: number;
      locationPayload?: LocationData;
    }
  ) => void;
  respondToMessageOffer: (messageId: string, decision: 'accepted' | 'declined') => void;

  // Friends & Trade
  respondFriendRequest: (requestId: string, accept: boolean) => void;
  sendFriendRequest: (toUserId: string) => void;
  respondTradeRequest: (requestId: string, accept: boolean) => void;
  sendTradeRequest: (toUserId: string, note: string) => void;

  // Groups
  toggleGroupMembership: (groupId: string) => void;
  createGroup: (input: {
    name: string;
    description: string;
    category: string;
    locationLabel: string;
  }) => void;
  addGroupPost: (groupId: string, text: string) => void;

  // Profile & Verification
  updateProfile: (updates: Partial<Pick<User, 'fullName' | 'bio' | 'phone' | 'coverPhoto' | 'avatar'>>) => void;
  verifyDemoMethod: (method: 'google' | 'phone') => void;

  // Ads & Admin
  createCampaign: (input: {
    name: string;
    targetType: 'listing' | 'post';
    targetId: string;
    targetTitle: string;
    budgetPkr: number;
    targetCountry: string;
    targetCity: string;
    targetAudience: 'Buyers' | 'Sellers' | 'All Local Users';
    durationDays: number;
  }) => void;
  toggleCampaignStatus: (campaignId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  reportItem: (input: {
    targetType: Report['targetType'];
    targetId: string;
    targetTitle: string;
    reason: string;
  }) => void;
  adminVerifyUser: (userId: string) => void;
  adminToggleSuspendUser: (userId: string) => void;
  adminSetUserRole: (userId: string, role: UserRole) => void;
  adminResolveReport: (reportId: string, action: 'approved_removed' | 'dismissed') => void;
  adminModerateCampaign: (campaignId: string, status: 'active' | 'rejected') => void;
  adminToggleListingStatus: (listingId: string) => void;
  adminToggleListingMature: (listingId: string) => void;
  adminDeleteListing: (listingId: string) => void;
  adminDeleteRequirement: (reqId: string) => void;
  setGaMeasurementId: (measurementId: string) => void;
  trackContactClick: () => void;
  trackMapOpen: () => void;
}

const MetShakeContext = createContext<MetShakeContextValue | undefined>(undefined);

interface PersistedSlice {
  isAuthenticated: boolean;
  currentUserId: string | null;
  activeRole: UserRole;
  isDarkMode: boolean;
  showMatureContent: boolean;
  selectedLocation: LocationData;
  gaMeasurementId: string;
  analyticsStats: AnalyticsStats;
  readNotificationIds: string[];
}

const DEFAULT_ANALYTICS: AnalyticsStats = {
  pageViews: 1482,
  sessionsStarted: 318,
  offersSubmitted: 94,
  dealsShaken: 47,
  contactClicks: 215,
  mapOpens: 129,
  tabHits: {
    home: 642,
    marketplace: 418,
    'reverse-requests': 186,
    watch: 149,
    groups: 87,
  },
};

function isAdminRequestedInUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('panel') === 'admin' ||
    window.location.pathname.replace(/\/+$/, '').endsWith('/admin') ||
    window.location.hash === '#admin'
  );
}

function readPersisted(): Partial<PersistedSlice> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function MetShakeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => readPersisted(), []);
  const requestedAdminOnLoad = useMemo(() => isAdminRequestedInUrl(), []);

  const [showSplash, setShowSplash] = useState(true);
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    Boolean(initial.isAuthenticated && initial.currentUserId)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(
    initial.currentUserId ?? null
  );
  const [activeRole, setActiveRole] = useState<UserRole>(
    initial.activeRole ?? 'buyer'
  );
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    Boolean(initial.isDarkMode)
  );
  const [showMatureContent, setShowMatureContent] = useState<boolean>(
    Boolean(initial.showMatureContent)
  );
  const [pendingAdminPanel, setPendingAdminPanel] = useState<boolean>(
    requestedAdminOnLoad
  );
  const [activeTab, setActiveTabState] = useState<MainTab>(() => {
    if (requestedAdminOnLoad && initial.isAuthenticated && initial.currentUserId) {
      const u = SEED_USERS.find((s) => s.id === initial.currentUserId) ?? null;
      if (isAuthorizedAdmin(u)) return 'admin';
    }
    return 'home';
  });
  const [categoryType, setCategoryType] = useState<FeedCategoryType>('products');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<LocationData>(
    initial.selectedLocation ?? {
      country: 'Pakistan',
      city: 'Karachi',
      area: 'Malir',
      source: 'default',
    }
  );
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [gaMeasurementId, setGaMeasurementIdState] = useState<string>(
    initial.gaMeasurementId ?? ''
  );
  const [analyticsStats, setAnalyticsStats] = useState<AnalyticsStats>(
    initial.analyticsStats ?? DEFAULT_ANALYTICS
  );

  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [requirements, setRequirements] = useState<BuyerRequirement[]>(
    SEED_REQUIREMENTS
  );
  const [offers, setOffers] = useState<Offer[]>(SEED_OFFERS);
  const [deals, setDeals] = useState<Deal[]>(SEED_DEALS);
  const [stories, setStories] = useState<Story[]>(SEED_STORIES);
  const [posts, setPosts] = useState<SocialPost[]>(SEED_POSTS);
  const [reels, setReels] = useState<VideoReel[]>(SEED_REELS);
  const [groups, setGroups] = useState<Group[]>(SEED_GROUPS);
  const [conversations, setConversations] = useState<Conversation[]>(
    SEED_CONVERSATIONS
  );
  const [messages, setMessages] = useState<Message[]>(SEED_MESSAGES);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(
    SEED_FRIEND_REQUESTS
  );
  const [tradeRequests, setTradeRequests] = useState<TradeRequest[]>(
    SEED_TRADE_REQUESTS
  );
  const [friendIds, setFriendIds] = useState<string[]>([
    'user-seller-1',
    'user-buyer-2',
  ]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([
    {
      id: 'sav-1',
      itemType: 'listing',
      itemId: 'lst-1',
      savedAt: new Date().toISOString(),
    },
  ]);
  const [campaigns, setCampaigns] = useState<Campaign[]>(SEED_CAMPAIGNS);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const readIds = initial.readNotificationIds ?? [];
    return SEED_NOTIFICATIONS.map((n) =>
      readIds.includes(n.id) ? { ...n, read: true } : n
    );
  });
  const [reports, setReports] = useState<Report[]>(SEED_REPORTS);

  // Overlays
  const [openChatIds, setOpenChatIds] = useState<string[]>([]);
  const [messengerDropdownOpen, setMessengerDropdownOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [createListingOpen, setCreateListingOpen] = useState(false);
  const [createRequirementOpen, setCreateRequirementOpen] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [createStoryOpen, setCreateStoryOpen] = useState(false);
  const [offerModalRequirement, setOfferModalRequirement] =
    useState<BuyerRequirement | null>(null);
  const [boostTarget, setBoostTarget] = useState<{
    type: 'listing' | 'post';
    id: string;
    title: string;
  } | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [viewedProfileUserId, setViewedProfileUserId] = useState<string | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const usersById = useMemo(() => {
    const map: Record<string, User> = {};
    for (const u of users) map[u.id] = u;
    return map;
  }, [users]);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return usersById[currentUserId] ?? null;
  }, [currentUserId, usersById]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1050);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    try {
      const payload: PersistedSlice = {
        isAuthenticated,
        currentUserId,
        activeRole,
        isDarkMode,
        showMatureContent,
        selectedLocation,
        gaMeasurementId,
        analyticsStats,
        readNotificationIds: notifications
          .filter((n) => n.read)
          .map((n) => n.id),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isAuthenticated,
    currentUserId,
    activeRole,
    isDarkMode,
    showMatureContent,
    selectedLocation,
    gaMeasurementId,
    analyticsStats,
    notifications,
  ]);

  // Inject Google Analytics GA4 gtag.js dynamically when Measurement ID is configured
  useEffect(() => {
    const id = gaMeasurementId.trim();
    if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return;
    const existingScript = document.getElementById('metshake-ga4-script');
    if (!existingScript) {
      const s = document.createElement('script');
      s.id = 'metshake-ga4-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(s);
    }
    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer?.push(args);
      };
    }
    w.gtag('js', new Date());
    w.gtag('config', id, { page_path: `/${activeTab}` });
  }, [gaMeasurementId, activeTab]);

  const pushToast = (
    text: string,
    tone: 'success' | 'info' | 'warning' = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const setActiveTab = (tab: MainTab) => {
    if (tab === 'admin' && !isAuthorizedAdmin(currentUser)) {
      pushToast('Access denied: Master Admin privileges required.', 'warning');
      return;
    }
    if (tab === 'profile') {
      setViewedProfileUserId(currentUser?.id ?? null);
    }
    setActiveTabState(tab);
    setAnalyticsStats((prev) => ({
      ...prev,
      pageViews: prev.pageViews + 1,
      tabHits: {
        ...prev.tabHits,
        [tab]: (prev.tabHits[tab] || 0) + 1,
      },
    }));
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (tab === 'admin') {
        url.searchParams.set('panel', 'admin');
      } else {
        url.searchParams.delete('panel');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const toggleDarkMode = () => setIsDarkMode((d) => !d);

  const toggleMatureContent = () => {
    setShowMatureContent((prev) => {
      const next = !prev;
      pushToast(
        next
          ? '18+ / Sensitive & Mature Content is now visible.'
          : '18+ / Sensitive & Mature Content is now hidden.',
        'info'
      );
      return next;
    });
  };

  const requestGpsLocation = async () => {
    setIsDetectingLocation(true);
    setLocationNotice('Detecting your location...');
    const res = await geocodingAdapter.detectBrowserLocation();
    setIsDetectingLocation(false);
    if (res.ok && res.location) {
      setSelectedLocation(res.location);
      setLocationNotice(
        `Detected: ${res.location.area}, ${res.location.city}, ${res.location.country}`
      );
      pushToast(
        `Location updated to ${res.location.area}, ${res.location.city}`,
        'success'
      );
    } else {
      setLocationNotice(
        res.error || 'Could not detect location. Please select manually.'
      );
      pushToast(
        res.error || 'GPS unavailable — search any city worldwide.',
        'info'
      );
    }
  };

  const setManualLocation = (loc: LocationData) => {
    setSelectedLocation({ ...loc, source: loc.source || 'manual' });
    setLocationNotice(null);
    setLocationModalOpen(false);
    pushToast(`Feed updated for ${loc.area}, ${loc.city}, ${loc.country}`, 'success');
  };

  const completeDemoSignIn = (params: {
    role: UserRole;
    fullName: string;
    email: string;
    phone?: string;
    isAdminDemo?: boolean;
  }) => {
    const normalizedEmail = params.email.trim().toLowerCase();
    const isMasterEmail = normalizedEmail === MASTER_ADMIN_EMAIL;

    setAnalyticsStats((prev) => ({
      ...prev,
      sessionsStarted: prev.sessionsStarted + 1,
      pageViews: prev.pageViews + 1,
    }));

    if (params.isAdminDemo || isMasterEmail) {
      const targetAdminId =
        isMasterEmail || normalizedEmail === MASTER_ADMIN_EMAIL
          ? 'user-admin-master'
          : 'user-admin-1';
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetAdminId
            ? {
                ...u,
                fullName:
                  isMasterEmail && params.fullName.trim()
                    ? params.fullName.trim()
                    : u.fullName,
                phone: params.phone?.trim() || u.phone,
                activeRole: params.role,
              }
            : u
        )
      );
      setCurrentUserId(targetAdminId);
      setActiveRole(params.role);
      setIsAuthenticated(true);
      setActiveTabState('admin');
      setPendingAdminPanel(false);
      pushToast(
        isMasterEmail
          ? `Welcome Master Admin (${MASTER_ADMIN_EMAIL})! Full Console unlocked.`
          : 'Signed in as Super Admin (Trust & Safety).',
        'success'
      );
      void requestGpsLocation();
      return;
    }

    const baseId = params.role === 'buyer' ? 'user-buyer-1' : 'user-seller-1';
    setUsers((prev) =>
      prev.map((u) =>
        u.id === baseId
          ? {
              ...u,
              fullName: params.fullName.trim() || u.fullName,
              email: params.email.trim() || u.email,
              phone: params.phone?.trim() || u.phone,
              activeRole: params.role,
            }
          : u
      )
    );
    setCurrentUserId(baseId);
    setActiveRole(params.role);
    setIsAuthenticated(true);
    setActiveTabState('home');
    if (pendingAdminPanel) {
      setPendingAdminPanel(false);
      pushToast(
        'Signed in. Sign in with metshake.com@gmail.com to open Master Admin Console.',
        'info'
      );
    } else {
      pushToast(
        `Welcome to MetShake! Active mode: ${params.role === 'buyer' ? 'Buyer' : 'Seller'}.`,
        'success'
      );
    }
    void requestGpsLocation();
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUserId(null);
    setOpenChatIds([]);
    setActiveTabState('home');
    pushToast('Signed out of MetShake.', 'info');
  };

  const switchRole = (role: UserRole) => {
    if (role === activeRole) return;
    setActiveRole(role);
    setSelectedCategory('All');
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUserId ? { ...u, activeRole: role } : u
      )
    );
    if (role === 'buyer' && activeTab === 'reverse-requests') {
      setActiveTabState('marketplace');
    } else if (role === 'seller' && activeTab === 'marketplace') {
      setActiveTabState('reverse-requests');
    }
    pushToast(
      role === 'buyer'
        ? 'Switched to Buyer Mode — showing Seller listings & offers.'
        : 'Switched to Seller Mode — showing Buyer requirements & leads.',
      'info'
    );
  };

  const createListing: MetShakeContextValue['createListing'] = (input) => {
    if (!currentUser) return;
    const created: Listing = {
      ...input,
      id: `lst-${Date.now()}`,
      sellerId: currentUser.id,
      status: 'active',
      likes: [],
      commentsCount: 0,
      sharesCount: 0,
      createdAt: new Date().toISOString(),
    };
    setListings((prev) => [created, ...prev]);
    setCreateListingOpen(false);
    pushToast('Listing published! Buyers in your area can now see it.', 'success');
  };

  const deleteListing = (id: string) => {
    setListings((prev) => prev.filter((l) => l.id !== id));
    pushToast('Listing removed.', 'info');
  };

  const toggleListingLike = (id: string) => {
    if (!currentUser) return;
    setListings((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const exists = l.likes.includes(currentUser.id);
        return {
          ...l,
          likes: exists
            ? l.likes.filter((x) => x !== currentUser.id)
            : [...l.likes, currentUser.id],
        };
      })
    );
  };

  const createRequirement: MetShakeContextValue['createRequirement'] = (input) => {
    if (!currentUser) return;
    const created: BuyerRequirement = {
      ...input,
      id: `req-${Date.now()}`,
      buyerId: currentUser.id,
      status: 'open',
      offersCount: 0,
      likes: [],
      sharesCount: 0,
      createdAt: new Date().toISOString(),
    };
    setRequirements((prev) => [created, ...prev]);
    setCreateRequirementOpen(false);
    pushToast(
      'Requirement posted! Verified sellers can now send competitive offers.',
      'success'
    );
  };

  const deleteRequirement = (id: string) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
    pushToast('Requirement deleted.', 'info');
  };

  const toggleRequirementLike = (id: string) => {
    if (!currentUser) return;
    setRequirements((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const exists = r.likes.includes(currentUser.id);
        return {
          ...r,
          likes: exists
            ? r.likes.filter((x) => x !== currentUser.id)
            : [...r.likes, currentUser.id],
        };
      })
    );
  };

  const submitOffer: MetShakeContextValue['submitOffer'] = ({
    requirementId,
    amountPkr,
    message,
    deliveryNote,
  }) => {
    if (!currentUser) return;
    const req = requirements.find((r) => r.id === requirementId);
    if (!req) return;
    const newOffer: Offer = {
      id: `off-${Date.now()}`,
      requirementId,
      senderId: currentUser.id,
      recipientId: req.buyerId,
      title: req.title,
      amountPkr,
      message,
      deliveryNote,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOffers((prev) => [newOffer, ...prev]);
    setRequirements((prev) =>
      prev.map((r) =>
        r.id === requirementId
          ? { ...r, offersCount: r.offersCount + 1, status: 'in_negotiation' }
          : r
      )
    );
    setAnalyticsStats((prev) => ({
      ...prev,
      offersSubmitted: prev.offersSubmitted + 1,
    }));
    setOfferModalRequirement(null);
    pushToast('Offer submitted to buyer!', 'success');
  };

  const respondToOffer = (offerId: string, decision: 'accepted' | 'declined') => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: decision } : o))
    );
    const offer = offers.find((o) => o.id === offerId);
    if (decision === 'accepted' && offer) {
      const buyerId = offer.recipientId;
      const sellerId = offer.senderId;
      setDeals((prev) => [
        {
          id: `deal-${Date.now()}`,
          buyerId,
          sellerId,
          title: offer.title,
          amountPkr: offer.amountPkr,
          status: 'confirmed',
          updatedAt: new Date().toISOString(),
          locationLabel: `${selectedLocation.area}, ${selectedLocation.city}`,
        },
        ...prev,
      ]);
      pushToast('Offer accepted — deal moved to Active Deals!', 'success');
    } else {
      pushToast('Offer declined.', 'info');
    }
  };

  const createStory: MetShakeContextValue['createStory'] = ({
    mediaUrl,
    caption,
  }) => {
    if (!currentUser) return;
    const story: Story = {
      id: `st-${Date.now()}`,
      authorId: currentUser.id,
      authorRole: activeRole,
      mediaUrl,
      mediaType: 'image',
      caption,
      createdAt: new Date().toISOString(),
      viewedBy: [currentUser.id],
    };
    setStories((prev) => [story, ...prev]);
    setCreateStoryOpen(false);
    pushToast('Story added for 24 hours!', 'success');
  };

  const markStoryViewed = (storyId: string) => {
    if (!currentUser) return;
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId && !s.viewedBy.includes(currentUser.id)
          ? { ...s, viewedBy: [...s.viewedBy, currentUser.id] }
          : s
      )
    );
  };

  const createSocialPost: MetShakeContextValue['createSocialPost'] = (input) => {
    if (!currentUser) return;
    const post: SocialPost = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      authorRole: activeRole,
      text: input.text,
      image: input.image,
      videoUrl: input.videoUrl,
      feeling: input.feeling,
      privacy: input.privacy,
      isMature: input.isMature,
      location: selectedLocation,
      reactions: {},
      comments: [],
      sharesCount: 0,
      createdAt: new Date().toISOString(),
    };
    setPosts((prev) => [post, ...prev]);
    setCreatePostOpen(false);
    pushToast('Post shared to your MetShake Home Feed!', 'success');
  };

  const reactToPost = (postId: string, reaction: ReactionType) => {
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const next = { ...p.reactions };
        if (next[currentUser.id] === reaction) {
          delete next[currentUser.id];
        } else {
          next[currentUser.id] = reaction;
        }
        return { ...p, reactions: next };
      })
    );
  };

  const addPostComment = (
    postId: string,
    text: string,
    parentCommentId?: string
  ) => {
    if (!currentUser || !text.trim()) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        if (parentCommentId) {
          return {
            ...p,
            comments: p.comments.map((c) =>
              c.id === parentCommentId
                ? {
                    ...c,
                    replies: [
                      ...c.replies,
                      {
                        id: `rep-${Date.now()}`,
                        authorId: currentUser.id,
                        text: text.trim(),
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  }
                : c
            ),
          };
        }
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `cmt-${Date.now()}`,
              authorId: currentUser.id,
              text: text.trim(),
              createdAt: new Date().toISOString(),
              replies: [],
            },
          ],
        };
      })
    );
  };

  const sharePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, sharesCount: p.sharesCount + 1 } : p
      )
    );
    pushToast('Link copied & post share count updated.', 'info');
  };

  const toggleReelLike = (reelId: string) => {
    if (!currentUser) return;
    setReels((prev) =>
      prev.map((r) => {
        if (r.id !== reelId) return r;
        const has = r.likes.includes(currentUser.id);
        return {
          ...r,
          likes: has
            ? r.likes.filter((x) => x !== currentUser.id)
            : [...r.likes, currentUser.id],
        };
      })
    );
  };

  const addReelComment = (reelId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    setReels((prev) =>
      prev.map((r) =>
        r.id === reelId
          ? {
              ...r,
              comments: [
                ...r.comments,
                {
                  id: `vc-${Date.now()}`,
                  authorId: currentUser.id,
                  text: text.trim(),
                  createdAt: new Date().toISOString(),
                  replies: [],
                },
              ],
            }
          : r
      )
    );
  };

  const toggleSaveItem = (itemType: SavedItemType, itemId: string) => {
    setSavedItems((prev) => {
      const exists = prev.some(
        (s) => s.itemType === itemType && s.itemId === itemId
      );
      if (exists) {
        pushToast('Removed from Saved Deals.', 'info');
        return prev.filter(
          (s) => !(s.itemType === itemType && s.itemId === itemId)
        );
      }
      pushToast('Saved to your Wishlist!', 'success');
      return [
        {
          id: `sav-${Date.now()}`,
          itemType,
          itemId,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const isItemSaved = (itemType: SavedItemType, itemId: string) =>
    savedItems.some((s) => s.itemType === itemType && s.itemId === itemId);

  const openChatWithUser = (
    userId: string,
    contextTitle?: string,
    listingId?: string,
    requirementId?: string
  ) => {
    if (!currentUser || userId === currentUser.id) return;
    const existing = conversations.find(
      (c) =>
        c.participantIds.includes(currentUser.id) &&
        c.participantIds.includes(userId)
    );
    if (existing) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                unreadCount: 0,
                contextTitle: contextTitle || c.contextTitle,
              }
            : c
        )
      );
      setOpenChatIds((prev) =>
        prev.includes(existing.id) ? prev : [...prev.slice(-2), existing.id]
      );
      setMessengerDropdownOpen(false);
      return;
    }

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      participantIds: [currentUser.id, userId],
      contextTitle,
      contextListingId: listingId,
      contextRequirementId: requirementId,
      unreadCount: 0,
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setOpenChatIds((prev) => [...prev.slice(-2), newConv.id]);
    setMessengerDropdownOpen(false);
  };

  const closeChatWindow = (conversationId: string) => {
    setOpenChatIds((prev) => prev.filter((id) => id !== conversationId));
  };

  const sendMessage: MetShakeContextValue['sendMessage'] = (
    conversationId,
    payload
  ) => {
    if (!currentUser) return;
    const msg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentUser.id,
      text: payload.text,
      type: payload.type || 'text',
      offerAmountPkr: payload.offerAmountPkr,
      offerStatus: payload.type === 'offer' ? 'pending' : undefined,
      locationPayload: payload.locationPayload,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, updatedAt: new Date().toISOString() }
          : c
      )
    );
    if (payload.type === 'shake_deal') {
      const conv = conversations.find((c) => c.id === conversationId);
      const otherId =
        conv?.participantIds.find((id) => id !== currentUser.id) ||
        'user-seller-1';
      setDeals((prev) => [
        {
          id: `deal-${Date.now()}`,
          buyerId: activeRole === 'buyer' ? currentUser.id : otherId,
          sellerId: activeRole === 'seller' ? currentUser.id : otherId,
          title: conv?.contextTitle || 'MetShake Direct Deal',
          amountPkr: payload.offerAmountPkr || 0,
          status: 'shaken',
          updatedAt: new Date().toISOString(),
          locationLabel: `${selectedLocation.area}, ${selectedLocation.city}`,
        },
        ...prev,
      ]);
      setAnalyticsStats((prev) => ({
        ...prev,
        dealsShaken: prev.dealsShaken + 1,
      }));
      pushToast('Deal Shaken! Transaction confirmed in your Dashboard.', 'success');
    }
  };

  const respondToMessageOffer = (
    messageId: string,
    decision: 'accepted' | 'declined'
  ) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, offerStatus: decision } : m
      )
    );
    pushToast(
      decision === 'accepted'
        ? 'Price offer accepted! You can now Shake Deal.'
        : 'Price offer declined.',
      decision === 'accepted' ? 'success' : 'info'
    );
  };

  const respondFriendRequest = (requestId: string, accept: boolean) => {
    const req = friendRequests.find((r) => r.id === requestId);
    setFriendRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: accept ? 'accepted' : 'declined' }
          : r
      )
    );
    if (accept && req) {
      setFriendIds((prev) =>
        prev.includes(req.fromUserId) ? prev : [...prev, req.fromUserId]
      );
      pushToast('Friend request confirmed!', 'success');
    } else {
      pushToast('Friend request removed.', 'info');
    }
  };

  const sendFriendRequest = (toUserId: string) => {
    if (!currentUser) return;
    if (
      friendRequests.some(
        (f) => f.fromUserId === currentUser.id && f.toUserId === toUserId
      )
    ) {
      pushToast('Friend request already sent.', 'info');
      return;
    }
    setFriendRequests((prev) => [
      {
        id: `fr-${Date.now()}`,
        fromUserId: currentUser.id,
        toUserId,
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    pushToast('Friend request sent!', 'success');
  };

  const respondTradeRequest = (requestId: string, accept: boolean) => {
    setTradeRequests((prev) =>
      prev.map((t) =>
        t.id === requestId
          ? { ...t, status: accept ? 'accepted' : 'declined' }
          : t
      )
    );
    pushToast(
      accept ? 'Trade connection accepted!' : 'Trade request declined.',
      accept ? 'success' : 'info'
    );
  };

  const sendTradeRequest = (toUserId: string, note: string) => {
    if (!currentUser) return;
    setTradeRequests((prev) => [
      {
        id: `tr-${Date.now()}`,
        fromUserId: currentUser.id,
        toUserId,
        businessNote: note || 'Interested in recurring trade collaboration.',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    pushToast('Trade connection request sent!', 'success');
  };

  const toggleGroupMembership = (groupId: string) => {
    if (!currentUser) return;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const isMember = g.memberIds.includes(currentUser.id);
        return {
          ...g,
          memberIds: isMember
            ? g.memberIds.filter((id) => id !== currentUser.id)
            : [...g.memberIds, currentUser.id],
        };
      })
    );
  };

  const createGroup: MetShakeContextValue['createGroup'] = (input) => {
    if (!currentUser) return;
    const grp: Group = {
      id: `grp-${Date.now()}`,
      name: input.name,
      description: input.description,
      category: input.category,
      locationLabel: input.locationLabel,
      coverTone: 'from-emerald-800 to-teal-700',
      memberIds: [currentUser.id],
      posts: [],
      createdAt: new Date().toISOString(),
    };
    setGroups((prev) => [grp, ...prev]);
    pushToast(`Group "${input.name}" created!`, 'success');
  };

  const addGroupPost = (groupId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              posts: [
                {
                  id: `gp-${Date.now()}`,
                  authorId: currentUser.id,
                  text: text.trim(),
                  createdAt: new Date().toISOString(),
                  likes: [],
                  comments: [],
                },
                ...g.posts,
              ],
            }
          : g
      )
    );
  };

  const updateProfile: MetShakeContextValue['updateProfile'] = (updates) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
    );
    pushToast('Profile updated!', 'success');
  };

  const verifyDemoMethod = (method: 'google' | 'phone') => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUser.id) return u;
        return method === 'google'
          ? { ...u, isGoogleVerified: true, trustScore: Math.min(100, u.trustScore + 3) }
          : { ...u, isPhoneVerified: true, trustScore: Math.min(100, u.trustScore + 3) };
      })
    );
    pushToast(
      `Demo verification complete (${method === 'google' ? 'Google' : 'Phone OTP'} adapter).`,
      'success'
    );
  };

  const createCampaign: MetShakeContextValue['createCampaign'] = (input) => {
    if (!currentUser) return;
    const newCmp: Campaign = {
      id: `cmp-${Date.now()}`,
      ownerId: currentUser.id,
      ...input,
      status: 'pending_review',
      impressions: 0,
      clicks: 0,
      reach: 0,
      createdAt: new Date().toISOString(),
      isDemoPayment: true,
    };
    setCampaigns((prev) => [newCmp, ...prev]);
    setBoostTarget(null);
    pushToast(
      'Demo ad campaign submitted! Payment & activation are simulated until live gateway is connected.',
      'info'
    );
  };

  const toggleCampaignStatus = (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, status: c.status === 'active' ? 'paused' : 'active' }
          : c
      )
    );
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const reportItem: MetShakeContextValue['reportItem'] = (input) => {
    if (!currentUser) return;
    setReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        reporterId: currentUser.id,
        ...input,
        status: 'open',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    pushToast('Report logged for Trust & Safety review.', 'info');
  };

  // Protected Admin Operations
  const adminVerifyUser = (userId: string) => {
    if (!isAuthorizedAdmin(currentUser)) {
      pushToast('Unauthorized administrative action blocked.', 'warning');
      return;
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              isGoogleVerified: true,
              isPhoneVerified: true,
              trustScore: Math.max(u.trustScore, 95),
            }
          : u
      )
    );
    pushToast('User verified by Super Admin.', 'success');
  };

  const adminToggleSuspendUser = (userId: string) => {
    if (!isAuthorizedAdmin(currentUser)) {
      pushToast('Unauthorized administrative action blocked.', 'warning');
      return;
    }
    if (userId === currentUser?.id) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, isSuspended: !u.isSuspended } : u
      )
    );
    pushToast('User account status updated.', 'info');
  };

  const adminResolveReport = (
    reportId: string,
    action: 'approved_removed' | 'dismissed'
  ) => {
    if (!isAuthorizedAdmin(currentUser)) {
      pushToast('Unauthorized administrative action blocked.', 'warning');
      return;
    }
    const rep = reports.find((r) => r.id === reportId);
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: action } : r))
    );
    if (action === 'approved_removed' && rep) {
      if (rep.targetType === 'listing') {
        setListings((prev) =>
          prev.map((l) =>
            l.id === rep.targetId ? { ...l, status: 'removed' } : l
          )
        );
      } else if (rep.targetType === 'requirement') {
        setRequirements((prev) =>
          prev.map((r) =>
            r.id === rep.targetId ? { ...r, status: 'closed' } : r
          )
        );
      }
    }
    pushToast('Report moderation decision saved.', 'success');
  };

  const adminModerateCampaign = (
    campaignId: string,
    status: 'active' | 'rejected'
  ) => {
    if (!isAuthorizedAdmin(currentUser)) {
      pushToast('Unauthorized administrative action blocked.', 'warning');
      return;
    }
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, status } : c))
    );
    pushToast(`Campaign ${status === 'active' ? 'approved' : 'rejected'}.`, 'success');
  };

  const adminSetUserRole = (userId: string, role: UserRole) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, primaryRole: role, activeRole: role } : u
      )
    );
    pushToast(`Updated user role to ${role}.`, 'success');
  };

  const adminToggleListingStatus = (listingId: string) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId
          ? { ...l, status: l.status === 'active' ? 'paused' : 'active' }
          : l
      )
    );
    pushToast('Listing status updated by Master Admin.', 'info');
  };

  const adminToggleListingMature = (listingId: string) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, isMature: !l.isMature } : l))
    );
    pushToast('18+ content flag toggled.', 'info');
  };

  const adminDeleteListing = (listingId: string) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    setListings((prev) => prev.filter((l) => l.id !== listingId));
    pushToast('Listing removed by Master Admin.', 'info');
  };

  const adminDeleteRequirement = (reqId: string) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    setRequirements((prev) => prev.filter((r) => r.id !== reqId));
    pushToast('Requirement removed by Master Admin.', 'info');
  };

  const setGaMeasurementId = (measurementId: string) => {
    if (!isAuthorizedAdmin(currentUser)) return;
    const cleaned = measurementId.trim().toUpperCase();
    setGaMeasurementIdState(cleaned);
    pushToast(
      cleaned
        ? `Google Analytics connected (${cleaned}).`
        : 'Google Analytics Measurement ID cleared.',
      'success'
    );
  };

  const trackContactClick = () => {
    setAnalyticsStats((prev) => ({
      ...prev,
      contactClicks: prev.contactClicks + 1,
    }));
  };

  const trackMapOpen = () => {
    setAnalyticsStats((prev) => ({
      ...prev,
      mapOpens: prev.mapOpens + 1,
    }));
  };

  return (
    <MetShakeContext.Provider
      value={{
        showSplash,
        isAuthenticated,
        isDemoSession: true,
        currentUser,
        activeRole,
        isDarkMode,
        showMatureContent,
        activeTab,
        categoryType,
        selectedCategory,
        searchQuery,
        selectedLocation,
        isDetectingLocation,
        locationNotice,
        users,
        usersById,
        listings,
        requirements,
        offers,
        deals,
        stories,
        posts,
        reels,
        groups,
        conversations,
        messages,
        friendRequests,
        tradeRequests,
        savedItems,
        campaigns,
        notifications,
        reports,
        friendIds,
        openChatIds,
        messengerDropdownOpen,
        locationModalOpen,
        createListingOpen,
        createRequirementOpen,
        createPostOpen,
        createStoryOpen,
        offerModalRequirement,
        boostTarget,
        activeStoryId,
        viewedProfileUserId,
        toasts,
        gaMeasurementId,
        analyticsStats,
        dismissSplash: () => setShowSplash(false),
        toggleDarkMode,
        toggleMatureContent,
        setActiveTab,
        setCategoryType,
        setSelectedCategory,
        setSearchQuery,
        setLocationModalOpen,
        setMessengerDropdownOpen,
        setCreateListingOpen,
        setCreateRequirementOpen,
        setCreatePostOpen,
        setCreateStoryOpen,
        setOfferModalRequirement,
        setBoostTarget,
        setActiveStoryId,
        openUserProfile: (uid) => {
          setViewedProfileUserId(uid);
          setActiveTabState('profile');
        },
        pushToast,
        completeDemoSignIn,
        logout,
        switchRole,
        requestGpsLocation,
        setManualLocation,
        createListing,
        deleteListing,
        toggleListingLike,
        createRequirement,
        deleteRequirement,
        toggleRequirementLike,
        submitOffer,
        respondToOffer,
        createStory,
        markStoryViewed,
        createSocialPost,
        reactToPost,
        addPostComment,
        sharePost,
        toggleReelLike,
        addReelComment,
        toggleSaveItem,
        isItemSaved,
        openChatWithUser,
        closeChatWindow,
        sendMessage,
        respondToMessageOffer,
        respondFriendRequest,
        sendFriendRequest,
        respondTradeRequest,
        sendTradeRequest,
        toggleGroupMembership,
        createGroup,
        addGroupPost,
        updateProfile,
        verifyDemoMethod,
        createCampaign,
        toggleCampaignStatus,
        markNotificationRead,
        markAllNotificationsRead,
        reportItem,
        adminVerifyUser,
        adminToggleSuspendUser,
        adminSetUserRole,
        adminResolveReport,
        adminModerateCampaign,
        adminToggleListingStatus,
        adminToggleListingMature,
        adminDeleteListing,
        adminDeleteRequirement,
        setGaMeasurementId,
        trackContactClick,
        trackMapOpen,
      }}
    >
      {children}
    </MetShakeContext.Provider>
  );
}

export function useMetShake() {
  const ctx = useContext(MetShakeContext);
  if (!ctx) {
    throw new Error('useMetShake must be used inside MetShakeProvider');
  }
  return ctx;
}
