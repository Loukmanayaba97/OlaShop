import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { PRODUCTS, SHOP, type Product } from '../data/products';

export type CartLine = {
  key: string;
  productId: string;
  size: string;
  color: string;
  qty: number;
};

export type User = {
  name: string;
  phone: string;
  city: string;
  tryOnPhoto?: string;
};

export type Order = {
  id: string;
  date: string;
  total: number;
  status: 'Confirmée' | 'En préparation' | 'En livraison' | 'Livrée';
  items: { name: string; image: string; qty: number; size: string }[];
  payment: string;
};

export type WishEntry = string;

type Store = {
  cart: CartLine[];
  addToCart: (p: Product, size: string, color: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  total: number;
  delivery: number;
  wishlist: WishEntry[];
  toggleWish: (id: string) => void;
  isWished: (id: string) => boolean;
  user: User;
  setUser: (u: Partial<User>) => void;
  orders: Order[];
  addOrder: (o: Omit<Order, 'id' | 'date'>) => Order;
  toast: string | null;
  notify: (msg: string) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  tryOnProduct: Product | null;
  openTryOn: (p: Product | null) => void;
  launchTryOn: (p: Product | null) => void;
};

const StoreCtx = createContext<Store | null>(null);

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota */
  }
};

const seedOrders: Order[] = [
  {
    id: 'OLS-24081',
    date: '2026-12-02',
    total: 44000,
    status: 'Livrée',
    payment: 'Mobile Money',
    items: [
      { name: 'Robe Majesté', image: '/img/p-robe-doree.jpg', qty: 1, size: 'M' },
      { name: 'Lunettes Cat-Eye', image: '/img/p-lunettes.jpg', qty: 1, size: 'Unique' },
    ],
  },
  {
    id: 'OLS-24103',
    date: '2026-12-09',
    total: 29500,
    status: 'En livraison',
    payment: 'WhatsApp',
    items: [{ name: 'Escarpins Éclat', image: '/img/p-escarpins.jpg', qty: 1, size: '38' }],
  },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartLine[]>(() => read<CartLine[]>('ola.cart', []));
  const [wishlist, setWishlist] = useState<WishEntry[]>(() =>
    read<WishEntry[]>('ola.wish', ['sac-majeste', 'hoops-or']),
  );
  const [user, setUserState] = useState<User>(() =>
    read<User>('ola.user', { name: '', phone: '', city: 'Cotonou' }),
  );
  const [orders, setOrders] = useState<Order[]>(() => read<Order[]>('ola.orders', seedOrders));
  const [toast, setToast] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);

  useEffect(() => write('ola.cart', cart), [cart]);
  useEffect(() => write('ola.wish', wishlist), [wishlist]);
  useEffect(() => write('ola.user', user), [user]);
  useEffect(() => write('ola.orders', orders), [orders]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => setToast(msg), []);

  const addToCart = useCallback((p: Product, size: string, color: string, qty = 1) => {
    setCart((prev) => {
      const key = `${p.id}|${size}|${color}`;
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { key, productId: p.id, size, color, qty }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty } : l)),
    );
  }, []);

  const removeLine = useCallback(
    (key: string) => setCart((prev) => prev.filter((l) => l.key !== key)),
    [],
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWish = useCallback(
    (id: string) => {
      const has = wishlist.includes(id);
      setWishlist(has ? wishlist.filter((x) => x !== id) : [...wishlist, id]);
      setToast(has ? 'Retiré de vos favoris' : 'Ajouté à vos favoris ✦');
    },
    [wishlist],
  );

  const isWished = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const setUser = useCallback(
    (u: Partial<User>) => setUserState((prev) => ({ ...prev, ...u })),
    [],
  );

  const addOrder = useCallback((o: Omit<Order, 'id' | 'date'>) => {
    const order: Order = {
      ...o,
      id: 'OLS-' + Math.floor(10000 + Math.random() * 89999),
      date: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const cartCount = useMemo(() => cart.reduce((n, l) => n + l.qty, 0), [cart]);
  const subtotal = useMemo(
    () =>
      cart.reduce((sum, l) => {
        const p = PRODUCTS.find((x) => x.id === l.productId);
        return sum + (p ? p.price * l.qty : 0);
      }, 0),
    [cart],
  );
  const delivery = subtotal === 0 || subtotal >= SHOP.freeDeliveryFrom ? 0 : SHOP.delivery;

  const value: Store = {
    cart,
    addToCart,
    setQty,
    removeLine,
    clearCart,
    cartCount,
    subtotal,
    delivery,
    total: subtotal + delivery,
    wishlist,
    toggleWish,
    isWished,
    user,
    setUser,
    orders,
    addOrder,
    toast,
    notify,
    cartOpen,
    setCartOpen,
    tryOnProduct,
    openTryOn: setTryOnProduct,
    launchTryOn: (p: Product | null) => {
      setTryOnProduct(p);
      navigate('/essayage');
    },
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
