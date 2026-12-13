import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  formatRupees,
  getEffectivePrice,
  type DishCategory,
  type MenuItem,
} from '../data/bistroData';
import { DishArtwork, ImageWithFallback } from './DishArtwork';

interface MenuCatalogProps {
  menuItems: MenuItem[];
}

type DietaryFilter = 'all' | 'veg' | 'nonveg';
type SortMode = 'featured' | 'price-asc' | 'rating-desc';

export function MenuCatalog({ menuItems }: MenuCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | DishCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [offersOnly, setOffersOnly] = useState(false);
  const [bestsellersOnly, setBestsellersOnly] = useState(false);
  const [ratingFourPlus, setRatingFourPlus] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [showFiltersPanel, setShowFiltersPanel] = useState(true);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  useEffect(() => {
    if (!selectedDish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDish(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDish]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: menuItems.length };
    for (const item of menuItems) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) {
        return false;
      }
      if (dietaryFilter === 'veg' && item.type !== 'veg') return false;
      if (dietaryFilter === 'nonveg' && item.type !== 'nonveg') return false;
      if (offersOnly && !(item.offerPercent && item.offerPercent > 0)) return false;
      if (bestsellersOnly && item.tag !== 'Bestseller') return false;
      if (ratingFourPlus && item.rating < 4.7) return false;

      if (q) {
        const hay = `${item.name} ${item.description} ${item.category} ${item.tag ?? ''} ${item.offerLabel ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }
    if (sortMode === 'rating-desc') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [
    menuItems,
    searchQuery,
    activeCategory,
    dietaryFilter,
    offersOnly,
    bestsellersOnly,
    ratingFourPlus,
    sortMode,
  ]);

  const groupedSections = useMemo(() => {
    const order: DishCategory[] = [
      'Appetizers',
      'Salads',
      'Main Courses',
      'Desserts',
      'Beverages',
    ];
    const groups: Array<{ category: DishCategory; items: MenuItem[] }> = [];
    for (const cat of order) {
      const items = filteredItems.filter((item) => item.category === cat);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [filteredItems]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategory !== 'All' ||
    dietaryFilter !== 'all' ||
    offersOnly ||
    bestsellersOnly ||
    ratingFourPlus ||
    sortMode !== 'featured';

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setDietaryFilter('all');
    setOffersOnly(false);
    setBestsellersOnly(false);
    setRatingFourPlus(false);
    setSortMode('featured');
  };

  const toggleCategoryCollapse = (category: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  return (
    <section
      aria-label="Restaurant Menu"
      className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-6 sm:pt-7 pb-20"
    >
      {/* Search & Filter Toggle Row */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes, ingredients, offers..."
            aria-label="Search menu dishes"
            className="w-full h-11 pl-10 pr-10 rounded-lg bg-white border border-[#E4E0D8] text-sm text-[#181715] placeholder:text-[#78736B] focus:outline-none focus:border-[#7A1F2B] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5852] hover:text-[#181715] cursor-pointer p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersPanel((prev) => !prev)}
          aria-expanded={showFiltersPanel}
          className={`inline-flex items-center gap-2 h-11 px-4 rounded-lg border text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F2B] ${
            showFiltersPanel
              ? 'bg-[#F3F1EC] border-[#D4CEC3] text-[#181715]'
              : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Interactive Filter Toolbar */}
      {showFiltersPanel && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Dietary Segmented Control */}
            <div
              role="group"
              aria-label="Dietary preference"
              className="inline-flex items-center p-1 bg-[#F3F1EC] border border-[#E4E0D8] rounded-lg"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'veg', label: 'Veg Only' },
                  { id: 'nonveg', label: 'Non-Veg' },
                ] as const
              ).map((option) => {
                const active = dietaryFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDietaryFilter(option.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#181715] shadow-xs'
                        : 'text-[#5C5852] hover:text-[#181715]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOffersOnly((v) => !v)}
              aria-pressed={offersOnly}
              className={`px-3.5 min-h-[38px] py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                offersOnly
                  ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white'
                  : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
              }`}
            >
              Special Offers
            </button>

            <button
              type="button"
              onClick={() => setBestsellersOnly((v) => !v)}
              aria-pressed={bestsellersOnly}
              className={`px-3.5 min-h-[38px] py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                bestsellersOnly
                  ? 'bg-[#7A1F2B] border-[#7A1F2B] text-white'
                  : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
              }`}
            >
              Bestsellers
            </button>

            <button
              type="button"
              onClick={() => setRatingFourPlus((v) => !v)}
              aria-pressed={ratingFourPlus}
              className={`px-3.5 min-h-[38px] py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                ratingFourPlus
                  ? 'bg-[#7A1F2B] border-[#7A1F2B] text-white'
                  : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
              }`}
            >
              Rated 4.7+
            </button>

            <button
              type="button"
              onClick={() =>
                setSortMode((prev) =>
                  prev === 'price-asc' ? 'featured' : 'price-asc'
                )
              }
              aria-pressed={sortMode === 'price-asc'}
              className={`px-3.5 min-h-[38px] py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                sortMode === 'price-asc'
                  ? 'bg-[#7A1F2B] border-[#7A1F2B] text-white'
                  : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
              }`}
            >
              Price: Low to High
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1F2B] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-6 flex items-center gap-6 border-b border-[#E4E0D8] overflow-x-auto no-scrollbar"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          const label =
            category === 'All'
              ? `All Items (${categoryCounts.All})`
              : `${category} (${categoryCounts[category] ?? 0})`;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category)}
              className={`pb-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 cursor-pointer tabular-nums ${
                isActive
                  ? 'border-[#7A1F2B] text-[#7A1F2B] font-semibold'
                  : 'border-transparent text-[#5C5852] hover:text-[#181715]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Menu Sections */}
      {groupedSections.length === 0 ? (
        <div className="mt-12 py-14 px-6 bg-white border border-[#E4E0D8] rounded-xl text-center">
          <p className="font-serif text-xl font-semibold text-[#181715]">
            No dishes match your current filters
          </p>
          <p className="mt-2 text-sm text-[#5C5852]">
            Try clearing a dietary filter or searching for another ingredient.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A1F2B] hover:bg-[#611721] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Show full menu
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groupedSections.map(({ category, items }) => {
            const isCollapsed = Boolean(collapsedCategories[category]);
            return (
              <section key={category} aria-labelledby={`cat-${category}`}>
                <div className="flex items-center justify-between mb-4">
                  <h2
                    id={`cat-${category}`}
                    className="font-serif text-xl sm:text-2xl font-semibold text-[#181715] tabular-nums"
                  >
                    {category}{' '}
                    <span className="text-base font-sans font-normal text-[#5C5852]">
                      ({items.length})
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => toggleCategoryCollapse(category)}
                    aria-expanded={!isCollapsed}
                    aria-label={
                      isCollapsed
                        ? `Expand ${category}`
                        : `Collapse ${category}`
                    }
                    className="p-2 rounded-lg text-[#5C5852] hover:text-[#181715] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
                  >
                    {isCollapsed ? (
                      <ChevronDown className="w-5 h-5" />
                    ) : (
                      <ChevronUp className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {items.map((dish) => {
                      const isVeg = dish.type === 'veg';
                      const hasOffer = Boolean(dish.offerPercent && dish.offerPercent > 0);
                      const finalPrice = getEffectivePrice(dish);
                      const isAvailable = dish.available !== false;

                      return (
                        <article
                          key={dish.id}
                          onClick={() => setSelectedDish(dish)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedDish(dish);
                            }
                          }}
                          className={`group bg-white border border-[#E4E0D8] hover:border-[#C5BFB3] rounded-xl overflow-hidden flex items-stretch min-h-[140px] sm:min-h-[152px] transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F2B] ${
                            !isAvailable ? 'opacity-65' : ''
                          }`}
                        >
                          {/* Left Content */}
                          <div className="flex-1 min-w-0 p-3.5 sm:p-5 flex flex-col justify-between">
                            <div>
                              {/* Zero-pill unboxed metadata row */}
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5852] mb-1.5 sm:mb-2">
                                <span className="inline-flex items-center gap-1.5 font-medium text-[#181715]">
                                  <span
                                    aria-hidden="true"
                                    className={`w-3.5 h-3.5 rounded-[3px] border-[1.5px] inline-flex items-center justify-center ${
                                      isVeg
                                        ? 'border-[#1E6B4B]'
                                        : 'border-[#9F2D2D]'
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        isVeg ? 'bg-[#1E6B4B]' : 'bg-[#9F2D2D]'
                                      }`}
                                    />
                                  </span>
                                  <span>{isVeg ? 'Veg' : 'Non-Veg'}</span>
                                </span>

                                <span className="text-[#C5BFB3]" aria-hidden="true">
                                  ·
                                </span>

                                <span className="inline-flex items-center gap-1 font-semibold text-[#181715] tabular-nums">
                                  <Star
                                    className="w-3.5 h-3.5 fill-[#B87B1E] text-[#B87B1E]"
                                    aria-hidden="true"
                                  />
                                  {dish.rating.toFixed(1)}
                                </span>

                                {dish.tag && (
                                  <>
                                    <span
                                      className="text-[#C5BFB3]"
                                      aria-hidden="true"
                                    >
                                      ·
                                    </span>
                                    <span className="font-semibold text-[#7A1F2B]">
                                      {dish.tag}
                                    </span>
                                  </>
                                )}

                                {hasOffer && (
                                  <>
                                    <span
                                      className="text-[#C5BFB3]"
                                      aria-hidden="true"
                                    >
                                      ·
                                    </span>
                                    <span className="font-semibold text-[#1E6B4B]">
                                      {dish.offerPercent}% OFF
                                      {dish.offerLabel ? ` · ${dish.offerLabel}` : ''}
                                    </span>
                                  </>
                                )}
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
                                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#181715] leading-snug group-hover:text-[#7A1F2B] transition-colors">
                                  {dish.name}
                                </h3>
                                <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                                  {hasOffer && (
                                    <span className="text-xs text-[#78736B] line-through">
                                      {formatRupees(dish.price)}
                                    </span>
                                  )}
                                  <span className="text-sm sm:text-base font-semibold text-[#181715]">
                                    {formatRupees(finalPrice)}
                                  </span>
                                </div>
                              </div>

                              <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#5C5852] line-clamp-2">
                                {dish.description}
                              </p>
                            </div>

                            <div className="mt-2.5 sm:mt-3 pt-2 flex items-center justify-between gap-2 text-[11px] text-[#5C5852]">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                {dish.prepMinutes} min prep
                              </span>
                              <span className="font-medium text-[#7A1F2B] whitespace-nowrap">
                                {isAvailable ? 'Details →' : 'Sold Out'}
                              </span>
                            </div>
                          </div>

                          {/* Right Dish Visual */}
                          <div className="w-[104px] sm:w-[152px] relative shrink-0 bg-[#F3F1EC] border-l border-[#E4E0D8]">
                            {dish.image ? (
                              <ImageWithFallback
                                src={dish.image}
                                alt={dish.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <DishArtwork
                                variant={dish.artwork ?? 'hummus'}
                                name={dish.name}
                                compact
                              />
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Dish Detail Modal (View-only culinary card) */}
      {selectedDish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDish(null);
          }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden border border-[#E4E0D8] max-h-[90vh] flex flex-col">
            <div className="relative h-52 sm:h-60 bg-[#F3F1EC] shrink-0">
              {selectedDish.image ? (
                <ImageWithFallback
                  src={selectedDish.image}
                  alt={selectedDish.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <DishArtwork
                  variant={selectedDish.artwork ?? 'hummus'}
                  name={selectedDish.name}
                  compact
                />
              )}
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                aria-label="Close dish details"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#181715] inline-flex items-center justify-center shadow-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5852] mb-1.5">
                  <span className="font-medium text-[#181715]">
                    {selectedDish.type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    ★ {selectedDish.rating.toFixed(1)} ({selectedDish.reviewCount})
                  </span>
                  {selectedDish.tag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#7A1F2B]">
                        {selectedDish.tag}
                      </span>
                    </>
                  )}
                  {selectedDish.offerPercent && selectedDish.offerPercent > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1E6B4B]">
                        {selectedDish.offerPercent}% OFF
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <h3
                    id="dish-modal-title"
                    className="font-serif text-2xl font-semibold text-[#181715]"
                  >
                    {selectedDish.name}
                  </h3>
                  <div className="flex items-baseline gap-2 tabular-nums shrink-0">
                    {selectedDish.offerPercent && selectedDish.offerPercent > 0 && (
                      <span className="text-sm text-[#78736B] line-through">
                        {formatRupees(selectedDish.price)}
                      </span>
                    )}
                    <span className="text-lg font-semibold text-[#181715]">
                      {formatRupees(getEffectivePrice(selectedDish))}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-sm text-[#5C5852] leading-relaxed">
                  {selectedDish.description}
                </p>

                {selectedDish.allergens && (
                  <p className="mt-2.5 text-xs text-[#5C5852]">
                    <span className="font-semibold text-[#181715]">Allergens:</span>{' '}
                    {selectedDish.allergens}
                  </p>
                )}

                {selectedDish.options && (
                  <div className="mt-3 pt-3 border-t border-[#E4E0D8] text-xs text-[#5C5852]">
                    <span className="font-semibold text-[#181715]">
                      {selectedDish.options.label}:
                    </span>{' '}
                    {selectedDish.options.choices.join(' · ')}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#181715] hover:bg-[#33302B] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
