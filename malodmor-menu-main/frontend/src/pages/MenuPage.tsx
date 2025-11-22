import { useState, useEffect, useRef, useCallback } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";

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
          // Simulate network delay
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

    // If slug is invalid or missing, redirect to the first category.
    if (!targetCategory) {
      targetCategory = categories[0];
      if (targetCategory) {
        navigate(`/menu/${targetCategory.name.en.trim()}`, { replace: true });
      }
      return;
    }

    // Now that we have a valid target category, update all state.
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

        // Simple pagination simulation for mock data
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
    // Skip if this update was triggered by a click we already animated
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
    // Reset the click tracker so that switching sections allows the auto-scroll to happen
    // even if we are returning to the last clicked category.
    lastClickedCategoryId.current = null;

    // Find the last remembered category for the section we're switching TO.
    const lastId = lastActiveCategoryIds[section];
    const rememberedCategory = categories.find((c) => c.id === lastId);

    if (rememberedCategory) {
      // If we have a memory, go there.
      navigate(`/menu/${rememberedCategory.name.en.trim()}`);
    } else {
      // Otherwise, find the first available category in that section and go there.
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
      <div className="bg-stone-100 min-h-screen flex justify-center items-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-stone-100 min-h-screen font-sans">
      <header className="p-4 gap-2 text-center bg-white shadow-md flex flex-col items-center">
        <img src={Logo} alt="Logo" className="w-[144px]" />
        {headerInfo && (
          <div className="flex items-center space-x-6 my-4 text-sm text-stone-600">
            <a
              href={`tel:${headerInfo.restaurantNumber}`}
              className="flex items-center space-x-1.5 hover:text-amber-900 hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
              <span>{headerInfo.restaurantNumber}</span>
            </a>
            <a
              href="https://maps.app.goo.gl/7ujaxWXpRAUn2sxK7"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 hover:text-amber-900 hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{uiText.location[lang]}</span>
            </a>
          </div>
        )}
        <div className="mt-2 flex justify-center space-x-2">
          <button
            onClick={() => setLang("mk")}
            className={`p-1.5 rounded-full transition-all ${
              lang === "mk"
                ? "ring-2 ring-offset-2 ring-amber-900"
                : "bg-stone-200"
            }`}
          >
            <img
              src={MacedoniaFlag}
              alt="Macedonian Flag"
              className="w-6 h-6 rounded-full"
            />
          </button>
          <button
            onClick={() => setLang("en")}
            className={`p-1.5 rounded-full transition-all ${
              lang === "en"
                ? "ring-2 ring-offset-2 ring-amber-900"
                : "bg-stone-200"
            }`}
          >
            <img src={UKFlag} alt="UK Flag" className="w-6 h-6 rounded-full" />
          </button>
        </div>
        <h1 className="text-4xl font-bold">{uiText.ourMenu[lang]}</h1>
      </header>

      <nav className="sticky top-0 bg-wood-grain-light shadow-sm z-10">
        {/* Section Picker */}
        <div className="flex justify-center space-x-4 p-4 border-b border-amber-200">
          {(["food", "drinks"] as const).map((section) => (
            <button
              key={section}
              onClick={() => handleSectionChange(section)}
              className={`px-6 py-2 rounded-xl font-bold text-lg transition-all whitespace-nowrap border-2 ${
                activeSection === section
                  ? "bg-amber-900 text-amber-50 border-amber-950 shadow-md transform scale-105"
                  : "bg-stone-100 text-amber-900 border-stone-300 hover:bg-stone-200 hover:border-amber-900/30"
              }`}
            >
              {sectionText[section][lang]}
            </button>
          ))}
        </div>

        {/* Category Picker - now uses filteredCategories */}
        <div className="relative">
          {" "}
          <div
            ref={navContainerRef}
            className={`flex space-x-4 p-4 overflow-x-auto no-scrollbar bg-wood-grain-light ${
              filteredCategories.length <= 2
                ? "justify-center"
                : "justify-start sm:justify-center"
            }`}
          >
            {filteredCategories.map((category) => (
              <motion.button
                whileTap={{ scale: 0.95 }}
                key={category.id}
                data-id={category.id}
                onClick={(e) => handleCategoryClick(category, e)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap border flex-shrink-0 ${
                  activeCategoryId === category.id
                    ? "bg-amber-800 text-amber-50 border-amber-900 shadow-sm"
                    : "bg-[#fcfaf8] text-stone-700 border-stone-300 hover:border-amber-700/50 hover:bg-stone-50"
                }`}
              >
                {category.name[lang]}
              </motion.button>
            ))}
          </div>
        </div>
      </nav>

      <main className="p-4 sm:p-6 lg:p-8">
        {loadingItems && activeItems.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <LoadingSpinner />
          </div>
        ) : (
          <div>
            {activeCategoryId && (
              <h2 className="text-3xl font-bold text-center text-amber-900 mb-8">
                {
                  categories.find(
                    (category) => category.id === activeCategoryId
                  )?.name[lang]
                }
              </h2>
            )}
            <motion.div
              className="flex flex-wrap justify-center gap-6"
            >
              <AnimatePresence mode="popLayout">
                {activeItems.map((item, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    key={item.id}
                    className="w-full sm:w-[calc(50%-1.5rem)] lg:w-[calc(33.33%-1.5rem)] xl:w-[calc(25%-1.5rem)] bg-white rounded-lg shadow-md shadow-stone-600/50 overflow-hidden flex flex-col"
                  >
                  <img
                    src={
                      item.imageUrl
                        ? getResizedImageUrl(item.imageUrl) ??
                          PLACEHOLDER_IMAGE_URL
                        : PLACEHOLDER_IMAGE_URL
                    }
                    alt={item.name[lang]}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4 flex-grow flex flex-col bg-wood-grain-light">
                    <h3 className="text-xl font-bold text-amber-900">
                      {item.name[lang]}
                    </h3>
                    <p className="text-amber-900 mt-2 flex-grow">
                      {item.description[lang]}
                    </p>
                    <div className="flex justify-between items-center mt-4">
                      <div className="flex flex-row items-center gap-6">
                        <p className="font-bold text-lg text-amber-900">
                          {item.price} ден
                        </p>
                        {/* Render allergen icons if they exist */}
                        {item.allergens && item.allergens.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-2">
                            {item.allergens.map((allergenId) => {
                              const allergen = ALLERGENS_MAP[allergenId];
                              // If for some reason the allergen isn't in our config, skip it
                              if (!allergen) return null;

                              const { Icon, name, badgeColor, textColor } =
                                allergen;

                              // We use a "group" for the tooltip hover effect
                              return (
                                <div
                                  key={allergenId}
                                  className="relative group flex justify-center"
                                >
                                  {/* The colored circle badge - NOW WITH INLINE STYLES */}
                                  <div
                                    className="w-6 h-6 rounded-full flex items-center justify-center"
                                    style={{ backgroundColor: badgeColor }}
                                    title={name[lang]} // Fallback for mobile
                                  >
                                    <Icon
                                      className="w-4 h-4"
                                      style={{ color: textColor }}
                                    />
                                  </div>

                                  {/* The Tooltip (visible on hover) - no changes here */}
                                  <div className="absolute bottom-full mb-2 w-max px-2 py-1 text-xs font-semibold text-white bg-gray-900 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                                    {name[lang]}
                                    {/* Tooltip Arrow */}
                                    <svg
                                      className="absolute text-gray-900 h-2 w-full left-0 top-full"
                                      x="0px"
                                      y="0px"
                                      viewBox="0 0 255 255"
                                      xmlSpace="preserve"
                                    >
                                      <polygon
                                        className="fill-current"
                                        points="0,0 127.5,127.5 255,0"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => addToCart(item)}
                        className="p-2 bg-amber-900 text-white font-semibold rounded-lg hover:bg-amber-800 transition-colors"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-plus-icon lucide-plus"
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
        {activeItems.length > 0 && (
          <>
            {!loadingItems && <div ref={loadMoreRef} className="h-1" />}
            {loadingItems && activeItems.length > 0 && (
              <div className="py-8">
                <LoadingSpinner />
              </div>
            )}
              {!loadingItems &&
                cache[activeCategoryId!]?.hasMore === false &&
                activeItems.length > 0 && (
                <p className="text-center text-stone-500 mt-8 py-4">
                  {pageMeta.end[lang]}
                </p>
              )}
          </>
        )}
      </main>

      <FloatingCartButton ref={cartButtonRef} onClick={openCart} />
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
