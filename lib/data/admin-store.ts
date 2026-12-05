"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ADMIN_PRODUCTS_KEY,
  ADMIN_CATEGORIES_KEY,
  ADMIN_FLAVORS_KEY,
} from "@/lib/constants";
import {
  productCategories as defaultCategories,
  type Category,
  type Product,
} from "@/lib/data/products";
import { flavors as defaultFlavors, type Flavor } from "@/lib/data/flavors";

// Version des données — incrémenter ici pour vider le cache localStorage
const DATA_VERSION = "tunisian-v1";
const DATA_VERSION_KEY = "admin_data_version";
const EMPTY_CATEGORIES: Category[] = [];

// Efface le cache si la version a changé
function clearCacheIfOutdated() {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(DATA_VERSION_KEY);
  if (stored !== DATA_VERSION) {
    localStorage.removeItem(ADMIN_CATEGORIES_KEY);
    localStorage.removeItem(ADMIN_PRODUCTS_KEY);
    localStorage.removeItem(ADMIN_FLAVORS_KEY);
    localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION);
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── Public getters (used by the menu) ─────────────────────────────────────

function categoriesStorageKey(restaurantId: string): string {
  return restaurantId === "kays-turks"
    ? ADMIN_CATEGORIES_KEY
    : `${ADMIN_CATEGORIES_KEY}_${restaurantId}`;
}

export function getAdminCategories(restaurantId = "kays-turks"): Category[] {
  clearCacheIfOutdated();
  return safeRead<Category[]>(
    categoriesStorageKey(restaurantId),
    restaurantId === "kays-turks" ? defaultCategories : [],
  );
}

export function getAdminFlavors(): Flavor[] {
  clearCacheIfOutdated();
  return safeRead<Flavor[]>(ADMIN_FLAVORS_KEY, defaultFlavors);
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export async function checkAdminSession(): Promise<boolean> {
  try {
    const response = await fetch("/api/admin/session", { cache: "no-store" });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return (
      typeof result === "object" &&
      result !== null &&
      "authenticated" in result &&
      result.authenticated === true
    );
  } catch (error) {
    console.error("Impossible de vérifier la session administrateur.", error);
    return false;
  }
}

export async function loginAdmin(password: string): Promise<boolean> {
  const response = await fetch("/api/admin/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!response.ok) {
    if (response.status === 401) return false;
    throw new Error("Le service de connexion administrateur est indisponible.");
  }
  return true;
}

export async function logoutAdmin(): Promise<void> {
  const response = await fetch("/api/admin/session", { method: "DELETE" });
  if (!response.ok) {
    throw new Error("Impossible de fermer la session administrateur.");
  }
}

// ─── Admin hook ────────────────────────────────────────────────────────────

export function useAdminStore(restaurantId = "kays-turks") {
  const categoriesKey = categoriesStorageKey(restaurantId);
  const defaultRestaurantCategories =
    restaurantId === "kays-turks" ? defaultCategories : EMPTY_CATEGORIES;
  const [categories, setCategories] = useState<Category[]>(defaultRestaurantCategories);
  const [flavors, setFlavors] = useState<Flavor[]>(defaultFlavors);

  // Load from localStorage on mount (after clearing outdated cache)
  useEffect(() => {
    clearCacheIfOutdated();
    setCategories(
      safeRead<Category[]>(categoriesKey, defaultRestaurantCategories),
    );
    setFlavors(safeRead<Flavor[]>(ADMIN_FLAVORS_KEY, defaultFlavors));
  }, [categoriesKey, defaultRestaurantCategories]);

  // ── Category operations ──────────────────────────────────────────────────

  const saveCategories = useCallback((updated: Category[]) => {
    setCategories(updated);
    safeWrite(categoriesKey, updated);
  }, [categoriesKey]);

  const addCategory = useCallback(
    (cat: Category) => saveCategories([...categories, cat]),
    [categories, saveCategories]
  );

  const updateCategory = useCallback(
    (id: string, data: Partial<Category>) =>
      saveCategories(
        categories.map((c) => (c.id === id ? { ...c, ...data } : c))
      ),
    [categories, saveCategories]
  );

  const deleteCategory = useCallback(
    (id: string) => saveCategories(categories.filter((c) => c.id !== id)),
    [categories, saveCategories]
  );

  // ── Product operations ───────────────────────────────────────────────────

  const addProduct = useCallback(
    (categoryId: string, product: Product) => {
      saveCategories(
        categories.map((c) =>
          c.id === categoryId
            ? { ...c, products: [...c.products, product] }
            : c
        )
      );
    },
    [categories, saveCategories]
  );

  const updateProduct = useCallback(
    (categoryId: string, productId: string, data: Partial<Product>) => {
      saveCategories(
        categories.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                products: c.products.map((p) =>
                  p.id === productId ? { ...p, ...data } : p
                ),
              }
            : c
        )
      );
    },
    [categories, saveCategories]
  );

  const deleteProduct = useCallback(
    (categoryId: string, productId: string) => {
      saveCategories(
        categories.map((c) =>
          c.id === categoryId
            ? { ...c, products: c.products.filter((p) => p.id !== productId) }
            : c
        )
      );
    },
    [categories, saveCategories]
  );

  // ── Flavor operations ────────────────────────────────────────────────────

  const saveFlavors = useCallback((updated: Flavor[]) => {
    setFlavors(updated);
    safeWrite(ADMIN_FLAVORS_KEY, updated);
  }, []);

  const addFlavor = useCallback(
    (flavor: Flavor) => saveFlavors([...flavors, flavor]),
    [flavors, saveFlavors]
  );

  const updateFlavor = useCallback(
    (id: string, data: Partial<Flavor>) =>
      saveFlavors(flavors.map((f) => (f.id === id ? { ...f, ...data } : f))),
    [flavors, saveFlavors]
  );

  const deleteFlavor = useCallback(
    (id: string) => saveFlavors(flavors.filter((f) => f.id !== id)),
    [flavors, saveFlavors]
  );

  // ── Reset ────────────────────────────────────────────────────────────────

  const resetAll = useCallback(() => {
    localStorage.removeItem(categoriesKey);
    localStorage.removeItem(ADMIN_PRODUCTS_KEY);
    localStorage.removeItem(ADMIN_FLAVORS_KEY);
    setCategories(defaultRestaurantCategories);
    setFlavors(defaultFlavors);
  }, [categoriesKey, defaultRestaurantCategories]);

  return {
    categories,
    flavors,
    addCategory,
    updateCategory,
    deleteCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    addFlavor,
    updateFlavor,
    deleteFlavor,
    resetAll,
  };
}
