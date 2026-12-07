import React, { useState } from 'react';
import {
  BarChart3,
  Eye,
  Info,
  Megaphone,
  MousePointerClick,
  Pause,
  Play,
  TrendingUp,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { LOCATION_TREE, getCitiesForCountry } from '../../data/locations';
import { formatPkr } from '../../utils/marketplaceLogic';

export function AdsManagerView() {
  const {
    campaigns,
    listings,
    posts,
    createCampaign,
    toggleCampaignStatus,
    selectedLocation,
  } = useMetShake();

  const [name, setName] = useState('');
  const [targetType, setTargetType] = useState<'listing' | 'post'>('listing');
  const [targetId, setTargetId] = useState(listings[0]?.id || '');
  const [budgetPkr, setBudgetPkr] = useState('10000');
  const [targetCountry, setTargetCountry] = useState(selectedLocation.country);
  const [targetCity, setTargetCity] = useState(selectedLocation.city);
  const [targetAudience, setTargetAudience] = useState<
    'Buyers' | 'Sellers' | 'All Local Users'
  >('Buyers');
  const [durationDays, setDurationDays] = useState('7');

  const activeCount = campaigns.filter((c) => c.status === 'active').length;
  const totalReach = campaigns.reduce((s, c) => s + c.reach, 0);
  const totalImpressions = campaigns.reduce((s, c) => s + c.impressions, 0);
  const totalClicks = campaigns.reduce((s, c) => s + c.clicks, 0);

  const selectableItems =
    targetType === 'listing'
      ? listings.map((l) => ({ id: l.id, title: l.title }))
      : posts.map((p) => ({ id: p.id, title: p.text.slice(0, 56) }));

  const selectedObj =
    selectableItems.find((i) => i.id === targetId) || selectableItems[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedObj) return;
    createCampaign({
      name: name.trim() || `Promo: ${selectedObj.title.slice(0, 28)}`,
      targetType,
      targetId: selectedObj.id,
      targetTitle: selectedObj.title,
      budgetPkr: Math.max(1000, Number(budgetPkr) || 5000),
      targetCountry,
      targetCity,
      targetAudience,
      durationDays: Math.max(1, Number(durationDays) || 7),
    });
    setName('');
  };

  return (
    <div className="space-y-5">
      {/* Header + Honest Demo Payment Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-xl text-[#064E3B] dark:text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#0D9D4B]" />
              <span>MetShake Ads Manager</span>
            </h1>
            <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-0.5">
              Boost marketplace listings and social posts to targeted cities and buyer/seller segments
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Demo Payments & Campaign Activation:</strong> Campaign creation, budget allocation in PKR, and analytics shown here operate in demo mode until a live payment provider and Supabase backend are connected.
          </span>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
          <div className="flex items-center justify-between text-xs text-[#064E3B]/65 dark:text-white/75">
            <span>Campaigns</span>
            <BarChart3 className="w-4 h-4 text-[#0D9D4B]" />
          </div>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[#064E3B] dark:text-white">
            {campaigns.length}
          </p>
          <p className="text-[11px] text-[#0D9D4B] dark:text-[#34D399]">
            {activeCount} active now
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
          <div className="flex items-center justify-between text-xs text-[#064E3B]/65 dark:text-white/75">
            <span>Total Reach</span>
            <TrendingUp className="w-4 h-4 text-[#0D9D4B]" />
          </div>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[#064E3B] dark:text-white">
            {totalReach.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#064E3B]/60 dark:text-white/70">
            Unique local users
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
          <div className="flex items-center justify-between text-xs text-[#064E3B]/65 dark:text-white/75">
            <span>Impressions</span>
            <Eye className="w-4 h-4 text-[#0D9D4B]" />
          </div>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[#064E3B] dark:text-white">
            {totalImpressions.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#064E3B]/60 dark:text-white/70">
            Feed & search views
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-4">
          <div className="flex items-center justify-between text-xs text-[#064E3B]/65 dark:text-white/75">
            <span>Clicks</span>
            <MousePointerClick className="w-4 h-4 text-[#0D9D4B]" />
          </div>
          <p className="mt-1 font-mono-tabular text-xl font-extrabold text-[#064E3B] dark:text-white">
            {totalClicks.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#0D9D4B] dark:text-[#34D399]">
            {totalImpressions > 0
              ? `${((totalClicks / totalImpressions) * 100).toFixed(1)}% CTR`
              : '0.0% CTR'}
          </p>
        </div>
      </div>

      {/* Campaign Builder + Live Ad Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3"
        >
          <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
            Create Boost Campaign (Demo)
          </h2>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Campaign Name (e.g., DHA Electronics Weekend Boost)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm dark:text-white dark:placeholder:text-white/60"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Content Type</label>
              <select
                value={targetType}
                onChange={(e) => {
                  const next = e.target.value as 'listing' | 'post';
                  setTargetType(next);
                  setTargetId(
                    next === 'listing'
                      ? listings[0]?.id || ''
                      : posts[0]?.id || ''
                  );
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                <option value="listing">Marketplace Listing</option>
                <option value="post">Social Post</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Select Item</label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                {selectableItems.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title.slice(0, 42)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Budget (PKR)</label>
              <input
                type="number"
                value={budgetPkr}
                onChange={(e) => setBudgetPkr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration (Days)</label>
              <input
                type="number"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={targetCountry}
              onChange={(e) => {
                setTargetCountry(e.target.value);
                setTargetCity(getCitiesForCountry(e.target.value)[0] || '');
              }}
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              {LOCATION_TREE.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={targetCity}
              onChange={(e) => setTargetCity(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              {getCitiesForCountry(targetCountry).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={targetAudience}
              onChange={(e) =>
                setTargetAudience(
                  e.target.value as 'Buyers' | 'Sellers' | 'All Local Users'
                )
              }
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              <option value="Buyers">Buyers</option>
              <option value="Sellers">Sellers</option>
              <option value="All Local Users">All Local</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-bold cursor-pointer"
          >
            Submit Demo Campaign ({formatPkr(Number(budgetPkr) || 0)})
          </button>
        </form>

        {/* Ad Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
          <h2 className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
            Live Ad Preview
          </h2>
          <div className="p-4 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#0D9D4B]">
              <span>Sponsored Placement</span>
              <span>
                {targetCity}, {targetCountry}
              </span>
            </div>
            <p className="font-display font-bold text-sm text-[#064E3B] dark:text-white">
              {selectedObj?.title || 'Select a listing or post'}
            </p>
            <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
              Targeting: {targetAudience} · {durationDays} days · Est. Reach{' '}
              <span className="font-mono-tabular font-bold">
                {Math.round((Number(budgetPkr) || 1000) * 1.4).toLocaleString()}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-3">
        <h2 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
          Your Campaigns ({campaigns.length})
        </h2>

        <div className="space-y-2.5">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="p-3.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#064E3B] dark:text-white">
                    {c.name}
                  </span>
                  <span className="text-[11px] font-mono-tabular uppercase text-[#0D9D4B] dark:text-[#34D399]">
                    · {c.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-[#064E3B]/70 dark:text-white/80 mt-0.5">
                  {c.targetCity}, {c.targetCountry} · {c.targetAudience} · Budget{' '}
                  <span className="font-mono-tabular font-semibold">
                    {formatPkr(c.budgetPkr)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono-tabular">
                <div>
                  <span className="block text-[10px] opacity-65">Impressions</span>
                  <span className="font-bold">{c.impressions.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-[10px] opacity-65">Clicks</span>
                  <span className="font-bold">{c.clicks.toLocaleString()}</span>
                </div>
                {(c.status === 'active' || c.status === 'paused') && (
                  <button
                    type="button"
                    onClick={() => toggleCampaignStatus(c.id)}
                    className="p-2 rounded-lg bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] cursor-pointer"
                    title={c.status === 'active' ? 'Pause campaign' : 'Resume campaign'}
                  >
                    {c.status === 'active' ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
