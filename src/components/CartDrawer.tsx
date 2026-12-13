import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatRupees, getEffectivePrice, type MenuItem } from '../data/bistroData';
import { DishArtwork, ImageWithFallback } from './DishArtwork';

export interface CartEntry {
  key: string;
  item: MenuItem;
  quantity: number;
  selectedOption?: string;
  note?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveEntry: (key: string) => void;
  onClearCart: () => void;
  restaurantName: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveEntry,
  onClearCart,
  restaurantName,
}: CartDrawerProps) {
  const [guestName, setGuestName] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [orderReference, setOrderReference] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { originalTotal, discountedTotal, totalItems } = cart.reduce(
    (acc, entry) => {
      const unitOriginal = entry.item.price;
      const unitFinal = getEffectivePrice(entry.item);
      return {
        originalTotal: acc.originalTotal + unitOriginal * entry.quantity,
        discountedTotal: acc.discountedTotal + unitFinal * entry.quantity,
        totalItems: acc.totalItems + entry.quantity,
      };
    },
    { originalTotal: 0, discountedTotal: 0, totalItems: 0 }
  );

  const totalSavings = Math.max(0, originalTotal - discountedTotal);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    const ref = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderReference(ref);
    onClearCart();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setOrderReference(null);
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
    >
      <div className="bg-[#FAF9F6] w-full max-w-md h-full flex flex-col border-l border-[#E4E0D8] shadow-2xl">
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-[#E4E0D8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#E23744] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-serif text-lg font-semibold text-[#181715] truncate">
                Your Cart
              </h2>
              <p className="text-xs text-[#5C5852] truncate">{restaurantName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setOrderReference(null);
              onClose();
            }}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full hover:bg-[#F3F1EC] text-[#181715] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {orderReference ? (
            <div className="bg-white border border-[#E4E0D8] rounded-2xl p-6 text-center space-y-3 my-8">
              <CheckCircle2
                className="w-11 h-11 text-[#1E6B4B] mx-auto"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-[#1E6B4B] tabular-nums">
                Confirmed · {orderReference}
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#181715]">
                Order sent to kitchen
              </h3>
              <p className="text-sm text-[#5C5852]">
                Thank you{guestName.trim() ? `, ${guestName.trim()}` : ''}! Your dishes are being freshly prepared.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderReference(null);
                  setGuestName('');
                  setOrderNote('');
                  onClose();
                }}
                className="mt-2 w-full py-2.5 px-4 rounded-xl bg-[#181715] hover:bg-[#33302B] text-white text-sm font-semibold cursor-pointer"
              >
                Back to Menu
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] rounded-2xl p-8 text-center my-8 space-y-2">
              <ShoppingBag
                className="w-9 h-9 text-[#C5BFB3] mx-auto"
                aria-hidden="true"
              />
              <h3 className="font-serif text-xl font-semibold text-[#181715]">
                Your cart is empty
              </h3>
              <p className="text-xs text-[#5C5852]">
                Add dishes from the menu to review your selection here.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-[#E4E0D8] rounded-2xl divide-y divide-[#E4E0D8]">
                {cart.map((entry) => {
                  const finalPrice = getEffectivePrice(entry.item);
                  const hasOffer = Boolean(
                    entry.item.offerPercent && entry.item.offerPercent > 0
                  );

                  return (
                    <div key={entry.key} className="p-3.5 flex items-start gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F3F1EC] border border-[#E4E0D8] shrink-0">
                        {entry.item.image ? (
                          <ImageWithFallback
                            src={entry.item.image}
                            alt={entry.item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <DishArtwork
                            variant={entry.item.artwork ?? 'hummus'}
                            name={entry.item.name}
                            compact
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#181715] leading-snug">
                            {entry.item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveEntry(entry.key)}
                            aria-label={`Remove ${entry.item.name}`}
                            className="text-[#78736B] hover:text-[#9F2D2D] p-1 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {entry.selectedOption && (
                          <p className="text-[11px] text-[#5C5852] mt-0.5">
                            {entry.selectedOption}
                          </p>
                        )}
                        {entry.note && (
                          <p className="text-[11px] text-[#7A1F2B] mt-0.5">
                            Note: {entry.note}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            <span className="text-sm font-bold text-[#181715]">
                              {formatRupees(finalPrice * entry.quantity)}
                            </span>
                            {hasOffer && (
                              <span className="text-[11px] text-[#78736B] line-through">
                                {formatRupees(entry.item.price * entry.quantity)}
                              </span>
                            )}
                          </div>

                          <div className="inline-flex items-center rounded-xl bg-[#E23744] text-white h-8 px-1 gap-2 tabular-nums">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(entry.key, -1)}
                              aria-label={`Decrease quantity of ${entry.item.name}`}
                              className="w-6 h-6 inline-flex items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold min-w-[14px] text-center">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(entry.key, 1)}
                              aria-label={`Increase quantity of ${entry.item.name}`}
                              className="w-6 h-6 inline-flex items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bill Summary */}
              <div className="bg-white border border-[#E4E0D8] rounded-2xl p-4 space-y-2 text-xs tabular-nums">
                <div className="flex justify-between text-[#5C5852]">
                  <span>Item Total ({totalItems})</span>
                  <span>{formatRupees(originalTotal)}</span>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-[#1E6B4B] font-semibold">
                    <span>Offer Savings</span>
                    <span>-{formatRupees(totalSavings)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#E4E0D8] flex justify-between text-sm font-bold text-[#181715]">
                  <span>To Pay</span>
                  <span>{formatRupees(discountedTotal)}</span>
                </div>
              </div>

              {/* Order Details Form */}
              <form
                id="cart-checkout-form"
                onSubmit={handleCheckout}
                className="bg-white border border-[#E4E0D8] rounded-2xl p-4 space-y-3"
              >
                <div>
                  <label
                    htmlFor="cart-guest-name"
                    className="block text-xs font-semibold text-[#181715] mb-1"
                  >
                    Guest Name
                  </label>
                  <input
                    id="cart-guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name or table number"
                    className="w-full h-10 px-3 rounded-lg border border-[#E4E0D8] text-sm text-[#181715] focus:outline-none focus:border-[#E23744]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cart-note"
                    className="block text-xs font-semibold text-[#181715] mb-1"
                  >
                    Kitchen Instructions (Optional)
                  </label>
                  <input
                    id="cart-note"
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Spice level, allergies, or serving note"
                    className="w-full h-10 px-3 rounded-lg border border-[#E4E0D8] text-sm text-[#181715] focus:outline-none focus:border-[#E23744]"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && !orderReference && (
          <div className="bg-white px-5 py-4 border-t border-[#E4E0D8] flex items-center justify-between gap-3">
            <div className="tabular-nums">
              <div className="text-[11px] text-[#5C5852]">Total</div>
              <div className="text-base font-bold text-[#181715]">
                {formatRupees(discountedTotal)}
              </div>
            </div>
            <button
              type="submit"
              form="cart-checkout-form"
              className="flex-1 py-3 px-5 rounded-full bg-[#E23744] hover:bg-[#C82B37] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Confirm Order · {formatRupees(discountedTotal)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
