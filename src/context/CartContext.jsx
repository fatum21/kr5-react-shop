/* =====================================================================
   Файл: src/context/CartContext.jsx
   Назначение: состояние корзины, промокоды, расчёт сумм и сохранение
   в localStorage. Контекст доступен всем страницам и компонентам.
   ===================================================================== */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CART_KEY = "lumen-cart-v1";
const PROMO_KEY = "lumen-promo-v1";

const PROMO_RATES = {
  LUMEN10: 0.1,
  LUMEN15: 0.15,
};

const CartContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeItems(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item) =>
        item &&
        Number.isFinite(Number(item.id)) &&
        Number.isFinite(Number(item.qty)) &&
        Number(item.qty) > 0
    )
    .map((item) => ({
      id: Number(item.id),
      qty: Math.min(99, Math.max(1, Math.round(Number(item.qty)))),
    }));
}

function clampQty(value) {
  return Math.min(99, Math.max(1, Math.round(Number(value) || 1)));
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() =>
    normalizeItems(readStorage(CART_KEY, []))
  );
  const [promo, setPromo] = useState(() => {
    const stored = readStorage(PROMO_KEY, "");
    return typeof stored === "string" ? stored : "";
  });
  const [promoMessage, setPromoMessage] = useState({ tone: "", text: "" });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* localStorage может быть недоступен — корзина работает в памяти. */
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROMO_KEY, JSON.stringify(promo));
    } catch {
      /* тихо игнорируем */
    }
  }, [promo]);

  const add = useCallback((productId, qty = 1) => {
    const id = Number(productId);
    const amount = clampQty(qty);

    setItems((previous) => {
      const existing = previous.find((item) => item.id === id);

      if (existing) {
        return previous.map((item) =>
          item.id === id
            ? { ...item, qty: Math.min(99, item.qty + amount) }
            : item
        );
      }

      return [...previous, { id, qty: amount }];
    });
  }, []);

  const remove = useCallback((productId) => {
    const id = Number(productId);
    setItems((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const setQty = useCallback((productId, qty) => {
    const id = Number(productId);
    const amount = Number(qty);

    setItems((previous) => {
      if (!Number.isFinite(amount) || amount <= 0) {
        return previous.filter((item) => item.id !== id);
      }

      return previous.map((item) =>
        item.id === id ? { ...item, qty: clampQty(amount) } : item
      );
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setPromo("");
    setPromoMessage({ tone: "", text: "" });
  }, []);

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const getTotals = useCallback(
    (products) => {
      const subtotal = items.reduce((sum, item) => {
        const product = products.find((candidate) => candidate.id === item.id);
        return product ? sum + product.price * item.qty : sum;
      }, 0);

      // LUMEN15 действует только при сумме от 5 000 ₽.
      const rate =
        promo === "LUMEN15" && subtotal < 5000
          ? 0
          : PROMO_RATES[promo] || 0;
      const discount = Math.round(subtotal * rate);

      return {
        subtotal,
        discount,
        total: subtotal - discount,
        promoApplied: rate > 0,
      };
    },
    [items, promo]
  );

  const applyPromo = useCallback((rawCode, subtotal) => {
    const code = String(rawCode || "").trim().toUpperCase();

    if (!code) {
      setPromo("");
      setPromoMessage({ tone: "error", text: "Введите промокод." });
      return false;
    }

    if (code === "LUMEN10") {
      setPromo("LUMEN10");
      setPromoMessage({
        tone: "ok",
        text: "Промокод LUMEN10 применён: скидка 10%.",
      });
      return true;
    }

    if (code === "LUMEN15") {
      if (Number(subtotal) < 5000) {
        setPromo("");
        setPromoMessage({
          tone: "error",
          text: "Промокод LUMEN15 действует при сумме заказа от 5 000 ₽.",
        });
        return false;
      }

      setPromo("LUMEN15");
      setPromoMessage({
        tone: "ok",
        text: "Промокод LUMEN15 применён: скидка 15%.",
      });
      return true;
    }

    setPromo("");
    setPromoMessage({ tone: "error", text: "Такой промокод не найден." });
    return false;
  }, []);

  const removePromo = useCallback(() => {
    setPromo("");
    setPromoMessage({ tone: "", text: "" });
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        promo,
        promoMessage,
        add,
        remove,
        setQty,
        clear,
        applyPromo,
        removePromo,
        getTotals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart должен вызываться внутри CartProvider");
  }

  return context;
}
