'use client';

import { useEffect, useState, useCallback } from 'react';

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  categoryId: string;
};

export type Category = {
  id: string;
  name: string;
  order: number;
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-main', name: 'أطباق رئيسية', order: 0 },
  { id: 'cat-appetizer', name: 'مقبلات', order: 1 },
  { id: 'cat-drink', name: 'مشروبات', order: 2 },
  { id: 'cat-dessert', name: 'حلويات', order: 3 },
];

export type Table = {
  id: string;
  number: number;
  createdAt: number;
};

export type Settings = {
  restaurantName: string;
  currency: string;
};

const STORAGE_KEYS = {
  menu: 'restaurant_menu_items',
  tables: 'restaurant_tables',
  settings: 'restaurant_settings',
  auth: 'restaurant_admin_auth',
  categories: 'restaurant_categories',
  orders: 'restaurant_orders',
};

export type OrderStatus = 'open' | 'completed' | 'cancelled';

export type OrderItem = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  tableId: string;
  tableNumber: number;
  items: OrderItem[];
  status: OrderStatus;
  paymentMethod: 'cash' | 'card';
  discount: number;
  createdAt: number;
  completedAt: number | null;
};

const DEFAULT_SETTINGS: Settings = {
  restaurantName: 'مطعم الذواقة',
  currency: 'د.ع',
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('storage-change'));
  } catch {
    // ignore
  }
}

export function useMenuItems() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setItems(read<MenuItem[]>(STORAGE_KEYS.menu, []));
    load();
    setReady(true);
    const handler = () => load();
    window.addEventListener('storage', handler);
    window.addEventListener('storage-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('storage-change', handler);
    };
  }, []);

  const add = useCallback((item: Omit<MenuItem, 'id'>) => {
    const full: MenuItem = { ...item, id: crypto.randomUUID() };
    const next = [...read<MenuItem[]>(STORAGE_KEYS.menu, []), full];
    write(STORAGE_KEYS.menu, next);
    setItems(next);
    return full;
  }, []);

  const remove = useCallback((id: string) => {
    const next = read<MenuItem[]>(STORAGE_KEYS.menu, []).filter((i) => i.id !== id);
    write(STORAGE_KEYS.menu, next);
    setItems(next);
  }, []);

  return { items, ready, add, remove };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      const stored = read<Category[] | null>(STORAGE_KEYS.categories, null);
      const next = stored && stored.length > 0 ? stored : DEFAULT_CATEGORIES;
      setCategories(next);
    };
    load();
    setReady(true);
    const handler = () => load();
    window.addEventListener('storage', handler);
    window.addEventListener('storage-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('storage-change', handler);
    };
  }, []);

  const persist = useCallback((next: Category[]) => {
    write(STORAGE_KEYS.categories, next);
    setCategories(next);
  }, []);

  const add = useCallback((name: string) => {
    const current = read<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
    const maxOrder = current.reduce((m, c) => Math.max(m, c.order), -1);
    const cat: Category = { id: crypto.randomUUID(), name: name.trim(), order: maxOrder + 1 };
    persist([...current, cat]);
    return cat;
  }, [persist]);

  const update = useCallback((id: string, name: string) => {
    const current = read<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
    persist(current.map((c) => (c.id === id ? { ...c, name: name.trim() } : c)));
  }, [persist]);

  const remove = useCallback((id: string) => {
    const current = read<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
    persist(current.filter((c) => c.id !== id));
    // also clear categoryId from menu items that referenced it
    const items = read<MenuItem[]>(STORAGE_KEYS.menu, []);
    const updated = items.map((i) => (i.categoryId === id ? { ...i, categoryId: '' } : i));
    write(STORAGE_KEYS.menu, updated);
  }, [persist]);

  return { categories, ready, add, update, remove };
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setOrders(read<Order[]>(STORAGE_KEYS.orders, []));
    load();
    setReady(true);
    const handler = () => load();
    window.addEventListener('storage', handler);
    window.addEventListener('storage-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('storage-change', handler);
    };
  }, []);

  const add = useCallback((order: Omit<Order, 'id' | 'createdAt'>) => {
    const full: Order = { ...order, id: crypto.randomUUID(), createdAt: Date.now() };
    const next = [...read<Order[]>(STORAGE_KEYS.orders, []), full];
    write(STORAGE_KEYS.orders, next);
    setOrders(next);
    return full;
  }, []);

  const update = useCallback((id: string, patch: Partial<Order>) => {
    const next = read<Order[]>(STORAGE_KEYS.orders, []).map((o) =>
      o.id === id ? { ...o, ...patch } : o
    );
    write(STORAGE_KEYS.orders, next);
    setOrders(next);
  }, []);

  const remove = useCallback((id: string) => {
    const next = read<Order[]>(STORAGE_KEYS.orders, []).filter((o) => o.id !== id);
    write(STORAGE_KEYS.orders, next);
    setOrders(next);
  }, []);

  return { orders, ready, add, update, remove };
}

export function useTables() {
  const [tables, setTables] = useState<Table[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setTables(read<Table[]>(STORAGE_KEYS.tables, []));
    load();
    setReady(true);
    const handler = () => load();
    window.addEventListener('storage', handler);
    window.addEventListener('storage-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('storage-change', handler);
    };
  }, []);

  const add = useCallback((number: number) => {
    const table: Table = {
      id: crypto.randomUUID(),
      number,
      createdAt: Date.now(),
    };
    const next = [...read<Table[]>(STORAGE_KEYS.tables, []), table];
    write(STORAGE_KEYS.tables, next);
    setTables(next);
    return table;
  }, []);

  const remove = useCallback((id: string) => {
    const next = read<Table[]>(STORAGE_KEYS.tables, []).filter((t) => t.id !== id);
    write(STORAGE_KEYS.tables, next);
    setTables(next);
  }, []);

  const getById = useCallback((id: string) => {
    return read<Table[]>(STORAGE_KEYS.tables, []).find((t) => t.id === id) || null;
  }, []);

  return { tables, ready, add, remove, getById };
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () =>
      setSettings({ ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(STORAGE_KEYS.settings, {}) });
    load();
    setReady(true);
    const handler = () => load();
    window.addEventListener('storage', handler);
    window.addEventListener('storage-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('storage-change', handler);
    };
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    const next = { ...read<Settings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS), ...patch };
    write(STORAGE_KEYS.settings, next);
    setSettings(next);
  }, []);

  return { settings, ready, update };
}

export function useAuth() {
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAuthed(read<boolean>(STORAGE_KEYS.auth, false));
    setReady(true);
  }, []);

  const login = useCallback((email: string, password: string) => {
    if (email === 'admin@test.com' && password === '123456') {
      write(STORAGE_KEYS.auth, true);
      setAuthed(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    write(STORAGE_KEYS.auth, false);
    setAuthed(false);
  }, []);

  return { authed, ready, login, logout };
}

export const ADMIN_CREDENTIALS = { email: 'admin@test.com', password: '123456' };
