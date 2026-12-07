import React, { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ReactionType, User } from '../../types/metshake';

export const METSHAKE_LOGO_SRC = '/assets/aistudio/ms_Logo_Circle_002_d8e64b84.png';

/**
 * Renders the official transparent PNG MetShake logo with zero background box or border.
 */
export function MetShakeLogo({
  size = 'md',
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const heightClass =
    size === 'sm'
      ? 'h-8 sm:h-9'
      : size === 'md'
      ? 'h-10'
      : size === 'lg'
      ? 'h-16'
      : 'h-24';

  return (
    <img
      src={METSHAKE_LOGO_SRC}
      alt="MetShake"
      decoding="async"
      className={`${heightClass} w-auto object-contain select-none shrink-0 bg-transparent`}
    />
  );
}

export const SmartImage = React.memo(function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-[#133322] dark:to-[#0A2216] text-[#064E3B] dark:text-white p-4 text-center ${className}`}
      >
        <Package className="w-8 h-8 opacity-60 mb-1.5" />
        {fallbackTitle && (
          <span className="text-xs font-medium line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
});

export function Avatar({
  user,
  size = 'md',
  showOnline = false,
}: {
  user?: User | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showOnline?: boolean;
}) {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 text-[11px]'
      : size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'md'
      ? 'w-10 h-10 text-sm'
      : size === 'lg'
      ? 'w-14 h-14 text-base'
      : 'w-20 h-20 sm:w-24 sm:h-24 text-xl sm:text-2xl';

  const initials = (user?.fullName || 'MS')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const tone =
    user?.primaryRole === 'seller'
      ? 'bg-[#064E3B] text-white dark:bg-emerald-700'
      : 'bg-[#0D9D4B] text-white dark:bg-[#10B981]';

  return (
    <div className="relative inline-flex shrink-0">
      {user?.avatar ? (
        <SmartImage
          src={user.avatar}
          alt={user.fullName}
          className={`${sizeClass} rounded-full object-cover border border-[#D1E7DD] dark:border-[#1E4631]`}
        />
      ) : (
        <div
          className={`${sizeClass} ${tone} rounded-full flex items-center justify-center font-display font-bold border-2 border-white dark:border-[#102A1D] select-none`}
        >
          {initials}
        </div>
      )}
      {showOnline && user?.isOnline && (
        <span
          title="Online"
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#10B981] ring-2 ring-white dark:ring-[#102A1D]"
        />
      )}
    </div>
  );
}

export function VerifiedBadge({ user }: { user?: User | null }) {
  if (!user) return null;
  const verified = user.isGoogleVerified && user.isPhoneVerified;
  const partial = user.isGoogleVerified || user.isPhoneVerified;
  if (!verified && !partial) return null;

  return (
    <span
      title={
        verified
          ? 'Google & Phone Verified'
          : user.isGoogleVerified
          ? 'Google Verified'
          : 'Phone Verified'
      }
      className="inline-flex items-center gap-0.5 text-[#0D9D4B] dark:text-[#34D399] shrink-0"
    >
      {verified ? (
        <BadgeCheck className="w-4 h-4 fill-[#0D9D4B]/15" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5" />
      )}
    </span>
  );
}

export const REACTION_META: Record<
  ReactionType,
  { label: string; emoji: string; colorClass: string }
> = {
  like: { label: 'Like', emoji: '👍', colorClass: 'text-[#0D9D4B] dark:text-[#34D399]' },
  love: { label: 'Love', emoji: '❤️', colorClass: 'text-rose-600 dark:text-rose-400' },
  care: { label: 'Care', emoji: '🤝', colorClass: 'text-emerald-600 dark:text-emerald-400' },
  haha: { label: 'Haha', emoji: '😄', colorClass: 'text-amber-600 dark:text-amber-400' },
  wow: { label: 'Wow', emoji: '😮', colorClass: 'text-amber-600 dark:text-amber-400' },
  sad: { label: 'Sad', emoji: '😢', colorClass: 'text-sky-600 dark:text-sky-400' },
  angry: { label: 'Angry', emoji: '😠', colorClass: 'text-red-600 dark:text-red-400' },
};

export function TrustBannerChip({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#064E3B] dark:text-white font-mono-tabular">
      <ShieldCheck className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399]" />
      Trust {score}%
    </span>
  );
}

export function ToastOverlay({
  toasts,
}: {
  toasts: { id: string; text: string; tone: 'success' | 'info' | 'warning' }[];
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-[90] flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg border backdrop-blur-sm transition-all ${
            t.tone === 'warning'
              ? 'bg-amber-50 dark:bg-amber-950/95 text-amber-900 dark:text-amber-100 border-amber-300 dark:border-amber-700'
              : t.tone === 'info'
              ? 'bg-white dark:bg-[#102A1D] text-[#064E3B] dark:text-white border-[#D1E7DD] dark:border-[#1E4631]'
              : 'bg-[#064E3B] dark:bg-[#0D9D4B] text-white border-[#0D9D4B]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 opacity-85" />
            <span>{t.text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
