import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query } from 'firebase/firestore';
import { TopHeader, type ActiveTab } from './components/TopHeader';
import { HeroProfile } from './components/HeroProfile';
import { MenuCatalog } from './components/MenuCatalog';
import { DiningMenuView } from './components/DiningMenuView';
import { ReviewsView } from './components/ReviewsView';
import {
  DEFAULT_RESTAURANT_INFO,
  DEFAULT_STORE_OFFER,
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

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Menu');
  const [user, setUser] = useState<User | null>(null);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [storeOffer, setStoreOffer] = useState<StoreOffer>(DEFAULT_STORE_OFFER);
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantProfileData>(
    DEFAULT_RESTAURANT_INFO
  );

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
      localStorage.setItem(FAV_STORAGE_KEY, String(isFavorite));
    } catch {
      // Ignore storage errors
    }
  }, [isFavorite]);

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
      />

      <main className="flex-1">
        <HeroProfile
          restaurantInfo={restaurantInfo}
          storeOffer={storeOffer}
          isFavorite={isFavorite}
          onToggleFavorite={() => setIsFavorite((prev) => !prev)}
          onViewDiningMenu={() => handleSelectTab('Dining Menu')}
        />

        {activeTab === 'Menu' && <MenuCatalog menuItems={menuItems} />}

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

      <footer className="border-t border-[#E4E0D8] bg-white">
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
    </div>
  );
}
