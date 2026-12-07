import React, { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { MetShakeProvider, useMetShake } from './context/MetShakeContext';
import { SplashScreen } from './components/onboarding/SplashScreen';
import { OnboardingAuth } from './components/onboarding/OnboardingAuth';
import { TopNavbar } from './components/layout/TopNavbar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightSidebar } from './components/layout/RightSidebar';
import { MobileNav } from './components/layout/MobileNav';
import { SocialFeed } from './components/social/SocialFeed';
import { MarketplaceFeed } from './components/marketplace/MarketplaceFeed';
import { MessengerWidget } from './components/messenger/MessengerWidget';
import { LocationModal } from './components/modals/LocationModal';
import {
  CreateListingModal,
  CreatePostModal,
  CreateRequirementModal,
  QuickBoostModal,
  SendOfferModal,
  StoryModals,
} from './components/modals/CreateModals';
import { ToastOverlay } from './components/common/BrandAssets';

// Lazy-load secondary views for instant initial page load & high speed
const WatchReels = lazy(() =>
  import('./components/watch/WatchReels').then((m) => ({ default: m.WatchReels }))
);
const GroupsView = lazy(() =>
  import('./components/groups/GroupsView').then((m) => ({ default: m.GroupsView }))
);
const FriendsView = lazy(() =>
  import('./components/friends/FriendsView').then((m) => ({ default: m.FriendsView }))
);
const ProfileView = lazy(() =>
  import('./components/profile/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const SavedDealsView = lazy(() =>
  import('./components/dashboard/SavedDashboardView').then((m) => ({
    default: m.SavedDealsView,
  }))
);
const PersonalDashboardView = lazy(() =>
  import('./components/dashboard/SavedDashboardView').then((m) => ({
    default: m.PersonalDashboardView,
  }))
);
const AdsManagerView = lazy(() =>
  import('./components/ads/AdsManagerView').then((m) => ({
    default: m.AdsManagerView,
  }))
);
const SuperAdminView = lazy(() =>
  import('./components/admin/SuperAdminView').then((m) => ({
    default: m.SuperAdminView,
  }))
);
const MobileMenuView = lazy(() =>
  import('./components/layout/MobileMenuView').then((m) => ({
    default: m.MobileMenuView,
  }))
);

function ViewLoader() {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-12 flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-[#0D9D4B]" />
    </div>
  );
}

function MetShakeShell() {
  const { showSplash, isAuthenticated, activeTab, toasts } = useMetShake();

  if (showSplash) {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <OnboardingAuth />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  const renderMainContent = () => {
    switch (activeTab) {
      case 'home':
        return <SocialFeed />;
      case 'marketplace':
        return <MarketplaceFeed viewMode="marketplace" />;
      case 'reverse-requests':
        return <MarketplaceFeed viewMode="reverse-requests" />;
      case 'watch':
        return <WatchReels />;
      case 'groups':
        return <GroupsView />;
      case 'friends':
        return <FriendsView />;
      case 'profile':
        return <ProfileView />;
      case 'saved':
        return <SavedDealsView />;
      case 'dashboard':
        return <PersonalDashboardView />;
      case 'ads':
        return <AdsManagerView />;
      case 'admin':
        return <SuperAdminView />;
      case 'menu':
        return <MobileMenuView />;
      default:
        return <SocialFeed />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white transition-colors">
      <TopNavbar />

      {/* Full-width Desktop 3-Column Layout (280px Left · Center Stream · 280px Right) */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 pt-4 pb-20 md:pb-8 flex justify-center gap-5">
        <LeftSidebar />
        <main className="w-full max-w-[680px] min-w-0 flex-1">
          <Suspense fallback={<ViewLoader />}>{renderMainContent()}</Suspense>
        </main>
        <RightSidebar />
      </div>

      <MobileNav />
      <MessengerWidget />

      {/* Modals */}
      <LocationModal />
      <CreateListingModal />
      <CreateRequirementModal />
      <SendOfferModal />
      <CreatePostModal />
      <StoryModals />
      <QuickBoostModal />
      <ToastOverlay toasts={toasts} />
    </div>
  );
}

export default function App() {
  return (
    <MetShakeProvider>
      <MetShakeShell />
    </MetShakeProvider>
  );
}
