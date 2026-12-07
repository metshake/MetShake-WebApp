import React from 'react';
import { Home, Menu, Plus, Store, Tv } from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';

export function MobileNav() {
  const {
    activeRole,
    activeTab,
    setActiveTab,
    setCreateListingOpen,
    setCreateRequirementOpen,
  } = useMetShake();

  const handleCentralCreate = () => {
    if (activeRole === 'buyer') {
      setCreateRequirementOpen(true);
    } else {
      setCreateListingOpen(true);
    }
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-14 bg-white/95 dark:bg-[#102A1D]/95 backdrop-blur-md border-t border-[#D1E7DD] dark:border-[#1E4631] px-2 flex items-center justify-around">
      <button
        type="button"
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'home'
            ? 'text-[#0D9D4B] dark:text-[#34D399]'
            : 'text-[#064E3B]/75 dark:text-white/85'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab('marketplace')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'marketplace'
            ? 'text-[#0D9D4B] dark:text-[#34D399]'
            : 'text-[#064E3B]/75 dark:text-white/85'
        }`}
      >
        <Store className="w-5 h-5" />
        <span>MetShop</span>
      </button>

      <button
        type="button"
        onClick={handleCentralCreate}
        aria-label="Create listing or requirement"
        className="w-11 h-11 -mt-4 rounded-2xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white shadow-lg flex items-center justify-center cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      <button
        type="button"
        onClick={() => setActiveTab('watch')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'watch'
            ? 'text-[#0D9D4B] dark:text-[#34D399]'
            : 'text-[#064E3B]/75 dark:text-white/85'
        }`}
      >
        <Tv className="w-5 h-5" />
        <span>MetTape</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab('menu')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'menu'
            ? 'text-[#0D9D4B] dark:text-[#34D399]'
            : 'text-[#064E3B]/75 dark:text-white/85'
        }`}
      >
        <Menu className="w-5 h-5" />
        <span>Menu</span>
      </button>
    </nav>
  );
}
