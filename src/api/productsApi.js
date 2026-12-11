/* =====================================================================
   Lumen — SPA-каталог настольных ламп.
   Файл: src/api/productsApi.js
   Назначение: mock-слой поверх public/products.json.

   Функции getProducts() и getProductById() повторяют контракт будущего
   backend API: их можно заменить на fetch к серверу, не меняя страницы.
   ===================================================================== */

const PRODUCTS_URL = `${import.meta.env.BASE_URL}products.json`;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Не удалось загрузить данные (HTTP ${response.status}).`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error("Сервер вернул некорректный JSON.");
  }
}

// Имитация сетевого запроса: loader успевает появиться даже на быстром диске.
export async function getProducts() {
  const data = await request(PRODUCTS_URL);

  if (!Array.isArray(data)) {
    throw new Error("Некорректный формат списка товаров.");
  }

  await delay(220);
  return data;
}

export async function getProductById(productId) {
  const products = await getProducts();

  return (
    products.find((product) => String(product.id) === String(productId)) || null
  );
}
