import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { CartItem, MenuItem } from "@/types";
import { cartApi } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface CartContextType {
  items: CartItem[];
  addItem: (menuItem: MenuItem, restaurantName: string) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  total: number;
  itemCount: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType>({} as CartContextType);
export const useCart = () => useContext(CartContext);

function mapBackendCart(backendItems: any[]): CartItem[] {
  return (backendItems || []).map((ci: any) => ({
    id: ci.id,
    menuItem: {
      id: ci.menuItemId,
      name: ci.menuItemName,
      description: "",
      price: ci.price,
      category: "",
      imageUrl: ci.imageUrl || "",
      isAvailable: true,
      isVeg: ci.isVeg ?? false,
      restaurantId: ci.restaurantId,
    },
    quantity: ci.quantity,
    restaurantId: ci.restaurantId,
    restaurantName: ci.restaurantName,
  }));
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  // serverTotal holds the authoritative total from the backend.
  // It is null only during optimistic updates before the server responds.
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();

  const applyCart = useCallback((cart: any) => {
    setItems(mapBackendCart(cart.items));
    setServerTotal(cart.total != null ? Number(cart.total) : null);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const cart = await cartApi.get();
      applyCart(cart);
    } catch {
      setItems([]);
      setServerTotal(null);
    }
  }, [applyCart]);

  // Load cart whenever auth state changes
  useEffect(() => {
    if (isAuthenticated && user?.role === "CUSTOMER") {
      refreshCart();
    } else {
      setItems([]);
      setServerTotal(null);
    }
  }, [isAuthenticated, user, refreshCart]);

  const addItem = useCallback(async (menuItem: MenuItem, _restaurantName: string) => {
    if (!isAuthenticated || user?.role !== "CUSTOMER") return;
    // Optimistic update first so UI feels instant
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: Date.now(), // temp id, will be replaced after API response
          menuItem,
          quantity: 1,
          restaurantId: menuItem.restaurantId,
          restaurantName: _restaurantName,
        },
      ];
    });

    setLoading(true);
    try {
      const cart = await cartApi.add(menuItem.id, 1);
      // Replace optimistic state with real server state (including authoritative total)
      applyCart(cart);
      toast({ title: "Added to cart", description: menuItem.name });
    } catch (e: any) {
      // Rollback optimistic update on failure
      await refreshCart();
      const msg = e.message?.includes("403") || e.message?.includes("status 403")
        ? "Only customers can add items to cart"
        : e.message;
      toast({ title: "Could not add item", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, applyCart, refreshCart, toast]);

  const removeItem = useCallback(async (itemId: number) => {
    // Optimistic remove
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setLoading(true);
    try {
      const cart = await cartApi.remove(itemId);
      applyCart(cart);
    } catch (e: any) {
      await refreshCart();
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [applyCart, refreshCart, toast]);

  const updateQuantity = useCallback(async (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      return removeItem(itemId);
    }

    // Optimistic update
    setItems((prev) =>
      prev.map((i) => i.id === itemId ? { ...i, quantity } : i)
    );

    setLoading(true);
    try {
      const cart = await cartApi.update(itemId, quantity);
      applyCart(cart);
    } catch (e: any) {
      await refreshCart();
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [removeItem, applyCart, refreshCart, toast]);

  const clearCart = useCallback(async () => {
    setItems([]);
    setServerTotal(0);
    setLoading(true);
    try {
      await cartApi.clear();
    } catch {
      // already cleared optimistically
    } finally {
      setLoading(false);
    }
  }, []);

  // Use server total when available; fall back to local sum only during optimistic updates
  const total = serverTotal ?? items.reduce((sum, i) => sum + Number(i.menuItem.price) * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity,
      clearCart, total, itemCount, loading, refreshCart
    }}>
      {children}
    </CartContext.Provider>
  );
};
