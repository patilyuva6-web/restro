import { useState } from 'react';
import {
  Check,
  Heart,
  MapPin,
  Share2,
  Star,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import type { RestaurantProfileData, StoreOffer } from '../data/bistroData';

interface HeroProfileProps {
  restaurantInfo: RestaurantProfileData;
  storeOffer: StoreOffer;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onViewDiningMenu: () => void;
}

export function HeroProfile({
  restaurantInfo,
  storeOffer,
  isFavorite,
  onToggleFavorite,
  onViewDiningMenu,
}: HeroProfileProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: restaurantInfo.name,
          text: `${restaurantInfo.name} — ${restaurantInfo.cuisines}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unavailable; fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section aria-label="Restaurant overview" className="bg-[#FAF9F6]">
      {/* Warm Bistro Cover Hero */}
      <div className="relative h-[190px] sm:h-[260px] w-full overflow-hidden bg-[#2A231E]">
        <img
          src="/src/assets/images/bistro_cover_hero_1797134626098.jpg"
          alt="Warm sunlit interior of The Bistro Table dining room"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/45"
        />
      </div>

      {/* Overlapping Restaurant Profile Card */}
      <div
        id="bistro-profile"
        className="relative z-10 -mt-12 sm:-mt-16 max-w-[1160px] mx-auto px-3 sm:px-6 scroll-mt-28 md:scroll-mt-20"
      >
        <div className="bg-white/95 backdrop-blur-md border border-[#E4E0D8] rounded-2xl p-4 sm:p-7 shadow-[0_12px_36px_rgba(24,23,21,0.08)]">
          {/* Top Row: Identity + Share/Save Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
              <div
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-[#F3F1EC] border border-[#E4E0D8] flex items-center justify-center shrink-0 text-[#7A1F2B]"
                aria-hidden="true"
              >
                <UtensilsCrossed className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="font-serif text-xl sm:text-3xl font-semibold tracking-tight text-[#181715]">
                    {restaurantInfo.name}
                  </h1>
                  <span className="text-xs font-medium text-[#5C5852]">
                    {restaurantInfo.cuisines}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#181715] font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#5C5852] shrink-0" aria-hidden="true" />
                    <span>{restaurantInfo.address}</span>
                  </span>
                  <span className="text-[#C5BFB3] hidden sm:inline" aria-hidden="true">·</span>
                  <span className="text-[#1E6B4B] font-semibold">
                    {restaurantInfo.hours}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5852] leading-relaxed">
                  {restaurantInfo.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share restaurant link"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F3F1EC] border border-[#E4E0D8] text-[#181715] text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1E6B4B]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                aria-pressed={isFavorite}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isFavorite
                    ? 'bg-[#7A1F2B] border-[#7A1F2B] text-white'
                    : 'bg-[#FAF9F6] hover:bg-[#F3F1EC] border-[#E4E0D8] text-[#181715]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Storewide Active Offer Banner */}
          {storeOffer.enabled && (
            <div className="mt-4 sm:mt-5 px-3.5 sm:px-4 py-3 rounded-xl bg-[#FAF5EB] border border-[#E3D3B3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2.5">
                <Tag className="w-4 h-4 text-[#7A1F2B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#181715] leading-relaxed">
                  <span className="font-semibold text-[#7A1F2B]">
                    {storeOffer.badgeText}
                  </span>
                  <span className="mx-1.5 text-[#C5BFB3]" aria-hidden="true">·</span>
                  <span className="font-semibold">{storeOffer.title}</span>
                  <span className="text-[#5C5852] block sm:inline sm:ml-2">
                    {storeOffer.description}
                  </span>
                </div>
              </div>
              {storeOffer.code && (
                <span className="text-xs font-mono font-semibold text-[#7A1F2B] shrink-0 pl-6 sm:pl-0">
                  Code: {storeOffer.code}
                </span>
              )}
            </div>
          )}

          {/* Bottom Row: 4-Column Hospitality Metrics Strip */}
          <div className="mt-4 sm:mt-5 pt-4 border-t border-[#E4E0D8] grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-6 items-start sm:items-center">
            <div>
              <div className="text-[11px] font-medium text-[#5C5852]">Guest Rating</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1 text-sm font-semibold text-[#181715] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#B87B1E] text-[#B87B1E] shrink-0" aria-hidden="true" />
                <span>{restaurantInfo.rating}</span>
                <span className="text-xs font-normal text-[#5C5852]">
                  ({restaurantInfo.reviewCountLabel})
                </span>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#5C5852]">Service</div>
              <div className="mt-0.5 text-sm font-semibold text-[#181715]">
                {restaurantInfo.serviceStyle}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#5C5852]">Distance</div>
              <div className="mt-0.5 text-sm font-semibold text-[#181715] tabular-nums">
                {restaurantInfo.distance}
              </div>
            </div>

            <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#5C5852]">Average Check</div>
                <div className="mt-0.5 text-sm font-semibold text-[#181715] tabular-nums">
                  {restaurantInfo.priceForTwo}
                </div>
              </div>
              <button
                type="button"
                onClick={onViewDiningMenu}
                className="text-xs font-semibold text-[#7A1F2B] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap py-0.5"
              >
                Tasting Menu →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
