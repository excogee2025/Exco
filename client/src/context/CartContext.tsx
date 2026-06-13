import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Bundle } from "../api/types";

export interface CartItem {
  bundle: Bundle;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  add: (bundle: Bundle, quantity?: number) => void;
  remove: (bundleId: string) => void;
  setQuantity: (bundleId: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "dbh_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = useCallback((bundle: Bundle, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.bundle.id === bundle.id);
      if (existing) {
        return prev.map((i) =>
          i.bundle.id === bundle.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, 20) }
            : i,
        );
      }
      return [...prev, { bundle, quantity }];
    });
  }, []);

  const remove = useCallback((bundleId: string) => {
    setItems((prev) => prev.filter((i) => i.bundle.id !== bundleId));
  }, []);

  const setQuantity = useCallback((bundleId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.bundle.id === bundleId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, 20)) }
          : i,
      ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );
  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.bundle.price * i.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{ items, count, total, add, remove, setQuantity, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
