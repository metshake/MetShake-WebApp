import React, { useMemo, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Ban,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Lock,
  Megaphone,
  Package,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  MASTER_ADMIN_EMAIL,
  formatPkr,
  isAuthorizedAdmin,
} from '../../utils/marketplaceLogic';
import { Avatar } from '../common/BrandAssets';
import { AnimatedLoopTabs } from '../common/AnimatedLoopTabs';

export function SuperAdminView() {
  const {
    currentUser,
    users,
    listings,
    requirements,
    deals,
    reports,
    campaigns,
    gaMeasurementId,
    analyticsStats,
    setGaMeasurementId,
    adminVerifyUser,
    adminToggleSuspendUser,
    adminSetUserRole,
    adminResolveReport,
    adminModerateCampaign,
    adminToggleListingStatus,
    adminToggleListingMature,
    adminDeleteListing,
    adminDeleteRequirement,
    pushToast,
  } = useMetShake();

  const [section, setSection] = useState<
    'analytics' | 'users' | 'content' | 'moderation' | 'ads'
  >('analytics');
  const [gaInput, setGaInput] = useState(gaMeasurementId);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const directAdminUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?panel=admin`
      : '/?panel=admin';

  const topCities = useMemo(() => {
    const counts: Record<string, number> = {};
    [...listings, ...requirements].forEach((item) => {
      const key = `${item.location.city}, ${item.location.country}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [listings, requirements]);

  const maxCityCount = Math.max(1, ...topCities.map((c) => c[1]));
  const tabEntries = Object.entries(analyticsStats.tabHits);
  const maxTabHit = Math.max(1, ...tabEntries.map((t) => t[1]));

  // Strict authorization enforcement (beyond hiding nav link)
  if (!isAuthorizedAdmin(currentUser)) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-rose-300 dark:border-rose-800 p-10 text-center space-y-3">
        <Lock className="w-10 h-10 text-rose-600 mx-auto" />
        <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white">
          Access Restricted — Master Admin Only
        </h1>
        <p className="text-sm text-[#064E3B]/75 dark:text-white/85 max-w-md mx-auto">
          Sign in with Master Admin email{' '}
          <span className="font-mono-tabular font-bold">{MASTER_ADMIN_EMAIL}</span>{' '}
          to access full platform management &amp; Google Analytics.
        </p>
      </div>
    );
  }

  const totalBuyers = users.filter((u) => u.primaryRole === 'buyer').length;
  const totalSellers = users.filter((u) => u.primaryRole === 'seller').length;
  const buyerPct = users.length ? Math.round((totalBuyers / users.length) * 100) : 50;
  const activeListings = listings.filter((l) => l.status === 'active').length;
  const activeReqs = requirements.filter((r) => r.status !== 'closed').length;
  const openReports = reports.filter((r) => r.status === 'open').length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;

  const handleCopyAdminLink = async () => {
    try {
      await navigator.clipboard.writeText(directAdminUrl);
      setCopiedUrl(true);
      pushToast('Master Admin Panel link copied!', 'success');
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      pushToast(directAdminUrl, 'info');
    }
  };

  const handleSaveGaId = (e: React.FormEvent) => {
    e.preventDefault();
    setGaMeasurementId(gaInput);
  };

  const navTabs = [
    { id: 'analytics', label: 'Analytics & GA4' },
    { id: 'users', label: `Users (${users.length})` },
    {
      id: 'content',
      label: `Listings & Requests (${listings.length + requirements.length})`,
    },
    { id: 'moderation', label: `Reports (${openReports})` },
    { id: 'ads', label: `Ads (${campaigns.length})` },
  ];

  return (
    <div className="space-y-5">
      {/* Master Admin Banner + Direct URL */}
      <div className="rounded-2xl bg-[#064E3B] text-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399]">
            <ShieldAlert className="w-4 h-4" />
            <span>Master Admin Console · Full Access</span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-mono-tabular text-white">
            {currentUser?.email || MASTER_ADMIN_EMAIL}
          </span>
        </div>

        <div>
          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white">
            MetShake Master Control &amp; Google Analytics
          </h1>
          <p className="text-xs text-white/85 mt-1">
            Authorized session: {currentUser?.fullName} ({currentUser?.email}) — manage users, listings, buyer requirements, reports, ads, and live Google Analytics telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="flex-1 min-w-[220px] px-3 py-2 rounded-xl bg-black/25 border border-white/15 text-xs font-mono-tabular text-white truncate">
            {directAdminUrl}
          </div>
          <button
            type="button"
            onClick={handleCopyAdminLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#10B981] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUrl ? 'Copied Link' : 'Copy Admin Link'}</span>
          </button>
        </div>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Total Users',
            value: users.length,
            sub: `${totalBuyers} Buyers · ${totalSellers} Sellers`,
          },
          {
            label: 'Active Listings',
            value: activeListings,
            sub: `${listings.length} total in MetShop`,
          },
          {
            label: 'Buyer Requests',
            value: activeReqs,
            sub: `${requirements.length} total reverse requests`,
          },
          {
            label: 'Deals & Reports',
            value: deals.length,
            sub: `${openReports} open reports · ${activeCampaigns} ads`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4"
          >
            <span className="text-xs text-[#064E3B]/70 dark:text-white/80">
              {kpi.label}
            </span>
            <p className="font-mono-tabular text-2xl font-extrabold text-[#064E3B] dark:text-white mt-1">
              {kpi.value}
            </p>
            <span className="text-[11px] text-[#0D9D4B] dark:text-[#34D399] font-medium">
              {kpi.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Animated Looping Sub-navigation */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-2.5">
        <AnimatedLoopTabs
          items={navTabs}
          activeId={section}
          onChange={(id) =>
            setSection(
              id as 'analytics' | 'users' | 'content' | 'moderation' | 'ads'
            )
          }
          variant="tabs"
        />
      </div>

      {/* Analytics & Google Analytics (GA4) */}
      {section === 'analytics' && (
        <div className="space-y-4">
          {/* Google Analytics GA4 Integration Card */}
          <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#0D9D4B] dark:text-[#34D399]" />
                <div>
                  <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                    Google Analytics (GA4) Live Integration
                  </h2>
                  <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
                    Enter your Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX) to stream live pageviews &amp; marketplace events.
                  </p>
                </div>
              </div>
              <a
                href="https://analytics.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold text-[#064E3B] dark:text-white hover:border-[#0D9D4B]"
              >
                <span>Open Google Analytics</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form onSubmit={handleSaveGaId} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={gaInput}
                onChange={(e) => setGaInput(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm font-mono-tabular text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
              >
                {gaMeasurementId ? 'Update GA4 ID' : 'Connect Google Analytics'}
              </button>
              {gaMeasurementId && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#0D9D4B] dark:text-[#34D399] text-xs font-semibold">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Streaming to {gaMeasurementId}</span>
                </span>
              )}
            </form>
          </div>

          {/* Live Engagement Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Live Page Views', value: analyticsStats.pageViews, icon: Eye },
              { label: 'Sessions Started', value: analyticsStats.sessionsStarted, icon: Users },
              { label: 'Offers Submitted', value: analyticsStats.offersSubmitted, icon: Package },
              { label: 'Deals Shaken', value: analyticsStats.dealsShaken, icon: Check },
              { label: 'Contact Menu Opens', value: analyticsStats.contactClicks, icon: Activity },
              { label: 'Map Previews Opened', value: analyticsStats.mapOpens, icon: Globe },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs text-[#064E3B]/70 dark:text-white/80">
                      {metric.label}
                    </span>
                    <p className="font-mono-tabular text-xl font-extrabold text-[#064E3B] dark:text-white mt-0.5">
                      {metric.value}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-xl bg-[#0D9D4B]/10 dark:bg-[#10B981]/20 text-[#0D9D4B] dark:text-[#34D399] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
              );
            })}
          </div>

          {/* Traffic & Geographic Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                Section Traffic Breakdown
              </h3>
              <div className="space-y-2.5">
                {tabEntries.map(([tab, hits]) => (
                  <div key={tab} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold capitalize text-[#064E3B] dark:text-white">
                        {tab.replace('-', ' ')}
                      </span>
                      <span className="font-mono-tabular text-[#0D9D4B] dark:text-[#34D399] font-bold">
                        {hits} views
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F8F5] dark:bg-[#091C12] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0D9D4B] dark:bg-[#10B981]"
                        style={{ width: `${Math.round((hits / maxTabHit) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#D1E7DD]/60 dark:border-[#1E4631]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#064E3B] dark:text-white">
                    Buyer vs Seller Split
                  </span>
                  <span className="font-mono-tabular text-[#064E3B] dark:text-white/90">
                    {buyerPct}% Buyers · {100 - buyerPct}% Sellers
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#064E3B] dark:bg-[#34D399]/30 overflow-hidden flex">
                  <div
                    className="h-full bg-[#0D9D4B]"
                    style={{ width: `${buyerPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                Top Worldwide Marketplace Cities
              </h3>
              <div className="space-y-2.5">
                {topCities.map(([cityLabel, count]) => (
                  <div key={cityLabel} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#064E3B] dark:text-white truncate">
                        {cityLabel}
                      </span>
                      <span className="font-mono-tabular text-[#0D9D4B] dark:text-[#34D399] font-bold shrink-0">
                        {count} posts
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F8F5] dark:bg-[#091C12] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#10B981]"
                        style={{
                          width: `${Math.round((count / maxCityCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Management */}
      {section === 'users' && (
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar user={u} size="sm" showOnline />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#064E3B] dark:text-white truncate">
                    {u.fullName}{' '}
                    {u.isAdmin && (
                      <span className="text-[#0D9D4B] dark:text-[#34D399] text-xs">
                        (ADMIN)
                      </span>
                    )}{' '}
                    {u.isSuspended && (
                      <span className="text-rose-500 text-xs">(SUSPENDED)</span>
                    )}
                  </p>
                  <p className="text-xs text-[#064E3B]/70 dark:text-white/80 truncate">
                    {u.email} · {u.primaryRole.toUpperCase()} · {u.location.city},{' '}
                    {u.location.country} · Trust {u.trustScore}%
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    adminSetUserRole(
                      u.id,
                      u.primaryRole === 'buyer' ? 'seller' : 'buyer'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
                >
                  Switch to {u.primaryRole === 'buyer' ? 'Seller' : 'Buyer'}
                </button>
                <button
                  type="button"
                  onClick={() => adminVerifyUser(u.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#0D9D4B]/10 text-[#0D9D4B] dark:text-[#34D399] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>Verify</span>
                </button>
                {u.id !== currentUser?.id && (
                  <button
                    type="button"
                    onClick={() => adminToggleSuspendUser(u.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>{u.isSuspended ? 'Reinstate' : 'Suspend'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Listings & Requirements Control */}
      {section === 'content' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
            <div className="p-4">
              <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                MetShop Listings ({listings.length})
              </h3>
            </div>
            {listings.map((l) => (
              <div
                key={l.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#0D9D4B] dark:text-[#34D399]">
                      {l.status.toUpperCase()}
                    </span>
                    <span className="text-[#064E3B]/70 dark:text-white/80">
                      {l.category} · {l.location.city}, {l.location.country}
                    </span>
                    {l.isMature && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-600 text-white text-[10px] font-bold">
                        18+
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#064E3B] dark:text-white truncate mt-0.5">
                    {l.title} — {formatPkr(l.pricePkr)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => adminToggleListingStatus(l.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold text-[#064E3B] dark:text-white cursor-pointer"
                  >
                    {l.status === 'active' ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => adminToggleListingMature(l.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                  >
                    {l.isMature ? 'Unmark 18+' : 'Mark 18+'}
                  </button>
                  <button
                    type="button"
                    onClick={() => adminDeleteListing(l.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
            <div className="p-4">
              <h3 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
                Buyer Requirements ({requirements.length})
              </h3>
            </div>
            {requirements.map((r) => (
              <div
                key={r.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#0D9D4B] dark:text-[#34D399] font-semibold">
                    {r.status.toUpperCase()} · {r.category} · {r.location.city},{' '}
                    {r.location.country}
                  </p>
                  <p className="text-sm font-bold text-[#064E3B] dark:text-white truncate mt-0.5">
                    {r.title} — Budget {formatPkr(r.budgetPkr)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => adminDeleteRequirement(r.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Moderation */}
      {section === 'moderation' && (
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold text-rose-500 uppercase">
                  {rep.targetType} · {rep.status.replace('_', ' ')}
                </p>
                <p className="text-sm font-bold text-[#064E3B] dark:text-white">
                  {rep.targetTitle}
                </p>
                <p className="text-xs text-[#064E3B]/75 dark:text-white/85 mt-0.5">
                  Reason: {rep.reason}
                </p>
              </div>
              {rep.status === 'open' && (
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => adminResolveReport(rep.id, 'approved_removed')}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Remove Content
                  </button>
                  <button
                    type="button"
                    onClick={() => adminResolveReport(rep.id, 'dismissed')}
                    className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] dark:text-white text-xs font-semibold cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Ads Moderation */}
      {section === 'ads' && (
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631]">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold text-[#0D9D4B] dark:text-[#34D399] uppercase">
                  {c.status.replace('_', ' ')} · {formatPkr(c.budgetPkr)}
                </p>
                <p className="text-sm font-bold text-[#064E3B] dark:text-white">
                  {c.name}
                </p>
                <p className="text-xs text-[#064E3B]/75 dark:text-white/85">
                  Target: {c.targetCity}, {c.targetCountry} ({c.targetAudience})
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => adminModerateCampaign(c.id, 'active')}
                  className="px-3 py-1.5 rounded-lg bg-[#0D9D4B] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => adminModerateCampaign(c.id, 'rejected')}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
