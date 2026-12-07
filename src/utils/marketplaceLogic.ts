import {
  BuyerRequirement,
  FeedCategoryType,
  Listing,
  LocationData,
  SocialPost,
  Story,
  User,
  UserRole,
  WaterfallSection,
} from '../types/metshake';

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString('en-PK', {
    month: 'short',
    day: 'numeric',
  });
}

export const MASTER_ADMIN_EMAIL = 'metshake.com@gmail.com';

export function isAuthorizedAdmin(user: User | null): boolean {
  if (!user || user.isSuspended) return false;
  return (
    Boolean(user.isAdmin) ||
    user.email.trim().toLowerCase() === MASTER_ADMIN_EMAIL
  );
}

export function getContactsForRole(
  activeRole: UserRole,
  users: User[],
  currentUserId: string
): User[] {
  const targetRole: UserRole = activeRole === 'buyer' ? 'seller' : 'buyer';
  return users.filter(
    (u) =>
      u.id !== currentUserId &&
      !u.isSuspended &&
      u.primaryRole === targetRole
  );
}

export function getStoriesForRole(
  activeRole: UserRole,
  stories: Story[],
  currentUserId: string
): Story[] {
  const targetAuthorRole: UserRole = activeRole === 'buyer' ? 'seller' : 'buyer';
  return stories.filter(
    (s) => s.authorRole === targetAuthorRole || s.authorId === currentUserId
  );
}

export function getSocialPostsForRole(
  activeRole: UserRole,
  posts: SocialPost[],
  currentUserId: string,
  searchQuery = '',
  showMatureContent = false
): SocialPost[] {
  const targetAuthorRole: UserRole = activeRole === 'buyer' ? 'seller' : 'buyer';
  const q = searchQuery.trim().toLowerCase();
  return posts.filter((p) => {
    if (p.isMature && !showMatureContent) return false;
    const roleMatch =
      p.authorRole === targetAuthorRole || p.authorId === currentUserId;
    if (!roleMatch) return false;
    if (!q) return true;
    return (
      p.text.toLowerCase().includes(q) ||
      p.location.city.toLowerCase().includes(q) ||
      p.location.area.toLowerCase().includes(q) ||
      p.location.country.toLowerCase().includes(q)
    );
  });
}

export function buildWaterfallFeed<
  T extends { id: string; location: LocationData }
>(items: T[], selectedLocation: LocationData): WaterfallSection<T>[] {
  const seen = new Set<string>();
  const norm = (v: string) => v.trim().toLowerCase();

  const selCountry = norm(selectedLocation.country);
  const selCity = norm(selectedLocation.city);
  const selArea = norm(selectedLocation.area);

  const level1: T[] = [];
  const level2: T[] = [];
  const level3: T[] = [];
  const level4: T[] = [];

  for (const item of items) {
    if (seen.has(item.id)) continue;
    const c = norm(item.location.country);
    const ci = norm(item.location.city);
    const ar = norm(item.location.area);

    if (c === selCountry && ci === selCity && ar === selArea) {
      level1.push(item);
      seen.add(item.id);
    }
  }

  for (const item of items) {
    if (seen.has(item.id)) continue;
    const c = norm(item.location.country);
    const ci = norm(item.location.city);

    if (c === selCountry && ci === selCity) {
      level2.push(item);
      seen.add(item.id);
    }
  }

  for (const item of items) {
    if (seen.has(item.id)) continue;
    const c = norm(item.location.country);

    if (c === selCountry) {
      level3.push(item);
      seen.add(item.id);
    }
  }

  for (const item of items) {
    if (seen.has(item.id)) continue;
    level4.push(item);
    seen.add(item.id);
  }

  const areaLabel = selectedLocation.area || selectedLocation.city;
  const sections: WaterfallSection<T>[] = [];

  if (level1.length > 0) {
    sections.push({
      level: 1,
      title: `Showing in ${areaLabel}, ${selectedLocation.city}`,
      subtitle: 'Exact area matches prioritized for local handshakes',
      items: level1,
    });
  }

  if (level2.length > 0) {
    sections.push({
      level: 2,
      title: `More in ${selectedLocation.city} — Other Areas`,
      subtitle: `Expanded across neighborhoods in ${selectedLocation.city}`,
      items: level2,
    });
  }

  if (level3.length > 0) {
    sections.push({
      level: 3,
      title: `More Across ${selectedLocation.country} — Other Cities`,
      subtitle: `Verified matches from major cities in ${selectedLocation.country}`,
      items: level3,
    });
  }

  if (level4.length > 0) {
    sections.push({
      level: 4,
      title: 'Nearby & Worldwide Deals',
      subtitle: 'Global & cross-border opportunities across MetShake',
      items: level4,
    });
  }

  return sections;
}

export function getFilteredMarketplaceItems(params: {
  activeRole: UserRole;
  categoryType: FeedCategoryType;
  selectedCategory: string;
  searchQuery: string;
  showMatureContent: boolean;
  listings: Listing[];
  requirements: BuyerRequirement[];
  usersById: Record<string, User>;
}):
  | { mode: 'buyer'; items: Listing[] }
  | { mode: 'seller'; items: BuyerRequirement[] } {
  const q = params.searchQuery.trim().toLowerCase();
  const desiredKind = params.categoryType === 'products' ? 'product' : 'service';

  if (params.activeRole === 'buyer') {
    const filtered = params.listings.filter((l) => {
      if (l.status !== 'active') return false;
      if (l.isMature && !params.showMatureContent) return false;
      const seller = params.usersById[l.sellerId];
      if (seller?.isSuspended) return false;
      if (l.kind !== desiredKind) return false;
      if (
        params.selectedCategory !== 'All' &&
        l.category !== params.selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.location.city.toLowerCase().includes(q) ||
        l.location.area.toLowerCase().includes(q) ||
        l.location.country.toLowerCase().includes(q) ||
        (seller?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
    return { mode: 'buyer', items: filtered };
  }

  const filteredReqs = params.requirements.filter((r) => {
    if (r.status === 'closed') return false;
    if (r.isMature && !params.showMatureContent) return false;
    const buyer = params.usersById[r.buyerId];
    if (buyer?.isSuspended) return false;
    if (r.kind !== desiredKind) return false;
    if (
      params.selectedCategory !== 'All' &&
      r.category !== params.selectedCategory
    ) {
      return false;
    }
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.location.city.toLowerCase().includes(q) ||
      r.location.area.toLowerCase().includes(q) ||
      r.location.country.toLowerCase().includes(q) ||
      (buyer?.fullName.toLowerCase().includes(q) ?? false)
    );
  });

  return { mode: 'seller', items: filteredReqs };
}
