// frontend/src/types.ts

// The new nested object for multilingual fields
export interface Translations {
  en: string;
  mk: string;
}

export interface MenuItem {
  id: string;
  name: Translations;
  description: Translations;
  price: string;
  categoryId: string;
  order: number;
  imageUrl?: string;
  allergens?: string[];
}

export interface Group {
  id: string;
  groupName: string;
  isMainGroup: boolean;
}

export interface Category {
  id: string;
  name: Translations;
  group: {
    id: string;
    groupName: string;
  };
  items: MenuItem[];
  section?: "food" | "drinks";
  order: number;
  imageUrl?: string;
}

export interface HeaderInfo {
  id: string;
  restaurantNumber: string;
}

export interface MenuInfo {
  categories: Category[];
  groups: Group[];
  header_info: HeaderInfo | null;
}

export type CategoryFormData = {
  id?: string;
  name: {
    en: string;
    mk: string;
  };
  group: {
    id: string;
    groupName: string;
  };
  section?: "food" | "drinks";
};
