import type { Category, HeaderInfo, MenuItem } from "../types";

export const mockHeaderInfo: HeaderInfo = {
  id: "1",
  restaurantNumber: "+389 70 123 456",
};

export const mockCategories: Category[] = [
  {
    id: "cat_1",
    name: { en: "Main Dishes", mk: "Главни Јадења" },
    group: { id: "g1", groupName: "Food" },
    items: [],
    section: "food",
    order: 1,
  },
  {
    id: "cat_2",
    name: { en: "Salads", mk: "Салати" },
    group: { id: "g1", groupName: "Food" },
    items: [],
    section: "food",
    order: 2,
  },
  {
    id: "cat_3",
    name: { en: "Beers", mk: "Пива" },
    group: { id: "g2", groupName: "Drinks" },
    items: [],
    section: "drinks",
    order: 3,
  },
];

export const mockItems: Record<string, MenuItem[]> = {
  cat_1: [
    {
      id: "item_1",
      name: { en: "Dragon Steak", mk: "Змејски Стек" },
      description: {
        en: "A juicy steak seasoned with secret tavern spices.",
        mk: "Сочен стек зачинет со тајни зачини од таверната.",
      },
      price: "450",
      categoryId: "cat_1",
      order: 1,
      imageUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=2070&auto=format&fit=crop",
    },
    {
      id: "item_2",
      name: { en: "Hunter's Stew", mk: "Ловечка Чорба" },
      description: {
        en: "Hearty stew with venison and root vegetables.",
        mk: "Богата чорба со дивеч и корен зеленчук.",
      },
      price: "300",
      categoryId: "cat_1",
      order: 2,
      imageUrl: "https://images.unsplash.com/photo-1547592166-23acbe3a624b?q=80&w=2070&auto=format&fit=crop",
    },
  ],
  cat_2: [
    {
      id: "item_3",
      name: { en: "Village Salad", mk: "Селска Салата" },
      description: {
        en: "Fresh tomatoes, cucumbers, onions, and feta cheese.",
        mk: "Свежи домати, краставици, кромид и сирење.",
      },
      price: "200",
      categoryId: "cat_2",
      order: 1,
      imageUrl: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1974&auto=format&fit=crop",
    },
  ],
  cat_3: [
    {
      id: "item_4",
      name: { en: "Dwarven Ale", mk: "Џуџесто Пиво" },
      description: {
        en: "Strong dark ale, brewed in the mountains.",
        mk: "Силно темно пиво, варено во планините.",
      },
      price: "150",
      categoryId: "cat_3",
      order: 1,
      imageUrl: "https://images.unsplash.com/photo-1608270586620-248524c67de9?q=80&w=2070&auto=format&fit=crop",
    },
  ],
};
