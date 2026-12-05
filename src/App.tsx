import {
  ArrowRight,
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminChoiceDrawer } from './components/AdminChoiceDrawer';
import { BagDrawer } from './components/BagDrawer';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
  BengalRoyalCrownCrest,
  BengalShankhaKalkaCrest,
  RajaKrishnachandraRoyalIcon,
} from './components/BengalAlponaMotif';
import { KarigarWorkshopSection } from './components/KarigarWorkshopSection';
import { Navbar } from './components/Navbar';
import { PremiumSection } from './components/PremiumSection';
import { ProductCard } from './components/ProductCard';
import { ProductDetailPage } from './components/ProductDetailPage';
import {
  ProfileModal,
  ProfileOnboarding,
} from './components/ProfileOnboarding';
import { ReviewsSection } from './components/ReviewsSection';
import { ScrollReveal, ScrollRevealCard } from './components/ScrollReveal';
import { StoreVisitSection } from './components/StoreVisitSection';
import { WelcomeIntroScreen } from './components/WelcomeIntroScreen';
import {
  INITIAL_CATALOG,
  MAX_CATALOG_PRICE_INR,
  STUDIO_IMAGES,
  formatInr,
} from './data/catalog';
import { INITIAL_REVIEWS } from './data/reviews';
import {
  AGE_GROUP_LABELS,
  AgeGroup,
  CATEGORY_LABELS,
  CartItem,
  CurationFilter,
  CustomerReview,
  FilterState,
  Gender,
  INDIAN_REGION_ORDER,
  JewelryCategory,
  JewelryProduct,
  METAL_LABELS,
  MetalType,
  REGION_LABELS,
  STYLE_LABELS,
  StyleTradition,
  UserProfile,
} from './types/jewelry';

const DEFAULT_FILTERS: FilterState = {
  gender: 'all',
  category: 'all',
  curation: 'all',
  metal: 'all',
  ageGroup: 'all',
  style: 'all',
  region: 'all',
  maxPriceInr: MAX_CATALOG_PRICE_INR,
  searchQuery: '',
  sortBy: 'featured',
};

const STORAGE_CATALOG_KEY = 'folkery_catalog_v5';
const STORAGE_BAG_KEY = 'folkery_bag_v1';
const STORAGE_PROFILE_KEY = 'folkery_user_profile_v1';
const STORAGE_REVIEWS_KEY = 'folkery_patron_reviews_v1';

const FOUR_CATEGORIES: JewelryCategory[] = [
  'rings',
  'chains',
  'bracelets',
  'earrings_nose_rings',
];

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name && parsed.phone && parsed.homeAddress) {
          return parsed;
        }
      }
    } catch {
      // Fallback to null so onboarding renders first
    }
    return null;
  });

  const [catalog, setCatalog] = useState<JewelryProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial catalog
    }
    return INITIAL_CATALOG;
  });

  const [bagItems, setBagItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BAG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to empty bag
    }
    return [];
  });

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [spotlightTab, setSpotlightTab] = useState<
    'best_seller' | 'admin_choice' | 'antique'
  >('best_seller');

  const [inspectedProduct, setInspectedProduct] =
    useState<JewelryProduct | null>(null);
  const [reviews, setReviews] = useState<CustomerReview[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REVIEWS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial reviews
    }
    return INITIAL_REVIEWS;
  });
  const [reviewPreselectedProductId, setReviewPreselectedProductId] = useState<
    string | undefined
  >(undefined);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [bagInitialStep, setBagInitialStep] = useState<'bag' | 'checkout'>(
    'bag',
  );
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [showWelcomeIntro, setShowWelcomeIntro] = useState<boolean>(
    () => !userProfile,
  );

  const handleWelcomeComplete = useCallback(() => {
    setShowWelcomeIntro(false);
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setGmpQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      if (userProfile) {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
      } else {
        localStorage.removeItem(STORAGE_PROFILE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(catalog));
    } catch {
      // Ignore storage error
    }
  }, [catalog]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BAG_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage error
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage error
    }
  }, [reviews]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const upsertBagItem = (product: JewelryProduct, explicitSize?: string) => {
    const chosenSize = explicitSize || product.sizes[0] || 'Standard';
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (entry) =>
          entry.productId === product.id && entry.selectedSize === chosenSize,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        { productId: product.id, selectedSize: chosenSize, quantity: 1 },
      ];
    });
    return chosenSize;
  };

  const handleAddToBag = (product: JewelryProduct, explicitSize?: string) => {
    const chosenSize = upsertBagItem(product, explicitSize);
    setToastMessage(`Added "${product.name}" (${chosenSize}) to bag`);
  };

  const handleBuyNow = (product: JewelryProduct, explicitSize?: string) => {
    upsertBagItem(product, explicitSize);
    setBagInitialStep('checkout');
    setIsBagOpen(true);
  };

  const handleUpdateBagQty = (
    productId: string,
    selectedSize: string,
    delta: number,
  ) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.productId === productId && entry.selectedSize === selectedSize
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveBagItem = (productId: string, selectedSize: string) => {
    setBagItems((prev) =>
      prev.filter(
        (entry) =>
          !(
            entry.productId === productId &&
            entry.selectedSize === selectedSize
          ),
      ),
    );
  };

  const handleUpdateProduct = (
    productId: string,
    patch: Partial<
      Pick<
        JewelryProduct,
        | 'isAdminChoice'
        | 'isBestSeller'
        | 'isAntique'
        | 'isPremium'
        | 'adminNote'
        | 'uniquenessStory'
      >
    >,
  ) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, ...patch } : item,
      ),
    );
  };

  const handleResetCatalog = () => {
    setCatalog(INITIAL_CATALOG);
    setToastMessage('Restored default Folkery curations');
  };

  const handleAddReview = (
    draft: Omit<CustomerReview, 'id' | 'createdAtLabel'>,
  ) => {
    const newReview: CustomerReview = {
      ...draft,
      id: `rev-${Date.now()}`,
      createdAtLabel: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setReviews((prev) => [newReview, ...prev]);
    setToastMessage('Thank you! Your star review is now published.');
  };

  const scrollToSection = (id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  const handleNavDepartment = (
    target:
      | 'women'
      | 'men'
      | 'antique'
      | 'premium'
      | 'karigar'
      | 'reviews'
      | 'store',
  ) => {
    setInspectedProduct(null);
    if (target === 'premium') {
      scrollToSection('premium-section');
      return;
    }
    if (target === 'karigar') {
      scrollToSection('karigar-workshop');
      return;
    }
    if (target === 'reviews') {
      scrollToSection('reviews-section');
      return;
    }
    if (target === 'store') {
      scrollToSection('visit-store-section');
      return;
    }
    if (target === 'antique') {
      setFilters((prev) => ({
        ...DEFAULT_FILTERS,
        curation: 'antique',
        maxPriceInr: prev.maxPriceInr,
      }));
      scrollToSection('catalog-section');
      return;
    }
    setFilters({
      ...DEFAULT_FILTERS,
      gender: target,
    });
    scrollToSection('catalog-section');
  };

  const spotlightProducts = useMemo(() => {
    return catalog
      .filter((item) => {
        if (spotlightTab === 'best_seller') return item.isBestSeller;
        if (spotlightTab === 'admin_choice') return item.isAdminChoice;
        return item.isAntique;
      })
      .slice(0, 3);
  }, [catalog, spotlightTab]);

  const premiumProducts = useMemo(
    () => catalog.filter((item) => item.isPremium),
    [catalog],
  );

  const relatedProductsForInspected = useMemo(() => {
    if (!inspectedProduct) return [];
    return catalog
      .filter(
        (item) =>
          item.id !== inspectedProduct.id &&
          (item.category === inspectedProduct.category ||
            item.metal === inspectedProduct.metal),
      )
      .slice(0, 3);
  }, [catalog, inspectedProduct]);

  const filteredProducts = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();

    const list = catalog.filter((item) => {
      if (filters.gender !== 'all' && item.gender !== filters.gender) {
        return false;
      }
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }
      if (filters.curation === 'best_seller' && !item.isBestSeller) {
        return false;
      }
      if (filters.curation === 'admin_choice' && !item.isAdminChoice) {
        return false;
      }
      if (filters.curation === 'antique' && !item.isAntique) {
        return false;
      }
      if (filters.metal !== 'all' && item.metal !== filters.metal) {
        return false;
      }
      if (
        filters.ageGroup !== 'all' &&
        !item.ageGroups.includes(filters.ageGroup)
      ) {
        return false;
      }
      if (filters.style !== 'all' && item.style !== filters.style) {
        return false;
      }
      if (filters.region !== 'all' && item.region !== filters.region) {
        return false;
      }
      if (
        filters.maxPriceInr < MAX_CATALOG_PRICE_INR &&
        item.priceInr > filters.maxPriceInr
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.name} ${item.subCategory} ${item.craftOrigin} ${item.purity} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (filters.sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (filters.sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return [...list].sort((a, b) => {
      const scoreA =
        (a.region === 'bengal' ? 1 : 0) +
        (a.isAdminChoice ? 2 : 0) +
        (a.isBestSeller ? 1 : 0);
      const scoreB =
        (b.region === 'bengal' ? 1 : 0) +
        (b.isAdminChoice ? 2 : 0) +
        (b.isBestSeller ? 1 : 0);
      return scoreB - scoreA;
    });
  }, [catalog, filters]);

  const hasActiveFilters =
    filters.gender !== 'all' ||
    filters.category !== 'all' ||
    filters.curation !== 'all' ||
    filters.metal !== 'all' ||
    filters.ageGroup !== 'all' ||
    filters.style !== 'all' ||
    filters.region !== 'all' ||
    filters.maxPriceInr < MAX_CATALOG_PRICE_INR ||
    filters.searchQuery.trim() !== '';

  // At the beginning before profile creation, show animated 3s Welcome screen then fade into Create Profile
  if (!userProfile) {
    return (
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait">
          {showWelcomeIntro ? (
            <WelcomeIntroScreen
              key="welcome-intro"
              onComplete={handleWelcomeComplete}
            />
          ) : (
            <motion.div
              key="profile-onboarding"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProfileOnboarding
                onComplete={(profile) => {
                  setUserProfile(profile);
                  setToastMessage(`Welcome to Folkery, ${profile.name}`);
                  window.scrollTo({
                    top: 0,
                    behavior: 'instant' as ScrollBehavior,
                  });
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen text-[#1A1815]">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner,
              visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <Navbar
          bagCount={bagCount}
          profileName={userProfile.name}
          onGoHome={() => {
            setInspectedProduct(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBag={() => {
            setBagInitialStep('bag');
            setIsBagOpen(true);
          }}
          onOpenProfile={() => setIsProfileOpen(true)}
          onSelectDepartment={handleNavDepartment}
        />

        {inspectedProduct ? (
          <main>
            <ProductDetailPage
              product={inspectedProduct}
              relatedProducts={relatedProductsForInspected}
              reviews={reviews}
              onBack={() => setInspectedProduct(null)}
              onSelectProduct={(p) => setInspectedProduct(p)}
              onAddToBag={(product, size) => handleAddToBag(product, size)}
              onBuyNow={(product, size) => handleBuyNow(product, size)}
              onCustomizeWithKarigar={() => {
                setInspectedProduct(null);
                scrollToSection('karigar-workshop');
              }}
              onWriteReview={(productId) => {
                setReviewPreselectedProductId(productId);
                setInspectedProduct(null);
                scrollToSection('reviews-section');
              }}
            />
          </main>
        ) : (
        <main>
          {/* 1. Bengal Folk Hero Showcase — Bidirectional Scroll Animation */}
          <section className="royal-silk-band relative flex min-h-[calc(100vh-4rem)] flex-col justify-center border-b border-[#DFD1B4]">
            <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 left-4 hidden h-12 w-12 lg:block" />
            <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 right-4 hidden h-12 w-12 rotate-90 lg:block" />

            <div className="mx-auto w-full max-w-[1320px] px-6 py-12 lg:px-10 lg:py-16">
              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
                <ScrollReveal yOffset={24} className="flex flex-col justify-between py-2 lg:col-span-6">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <BengalRoyalCrownCrest className="h-5 w-10 shrink-0" />
                      <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                        Shubho Swagatom, {userProfile.name} · Banglar Rajbari &amp; Folk Craft
                      </p>
                    </div>
                    <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-[#1A1815] sm:text-5xl lg:text-[3.5rem] [text-wrap:balance]">
                      Folkery — Timeless Bengal &amp; Indian Folk Jewelry
                    </h1>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C564B]">
                      Rooted in Kolkata&apos;s Bowbazar filigree, Shantipur alpona
                      silver, Bishnupur terracotta gold, and royal Rajbari
                      treasuries—curating Rings, Chains, Bracelets, and Earrings
                      &amp; Nose Rings for Women and Men with direct Buy Now
                      checkout to your saved home address.
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => scrollToSection('catalog-section')}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#8C6511] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                    >
                      <span>Explore Folk Collections</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('karigar-workshop')}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#8C6511] bg-[#FFFDF9] px-6 py-3 text-sm font-semibold text-[#8C6511] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#FAF6EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                    >
                      <span>Talk to a Karigar</span>
                    </button>
                  </div>
                </ScrollReveal>

                <ScrollReveal delay={0.1} yOffset={24} className="lg:col-span-6">
                  <div className="h-full overflow-hidden rounded-lg border border-[#C59B27]/55 bg-[#FFFDF9] p-1.5 shadow-[0_18px_46px_-28px_rgba(140,101,17,0.3)]">
                    <img
                      src={STUDIO_IMAGES.hero}
                      alt="Handcrafted 22K gold folk necklace, Bengal jhumkas, bridal nath nose ring, men's gold chain, and diamond ring on white travertine"
                      referrerPolicy="no-referrer"
                      className="aspect-[16/10] h-full w-full rounded object-cover lg:aspect-auto"
                    />
                  </div>
                </ScrollReveal>
              </div>

              {/* 4 Core Category Shortcuts Under Hero */}
              <ScrollReveal delay={0.14} yOffset={20}>
                <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#DFD1B4] pt-8 md:grid-cols-4">
                  {FOUR_CATEGORIES.map((category, idx) => {
                    const count = catalog.filter(
                      (p) => p.category === category,
                    ).length;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          setFilters({ ...DEFAULT_FILTERS, category });
                          scrollToSection('catalog-section');
                        }}
                        className="group flex cursor-pointer items-center justify-between rounded-md border border-[#DFD1B4] bg-[#FFFDF9] px-4 py-3.5 text-left transition-all duration-150 hover:border-[#8C6511]"
                      >
                        <div>
                          <span className="text-xs text-[#8C6511]">
                            0{idx + 1}. Section
                          </span>
                          <p className="mt-0.5 text-sm font-semibold text-[#1A1815] group-hover:text-[#8C6511]">
                            {CATEGORY_LABELS[category]}
                          </p>
                        </div>
                        <span className="tabular-nums text-xs font-medium text-[#5C564B]">
                          {count} pieces
                        </span>
                      </button>
                    );
                  })}
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.18} yOffset={14} className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => scrollToSection('curated-spotlights')}
                  className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium tracking-wide text-[#8C6511] transition-colors hover:text-[#1A1815]"
                >
                  <span>Scroll to reveal galleries &amp; collections</span>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </ScrollReveal>
            </div>
          </section>

          {/* 2. Curated Spotlights: Best Seller · Admin Choice · Antique Collection */}
          <section
            id="curated-spotlights"
            className="royal-ivory-band border-b border-[#DFD1B4] py-14 lg:py-18"
          >
            <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
              <ScrollReveal>
                <BengalAlponaDivider className="mb-8" />
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                  Folkery Highlights
                </p>
                <h2 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#1A1815] [text-wrap:balance]">
                  Curated Folk Selections
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="tablist"
                  aria-label="Curated collections"
                  className="inline-flex rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-1"
                >
                  {(
                    [
                      ['best_seller', 'Best Seller'],
                      ['admin_choice', 'Admin Choice'],
                      ['antique', 'Antique Collection'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={spotlightTab === key}
                      onClick={() => setSpotlightTab(key)}
                      className={`cursor-pointer rounded px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        spotlightTab === key
                          ? 'bg-[#8C6511] text-white'
                          : 'text-[#5C564B] hover:text-[#1A1815]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsAdminOpen(true)}
                  className="cursor-pointer rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-xs font-medium text-[#5C564B] whitespace-nowrap shrink-0 transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
                >
                  Manage Admin Choice
                </button>
              </div>
            </div>

              </ScrollReveal>
              <AnimatePresence mode="wait">
                {spotlightTab === 'antique' && (
                  <motion.div
                    key="antique-spotlight-banner"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 rounded-lg border border-[#C59B27]/50 bg-[#FAF8F4] p-5 sm:p-6"
                  >
                    <p className="text-xs font-semibold tracking-wider text-[#8C6511]">
                      Royal Family Treasury · Crafted Centuries Ago
                    </p>
                    <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-[#1A1815]">
                      Our Antique Collection preserves rare heirloom ornaments
                      that once belonged to royal Indian courts, regional
                      maharajas, nawabs, and hereditary zamindari
                      estates—originally forged between 170 and 250 years ago in
                      the late 18th and 19th centuries. Each piece carries
                      authentic palace-era motifs, hand-chiseled gold
                      granulation, and centuries-old royal craftsmanship.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={spotlightTab}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
                >
                  {spotlightProducts.map((product, index) => (
                    <ScrollRevealCard key={product.id} index={index}>
                      <ProductCard
                        product={product}
                        onInspect={setInspectedProduct}
                        onQuickAdd={(item) => handleAddToBag(item)}
                        onBuyNow={(item) => handleBuyNow(item)}
                      />
                    </ScrollRevealCard>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* 2.5 Bengali Cultural Heritage & Rajbari Traditions */}
          <section
            id="bengal-heritage"
            className="royal-silk-band relative border-b border-[#DFD1B4] py-16 lg:py-20"
          >
            <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 left-4 hidden h-10 w-10 lg:block" />
            <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 right-4 hidden h-10 w-10 rotate-90 lg:block" />

            <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
              <ScrollReveal>
                <div className="flex flex-col items-center text-center">
                  <BengalShankhaKalkaCrest className="h-11 w-32" />
                  <p className="mt-3 text-xs font-semibold tracking-widest text-[#8C6511]">
                    Banglar Sanskriti · Living Cultural Traditions of Bengal
                  </p>
                  <h2 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                    Sacred Alpona, Subho Bibaho &amp; Rajbari Craftsmanship
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C564B]">
                    From dawn Alpona rice-paste lotuses on courtyards to the
                    sacred blowing of the Shankha during Sharadiya Durga Puja
                    and Subho Bibaho—every Folkery creation carries centuries of
                    Bengali artistic reverence.
                  </p>
                </div>
              </ScrollReveal>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    {
                      code: '01. Subho Bibaho',
                      title: 'Shankha, Pala & Topor Filigree',
                      bengaliSubtitle: 'Biye & Ashirbaad Heirlooms',
                      summary:
                        'Hand-chased 22K gold mukh around sacred white conch Shankha and red coral Pala, paired with Kalka bridal Nath and Sitahar neckpieces.',
                      cta: 'Explore Bridal Pieces',
                      action: () => {
                        setFilters({
                          ...DEFAULT_FILTERS,
                          style: 'bridal',
                        });
                        scrollToSection('catalog-section');
                      },
                    },
                    {
                      code: '02. Bowbazar & Shantipur',
                      title: 'Alpona & Tarer Kaaj Filigree',
                      bengaliSubtitle: 'Kolkata Goldsmith Lanes',
                      summary:
                        'Hair-fine twisted gold and silver wires shaped into Kanpasha ear cuffs, Nakchabi nose pins, and lotus Chik collars.',
                      cta: 'Explore Bengal Craft',
                      action: () => {
                        setFilters({
                          ...DEFAULT_FILTERS,
                          region: 'bengal',
                        });
                        scrollToSection('catalog-section');
                      },
                    },
                    {
                      code: '03. Sharadiya & Poila Boishakh',
                      title: 'Bonedi Bari Puja Ornaments',
                      bengaliSubtitle: 'Durga Puja Courtyard Splendour',
                      summary:
                        'Daker Saaj inspired filigree work, embossed Bala bangles, and hand-carved Padma rings crafted for Ashtami morning rituals.',
                      cta: 'View Festive Favorites',
                      action: () => {
                        setFilters({
                          ...DEFAULT_FILTERS,
                          curation: 'best_seller',
                        });
                        scrollToSection('catalog-section');
                      },
                    },
                    {
                      code: '04. Murshidabad & Bishnupur',
                      title: 'Rajbari & Malla Palace Reserve',
                      bengaliSubtitle: 'Royal Zamindari Heritage',
                      summary:
                        '18th- and 19th-century palace-court gold granulation and Bankura terracotta-relief forms preserved from historic estates.',
                      cta: 'View Royal Antiques',
                      action: () => {
                        setFilters({
                          ...DEFAULT_FILTERS,
                          curation: 'antique',
                        });
                        scrollToSection('catalog-section');
                      },
                    },
                  ] as const
                ).map((item, idx) => (
                  <ScrollRevealCard key={item.title} index={idx}>
                    <article className="flex h-full flex-col justify-between rounded-lg border border-[#DFD1B4] bg-[#FFFDF9] p-6 transition-colors hover:border-[#C59B27]">
                      <div>
                        <p className="text-xs font-semibold text-[#8C6511]">
                          {item.code}
                        </p>
                        <h3 className="mt-2.5 text-xl font-semibold text-[#1A1815] [text-wrap:balance]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#8C6511]">
                          {item.bengaliSubtitle}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[#5C564B]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-[#EFE7D4] pt-3.5">
                        <button
                          type="button"
                          onClick={item.action}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#8C6511] transition-colors hover:text-[#1A1815]"
                        >
                          <span>{item.cta}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  </ScrollRevealCard>
                ))}
              </div>
            </div>
          </section>

        {/* 3. Department Catalog (Men & Women -> 4 Sections + Price, Age, Gender, Metal, Region Filters) */}
        <section id="catalog-section" className="royal-ivory-band py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
            <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 border-b border-[#E6DEC8] pb-8 lg:flex-row lg:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                  Women &amp; Men Departments · Bengal &amp; All India
                </p>
                <h2 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                  Shop by Gender, Section &amp; Regional Tradition
                </h2>
              </div>

              {/* Department Switch: All / Women / Men */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-1">
                  {(
                    [
                      ['all', 'All Departments'],
                      ['women', 'Women'],
                      ['men', 'Men'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          gender: val as 'all' | Gender,
                        }))
                      }
                      className={`cursor-pointer rounded px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        filters.gender === val
                          ? 'bg-[#8C6511] text-white'
                          : 'text-[#5C564B] hover:text-[#1A1815]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4 Jewelry Sections Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, category: 'all' }))
                  }
                  className={`cursor-pointer rounded-md border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    filters.category === 'all'
                      ? 'border-[#8C6511] bg-[#8C6511] text-white'
                      : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#8C6511] hover:text-[#1A1815]'
                  }`}
                >
                  All 4 Sections
                </button>
                {FOUR_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, category }))
                    }
                    className={`cursor-pointer rounded-md border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      filters.category === category
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#8C6511] hover:text-[#1A1815]'
                    }`}
                  >
                    {CATEGORY_LABELS[category]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs text-[#5C564B]">
                <span className="tabular-nums font-medium text-[#1A1815]">
                  Showing {filteredProducts.length} of {catalog.length} pieces
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#8C6511] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>
            </div>
            </ScrollReveal>

            {/* Multi-Choice Filter Controls */}
            <ScrollReveal delay={0.05}>
            <div className="mt-6 rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1815]">
                <SlidersHorizontal
                  className="h-3.5 w-3.5 text-[#8C6511]"
                  aria-hidden="true"
                />
                <span>
                  Filter by Price, Age, Region, Metal, Style &amp; Collection
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {/* Search */}
                <div>
                  <label
                    htmlFor="catalog-search"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Search Piece or Region
                  </label>
                  <div className="relative mt-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5C564B]"
                      aria-hidden="true"
                    />
                    <input
                      id="catalog-search"
                      type="text"
                      value={filters.searchQuery}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          searchQuery: e.target.value,
                        }))
                      }
                      placeholder="Alpona, Nath, Chur..."
                      className="w-full rounded-md border border-[#E6DEC8] bg-white py-2 pr-3 pl-8 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Indian Folk Region Filter */}
                <div>
                  <label
                    htmlFor="filter-region"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Indian Folk Tradition
                  </label>
                  <select
                    id="filter-region"
                    value={filters.region}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        region: e.target.value as FilterState['region'],
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="all">All India Traditions</option>
                    {INDIAN_REGION_ORDER.map((reg) => (
                      <option key={reg} value={reg}>
                        {REGION_LABELS[reg]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age Group Filter */}
                <div>
                  <label
                    htmlFor="filter-age"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Age Group
                  </label>
                  <select
                    id="filter-age"
                    value={filters.ageGroup}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        ageGroup: e.target.value as 'all' | AgeGroup,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="all">All Ages</option>
                    {(['kids', 'young_adult', 'adult', 'heritage'] as AgeGroup[]).map(
                      (age) => (
                        <option key={age} value={age}>
                          {AGE_GROUP_LABELS[age]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                {/* Metal Filter */}
                <div>
                  <label
                    htmlFor="filter-metal"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Metal &amp; Stones
                  </label>
                  <select
                    id="filter-metal"
                    value={filters.metal}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        metal: e.target.value as 'all' | MetalType,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="all">All Metals</option>
                    {(['gold', 'silver', 'platinum', 'diamond'] as MetalType[]).map(
                      (m) => (
                        <option key={m} value={m}>
                          {METAL_LABELS[m]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                {/* Folk / Contemporary Style Filter */}
                <div>
                  <label
                    htmlFor="filter-style"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Craft Style
                  </label>
                  <select
                    id="filter-style"
                    value={filters.style}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        style: e.target.value as 'all' | StyleTradition,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="all">All Styles</option>
                    {(['folk', 'contemporary', 'bridal'] as StyleTradition[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {STYLE_LABELS[st]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                {/* Curation Showcase Filter */}
                <div>
                  <label
                    htmlFor="filter-curation"
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Collection
                  </label>
                  <select
                    id="filter-curation"
                    value={filters.curation}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        curation: e.target.value as CurationFilter,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="all">All Collections</option>
                    <option value="best_seller">Best Seller</option>
                    <option value="admin_choice">Admin Choice</option>
                    <option value="antique">Antique Collection</option>
                  </select>
                </div>
              </div>

              {/* Price Ceiling Slider + Quick Budget Presets + Sort */}
              <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#E6DEC8] pt-4 md:flex-row md:items-center">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
                  <div className="min-w-[230px]">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="price-range"
                        className="font-medium text-[#5C564B]"
                      >
                        Max Price Budget
                      </label>
                      <span className="font-mono-num font-semibold text-[#8C6511]">
                        {filters.maxPriceInr >= MAX_CATALOG_PRICE_INR
                          ? 'No Limit'
                          : `Up to ${formatInr(filters.maxPriceInr)}`}
                      </span>
                    </div>
                    <input
                      id="price-range"
                      type="range"
                      min={5000}
                      max={MAX_CATALOG_PRICE_INR}
                      step={5000}
                      value={filters.maxPriceInr}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          maxPriceInr: Number(e.target.value),
                        }))
                      }
                      className="gold-range mt-2 w-full"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Under ₹20k', value: 20000 },
                      { label: 'Under ₹75k', value: 75000 },
                      { label: 'Under ₹1.5L', value: 150000 },
                      { label: 'All Budgets', value: MAX_CATALOG_PRICE_INR },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            maxPriceInr: preset.value,
                          }))
                        }
                        className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                          filters.maxPriceInr === preset.value
                            ? 'border-[#8C6511] bg-[#8C6511] text-white'
                            : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="sort-select"
                    className="text-xs font-medium text-[#5C564B] whitespace-nowrap"
                  >
                    Sort by
                  </label>
                  <select
                    id="sort-select"
                    value={filters.sortBy}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        sortBy: e.target.value as FilterState['sortBy'],
                      }))
                    }
                    className="rounded-md border border-[#E6DEC8] bg-white px-3 py-1.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    <option value="featured">Bengal &amp; Curated First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>
            </ScrollReveal>

            {/* Antique Royal Provenance Notice when Antique Collection Filter is Active */}
            {filters.curation === 'antique' && (
              <div className="mt-6 rounded-lg border border-[#C59B27]/50 bg-[#FAF8F4] p-5 sm:p-6">
                <p className="text-xs font-semibold tracking-wider text-[#8C6511]">
                  Royal Family Lineage · 18th &amp; 19th Century Creations
                </p>
                <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-[#1A1815]">
                  Every jewel in the Antique Collection traces its heritage to
                  royal palaces and noble zamindari households across Murshidabad,
                  Bishnupur, Burdwan, Thanjavur, and Rajputana—handcrafted over
                  a century and a half to two centuries ago for royal durbars
                  and ancestral wedding trousseaus.
                </p>
              </div>
            )}

            {/* Catalog Results Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-10 rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] px-6 py-14 text-center">
                <h3 className="text-2xl font-semibold text-[#1A1815]">
                  No pieces match all selected filters
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#5C564B]">
                  Try raising your maximum price budget, clearing a filter, or
                  speak directly with our karigars below to craft a custom piece.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="cursor-pointer rounded-md bg-[#8C6511] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E4F0D]"
                  >
                    Clear All Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('karigar-workshop')}
                    className="cursor-pointer rounded-md border border-[#8C6511] bg-white px-5 py-2.5 text-xs font-semibold text-[#8C6511] hover:bg-[#FAF8F4]"
                  >
                    Commission Custom Piece
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product, index) => (
                  <ScrollRevealCard key={product.id} index={index}>
                    <ProductCard
                      product={product}
                      onInspect={setInspectedProduct}
                      onQuickAdd={(item) => handleAddToBag(item)}
                      onBuyNow={(item) => handleBuyNow(item)}
                    />
                  </ScrollRevealCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4. Separate Premium Section (Diamond, Platinum & Royal Gold with Voice Assistant & 3D Studio) */}
        <PremiumSection
          products={premiumProducts}
          patronName={userProfile.name}
          onInspect={setInspectedProduct}
          onAddToBag={(item) => handleAddToBag(item)}
          onBuyNow={(item) => handleBuyNow(item)}
        />

        {/* 5. Direct Contact with Workers (Karigars) for Custom Jewelry */}
        <KarigarWorkshopSection userProfile={userProfile} />

        {/* 6. Patron Reviews & Star Experiences */}
        <ReviewsSection
          reviews={reviews}
          catalog={catalog}
          userProfile={userProfile}
          preselectedProductId={reviewPreselectedProductId}
          onAddReview={handleAddReview}
        />

        {/* 7. Last Section: Visit Our Store (Kolkata Shyambazar + Google Maps) */}
        <StoreVisitSection />
      </main>
      )}

      {/* Clean Editorial Footer */}
      <ScrollReveal>
        <footer className="royal-silk-band border-t border-[#DFD1B4] py-12">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center lg:px-10">
          <div className="flex items-center gap-3">
            <RajaKrishnachandraRoyalIcon className="h-9 w-9 shrink-0" />
            <div>
              <p className="font-serif-display text-2xl font-semibold text-[#1A1815]">
                Folkery
              </p>
              <p className="mt-0.5 text-xs text-[#5C564B]">
                Banglar Alpona &amp; Royal Rajbari House · Bowbazar Gold · 925 Silver · 950 Platinum · Certified Diamonds
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5C564B]">
            <button
              type="button"
              onClick={() => handleNavDepartment('women')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Women
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('men')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Men
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('antique')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Antique Collection
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('premium')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Premium Vault
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('karigar')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Direct Karigar Contact
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('reviews')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Patron Reviews
            </button>
            <button
              type="button"
              onClick={() => handleNavDepartment('store')}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Visit Our Store
            </button>
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              className="cursor-pointer hover:text-[#8C6511]"
            >
              Create / Edit Profile
            </button>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="cursor-pointer text-[#8C6511] hover:underline"
            >
              Admin Choice Manager
            </button>
          </div>
        </div>
        </footer>
      </ScrollReveal>

      {/* Drawers */}

      <BagDrawer
        isOpen={isBagOpen}
        initialStep={bagInitialStep}
        userProfile={userProfile}
        items={bagItems}
        catalog={catalog}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateBagQty}
        onRemoveItem={handleRemoveBagItem}
        onClearBag={() => setBagItems([])}
      />

      <AdminChoiceDrawer
        isOpen={isAdminOpen}
        catalog={catalog}
        onClose={() => setIsAdminOpen(false)}
        onUpdateProduct={handleUpdateProduct}
        onResetCatalog={handleResetCatalog}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        profile={userProfile}
        onClose={() => setIsProfileOpen(false)}
        onSaveProfile={(updated) => {
          setUserProfile(updated);
          setToastMessage(`Updated profile for ${updated.name}`);
        }}
        onResetProfile={() => {
          setShowWelcomeIntro(true);
          setUserProfile(null);
        }}
      />

      {/* Non-intrusive Bag Feedback Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed right-6 bottom-6 z-40 flex items-center gap-4 rounded-md border border-[#C59B27] bg-white px-4 py-3 text-xs font-medium text-[#1A1815] shadow-lg"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setBagInitialStep('bag');
                setIsBagOpen(true);
              }}
              className="cursor-pointer font-semibold text-[#8C6511] hover:underline"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
