export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  featured?: boolean;
  available: boolean;
};

export const categories = ["الكل", "المندي", "الزربيان", "المشاوي", "المقبلات", "المشروبات"];

export const dishes: Dish[] = [
  { id: "d1", name: "مندي لحم", description: "طبق تجريبي — الوصف والسعر بحاجة لاعتماد المطعم", price: 4500, category: "المندي", featured: true, available: true },
  { id: "d2", name: "مندي دجاج", description: "طبق تجريبي — الوصف والسعر بحاجة لاعتماد المطعم", price: 2500, category: "المندي", featured: true, available: true },
  { id: "d3", name: "زربيان لحم", description: "طبق تجريبي — الوصف والسعر بحاجة لاعتماد المطعم", price: 5000, category: "الزربيان", available: true },
  { id: "d4", name: "مشاوي مشكلة", description: "طبق تجريبي — الوصف والسعر بحاجة لاعتماد المطعم", price: 4000, category: "المشاوي", available: true },
  { id: "d5", name: "سلطة موسمية", description: "طبق تجريبي — الوصف والسعر بحاجة لاعتماد المطعم", price: 800, category: "المقبلات", available: true },
  { id: "d6", name: "ماء", description: "منتج تجريبي — السعر بحاجة لاعتماد المطعم", price: 200, category: "المشروبات", available: true }
];

export const formatPrice = (value: number) => `${value.toLocaleString("ar-YE")} ر.ي.`;