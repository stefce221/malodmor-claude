// This file will hold all the data shapes for our application

export interface Group {
  id: string;
  groupName: string;
  isMainGroup: boolean;
}

export interface HeaderInfo {
  id: string;
  restaurantNumber: string;
}

export interface Category {
  id: string;
  categoryName: string;
  group: {
    id: string;
    groupName: string;
  };
  order: number;
  items?: MenuItem[];
}

export interface MenuItem {
  id: string;
  itemName: string;
  price: string;
  description: string;
  categoryId: string;
  section?: "food" | "drinks";
  order: number;
  imageUrl?: string;
  allergens?: string[];
}

export interface User {
  id: string;
  email: string;
  password?: string;
  roles: string[];
}
