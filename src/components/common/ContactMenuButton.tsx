import React, { useRef, useState } from 'react';
import { Check, Copy, MessageCircle, Phone } from 'lucide-react';
import { useClickOutside } from '../../utils/useClickOutside';
import { useMetShake } from '../../context/MetShakeContext';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

/**
 * Contact button placed BEFORE Like on both desktop & mobile cards.
 * Only renders when the author actually provided a phone/WhatsApp number (like Facebook).
 * Clicking opens a floating menu showing in order:
 * 1. WhatsApp number (with icon)
 * 2. Mobile number (with icon)
 * 3. MetChat (with icon)
 */
export function ContactMenuButton({
  whatsappNumber,
  mobileNumber,
  contactName,
  userId,
  contextTitle,
  listingId,
  requirementId,
  align = 'left',
}: {
  whatsappNumber?: string;
  mobileNumber?: string;
  contactName?: string;
  userId?: string;
  contextTitle?: string;
  listingId?: string;
  requirementId?: string;
  align?: 'left' | 'right';
}) {
  const {
    currentUser,
    openChatWithUser,
    pushToast,
    trackContactClick,
  } = useMetShake();
  const [open, setOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'wa' | 'tel' | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapRef, open, () => setOpen(false));

  const cleanMobile = mobileNumber?.trim() || '';
  const cleanWhatsapp = whatsappNumber?.trim() || '';

  // Strictly match Facebook behavior: only show Contact button if author provided a number
  if (!cleanMobile && !cleanWhatsapp) {
    return null;
  }

  const rawMobile =
    cleanMobile ||
    (cleanWhatsapp.startsWith('+')
      ? cleanWhatsapp
      : `+${cleanWhatsapp.replace(/\D/g, '')}`);
  const waDigits = (cleanWhatsapp || cleanMobile).replace(/\D/g, '');
  const waDisplay = cleanWhatsapp
    ? cleanWhatsapp.startsWith('+')
      ? cleanWhatsapp
      : `+${waDigits}`
    : rawMobile;
  const telHref = `tel:${rawMobile.replace(/[^\d+]/g, '')}`;
  const canOpenMetChat = Boolean(
    userId && currentUser && userId !== currentUser.id
  );

  const handleCopy = async (val: string, field: 'wa' | 'tel') => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      pushToast(`Copied ${val} to clipboard`, 'info');
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      pushToast(val, 'info');
    }
  };

  return (
    <div ref={wrapRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) trackContactClick();
        }}
        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
          open
            ? 'bg-[#0D9D4B] text-white'
            : 'hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B] dark:text-white'
        }`}
      >
        <Phone className="w-3.5 h-3.5 shrink-0" />
        <span>Contact</span>
      </button>

      {open && (
        <div
          className={`absolute bottom-full mb-2 ${
            align === 'right' ? 'right-0' : 'left-0'
          } w-64 rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl p-2 z-50 space-y-1`}
        >
          {contactName && (
            <p className="px-2.5 pt-1 pb-1 text-[11px] font-bold text-[#0D9D4B] dark:text-[#34D399] truncate border-b border-[#D1E7DD]/60 dark:border-[#1E4631]">
              Contact {contactName}
            </p>
          )}

          {/* 1. WhatsApp Number with Icon */}
          {waDigits && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors">
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 min-w-0 flex-1"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0D9D4B]/15 text-[#0D9D4B] dark:text-[#34D399] flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#064E3B]/70 dark:text-white/75">
                    WhatsApp
                  </span>
                  <span className="block text-xs font-mono-tabular font-bold text-[#064E3B] dark:text-white truncate">
                    {waDisplay}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(waDisplay, 'wa')}
                title="Copy WhatsApp number"
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#102A1D] text-[#064E3B] dark:text-white cursor-pointer shrink-0"
              >
                {copiedField === 'wa' ? (
                  <Check className="w-3.5 h-3.5 text-[#0D9D4B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {/* 2. Mobile Number with Icon */}
          {rawMobile && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] transition-colors">
              <a
                href={telHref}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 min-w-0 flex-1"
              >
                <span className="w-7 h-7 rounded-lg bg-[#064E3B]/10 dark:bg-white/10 text-[#064E3B] dark:text-white flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#064E3B]/70 dark:text-white/75">
                    Mobile Number
                  </span>
                  <span className="block text-xs font-mono-tabular font-bold text-[#064E3B] dark:text-white truncate">
                    {rawMobile}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(rawMobile, 'tel')}
                title="Copy mobile number"
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#102A1D] text-[#064E3B] dark:text-white cursor-pointer shrink-0"
              >
                {copiedField === 'tel' ? (
                  <Check className="w-3.5 h-3.5 text-[#0D9D4B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          {/* 3. MetChat with Icon */}
          {canOpenMetChat && userId && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openChatWithUser(userId, contextTitle, listingId, requirementId);
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#0D9D4B]/10 hover:bg-[#0D9D4B]/20 text-left transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-lg bg-[#0D9D4B] text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-3.5 h-3.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#0D9D4B] dark:text-[#34D399]">
                  Direct Message
                </span>
                <span className="block text-xs font-bold text-[#064E3B] dark:text-white truncate">
                  MetChat
                </span>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
