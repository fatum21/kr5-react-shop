/* =====================================================================
   Файл: src/utils/productUtils.js
   Назначение: форматирование цен, подписи категорий, поиск, фильтрация
   и сортировка товаров. Функции чистые — исходный массив не меняется.
   ===================================================================== */

const priceFormatter = new Intl.NumberFormat("ru-RU");

export const CATEGORIES = [
  { value: "all", label: "Все категории" },
  { value: "desk", label: "Настольные" },
  { value: "bedside", label: "Прикроватные" },
  { value: "accent", label: "Акцентные" },
];

export const SORT_OPTIONS = [
  { value: "popular", label: "По популярности" },
  { value: "price-asc", label: "Сначала дешевле" },
  { value: "price-desc", label: "Сначала дороже" },
  { value: "name-asc", label: "Название: А–Я" },
  { value: "name-desc", label: "Название: Я–А" },
];

export function formatPrice(value) {
  return `${priceFormatter.format(Number(value) || 0)} ₽`;
}

// Склонение: 1 товар, 2 товара, 5 товаров.
export function plural(number, one, few, many) {
  const value = Math.abs(Number(number));
  const mod10 = value % 10;
  const mod100 = value % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return few;
  }

  return many;
}

export function getCategoryLabel(category) {
  const found = CATEGORIES.find((item) => item.value === category);
  return found ? found.label : "Без категории";
}

export function filterProducts(
  products,
  { search = "", category = "all", onlyAvailable = false } = {}
) {
  const query = search.trim().toLowerCase();

  return products.filter((product) => {
    const matchesSearch =
      !query || product.title.toLowerCase().includes(query);
    const matchesCategory =
      category === "all" || product.category === category;
    const matchesStock = !onlyAvailable || product.isAvailable;

    return matchesSearch && matchesCategory && matchesStock;
  });
}

export function sortProducts(products, sort) {
  // slice() — копия массива: исходные данные не мутируются.
  const sorted = products.slice();

  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "name-asc":
      return sorted.sort((a, b) => a.title.localeCompare(b.title, "ru"));
    case "name-desc":
      return sorted.sort((a, b) => b.title.localeCompare(a.title, "ru"));
    default:
      return sorted.sort((a, b) => b.popularity - a.popularity);
  }
}

export function imageUrl(image, width, extension = "png") {
  return `${import.meta.env.BASE_URL}images/${image}-${width}.${extension}`;
}

export function imageSrcSet(image, extension) {
  return [480, 640, 960]
    .map((width) => `${imageUrl(image, width, extension)} ${width}w`)
    .join(", ");
}
