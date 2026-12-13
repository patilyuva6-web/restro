import { useEffect, useMemo, useState } from 'react';
import {
  BadgePercent,
  Bookmark,
  Clock,
  Minus,
  Plus,
  RotateCcw,
  Search,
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
import type { CartEntry } from './CartDrawer';

interface MenuCatalogProps {
  menuItems: MenuItem[];
  cart: CartEntry[];
  onAddItem: (item: MenuItem, selectedOption?: string, note?: string) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
}

type SortMode = 'featured' | 'price-asc' | 'rating-desc';

const CATEGORY_THUMBNAILS: Record<'All' | DishCategory, string> = {
  All: '/src/assets/images/dish_truffle_arancini_1797134626422.jpg',
  Appetizers: '/src/assets/images/dish_burrata_heirloom_1797134626319.jpg',
  Salads: '/src/assets/images/dish_burrata_heirloom_1797134626319.jpg',
  'Main Courses': '/src/assets/images/dish_ribeye_steak_1797134626440.jpg',
  Desserts: '/src/assets/images/dish_chocolate_lava_cake_1797134628332.jpg',
  Beverages: '/src/assets/images/dish_mushroom_pasta_1797134628932.jpg',
};

export function MenuCatalog({
  menuItems,
  cart,
  onAddItem,
  onUpdateQuantity,
}: MenuCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | DishCategory>('All');
  const [vegMode, setVegMode] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [bestsellersOnly, setBestsellersOnly] = useState(false);
  const [ratingFourPlus, setRatingFourPlus] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [modalOption, setModalOption] = useState<string | undefined>(undefined);
  const [modalNote, setModalNote] = useState('');

  useEffect(() => {
    if (!selectedDish) return;
    setModalOption(selectedDish.options?.choices[0]);
    setModalNote('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDish(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDish]);

  const itemQuantityById = useMemo(() => {
    const map: Record<string, { total: number; firstKey: string }> = {};
    for (const entry of cart) {
      const prev = map[entry.item.id];
      if (!prev) {
        map[entry.item.id] = { total: entry.quantity, firstKey: entry.key };
      } else {
        prev.total += entry.quantity;
      }
    }
    return map;
  }, [cart]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) {
        return false;
      }
      if (vegMode && item.type !== 'veg') return false;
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
    vegMode,
    offersOnly,
    bestsellersOnly,
    ratingFourPlus,
    sortMode,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategory !== 'All' ||
    vegMode ||
    offersOnly ||
    bestsellersOnly ||
    ratingFourPlus ||
    sortMode !== 'featured';

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setVegMode(false);
    setOffersOnly(false);
    setBestsellersOnly(false);
    setRatingFourPlus(false);
    setSortMode('featured');
  };

  const toggleSaveDish = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-label="Restaurant Menu"
      className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-6 sm:pt-7 pb-28"
    >
      {/* Search + Veg Mode Bar (matching reference header) */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-[#E23744] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Dish name, ingredient, or offer..."
            aria-label="Search menu dishes"
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-[#E4E0D8] shadow-xs text-sm text-[#181715] placeholder:text-[#78736B] focus:outline-none focus:border-[#E23744] transition-colors"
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
          role="switch"
          aria-checked={vegMode}
          onClick={() => setVegMode((v) => !v)}
          className="flex flex-col items-center justify-center shrink-0 px-2 py-1 rounded-xl cursor-pointer select-none"
        >
          <span className="text-[10px] font-extrabold tracking-tight leading-none text-[#181715] mb-1">
            VEG MODE
          </span>
          <span
            className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
              vegMode ? 'bg-[#1E6B4B] justify-end' : 'bg-[#D4CEC3] justify-start'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
          </span>
        </button>
      </div>

      {/* Visual Category Strip */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-5 flex items-center gap-4 sm:gap-7 border-b border-[#E4E0D8] overflow-x-auto no-scrollbar pb-1"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category)}
              className={`flex flex-col items-center gap-1.5 pb-2.5 min-w-[68px] shrink-0 border-b-2 transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'border-[#E23744] text-[#181715] font-semibold'
                  : 'border-transparent text-[#5C5852] hover:text-[#181715]'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full overflow-hidden border transition-all ${
                  isActive
                    ? 'border-[#E23744] ring-2 ring-[#E23744]/20'
                    : 'border-[#E4E0D8]'
                }`}
              >
                <ImageWithFallback
                  src={CATEGORY_THUMBNAILS[category]}
                  alt={category}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs whitespace-nowrap">{category}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Filter Chips */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setOffersOnly((v) => !v)}
          aria-pressed={offersOnly}
          className={`px-3.5 min-h-[36px] py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            offersOnly
              ? 'bg-[#2463EB] border-[#2463EB] text-white'
              : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
          }`}
        >
          Special Offers
        </button>

        <button
          type="button"
          onClick={() => setBestsellersOnly((v) => !v)}
          aria-pressed={bestsellersOnly}
          className={`px-3.5 min-h-[36px] py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          className={`px-3.5 min-h-[36px] py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          className={`px-3.5 min-h-[36px] py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            sortMode === 'price-asc'
              ? 'bg-[#7A1F2B] border-[#7A1F2B] text-white'
              : 'bg-white border-[#E4E0D8] text-[#181715] hover:bg-[#F3F1EC]'
          }`}
        >
          Price: Low to High
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 px-2.5 min-h-[36px] text-xs font-semibold text-[#E23744] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {/* Dish Cards Grid (Screenshot Card Style) */}
      {filteredItems.length === 0 ? (
        <div className="mt-10 py-14 px-6 bg-white border border-[#E4E0D8] rounded-2xl text-center">
          <p className="font-serif text-xl font-semibold text-[#181715]">
            No dishes match your current filters
          </p>
          <p className="mt-2 text-sm text-[#5C5852]">
            Try turning off Veg Mode or clearing your search query.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E23744] hover:bg-[#C82B37] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Show Full Menu
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((dish) => {
            const isVeg = dish.type === 'veg';
            const hasOffer = Boolean(dish.offerPercent && dish.offerPercent > 0);
            const finalPrice = getEffectivePrice(dish);
            const isAvailable = dish.available !== false;
            const qtyInfo = itemQuantityById[dish.id];
            const quantity = qtyInfo?.total ?? 0;
            const isSaved = Boolean(savedIds[dish.id]);

            return (
              <article
                key={dish.id}
                className={`bg-white border border-[#E4E0D8] rounded-2xl overflow-hidden shadow-[0_4px_18px_rgba(24,23,21,0.06)] flex flex-col transition-transform duration-150 hover:-translate-y-0.5 ${
                  !isAvailable ? 'opacity-70' : ''
                }`}
              >
                {/* Top Full-Width Dish Photo / Illustration */}
                <div
                  onClick={() => setSelectedDish(dish)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDish(dish);
                    }
                  }}
                  aria-label={`View details for ${dish.name}`}
                  className="relative h-48 sm:h-52 w-full bg-[#F3F1EC] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E23744]"
                >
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

                  {/* Subtle gradient for overlay legibility */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 to-transparent pointer-events-none"
                  />

                  {/* Top-left dark pill: Veg/Non-Veg + Dish Name · ₹Price */}
                  <div className="absolute top-3 left-3 max-w-[calc(100%-60px)] bg-black/70 backdrop-blur-sm text-white rounded-lg px-2.5 py-1 text-xs font-medium inline-flex items-center gap-1.5 shadow-sm">
                    <span
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 rounded-[3px] border-[1.5px] bg-white inline-flex items-center justify-center shrink-0 ${
                        isVeg ? 'border-[#1E6B4B]' : 'border-[#C92A2A]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isVeg ? 'bg-[#1E6B4B]' : 'bg-[#C92A2A]'
                        }`}
                      />
                    </span>
                    <span className="truncate">{dish.name}</span>
                    <span className="opacity-70" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold shrink-0 tabular-nums">
                      {formatRupees(finalPrice)}
                    </span>
                  </div>

                  {/* Top-right Bookmark icon */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveDish(dish.id);
                    }}
                    aria-label={
                      isSaved ? `Remove ${dish.name} bookmark` : `Bookmark ${dish.name}`
                    }
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                    />
                  </button>

                  {/* Bottom-left Offer / Chef Highlight Ribbon */}
                  {(hasOffer || dish.tag) && (
                    <div
                      className={`absolute bottom-0 left-0 px-3 py-1 rounded-tr-lg text-[11px] font-semibold text-white shadow-xs ${
                        hasOffer ? 'bg-[#2463EB]' : 'bg-[#1E6B4B]'
                      }`}
                    >
                      {hasOffer
                        ? `${dish.offerPercent}% OFF${dish.offerLabel ? ` · ${dish.offerLabel}` : ''}`
                        : dish.tag}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    {/* Title + Green Rating Pill */}
                    <div className="flex items-start justify-between gap-2.5">
                      <h3
                        onClick={() => setSelectedDish(dish)}
                        className="text-lg font-bold text-[#181715] leading-snug line-clamp-1 cursor-pointer hover:text-[#7A1F2B] transition-colors"
                      >
                        {dish.name}
                      </h3>
                      <span className="bg-[#1E6B4B] text-white text-xs font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 tabular-nums">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        {dish.rating.toFixed(1)}
                      </span>
                    </div>

                    {/* Prep time · Category · Dietary */}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5852]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {dish.prepMinutes} mins
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{dish.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isVeg ? 'text-[#1E6B4B] font-medium' : ''}>
                        {isVeg ? 'Pure Veg' : 'Non-Veg'}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="mt-1.5 text-xs text-[#5C5852] leading-relaxed line-clamp-2">
                      {dish.description}
                    </p>

                    {/* Offer line */}
                    {hasOffer && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#181715] tabular-nums">
                        <BadgePercent
                          className="w-4 h-4 text-[#2463EB] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Flat {dish.offerPercent}% OFF · Save{' '}
                          {formatRupees(dish.price - finalPrice)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Price + Add to Cart */}
                  <div className="pt-2.5 border-t border-[#F3F1EC] flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-base font-bold text-[#181715]">
                        {formatRupees(finalPrice)}
                      </span>
                      {hasOffer && (
                        <span className="text-xs text-[#78736B] line-through">
                          {formatRupees(dish.price)}
                        </span>
                      )}
                    </div>

                    {!isAvailable ? (
                      <span className="text-xs font-semibold text-[#9F2D2D]">
                        Sold Out
                      </span>
                    ) : quantity > 0 && qtyInfo ? (
                      <div className="inline-flex items-center rounded-xl bg-[#E23744] text-white h-[38px] px-1.5 gap-2.5 shadow-xs tabular-nums">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(qtyInfo.firstKey, -1)}
                          aria-label={`Remove one ${dish.name}`}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold min-w-[14px] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddItem(dish, dish.options?.choices[0])}
                          aria-label={`Add one more ${dish.name}`}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddItem(dish, dish.options?.choices[0])}
                        className="inline-flex items-center gap-1 px-4 min-h-[38px] rounded-xl border border-[#E23744] bg-[#FFF5F5] hover:bg-[#E23744] text-[#E23744] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dish Detail & Customization Modal */}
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
                      <span className="font-semibold text-[#2463EB]">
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
                    <span className="text-lg font-bold text-[#181715]">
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
                  <div className="mt-4 pt-3 border-t border-[#E4E0D8]">
                    <p className="text-xs font-semibold text-[#181715] mb-2">
                      {selectedDish.options.label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDish.options.choices.map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setModalOption(choice)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            modalOption === choice
                              ? 'border-[#E23744] bg-[#FFF5F5] text-[#E23744] font-semibold'
                              : 'border-[#E4E0D8] text-[#5C5852] hover:text-[#181715]'
                          }`}
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label
                    htmlFor="dish-modal-note"
                    className="block text-xs font-semibold text-[#181715] mb-1"
                  >
                    Special Note (Optional)
                  </label>
                  <input
                    id="dish-modal-note"
                    type="text"
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    placeholder="No garlic, extra sauce..."
                    className="w-full h-10 px-3 rounded-lg border border-[#E4E0D8] text-sm text-[#181715] focus:outline-none focus:border-[#E23744]"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={selectedDish.available === false}
                onClick={() => {
                  onAddItem(selectedDish, modalOption, modalNote.trim() || undefined);
                  setSelectedDish(null);
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#E23744] hover:bg-[#C82B37] disabled:bg-[#C5BFB3] text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
              >
                {selectedDish.available === false
                  ? 'Currently Sold Out'
                  : `Add to Cart · ${formatRupees(getEffectivePrice(selectedDish))}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
