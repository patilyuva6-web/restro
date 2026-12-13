import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query } from 'firebase/firestore';
import { ChevronRight, X } from 'lucide-react';
import { TopHeader, type ActiveTab } from './components/TopHeader';
import { HeroProfile } from './components/HeroProfile';
import { MenuCatalog } from './components/MenuCatalog';
import { DiningMenuView } from './components/DiningMenuView';
import { ReviewsView } from './components/ReviewsView';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { DishArtwork, ImageWithFallback } from './components/DishArtwork';
import {
  DEFAULT_RESTAURANT_INFO,
  DEFAULT_STORE_OFFER,
  formatRupees,
  getEffectivePrice,
  INITIAL_MENU_ITEMS,
  type ArtworkVariant,
  type DietaryType,
  type DishCategory,
  type MenuItem,
  type RestaurantProfileData,
  type StoreOffer,
} from './data/bistroData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from './lib/firebase';

const FAV_STORAGE_KEY = 'bistro_table_fav_v1';
const CART_STORAGE_KEY = 'bistro_table_cart_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Menu');
  const [user, setUser] = useState<User | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [storeOffer, setStoreOffer] = useState<StoreOffer>(DEFAULT_STORE_OFFER);
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantProfileData>(
    DEFAULT_RESTAURANT_INFO
  );

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isFavorite, setIsFavorite] = useState<boolean>(() => {
    try {
      return localStorage.getItem(FAV_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const menuPath = 'menuItems';
    const menuQuery = query(collection(db, menuPath), limit(100));

    const unsubscribe = onSnapshot(
      menuQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setMenuItems(INITIAL_MENU_ITEMS);
          return;
        }
        const liveDishes: MenuItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: String(data.id ?? docSnap.id),
            name: String(data.name ?? ''),
            description: String(data.description ?? ''),
            price: Number(data.price ?? 0),
            offerPercent:
              typeof data.offerPercent === 'number' ? data.offerPercent : undefined,
            offerLabel:
              typeof data.offerLabel === 'string' ? data.offerLabel : undefined,
            available: data.available !== false,
            rating: Number(data.rating ?? 4.8),
            reviewCount: Number(data.reviewCount ?? 1),
            category: (data.category as DishCategory) ?? 'Main Courses',
            type: (data.type as DietaryType) ?? 'veg',
            tag: data.tag as MenuItem['tag'],
            image: typeof data.image === 'string' ? data.image : undefined,
            artwork: data.artwork as ArtworkVariant | undefined,
            prepMinutes: Number(data.prepMinutes ?? 12),
            allergens:
              typeof data.allergens === 'string' ? data.allergens : undefined,
          };
        });
        setMenuItems(liveDishes);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, menuPath);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const offerPath = 'settings/storeOffer';
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'storeOffer'),
      (snap) => {
        if (!snap.exists()) {
          setStoreOffer(DEFAULT_STORE_OFFER);
          return;
        }
        const data = snap.data();
        setStoreOffer({
          enabled: Boolean(data.enabled),
          title: String(data.title ?? DEFAULT_STORE_OFFER.title),
          badgeText: String(data.badgeText ?? DEFAULT_STORE_OFFER.badgeText),
          description: String(data.description ?? DEFAULT_STORE_OFFER.description),
          code: String(data.code ?? DEFAULT_STORE_OFFER.code),
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, offerPath);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const infoPath = 'settings/restaurantInfo';
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'restaurantInfo'),
      (snap) => {
        if (!snap.exists()) {
          setRestaurantInfo(DEFAULT_RESTAURANT_INFO);
          return;
        }
        const data = snap.data();
        setRestaurantInfo({
          name: String(data.name ?? DEFAULT_RESTAURANT_INFO.name),
          cuisines: String(data.cuisines ?? DEFAULT_RESTAURANT_INFO.cuisines),
          address: String(data.address ?? DEFAULT_RESTAURANT_INFO.address),
          hours: String(data.hours ?? DEFAULT_RESTAURANT_INFO.hours),
          rating: Number(data.rating ?? DEFAULT_RESTAURANT_INFO.rating),
          reviewCountLabel: String(
            data.reviewCountLabel ?? DEFAULT_RESTAURANT_INFO.reviewCountLabel
          ),
          serviceStyle: String(
            data.serviceStyle ?? DEFAULT_RESTAURANT_INFO.serviceStyle
          ),
          distance: String(data.distance ?? DEFAULT_RESTAURANT_INFO.distance),
          priceForTwo: String(
            data.priceForTwo ?? DEFAULT_RESTAURANT_INFO.priceForTwo
          ),
          tagline: String(data.tagline ?? DEFAULT_RESTAURANT_INFO.tagline),
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, infoPath);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, String(isFavorite));
    } catch {
      // Ignore storage errors
    }
  }, [isFavorite]);

  const handleAddItem = (
    item: MenuItem,
    selectedOption?: string,
    note?: string
  ) => {
    const entryKey = [item.id, selectedOption ?? '', note ?? ''].join('::');
    setCart((prev) => {
      const existing = prev.find((c) => c.key === entryKey);
      if (existing) {
        return prev.map((c) =>
          c.key === entryKey ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          key: entryKey,
          item,
          quantity: 1,
          selectedOption,
          note,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveEntry = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const { cartCount, cartTotal } = useMemo(() => {
    return cart.reduce(
      (acc, entry) => ({
        cartCount: acc.cartCount + entry.quantity,
        cartTotal: acc.cartTotal + getEffectivePrice(entry.item) * entry.quantity,
      }),
      { cartCount: 0, cartTotal: 0 }
    );
  }, [cart]);

  const latestCartItem = cart[cart.length - 1]?.item;

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('bistro-profile');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#181715]">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onLogoClick={() => {
          setActiveTab('Menu');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        restaurantName={restaurantInfo.name}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <HeroProfile
          restaurantInfo={restaurantInfo}
          storeOffer={storeOffer}
          isFavorite={isFavorite}
          onToggleFavorite={() => setIsFavorite((prev) => !prev)}
          onViewDiningMenu={() => handleSelectTab('Dining Menu')}
        />

        {activeTab === 'Menu' && (
          <MenuCatalog
            menuItems={menuItems}
            cart={cart}
            onAddItem={handleAddItem}
            onUpdateQuantity={handleUpdateQuantity}
          />
        )}

        {activeTab === 'Dining Menu' && <DiningMenuView menuItems={menuItems} />}

        {activeTab === 'Reviews' && (
          <ReviewsView
            menuItems={menuItems}
            restaurantInfo={restaurantInfo}
            user={user}
            onSignIn={signInWithGoogle}
          />
        )}
      </main>

      <footer className="border-t border-[#E4E0D8] bg-white pb-24 sm:pb-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5852]">
          <div>
            <span className="font-serif text-sm font-semibold text-[#181715]">
              {restaurantInfo.name}
            </span>
            <span className="mx-2 text-[#C5BFB3]" aria-hidden="true">
              ·
            </span>
            <span>{restaurantInfo.address}</span>
            <span className="mx-2 text-[#C5BFB3]" aria-hidden="true">
              ·
            </span>
            <span>{restaurantInfo.hours}</span>
          </div>

          <div className="flex items-center gap-5">
            {(['Menu', 'Dining Menu', 'Reviews'] as ActiveTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleSelectTab(tab)}
                className="hover:text-[#181715] transition-colors cursor-pointer whitespace-nowrap"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Floating Bottom Cart Pill Bar (matching reference screenshots) */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 inset-x-3 z-40 pointer-events-none">
          <div className="max-w-[440px] mx-auto pointer-events-auto bg-white border border-[#E4E0D8] rounded-full shadow-[0_10px_32px_rgba(24,23,21,0.18)] p-1.5 pl-2.5 flex items-center justify-between gap-2.5">
            {/* Left thumbnail + label */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#F3F1EC] border border-[#E4E0D8] shrink-0">
                {latestCartItem?.image ? (
                  <ImageWithFallback
                    src={latestCartItem.image}
                    alt={latestCartItem.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <DishArtwork
                    variant={latestCartItem?.artwork ?? 'hummus'}
                    name={latestCartItem?.name ?? restaurantInfo.name}
                    compact
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-[#181715] truncate">
                  {latestCartItem?.name ?? restaurantInfo.name}
                </div>
                <div className="text-[11px] font-medium text-[#5C5852] inline-flex items-center gap-0.5 tabular-nums">
                  <span>{formatRupees(cartTotal)} · View Menu</span>
                  <ChevronRight className="w-3 h-3 text-[#E23744]" aria-hidden="true" />
                </div>
              </div>
            </button>

            {/* Right: Coral-Red View Cart Pill + Dismiss X */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-4 sm:px-5 py-1.5 min-h-[42px] rounded-full bg-[#E23744] hover:bg-[#C82B37] text-white flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold whitespace-nowrap">
                  View Cart
                </span>
                <span className="text-[10px] opacity-95 tabular-nums whitespace-nowrap">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleClearCart}
                aria-label="Clear cart"
                className="w-9 h-9 rounded-full bg-[#F3F1EC] hover:bg-[#E4E0D8] text-[#181715] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveEntry={handleRemoveEntry}
        onClearCart={handleClearCart}
        restaurantName={restaurantInfo.name}
      />
    </div>
  );
}
