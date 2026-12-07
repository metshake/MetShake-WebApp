import React, { useState } from 'react';
import {
  CheckCircle2,
  Handshake,
  MapPin,
  Minimize2,
  Send,
  Tag,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import { formatPkr, formatRelativeTime } from '../../utils/marketplaceLogic';
import { Avatar, VerifiedBadge } from '../common/BrandAssets';
import { OpenStreetMapPreview } from '../common/OpenStreetMapPreview';
import { geocodingAdapter, getKnownCoordinates } from '../../services/adapters';

/**
 * Floating bottom-left mini chat windows (multiple open conversations)
 * with deal-specific quick actions:
 * 1. Send Price Offer
 * 2. Share Location
 * 3. Confirm Deal
 * 4. Shake Deal
 */
export function MessengerWidget() {
  const {
    currentUser,
    openChatIds,
    conversations,
    messages,
    usersById,
    selectedLocation,
    closeChatWindow,
    sendMessage,
    respondToMessageOffer,
    trackMapOpen,
  } = useMetShake();

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [offerInputs, setOfferInputs] = useState<Record<string, string>>({});
  const [showOfferBox, setShowOfferBox] = useState<Record<string, boolean>>({});
  const [minimized, setMinimized] = useState<Record<string, boolean>>({});

  if (!currentUser || openChatIds.length === 0) return null;

  return (
    <div className="fixed bottom-16 md:bottom-0 left-3 sm:left-5 z-[60] flex items-end gap-3 pointer-events-none">
      {openChatIds.map((convId) => {
        const conv = conversations.find((c) => c.id === convId);
        if (!conv) return null;
        const otherId = conv.participantIds.find((id) => id !== currentUser.id);
        const other = otherId ? usersById[otherId] : undefined;
        if (!other) return null;

        const convMsgs = messages.filter((m) => m.conversationId === convId);
        const isMin = Boolean(minimized[convId]);
        const draft = drafts[convId] || '';

        const handleSendText = (e: React.FormEvent) => {
          e.preventDefault();
          if (!draft.trim()) return;
          sendMessage(convId, { text: draft.trim(), type: 'text' });
          setDrafts((d) => ({ ...d, [convId]: '' }));
        };

        const handleSendOffer = (e: React.FormEvent) => {
          e.preventDefault();
          const amt = Number(offerInputs[convId]);
          if (!Number.isFinite(amt) || amt <= 0) return;
          sendMessage(convId, {
            text: `Price Offer for ${conv.contextTitle || 'Deal'}`,
            type: 'offer',
            offerAmountPkr: amt,
          });
          setShowOfferBox((s) => ({ ...s, [convId]: false }));
          setOfferInputs((o) => ({ ...o, [convId]: '' }));
        };

        return (
          <div
            key={convId}
            className="pointer-events-auto w-80 max-w-[calc(100vw-1.5rem)] rounded-t-2xl md:rounded-t-2xl rounded-b-2xl md:rounded-b-none bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-3.5 py-2.5 bg-[#064E3B] dark:bg-[#0D9D4B] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar user={other} size="xs" showOnline />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold truncate">
                      {other.fullName}
                    </span>
                    <VerifiedBadge user={other} />
                  </div>
                  <p className="text-[10px] text-white/90 truncate">
                    MetChat · {conv.contextTitle || (other.isOnline ? 'Active now' : 'Offline')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setMinimized((m) => ({ ...m, [convId]: !m[convId] }))
                  }
                  aria-label="Minimize chat"
                  className="p-1 rounded hover:bg-white/15 cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => closeChatWindow(convId)}
                  aria-label="Close chat"
                  className="p-1 rounded hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {!isMin && (
              <>
                {/* Message Thread */}
                <div className="h-64 overflow-y-auto p-3 space-y-2.5 bg-[#F2F8F5]/60 dark:bg-[#091C12]/70">
                  {convMsgs.length === 0 ? (
                    <p className="text-xs text-center text-[#064E3B]/65 dark:text-white/75 py-8">
                      Start negotiating directly with {other.fullName}.
                    </p>
                  ) : (
                    convMsgs.map((msg) => {
                      const mine = msg.senderId === currentUser.id;
                      if (msg.type === 'offer') {
                        return (
                          <div
                            key={msg.id}
                            className={`p-2.5 rounded-xl border text-xs ${
                              mine
                                ? 'ml-6 bg-[#0D9D4B]/10 border-[#0D9D4B]/40'
                                : 'mr-6 bg-white dark:bg-[#102A1D] border-[#D1E7DD] dark:border-[#1E4631]'
                            }`}
                          >
                            <p className="font-bold text-[#064E3B] dark:text-white">
                              Price Offer: {formatPkr(msg.offerAmountPkr || 0)}
                            </p>
                            <p className="text-[11px] text-[#064E3B]/75 dark:text-white/80 mt-0.5">
                              Status: {msg.offerStatus?.toUpperCase()}
                            </p>
                            {!mine && msg.offerStatus === 'pending' && (
                              <div className="mt-2 flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    respondToMessageOffer(msg.id, 'accepted')
                                  }
                                  className="flex-1 py-1 rounded-lg bg-[#0D9D4B] text-white font-semibold cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    respondToMessageOffer(msg.id, 'declined')
                                  }
                                  className="flex-1 py-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] dark:text-white font-semibold cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (msg.type === 'location' && msg.locationPayload) {
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${
                              mine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div className="w-full max-w-[92%] space-y-1">
                              <OpenStreetMapPreview
                                location={msg.locationPayload}
                                compact
                              />
                            </div>
                            <span className="text-[10px] text-[#064E3B]/60 dark:text-white/70 mt-0.5 px-1">
                              {formatRelativeTime(msg.createdAt)}
                            </span>
                          </div>
                        );
                      }

                      if (msg.type === 'shake_deal' || msg.type === 'deal_confirm') {
                        return (
                          <div
                            key={msg.id}
                            className="p-2.5 rounded-xl bg-[#064E3B] text-white text-xs text-center font-semibold"
                          >
                            <Handshake className="w-4 h-4 mx-auto mb-1 text-[#34D399]" />
                            {msg.text}
                          </div>
                        );
                      }

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            mine ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs ${
                              mine
                                ? 'bg-[#0D9D4B] text-white'
                                : 'bg-white dark:bg-[#102A1D] text-[#064E3B] dark:text-white border border-[#D1E7DD] dark:border-[#1E4631]'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="text-[10px] text-[#064E3B]/55 dark:text-white/65 mt-0.5 px-1">
                            {formatRelativeTime(msg.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Deal Quick Actions */}
                <div className="px-2.5 py-1.5 border-t border-[#D1E7DD] dark:border-[#1E4631] flex items-center gap-1 overflow-x-auto bg-white dark:bg-[#102A1D]">
                  <button
                    type="button"
                    onClick={() =>
                      setShowOfferBox((s) => ({ ...s, [convId]: !s[convId] }))
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-[11px] font-semibold text-[#064E3B] dark:text-white hover:text-[#0D9D4B] shrink-0 cursor-pointer"
                  >
                    <Tag className="w-3 h-3" />
                    <span>Price Offer</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      trackMapOpen();
                      const known = getKnownCoordinates(selectedLocation);
                      const resolved =
                        known ||
                        (await geocodingAdapter.resolveLocationCoordinates(
                          selectedLocation
                        ));
                      sendMessage(convId, {
                        text: `Shared Meetup Location: ${selectedLocation.area}, ${selectedLocation.city}, ${selectedLocation.country}`,
                        type: 'location',
                        locationPayload: resolved
                          ? {
                              ...selectedLocation,
                              lat: resolved.lat,
                              lng: resolved.lng,
                            }
                          : selectedLocation,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-[11px] font-semibold text-[#064E3B] dark:text-white hover:text-[#0D9D4B] shrink-0 cursor-pointer"
                  >
                    <MapPin className="w-3 h-3" />
                    <span>Pin Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendMessage(convId, {
                        text: `Deal terms confirmed for ${conv.contextTitle || 'item'}`,
                        type: 'deal_confirm',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-[11px] font-semibold text-[#064E3B] dark:text-white hover:text-[#0D9D4B] shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Confirm Deal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendMessage(convId, {
                        text: `Shaken hands on ${conv.contextTitle || 'this deal'}!`,
                        type: 'shake_deal',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0D9D4B] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    <Handshake className="w-3 h-3" />
                    <span>Shake Deal</span>
                  </button>
                </div>

                {showOfferBox[convId] && (
                  <form
                    onSubmit={handleSendOffer}
                    className="px-2.5 py-2 bg-[#F2F8F5] dark:bg-[#091C12] border-t border-[#D1E7DD] dark:border-[#1E4631] flex items-center gap-1.5"
                  >
                    <input
                      type="number"
                      value={offerInputs[convId] || ''}
                      onChange={(e) =>
                        setOfferInputs((o) => ({ ...o, [convId]: e.target.value }))
                      }
                      placeholder="Amount in PKR"
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular text-[#064E3B] dark:text-white dark:placeholder:text-white/60"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Send
                    </button>
                  </form>
                )}

                {/* Input */}
                <form
                  onSubmit={handleSendText}
                  className="p-2.5 border-t border-[#D1E7DD] dark:border-[#1E4631] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) =>
                      setDrafts((d) => ({ ...d, [convId]: e.target.value }))
                    }
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="p-2 rounded-xl bg-[#0D9D4B] text-white cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
