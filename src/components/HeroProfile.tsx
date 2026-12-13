import { useEffect, useRef, useState } from 'react';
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
import { VantaRiftLandingPage } from '../shaders/aura-weekly-november-2026/VantaRiftLandingPage';
import '../shaders/threeui.css';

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
  const runwayRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let ticking = false;

    const sendScrollProgress = () => {
      ticking = false;
      const runway = runwayRef.current;
      if (!runway) return;
      const iframe = runway.querySelector('iframe');
      if (!iframe?.contentWindow) return;

      const rect = runway.getBoundingClientRect();
      const stickyHeight = iframe.parentElement?.clientHeight || window.innerHeight;
      const scrollable = Math.max(1, rect.height - stickyHeight);
      const raw = -rect.top / scrollable;
      const progress = Math.min(1, Math.max(0, raw));

      iframe.contentWindow.postMessage(
        { type: 'vanta-scroll-progress', progress },
        '*'
      );
    };

    const onScrollOrResize = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(sendScrollProgress);
      }
    };

    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'vanta-scroll-to-bistro') {
        profileRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const iframe = runwayRef.current?.querySelector('iframe');
    iframe?.addEventListener('load', sendScrollProgress);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('message', onMessage);
    sendScrollProgress();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      iframe?.removeEventListener('load', sendScrollProgress);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('message', onMessage);
    };
  }, []);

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
      {/* Animated Scroll-Scrubbed First Page: VantaRiftLandingPage */}
      <div ref={runwayRef} className="relative h-[220svh] bg-[#03080f]">
        <div className="shader-frame sticky top-[94px] md:top-14 h-[calc(100svh-94px)] md:h-[calc(100svh-3.5rem)] w-full overflow-hidden bg-[#050c11]">
          <VantaRiftLandingPage firstPageOnly className="w-full h-full" />
        </div>
      </div>

      {/* Overlapping Restaurant Profile Card */}
      <div
        ref={profileRef}
        id="bistro-profile"
        className="relative z-10 -mt-10 sm:-mt-14 max-w-[1160px] mx-auto px-4 sm:px-6 scroll-mt-28 md:scroll-mt-20"
      >
        <div className="bg-white/95 backdrop-blur-md border border-[#E4E0D8] rounded-2xl p-5 sm:p-7 shadow-[0_12px_36px_rgba(24,23,21,0.08)]">
          {/* Top Row: Identity + Share/Save Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#F3F1EC] border border-[#E4E0D8] flex items-center justify-center shrink-0 text-[#7A1F2B]"
                aria-hidden="true"
              >
                <UtensilsCrossed className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#181715]">
                    {restaurantInfo.name}
                  </h1>
                  <span className="text-xs font-medium text-[#5C5852]">
                    {restaurantInfo.cuisines}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#181715] font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#5C5852]" aria-hidden="true" />
                    {restaurantInfo.address}
                  </span>
                  <span className="text-[#C5BFB3]" aria-hidden="true">·</span>
                  <span className="text-[#1E6B4B] font-semibold">
                    {restaurantInfo.hours}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5852]">
                  {restaurantInfo.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share restaurant link"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F3F1EC] border border-[#E4E0D8] text-[#181715] text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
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
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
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

          {/* Storewide Active Offer Banner (Editable in Admin) */}
          {storeOffer.enabled && (
            <div className="mt-5 px-4 py-3 rounded-xl bg-[#FAF5EB] border border-[#E3D3B3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2.5">
                <Tag className="w-4 h-4 text-[#7A1F2B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-[#181715]">
                  <span className="font-semibold text-[#7A1F2B]">
                    {storeOffer.badgeText}
                  </span>
                  <span className="mx-2 text-[#C5BFB3]" aria-hidden="true">·</span>
                  <span className="font-semibold">{storeOffer.title}</span>
                  <span className="text-[#5C5852] ml-2">
                    {storeOffer.description}
                  </span>
                </div>
              </div>
              {storeOffer.code && (
                <span className="text-xs font-mono font-semibold text-[#7A1F2B] shrink-0">
                  Code: {storeOffer.code}
                </span>
              )}
            </div>
          )}

          {/* Bottom Row: 4-Column Hospitality Metrics Strip */}
          <div className="mt-5 pt-4 border-t border-[#E4E0D8] grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 items-center">
            <div>
              <div className="text-[11px] font-medium text-[#5C5852]">Guest Rating</div>
              <div className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#181715] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#B87B1E] text-[#B87B1E]" aria-hidden="true" />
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

            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#5C5852]">Average Check</div>
                <div className="mt-0.5 text-sm font-semibold text-[#181715] tabular-nums">
                  {restaurantInfo.priceForTwo}
                </div>
              </div>
              <button
                type="button"
                onClick={onViewDiningMenu}
                className="text-xs font-semibold text-[#7A1F2B] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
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
