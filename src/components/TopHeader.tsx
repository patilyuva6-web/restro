import { ShoppingBag } from 'lucide-react';

export type ActiveTab = 'Menu' | 'Dining Menu' | 'Reviews';

interface TopHeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogoClick?: () => void;
  restaurantName: string;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_TABS: ActiveTab[] = ['Menu', 'Dining Menu', 'Reviews'];

export function TopHeader({
  activeTab,
  onSelectTab,
  onLogoClick,
  restaurantName,
  cartCount,
  onOpenCart,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E4E0D8]">
      <div className="max-w-[1160px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            if (onLogoClick) {
              onLogoClick();
            } else {
              onSelectTab('Menu');
            }
          }}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#181715] whitespace-nowrap truncate max-w-[190px] sm:max-w-none shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A1F2B] cursor-pointer text-left"
        >
          {restaurantName}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectTab(tab)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-4 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F2B] ${
                  isActive
                    ? 'text-[#7A1F2B] font-semibold'
                    : 'text-[#5C5852] hover:text-[#181715]'
                }`}
              >
                {tab}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#7A1F2B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cart CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} items`}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[40px] py-2 rounded-full bg-[#E23744] hover:bg-[#C82B37] text-white text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E23744]"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Cart{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile sections"
        className="flex md:hidden items-center border-t border-[#E4E0D8]"
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectTab(tab)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-h-[42px] py-2 px-2 text-xs text-center whitespace-nowrap border-b-2 transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'border-[#7A1F2B] text-[#7A1F2B] font-semibold'
                  : 'border-transparent text-[#5C5852]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
