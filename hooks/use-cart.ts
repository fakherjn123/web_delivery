"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Product } from "../lib/data/products";
import type { CartItem, CheckoutForm } from "../lib/utils/whatsapp";
import {
  addItemToCart,
  updateItemQuantity,
  removeItemFromCart,
  calculateCartTotal,
  getCartItemCount,
  replaceItemInCart,
} from "../lib/utils/cart";
import {
  generateWhatsAppMessage,
  generateBuyNowMessage,
  openWhatsApp,
  type DeliveryCoordinates,
} from "../lib/utils/whatsapp";
import {
  CART_STORAGE_KEY,
  DEFAULT_DELIVERY_ETA,
} from "../lib/constants";
import type { Restaurant } from "../lib/data/restaurants";
import {
  readOrderHistory,
  writeOrderHistory,
  type OrderHistoryEntry,
} from "../lib/utils/order-history";
import { toast } from "sonner";

type PendingOrder = Omit<OrderHistoryEntry, "id" | "completedAt">;

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutForm>({
    address: "",
    phone: "",
    notes: "",
    coordinates: null,
  });
  const [hasPendingCheckout, setHasPendingCheckout] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [orderHistory, setOrderHistory] = useState<OrderHistoryEntry[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        // Ignore invalid JSON
      }
    }
  }, []);

  useEffect(() => {
    try {
      setOrderHistory(readOrderHistory());
    } catch (error) {
      console.error("Impossible de lire l’historique des commandes.", error);
      toast.error("Impossible de lire l’historique enregistré.");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const resetPendingCheckout = useCallback(() => {
    setHasPendingCheckout(false);
    setPendingOrder(null);
  }, []);

  const addToCart = useCallback((
    product: Product,
    quantity: number = 1,
    restaurant?: Restaurant,
  ): boolean => {
    if (
      restaurant &&
      cart.some((item) => item.restaurantId !== restaurant.id)
    ) {
      toast.error("Choisissez un seul restaurant par commande. Videz le panier avant de changer.");
      return false;
    }

    setCart((prev) =>
      addItemToCart(prev, product, quantity, restaurant && {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantPhone: restaurant.whatsappNumber,
      }),
    );
    resetPendingCheckout();
    return true;
  }, [cart, resetPendingCheckout]);

  const replaceCartItem = useCallback(
    (itemId: string, product: Product, quantity: number) => {
      setCart((prev) => replaceItemInCart(prev, itemId, product, quantity));
      resetPendingCheckout();
    },
    [resetPendingCheckout],
  );

  const updateQuantity = useCallback(
    (productId: string, newQuantity: number) => {
      setCart((prev) => updateItemQuantity(prev, productId, newQuantity));
      resetPendingCheckout();
    },
    [resetPendingCheckout],
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => removeItemFromCart(prev, productId));
    resetPendingCheckout();
  }, [resetPendingCheckout]);

  const clearCart = useCallback(() => {
    setCart([]);
    setHasPendingCheckout(false);
    setPendingOrder(null);
  }, []);

  const total = useMemo(() => calculateCartTotal(cart), [cart]);
  const itemCount = useMemo(() => getCartItemCount(cart), [cart]);

  const handleCheckout = useCallback((deliveryFee = 0, estimatedDelivery = DEFAULT_DELIVERY_ETA) => {
    if (cart.length === 0) {
      alert("Votre panier est vide.");
      return;
    }
    if (!checkoutForm.address.trim() || !checkoutForm.phone.trim()) {
      alert("Veuillez saisir votre adresse de livraison et votre numéro de téléphone.");
      return;
    }

    const orderTotal = total + deliveryFee;
    const message = generateWhatsAppMessage(
      cart,
      orderTotal,
      checkoutForm,
      deliveryFee,
      estimatedDelivery,
    );
    const openedWindow = openWhatsApp(message, cart[0].restaurantPhone);

    if (!openedWindow) {
      alert("Impossible d'ouvrir WhatsApp. Autorisez les fenêtres pop-up puis réessayez.");
      return;
    }

    setHasPendingCheckout(true);
    setPendingOrder({
      type: "restaurant",
      restaurantName: cart[0].restaurantName || "Souhayel Delivery",
      items: cart.map(({ id, name, price, quantity }) => ({
        id,
        name,
        price,
        quantity,
      })),
      deliveryFee,
      total: orderTotal,
      estimatedDelivery,
    });
  }, [cart, total, checkoutForm]);

  const confirmCheckoutSent = useCallback(() => {
    if (!pendingOrder) {
      toast.error("Aucune commande en attente à enregistrer.");
      return;
    }

    const order: OrderHistoryEntry = {
      ...pendingOrder,
      id: `order_${Date.now()}`,
      completedAt: new Date().toISOString(),
    };
    const updatedHistory = [order, ...orderHistory];
    try {
      writeOrderHistory(updatedHistory);
    } catch (error) {
      console.error("Impossible d’enregistrer la commande.", error);
      toast.error("Impossible d’enregistrer cette commande dans l’historique.");
      return;
    }

    setOrderHistory(updatedHistory);
    setCart([]);
    setCheckoutForm({ address: "", phone: "", notes: "", coordinates: null });
    setHasPendingCheckout(false);
    setPendingOrder(null);
  }, [orderHistory, pendingOrder]);

  const recordGroceryOrder = useCallback((groceryList: string, deliveryFee: number) => {
    const order: OrderHistoryEntry = {
      id: `order_${Date.now()}`,
      completedAt: new Date().toISOString(),
      type: "grocery",
      restaurantName: "Fruits et légumes",
      items: [{ id: `grocery_${Date.now()}`, name: "Liste de courses", price: 0, quantity: 1 }],
      deliveryFee,
      total: null,
      estimatedDelivery: DEFAULT_DELIVERY_ETA,
      groceryList,
    };
    const updatedHistory = [order, ...orderHistory];
    try {
      writeOrderHistory(updatedHistory);
    } catch (error) {
      console.error("Impossible d’enregistrer la commande de courses.", error);
      toast.error("La commande est partie sur WhatsApp, mais son historique n’a pas pu être enregistré.");
      return;
    }
    setOrderHistory(updatedHistory);
  }, [orderHistory]);

  const buyNow = useCallback((product: Product) => {
    const message = generateBuyNowMessage(product);
    openWhatsApp(message);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const updateCheckoutField = useCallback(
    (field: "address" | "phone" | "notes", value: string) => {
      setCheckoutForm((prev) => ({ ...prev, [field]: value }));
      resetPendingCheckout();
    },
    [resetPendingCheckout],
  );

  const updateDeliveryCoordinates = useCallback((coordinates: DeliveryCoordinates | null) => {
    setCheckoutForm((prev) => ({ ...prev, coordinates }));
    resetPendingCheckout();
  }, [resetPendingCheckout]);

  return {
    cart,
    isCartOpen,
    checkoutForm,
    orderHistory,
    total,
    itemCount,
    hasPendingCheckout,
    addToCart,
    replaceCartItem,
    updateQuantity,
    removeFromCart,
    clearCart,
    handleCheckout,
    confirmCheckoutSent,
    buyNow,
    openCart,
    closeCart,
    updateCheckoutField,
    updateDeliveryCoordinates,
    recordGroceryOrder,
  };
}
