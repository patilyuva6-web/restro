import { useState } from 'react';
import { Utensils } from 'lucide-react';
import type { ArtworkVariant } from '../data/bistroData';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageWithFallback({ src, alt, className = '' }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F1EC] text-[#5C5852] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-6 h-6 mb-1.5 opacity-60" />
        <span className="text-[11px] font-medium px-3 text-center leading-tight line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface DishArtworkProps {
  variant: ArtworkVariant;
  name: string;
  compact?: boolean;
}

const ARTWORK_META: Record<
  ArtworkVariant,
  { subtitle: string; accent: string; plateFill: string }
> = {
  octopus: { subtitle: 'Wood-Grilled', accent: '#7A1F2B', plateFill: '#ECE8DF' },
  hummus: { subtitle: 'House Pita', accent: '#6B5833', plateFill: '#EFEBE2' },
  'salad-med': { subtitle: 'Market Greens', accent: '#1E6B4B', plateFill: '#EAEFE9' },
  'salad-chicken': { subtitle: 'Herb Roast', accent: '#5A4A36', plateFill: '#EFECE5' },
  salmon: { subtitle: 'Beurre Blanc', accent: '#A24B34', plateFill: '#F2EBE7' },
  duck: { subtitle: 'Madeira Jus', accent: '#7A1F2B', plateFill: '#EFEAE6' },
  risotto: { subtitle: 'Spanish Saffron', accent: '#9B701C', plateFill: '#F3EEE2' },
  cheesecake: { subtitle: 'Berry Compote', accent: '#7A1F2B', plateFill: '#F2ECEB' },
  tiramisu: { subtitle: 'Dark Espresso', accent: '#4B3629', plateFill: '#EDE8E2' },
  lemonade: { subtitle: 'Fresh Mint', accent: '#1E6B4B', plateFill: '#ECF1EC' },
  'iced-coffee': { subtitle: '18h Cold Brew', accent: '#3F2D21', plateFill: '#ECE8E3' },
  'blood-orange': { subtitle: 'Botanical', accent: '#9A3828', plateFill: '#F2EAE7' },
  cappuccino: { subtitle: 'Double Roast', accent: '#4A3426', plateFill: '#EDE7E1' },
};

export function DishArtwork({ variant, name, compact = false }: DishArtworkProps) {
  const meta = ARTWORK_META[variant];
  const isDrink =
    variant === 'lemonade' ||
    variant === 'iced-coffee' ||
    variant === 'blood-orange' ||
    variant === 'cappuccino';

  return (
    <div
      className={`w-full h-full ${
        compact ? 'py-3' : 'pb-12 pt-2.5'
      } flex flex-col items-center justify-center relative overflow-hidden select-none`}
      style={{ backgroundColor: meta.plateFill }}
      role="img"
      aria-label={`${name} culinary illustration`}
    >
      <svg
        viewBox="0 0 120 90"
        className="w-16 h-14 opacity-85"
        fill="none"
        aria-hidden="true"
      >
        {isDrink ? (
          <>
            <rect
              x="44"
              y="22"
              width="32"
              height="48"
              rx="4"
              stroke={meta.accent}
              strokeWidth="1.6"
              fill="#FFFFFF"
              fillOpacity="0.55"
            />
            <path
              d="M44 38H76"
              stroke={meta.accent}
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <circle cx="60" cy="24" r="7" stroke={meta.accent} strokeWidth="1.4" />
            <line
              x1="64"
              y1="12"
              x2="58"
              y2="46"
              stroke={meta.accent}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <ellipse
              cx="60"
              cy="46"
              rx="38"
              ry="26"
              fill="#FFFFFF"
              fillOpacity="0.72"
              stroke={meta.accent}
              strokeWidth="1.5"
            />
            <ellipse
              cx="60"
              cy="46"
              rx="28"
              ry="18"
              stroke={meta.accent}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <circle cx="52" cy="43" r="6" fill={meta.accent} fillOpacity="0.18" stroke={meta.accent} strokeWidth="1.3" />
            <circle cx="66" cy="48" r="5" fill={meta.accent} fillOpacity="0.25" stroke={meta.accent} strokeWidth="1.3" />
            <path
              d="M46 54C54 58 67 57 74 51"
              stroke={meta.accent}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      <span
        className="text-[10px] tracking-wider uppercase font-semibold mt-0.5"
        style={{ color: meta.accent }}
      >
        {meta.subtitle}
      </span>
    </div>
  );
}
