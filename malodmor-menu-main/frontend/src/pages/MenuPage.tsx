import { useState, useEffect, useRef, useCallback } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { Phone, MapPin, Utensils, Wine } from "lucide-react";

import { useDocumentHead } from "../hooks/useDocumentHead";
import apiClient from "../services/api";
import { type Category, type HeaderInfo, type MenuItem } from "../types";
import { PLACEHOLDER_IMAGE_URL } from "../config";
import { getResizedImageUrl } from "../helpers/storage.helper";
import { useCart } from "../context/CartContext";
import { FloatingCartButton } from "../components/FloatingCartButton";
import { CartModal, type AnimationOrigin } from "../components/CartModal";
import { uiText } from "../helpers/ui.translations";
import Logo from "../assets/logo.png";
import MacedoniaFlag from "../assets/MacedoniaFlag.svg";
import UKFlag from "../assets/UKFlag.svg";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";
import { ALLERGENS_MAP } from "../../config/allergens.config";

const pageMeta = {
  title: {
    en: "Menu - Mal Odmor Restaurant",
    mk: "Мени - Ресторан Мал Одмор",
  },
  description: {
    en: "Explore the delicious menu of Mal Odmor Restaurant. We offer main dishes, salads, drinks, and desserts.",
    mk: "Истражете го нашето вкусно мени во Ресторан Мал Одмор. Нудиме голем избор на главни јадења, салати и десерти.",
  },
  end: {
    en: "You've seen all the dishes for this category!",
    mk: "Ги видовте сите производи за оваа категорија!",
  },
};

const sectionText = {
  food: { en: "Food", mk: "Храна" },
  drinks: { en: "Drinks", mk: "Пијалоци" },
};

const ITEMS_PER_PAGE = 8;

interface CategoryCache {
  items: MenuItem[];
  hasMore: boolean;
  lastItemOrder: number;
}

export const MenuPage = () => {
  const navigate = useNavigate();
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeSection, setActiveSection] = useState<"food" | "drinks">("food");
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [headerInfo, setHeaderInfo] = useState<HeaderInfo | null>(null);
  const [lastActiveCategoryIds, setLastActiveCategoryIds] = useState<
    Record<"food" | "drinks", string | null>
  >({
    food: null,
    drinks: null,
  });
  const activeCategoryId = lastActiveCategoryIds[activeSection];
  const [activeItems, setActiveItems] = useState<MenuItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [lang, setLang] = useState<"en" | "mk">("mk");

  const [cache, setCache] = useState<Record<string, CategoryCache>>({});
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [loadMoreRef, isLoadMoreVisible] = useIntersectionObserver({
    threshold: 0.1,
  });

  // Cart and Modal state
  const { addToCart } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const isLoading = useRef(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  const [animationOrigin, setAnimationOrigin] =
    useState<AnimationOrigin | null>(null);

  const lastClickedCategoryId = useRef<string | null>(null);

  // Effect 1: Fetch ALL page data (runs once)
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoadingCategories(true);
      try {
        if (import.meta.env.DEV) {
          console.log("Using Mock Data");
          await new Promise((resolve) => setTimeout(resolve, 500));
          const { mockHeaderInfo, mockCategories } = await import(
            "../services/mockData"
          );
          setHeaderInfo(mockHeaderInfo);
          const sortedCategories = (mockCategories || []).sort(
            (a: Category, b: Category) => a.order - b.order
          );
          setCategories(sortedCategories);
        } else {
          const response = await apiClient.get("/getHomeInfo");
          const { headerInfo, categoriesInfo } = response.data.info;
          setHeaderInfo(headerInfo);
          const sortedCategories = (categoriesInfo || []).sort(
            (a: Category, b: Category) => a.order - b.order
          );
          setCategories(sortedCategories);
        }
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchInitialData();
  }, []);

  // Effect 2: The "King" Effect - The Single Source of Truth from the URL
  useEffect(() => {
    if (categories.length === 0) return;

    let targetCategory = categorySlug
      ? categories.find((c) => c.name.en.trim() === categorySlug)
      : categories[0];

    if (!targetCategory) {
      targetCategory = categories[0];
      if (targetCategory) {
        navigate(`/menu/${targetCategory.name.en.trim()}`, { replace: true });
      }
      return;
    }

    const newSection = targetCategory.section || "food";
    setActiveSection(newSection);
    setLastActiveCategoryIds((prev) => ({
      ...prev,
      [newSection]: targetCategory!.id,
    }));
  }, [categorySlug, categories, navigate]);

  // Effect 3: Filter categories whenever the main list or section changes
  useEffect(() => {
    const newFiltered = categories.filter((category) => {
      if (activeSection === "drinks") {
        return category.section === "drinks";
      }
      return category.section === "food" || !category.section;
    });
    setFilteredCategories(newFiltered);
  }, [categories, activeSection]);

  // Effect 4: Update displayed items when active category or cache changes
  useEffect(() => {
    if (activeCategoryId) {
      setActiveItems(cache[activeCategoryId]?.items || []);
    } else {
      setActiveItems([]);
    }
  }, [activeCategoryId, cache]);

  // Effect 5: The function to fetch a page of items
  const fetchMoreItems = useCallback(async () => {
    if (isLoading.current || !activeCategoryId) return;
    const currentCategoryCache = cache[activeCategoryId];
    if (currentCategoryCache && !currentCategoryCache.hasMore) return;
    isLoading.current = true;
    setLoadingItems(true);
    try {
      let newItems: MenuItem[] = [];
      let hasMoreItems = false;
      let nextOrder = 0;

      if (import.meta.env.DEV) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const { mockItems } = await import("../services/mockData");

        const allCategoryItems = mockItems[activeCategoryId] || [];
        const currentCount = cache[activeCategoryId]?.items.length || 0;
        newItems = allCategoryItems.slice(
          currentCount,
          currentCount + ITEMS_PER_PAGE
        );
        hasMoreItems = currentCount + newItems.length < allCategoryItems.length;
        const lastNewItem = newItems[newItems.length - 1];
        nextOrder = lastNewItem ? lastNewItem.order : 0;
      } else {
        const lastItemOrder = cache[activeCategoryId]?.lastItemOrder || 0;
        const response = await apiClient.get(
          `/getItemsForCategory/${activeCategoryId}?limit=${ITEMS_PER_PAGE}&startAfter=${lastItemOrder}`
        );
        newItems = response.data.items || [];
        hasMoreItems = newItems.length === ITEMS_PER_PAGE;
        const lastNewItem = newItems[newItems.length - 1];
        nextOrder = lastNewItem ? lastNewItem.order : lastItemOrder;
      }

      setCache((prevCache) => {
        const existingItems = prevCache[activeCategoryId]?.items || [];
        return {
          ...prevCache,
          [activeCategoryId]: {
            items: [...existingItems, ...newItems],
            hasMore: hasMoreItems,
            lastItemOrder: nextOrder,
          },
        };
      });
    } catch (error) {
      console.error("Failed to fetch more items:", error);
      setCache((prev) => ({
        ...prev,
        [activeCategoryId!]: { ...prev[activeCategoryId!], hasMore: false },
      }));
    } finally {
      isLoading.current = false;
      setLoadingItems(false);
    }
  }, [activeCategoryId, cache]);

  // Effect 6: Trigger the INITIAL fetch for a new category
  useEffect(() => {
    if (activeCategoryId && !cache[activeCategoryId]) {
      fetchMoreItems();
    }
  }, [activeCategoryId, cache, fetchMoreItems]);

  // Effect 7: Trigger MORE items on scroll
  useEffect(() => {
    const currentCategoryCache = cache[activeCategoryId!];
    if (isLoadMoreVisible && currentCategoryCache?.hasMore) {
      fetchMoreItems();
    }
  }, [isLoadMoreVisible, cache, activeCategoryId, fetchMoreItems]);

  // Effect 8: Auto-scroll to active category on mount/update
  useEffect(() => {
    if (activeCategoryId === lastClickedCategoryId.current) {
      return;
    }

    if (activeCategoryId && navContainerRef.current) {
      const activeBtn = Array.from(navContainerRef.current.children).find(
        (child) => {
          return (child as HTMLElement).dataset.id === activeCategoryId;
        }
      ) as HTMLElement;

      if (activeBtn) {
        const container = navContainerRef.current;
        const buttonCenter = activeBtn.offsetLeft + activeBtn.offsetWidth / 2;
        const containerCenter = container.offsetWidth / 2;
        const destination = buttonCenter - containerCenter;

        animate(container.scrollLeft, destination, {
          type: "tween",
          duration: 0.4,
          ease: "easeOut",
          onUpdate: (latest) => {
            if (container) {
              container.scrollLeft = latest;
            }
          },
        });
      }
    }
  }, [activeCategoryId, filteredCategories]);

  const handleSectionChange = (section: "food" | "drinks") => {
    lastClickedCategoryId.current = null;

    const lastId = lastActiveCategoryIds[section];
    const rememberedCategory = categories.find((c) => c.id === lastId);

    if (rememberedCategory) {
      navigate(`/menu/${rememberedCategory.name.en.trim()}`);
    } else {
      const firstInCategory = categories.find(
        (c) => (c.section || "food") === section
      );
      if (firstInCategory) {
        navigate(`/menu/${firstInCategory.name.en.trim()}`);
      }
    }
  };

  const handleCategoryClick = (
    category: Category,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const slug = category.name["en"].trim();
    lastClickedCategoryId.current = category.id;
    navigate(`/menu/${slug}`);

    const navContainer = navContainerRef.current;
    if (!navContainer) return;

    const clickedButton = event.currentTarget;
    const buttonCenter =
      clickedButton.offsetLeft + clickedButton.offsetWidth / 2;
    const containerCenter = navContainer.offsetWidth / 2;
    const destination = buttonCenter - containerCenter;

    animate(navContainer.scrollLeft, destination, {
      type: "tween",
      duration: 0.4,
      ease: "easeOut",
      onUpdate: (latest) => {
        if (navContainer) {
          navContainer.scrollLeft = latest;
        }
      },
    });
  };

  useDocumentHead(
    {
      title: pageMeta.title[lang],
      description: pageMeta.description[lang],
    },
    lang
  );

  const openCart = () => {
    if (cartButtonRef.current) {
      const rect = cartButtonRef.current.getBoundingClientRect();
      setAnimationOrigin({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      });
    }
    setIsCartOpen(true);
  };

  const closeCart = () => {
    setIsCartOpen(false);
  };

  if (loadingCategories) {
    return (
      <div className="bg-cream-200 min-h-screen flex justify-center items-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-cream-200 min-h-screen font-sans">
      {/* Elegant Header */}
      <header className="relative bg-gradient-to-b from-cream-50 via-cream-100 to-cream-200 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 bg-pattern-dots opacity-30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial from-brand-200/30 via-transparent to-transparent" />

        <div className="relative z-10 px-4 pt-8 pb-6">
          {/* Logo with elegant animation */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex justify-center mb-4"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-brand-400/20 rounded-full blur-2xl scale-150" />
              <img
                src={Logo}
                alt="Mal Odmor Restaurant"
                className="relative w-32 h-32 object-contain drop-shadow-lg"
              />
            </div>
          </motion.div>

          {/* Restaurant info with elegant styling */}
          {headerInfo && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-wrap justify-center items-center gap-6 mb-6"
            >
              <a
                href={`tel:${headerInfo.restaurantNumber}`}
                className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-cream-300/50 shadow-soft-sm hover:shadow-soft hover:bg-white/80 transition-all duration-300"
              >
                <div className="p-1.5 rounded-full bg-espresso-800 text-cream-100 group-hover:bg-brand-600 transition-colors">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-medium text-espresso-700 group-hover:text-espresso-900">
                  {headerInfo.restaurantNumber}
                </span>
              </a>
              <a
                href="https://maps.app.goo.gl/7ujaxWXpRAUn2sxK7"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-cream-300/50 shadow-soft-sm hover:shadow-soft hover:bg-white/80 transition-all duration-300"
              >
                <div className="p-1.5 rounded-full bg-espresso-800 text-cream-100 group-hover:bg-terracotta-600 transition-colors">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-medium text-espresso-700 group-hover:text-espresso-900">
                  {uiText.location[lang]}
                </span>
              </a>
            </motion.div>
          )}

          {/* Language Selector - Elegant pill style */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex justify-center gap-2 mb-6"
          >
            <div className="flex items-center gap-1 p-1 bg-white/50 backdrop-blur-sm rounded-full border border-cream-300/50 shadow-soft-xs">
              <button
                onClick={() => setLang("mk")}
                className={`relative p-1.5 rounded-full transition-all duration-300 ${
                  lang === "mk"
                    ? "bg-white shadow-soft-sm ring-2 ring-brand-500/50"
                    : "hover:bg-white/50"
                }`}
              >
                <img
                  src={MacedoniaFlag}
                  alt="Macedonian"
                  className="w-6 h-6 rounded-full object-cover"
                />
              </button>
              <button
                onClick={() => setLang("en")}
                className={`relative p-1.5 rounded-full transition-all duration-300 ${
                  lang === "en"
                    ? "bg-white shadow-soft-sm ring-2 ring-brand-500/50"
                    : "hover:bg-white/50"
                }`}
              >
                <img
                  src={UKFlag}
                  alt="English"
                  className="w-6 h-6 rounded-full object-cover"
                />
              </button>
            </div>
          </motion.div>

          {/* Menu Title with decorative elements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center"
          >
            <div className="divider-ornament mb-4 max-w-xs mx-auto">
              <span className="text-brand-500 text-lg">✦</span>
            </div>
            <h1 className="text-display-sm md:text-display-md font-bold text-espresso-900 tracking-tight">
              {uiText.ourMenu[lang]}
            </h1>
            <div className="mt-4 flex justify-center">
              <div className="ornament" />
            </div>
          </motion.div>
        </div>
      </header>

      {/* Navigation - Sticky with glass effect */}
      <nav className="sticky top-0 z-20 bg-cream-100/95 backdrop-blur-md border-b border-cream-300/50 shadow-soft">
        {/* Section Picker - Food / Drinks */}
        <div className="flex justify-center gap-3 px-4 py-4 border-b border-cream-200/50">
          {(["food", "drinks"] as const).map((section) => {
            const isActive = activeSection === section;
            const Icon = section === "food" ? Utensils : Wine;

            return (
              <motion.button
                key={section}
                onClick={() => handleSectionChange(section)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  relative flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-base
                  transition-all duration-300 overflow-hidden
                  ${isActive
                    ? "bg-gradient-to-r from-espresso-800 to-espresso-900 text-cream-100 shadow-soft-md"
                    : "bg-white text-espresso-700 border-2 border-cream-300 hover:border-espresso-300 hover:bg-cream-50"
                  }
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="sectionHighlight"
                    className="absolute inset-0 bg-gradient-to-r from-espresso-800 to-espresso-900"
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {sectionText[section][lang]}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Category Pills - Horizontal scroll */}
        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-cream-100/95 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-cream-100/95 to-transparent z-10 pointer-events-none" />

          <div
            ref={navContainerRef}
            className={`flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar scroll-smooth ${
              filteredCategories.length <= 2
                ? "justify-center"
                : "justify-start sm:justify-center"
            }`}
          >
            {filteredCategories.map((category) => {
              const isActive = activeCategoryId === category.id;

              return (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  key={category.id}
                  data-id={category.id}
                  onClick={(e) => handleCategoryClick(category, e)}
                  className={`
                    relative px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap
                    transition-all duration-300 flex-shrink-0
                    ${isActive
                      ? "bg-brand-500 text-espresso-950 shadow-glow-amber"
                      : "bg-white text-espresso-600 border border-cream-300 hover:border-brand-400 hover:bg-brand-50"
                    }
                  `}
                >
                  {category.name[lang]}
                </motion.button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="px-4 py-8 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {loadingItems && activeItems.length === 0 ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner />
          </div>
        ) : (
          <div>
            {/* Category Title */}
            {activeCategoryId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={activeCategoryId}
                className="text-center mb-10"
              >
                <h2 className="text-2xl md:text-3xl font-bold text-espresso-900 mb-2">
                  {categories.find((c) => c.id === activeCategoryId)?.name[lang]}
                </h2>
                <div className="ornament-sm mx-auto" />
              </motion.div>
            )}

            {/* Menu Items Grid */}
            <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {activeItems.map((item, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                    key={item.id}
                    className="group card card-hover overflow-hidden"
                  >
                    {/* Image Container */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                      <img
                        src={
                          item.imageUrl
                            ? getResizedImageUrl(item.imageUrl) ??
                              PLACEHOLDER_IMAGE_URL
                            : PLACEHOLDER_IMAGE_URL
                        }
                        alt={item.name[lang]}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      {/* Price badge */}
                      <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-soft-sm">
                        <span className="font-bold text-espresso-900 text-sm">
                          {item.price} ден
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 bg-gradient-to-b from-white to-cream-50">
                      <h3 className="text-lg font-bold text-espresso-900 mb-2 line-clamp-1">
                        {item.name[lang]}
                      </h3>

                      <p className="text-sm text-espresso-600 mb-4 line-clamp-2 min-h-[2.5rem]">
                        {item.description[lang]}
                      </p>

                      {/* Footer: Allergens + Add Button */}
                      <div className="flex items-center justify-between gap-3">
                        {/* Allergens */}
                        {item.allergens && item.allergens.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.allergens.map((allergenId) => {
                              const allergen = ALLERGENS_MAP[allergenId];
                              if (!allergen) return null;

                              const { Icon, name, badgeColor, textColor } = allergen;

                              return (
                                <div
                                  key={allergenId}
                                  className="relative group/allergen"
                                >
                                  <div
                                    className="w-7 h-7 rounded-full flex items-center justify-center shadow-soft-xs transition-transform hover:scale-110"
                                    style={{ backgroundColor: badgeColor }}
                                    title={name[lang]}
                                  >
                                    <Icon
                                      className="w-4 h-4"
                                      style={{ color: textColor }}
                                    />
                                  </div>

                                  {/* Tooltip */}
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 text-xs font-medium text-white bg-espresso-900 rounded-lg opacity-0 group-hover/allergen:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 shadow-soft-md">
                                    {name[lang]}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-espresso-900" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Add to Cart Button */}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => addToCart(item)}
                          className="ml-auto p-2.5 bg-gradient-to-r from-espresso-800 to-espresso-900 text-cream-100 rounded-xl shadow-soft-sm hover:shadow-soft-md transition-all duration-300 hover:from-espresso-700 hover:to-espresso-800"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12h14" />
                            <path d="M12 5v14" />
                          </svg>
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        )}

        {/* Load More / End Message */}
        {activeItems.length > 0 && (
          <div className="mt-12">
            {!loadingItems && <div ref={loadMoreRef} className="h-1" />}

            {loadingItems && activeItems.length > 0 && (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            )}

            {!loadingItems &&
              cache[activeCategoryId!]?.hasMore === false &&
              activeItems.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <div className="divider-ornament mb-4 max-w-xs mx-auto">
                    <span className="text-brand-400">✦</span>
                  </div>
                  <p className="text-espresso-500 text-sm font-medium">
                    {pageMeta.end[lang]}
                  </p>
                </motion.div>
              )}
          </div>
        )}
      </main>

      {/* Floating Cart Button */}
      <FloatingCartButton ref={cartButtonRef} onClick={openCart} />

      {/* Cart Modal */}
      <AnimatePresence initial={false} mode="wait">
        {isCartOpen && animationOrigin && (
          <CartModal
            onClose={closeCart}
            lang={lang}
            animationOrigin={animationOrigin}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
