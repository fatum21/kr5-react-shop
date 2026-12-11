/* =====================================================================
   Файл: src/context/ProductsContext.jsx
   Назначение: загрузка товаров через API-слой один раз для всего SPA,
   состояния loading / error и повторная загрузка.
   ===================================================================== */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { getProducts } from "../api/productsApi.js";

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    getProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.message || "Не удалось загрузить список товаров."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  return (
    <ProductsContext.Provider
      value={{ products, loading, error, reload }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error("useProducts должен вызываться внутри ProductsProvider");
  }

  return context;
}
