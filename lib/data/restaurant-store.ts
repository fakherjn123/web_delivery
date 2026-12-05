"use client";

import { useCallback, useEffect, useState } from "react";
import { ADMIN_CATEGORIES_KEY, ADMIN_RESTAURANTS_KEY } from "@/lib/constants";
import {
  defaultRestaurants,
  isRestaurantOpenNow,
  type Restaurant,
} from "./restaurants";

function withCurrentAvailability(restaurants: Restaurant[]): Restaurant[] {
  return restaurants.map((restaurant) => ({
    ...restaurant,
    open: isRestaurantOpenNow(restaurant),
  }));
}

function readRestaurants(): Restaurant[] {
  const saved = localStorage.getItem(ADMIN_RESTAURANTS_KEY);
  if (!saved) return defaultRestaurants;

  try {
    const parsed: unknown = JSON.parse(saved);
    if (
      !Array.isArray(parsed) ||
      !parsed.every(
        (restaurant): restaurant is Restaurant =>
          typeof restaurant === "object" &&
          restaurant !== null &&
          "id" in restaurant &&
          typeof restaurant.id === "string" &&
          "name" in restaurant &&
          typeof restaurant.name === "string" &&
          "description" in restaurant &&
          typeof restaurant.description === "string" &&
          "cuisine" in restaurant &&
          typeof restaurant.cuisine === "string" &&
          "location" in restaurant &&
          typeof restaurant.location === "string" &&
          "imageUrl" in restaurant &&
          typeof restaurant.imageUrl === "string" &&
          "whatsappNumber" in restaurant &&
          typeof restaurant.whatsappNumber === "string" &&
          "categories" in restaurant &&
          Array.isArray(restaurant.categories),
      )
    ) {
      throw new Error("Les données enregistrées des restaurants sont invalides.");
    }

    return parsed;
  } catch (error) {
    console.error("Impossible de lire la liste des restaurants.", error);
    return defaultRestaurants;
  }
}

export function getRestaurants(): Restaurant[] {
  if (typeof window === "undefined") return withCurrentAvailability(defaultRestaurants);
  return withCurrentAvailability(readRestaurants());
}

export function useRestaurantStore() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(defaultRestaurants);

  useEffect(() => {
    const refreshAvailability = () =>
      setRestaurants(withCurrentAvailability(readRestaurants()));
    refreshAvailability();
    const intervalId = window.setInterval(refreshAvailability, 60_000);
    const syncRestaurants = (event: StorageEvent) => {
      if (event.key === ADMIN_RESTAURANTS_KEY) refreshAvailability();
    };
    window.addEventListener("storage", syncRestaurants);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("storage", syncRestaurants);
    };
  }, []);

  const saveRestaurants = useCallback((updated: Restaurant[]) => {
    localStorage.setItem(ADMIN_RESTAURANTS_KEY, JSON.stringify(updated));
    setRestaurants(withCurrentAvailability(updated));
  }, []);

  const addRestaurant = useCallback((restaurant: Restaurant) => {
    saveRestaurants([...restaurants, restaurant]);
  }, [restaurants, saveRestaurants]);

  const updateRestaurant = useCallback((id: string, data: Partial<Restaurant>) => {
    saveRestaurants(
      restaurants.map((restaurant) =>
        restaurant.id === id ? { ...restaurant, ...data } : restaurant,
      ),
    );
  }, [restaurants, saveRestaurants]);

  const deleteRestaurant = useCallback((id: string) => {
    if (id === defaultRestaurants[0]?.id) {
      throw new Error("Le restaurant principal ne peut pas être supprimé.");
    }
    localStorage.removeItem(`${ADMIN_CATEGORIES_KEY}_${id}`);
    saveRestaurants(restaurants.filter((restaurant) => restaurant.id !== id));
  }, [restaurants, saveRestaurants]);

  return { restaurants, addRestaurant, updateRestaurant, deleteRestaurant };
}
