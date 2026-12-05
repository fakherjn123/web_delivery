"use client";

import { useState } from "react";
import { useAdminStore, logoutAdmin } from "@/lib/data/admin-store";
import { ProductsManager } from "@/components/admin/products-manager";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { FlavorsManager } from "@/components/admin/flavors-manager";
import { RestaurantsManager } from "@/components/admin/restaurants-manager";
import { BRAND_NAME } from "@/lib/constants";
import { useRestaurantStore } from "@/lib/data/restaurant-store";

type Tab = "restaurants" | "products" | "categories" | "flavors";

interface Props {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("products");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("kays-turks");
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const restaurantStore = useRestaurantStore();
  const selectedRestaurant = restaurantStore.restaurants.find(
    (restaurant) => restaurant.id === selectedRestaurantId,
  ) ?? restaurantStore.restaurants[0];
  const store = useAdminStore(selectedRestaurant?.id ?? "kays-turks");

  const tabs: { id: Tab; label: string; emoji: string; count: number }[] = [
    {
      id: "restaurants",
      label: "Restaurants",
      emoji: "🍽️",
      count: restaurantStore.restaurants.length,
    },
    {
      id: "products",
      label: "Produits",
      emoji: "📦",
      count: store.categories.reduce((acc, c) => acc + c.products.length, 0),
    },
    {
      id: "categories",
      label: "Catégories",
      emoji: "🗂️",
      count: store.categories.length,
    },
    {
      id: "flavors",
      label: "Saveurs",
      emoji: "🌶️",
      count: store.flavors.length,
    },
  ];

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      onLogout();
    } catch (error) {
      console.error("Impossible de fermer la session administrateur.", error);
    }
  };

  const handleReset = () => {
    store.resetAll();
    setShowResetConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top navbar */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 text-sm">
            🍴
          </div>
          <div>
            <h1 className="text-white font-bold text-sm leading-none">{BRAND_NAME}</h1>
            <p className="text-gray-500 text-xs">Panneau Admin</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Voir le site
          </a>
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-gray-400 hover:text-yellow-400 text-sm transition flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
          <button
            onClick={handleLogout}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Déconnexion
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-gray-900 border-b border-gray-800 px-6">
        <nav className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all ${
                activeTab === tab.id
                  ? "border-orange-500 text-orange-400"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <span>{tab.emoji}</span>
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id
                    ? "bg-orange-500/20 text-orange-400"
                    : "bg-gray-800 text-gray-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
        <div className="mb-6 flex flex-col gap-2 rounded-xl border border-gray-800 bg-gray-900 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="admin-restaurant" className="text-sm font-medium text-gray-300">
            Restaurant dont vous gérez le menu
          </label>
          <select
            id="admin-restaurant"
            value={selectedRestaurant?.id ?? ""}
            onChange={(event) => setSelectedRestaurantId(event.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
          >
            {restaurantStore.restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>
        {activeTab === "restaurants" && (
          <RestaurantsManager
            restaurants={restaurantStore.restaurants}
            onAdd={restaurantStore.addRestaurant}
            onUpdate={restaurantStore.updateRestaurant}
            onDelete={(id) => {
              restaurantStore.deleteRestaurant(id);
              if (selectedRestaurantId === id) {
                setSelectedRestaurantId("kays-turks");
              }
            }}
          />
        )}
        {activeTab === "products" && (
          <ProductsManager
            categories={store.categories}
            onAdd={store.addProduct}
            onUpdate={store.updateProduct}
            onDelete={store.deleteProduct}
          />
        )}
        {activeTab === "categories" && (
          <CategoriesManager
            categories={store.categories}
            onAdd={store.addCategory}
            onUpdate={store.updateCategory}
            onDelete={store.deleteCategory}
          />
        )}
        {activeTab === "flavors" && (
          <FlavorsManager
            flavors={store.flavors}
            onAdd={store.addFlavor}
            onUpdate={store.updateFlavor}
            onDelete={store.deleteFlavor}
          />
        )}
      </main>

      {/* Reset Confirm Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="text-center mb-5">
              <div className="text-4xl mb-3">⚠️</div>
              <h3 className="text-white font-bold text-lg">Réinitialiser les données ?</h3>
              <p className="text-gray-400 text-sm mt-2">
                Les catégories et produits de {selectedRestaurant?.name ?? "ce restaurant"} ainsi que les saveurs seront réinitialisés.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl text-sm font-medium transition"
              >
                Annuler
              </button>
              <button
                onClick={handleReset}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-bold transition"
              >
                Oui, réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
