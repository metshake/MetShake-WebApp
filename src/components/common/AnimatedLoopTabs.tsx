import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface LoopTabItem {
  id: string;
  label: string;
}

/**
 * Animated circular looping tab strip.
 * Clicking a tab smoothly shifts the row right-to-left (in a continuous loop)
 * so hidden buttons on the right slide cleanly into view without clipping.
 */
export function AnimatedLoopTabs({
  items,
  activeId,
  onChange,
  variant = 'tabs',
}: {
  items: LoopTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'tabs' | 'chips';
}) {
  const [rotationOffset, setRotationOffset] = useState(0);
  const [shiftDir, setShiftDir] = useState<'next' | 'prev' | null>(null);
  const [animTick, setAnimTick] = useState(0);

  const count = items.length;

  const rotatedItems = useMemo(() => {
    if (count === 0) return [];
    const safeOffset = ((rotationOffset % count) + count) % count;
    return [...items.slice(safeOffset), ...items.slice(0, safeOffset)];
  }, [items, rotationOffset, count]);

  const stepLoop = (delta: number) => {
    if (count <= 1) return;
    setShiftDir(delta > 0 ? 'next' : 'prev');
    setAnimTick((t) => t + 1);
    setRotationOffset((prev) => ((prev + delta) % count + count) % count);
  };

  const handleItemClick = (id: string, visibleIdx: number) => {
    onChange(id);
    if (count <= 3) return;
    // Shift right-to-left when clicking tabs from index 2 onward so hidden buttons slide out from the right
    if (visibleIdx >= 2) {
      stepLoop(visibleIdx - 1);
    } else if (visibleIdx === 0 && rotationOffset !== 0) {
      stepLoop(-1);
    }
  };

  return (
    <div className="flex items-center gap-1.5 w-full min-w-0">
      <button
        type="button"
        onClick={() => stepLoop(-1)}
        aria-label="Shift tabs left"
        className="w-7 h-7 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] flex items-center justify-center text-[#064E3B] dark:text-white shrink-0 cursor-pointer transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex-1 min-w-0 overflow-hidden">
        <div
          key={animTick}
          className={`flex items-center gap-1.5 w-full overflow-x-auto no-scrollbar py-0.5 ${
            shiftDir === 'next'
              ? 'animate-tab-slide-left'
              : shiftDir === 'prev'
              ? 'animate-tab-slide-right'
              : ''
          }`}
        >
          {rotatedItems.map((item, idx) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item.id, idx)}
                className={`${
                  variant === 'chips'
                    ? 'px-3 py-1.5 rounded-lg text-xs font-semibold'
                    : 'px-3.5 py-2 rounded-xl text-xs font-semibold'
                } whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#0D9D4B] text-white shadow-xs scale-[1.02]'
                    : 'bg-[#F2F8F5] dark:bg-[#091C12] text-[#064E3B] dark:text-white border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => stepLoop(1)}
        aria-label="Shift tabs right"
        className="w-7 h-7 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] hover:border-[#0D9D4B] flex items-center justify-center text-[#064E3B] dark:text-white shrink-0 cursor-pointer transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
