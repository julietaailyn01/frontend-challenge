import { createContext, useContext, useMemo, useState, useEffect } from "react";
type Item = { id: string; qty: number };
type CartCtx = {
  items: Item[];
  count: number;
  add: (id: string, qty?: number) => void;
  clear: () => void;
};
const Ctx = createContext<CartCtx | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<Item[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("cart") || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);
  const add = (id: string, qty = 1) =>
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + qty };
        return copy;
      }
      return [...prev, { id, qty }];
    });
  const clear = () => setItems([]);
  const count = useMemo(() => items.reduce((a, b) => a + b.qty, 0), [items]);
  const value = useMemo(() => ({ items, count, add, clear }), [items, count]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
export const useCart = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used within CartProvider");
  return v;
};
