export type UserRole = 'buyer' | 'seller';

export type MainTab =
  | 'home'
  | 'marketplace'
  | 'reverse-requests'
  | 'watch'
  | 'groups'
  | 'friends'
  | 'profile'
  | 'saved'
  | 'dashboard'
  | 'ads'
  | 'admin'
  | 'menu';

export type FeedCategoryType = 'products' | 'services';

export type ProductCategory =
  | 'All'
  | 'Mobiles'
  | 'Electronics'
  | 'Vehicles'
  | 'Real Estate'
  | 'Fashion'
  | 'Home & Furniture'
  | 'Appliances'
  | 'Wellness & Health'
  | 'Other Products';

export type ServiceCategory =
  | 'All'
  | 'Plumbing'
  | 'Electrical Work'
  | 'Graphic Design'
  | 'Web Development'
  | 'Freelancing'
  | 'Tutoring'
  | 'Home Services'
  | 'Professional Services'
  | 'Other Services';

export type ReactionType =
  | 'like'
  | 'love'
  | 'care'
  | 'haha'
  | 'wow'
  | 'sad'
  | 'angry';

export interface LocationData {
  country: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  source?: 'gps' | 'manual' | 'search' | 'default';
}

export interface Review {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
  dealTitle: string;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  avatar?: string;
  coverPhoto?: string;
  primaryRole: UserRole;
  activeRole: UserRole;
  isGoogleVerified: boolean;
  isPhoneVerified: boolean;
  isAdmin?: boolean;
  isSuspended?: boolean;
  trustScore: number;
  rating: number;
  completedDeals: number;
  memberSince: string;
  bio: string;
  location: LocationData;
  friendsCount: number;
  isOnline: boolean;
  lastActive?: string;
  reviews?: Review[];
}

export interface Listing {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  kind: 'product' | 'service';
  category: string;
  pricePkr: number;
  condition?: 'Brand New' | 'Like New' | 'Used - Good' | 'Refurbished';
  images: string[];
  videoUrl?: string;
  location: LocationData;
  contactPhone?: string;
  whatsappEnabled: boolean;
  whatsappNumber?: string;
  status: 'active' | 'paused' | 'sold' | 'removed';
  isSponsored?: boolean;
  isMature?: boolean;
  isReported?: boolean;
  likes: string[];
  commentsCount: number;
  sharesCount: number;
  createdAt: string;
}

export interface BuyerRequirement {
  id: string;
  buyerId: string;
  title: string;
  description: string;
  kind: 'product' | 'service';
  category: string;
  budgetPkr: number;
  location: LocationData;
  images: string[];
  urgency: 'Urgent (24h)' | 'Within 3 Days' | 'This Week' | 'Flexible';
  contactPreference: 'MetChat' | 'MetChat & Phone';
  status: 'open' | 'in_negotiation' | 'fulfilled' | 'closed';
  isMature?: boolean;
  isReported?: boolean;
  offersCount: number;
  likes: string[];
  sharesCount: number;
  createdAt: string;
}

export interface Offer {
  id: string;
  requirementId?: string;
  listingId?: string;
  senderId: string;
  recipientId: string;
  title: string;
  amountPkr: number;
  message: string;
  deliveryNote?: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  createdAt: string;
}

export interface Deal {
  id: string;
  buyerId: string;
  sellerId: string;
  title: string;
  amountPkr: number;
  status: 'negotiating' | 'confirmed' | 'shaken' | 'completed' | 'cancelled';
  updatedAt: string;
  locationLabel: string;
}

export interface Story {
  id: string;
  authorId: string;
  authorRole: UserRole;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  bgTone?: string;
  createdAt: string;
  viewedBy: string[];
}

export interface CommentReply {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
  replies: CommentReply[];
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorRole: UserRole;
  text: string;
  image?: string;
  videoUrl?: string;
  feeling?: string;
  privacy: 'Public' | 'Friends' | 'Local Area';
  location: LocationData;
  reactions: Record<string, ReactionType>;
  comments: Comment[];
  sharesCount: number;
  isBoosted?: boolean;
  isMature?: boolean;
  createdAt: string;
}

export interface VideoReel {
  id: string;
  authorId: string;
  authorRole: UserRole;
  title: string;
  description: string;
  category: string;
  orientation: 'vertical' | 'landscape';
  thumbnailUrl: string;
  r2ObjectKey: string;
  durationLabel: string;
  viewsCount: number;
  isMature?: boolean;
  likes: string[];
  comments: Comment[];
  sharesCount: number;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  type: 'text' | 'offer' | 'location' | 'deal_confirm' | 'shake_deal';
  offerAmountPkr?: number;
  offerStatus?: 'pending' | 'accepted' | 'declined';
  locationPayload?: LocationData;
  dealId?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  contextTitle?: string;
  contextListingId?: string;
  contextRequirementId?: string;
  unreadCount: number;
  updatedAt: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface TradeRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  businessNote: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface GroupPost {
  id: string;
  authorId: string;
  text: string;
  image?: string;
  createdAt: string;
  likes: string[];
  comments: Comment[];
}

export interface Group {
  id: string;
  name: string;
  description: string;
  category: string;
  locationLabel: string;
  coverTone: string;
  coverImage?: string;
  memberIds: string[];
  posts: GroupPost[];
  createdAt: string;
}

export type SavedItemType = 'listing' | 'requirement' | 'post' | 'video';

export interface SavedItem {
  id: string;
  itemType: SavedItemType;
  itemId: string;
  savedAt: string;
}

export interface Campaign {
  id: string;
  ownerId: string;
  name: string;
  targetType: 'listing' | 'post';
  targetId: string;
  targetTitle: string;
  budgetPkr: number;
  targetCountry: string;
  targetCity: string;
  targetAudience: 'Buyers' | 'Sellers' | 'All Local Users';
  durationDays: number;
  status: 'pending_review' | 'active' | 'paused' | 'rejected' | 'completed';
  impressions: number;
  clicks: number;
  reach: number;
  createdAt: string;
  isDemoPayment: true;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'offer' | 'deal' | 'message' | 'friend' | 'trade' | 'system';
  read: boolean;
  createdAt: string;
  targetTab?: MainTab;
}

export interface Report {
  id: string;
  reporterId: string;
  targetType: 'listing' | 'requirement' | 'campaign' | 'user';
  targetId: string;
  targetTitle: string;
  reason: string;
  status: 'open' | 'approved_removed' | 'dismissed';
  createdAt: string;
}

export interface WaterfallSection<T> {
  level: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  items: T[];
}
