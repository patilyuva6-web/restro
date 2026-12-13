import { Clock, UtensilsCrossed, Wine } from 'lucide-react';
import {
  formatRupees,
  getEffectivePrice,
  PRIX_FIXE_COURSES,
  type MenuItem,
} from '../data/bistroData';

interface DiningMenuViewProps {
  menuItems: MenuItem[];
}

export function DiningMenuView({ menuItems }: DiningMenuViewProps) {
  return (
    <section
      aria-label="Evening Tasting Menu"
      className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-6 sm:pt-8 pb-20"
    >
      <div className="bg-white border border-[#E4E0D8] rounded-xl p-5 sm:p-8">
        <div className="pb-6 border-b border-[#E4E0D8] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#7A1F2B] mb-1.5">
              Evening Service · 5:00 PM – 10:00 PM
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181715]">
              Three-Course Tasting Menu
            </h2>
          </div>
          <div className="text-left sm:text-right tabular-nums">
            <div className="text-lg font-semibold text-[#181715]">
              ₹2,400 per guest
            </div>
            <div className="text-xs text-[#5C5852]">
              Optional wine pairing +₹1,200
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#E4E0D8]">
          {PRIX_FIXE_COURSES.map((section) => (
            <div key={section.course} className="py-6 first:pt-6 last:pb-0">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h3 className="font-serif text-xl font-semibold text-[#181715]">
                  {section.course}
                </h3>
                <span className="text-xs text-[#5C5852]">{section.note}</span>
              </div>

              <div className="space-y-4">
                {section.items.map((dish) => {
                  const matchedItem = menuItems.find(
                    (m) => m.name.toLowerCase() === dish.name.toLowerCase()
                  );

                  return (
                    <div
                      key={dish.name}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span className="text-sm font-semibold text-[#181715]">
                            {dish.name}
                          </span>
                          {matchedItem && (
                            <span className="text-xs font-semibold text-[#5C5852] tabular-nums">
                              {formatRupees(getEffectivePrice(matchedItem))} à la carte
                              {matchedItem.offerPercent && matchedItem.offerPercent > 0
                                ? ` (${matchedItem.offerPercent}% OFF)`
                                : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5C5852] mt-0.5 leading-relaxed">
                          {dish.detail}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7A1F2B] shrink-0">
                        <Wine className="w-3.5 h-3.5" aria-hidden="true" />
                        {dish.pairing}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-[#E4E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C5852]">
          <span className="inline-flex items-center gap-2">
            <UtensilsCrossed className="w-3.5 h-3.5 text-[#7A1F2B]" aria-hidden="true" />
            Walk-in dining welcomed daily across the Main Dining Room, Marble Counter, and Garden Patio.
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#181715]">
            <Clock className="w-3.5 h-3.5 text-[#5C5852]" aria-hidden="true" />
            Tasting menu served 5:00 PM – 10:00 PM
          </span>
        </div>
      </div>
    </section>
  );
}
