export const BRAND_NAME = "Souhayl Delivery";
export const WHATSAPP_NUMBER = "21629015948";
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const INSTAGRAM_URL = "https://instagram.com/yourhandle";
export const PHONE_DISPLAY = "+216 29 015 948";
export const LOCATION = "Jem, Mahdia, Tunisie";
export const CART_STORAGE_KEY = "fastfood_cart";
export const ADMIN_PRODUCTS_KEY = "admin_products";
export const ADMIN_CATEGORIES_KEY = "admin_categories";
export const ADMIN_FLAVORS_KEY = "admin_flavors";
export const ADMIN_RESTAURANTS_KEY = "admin_restaurants";
export const ORDER_HISTORY_KEY = "souhayel_order_history";
export const DEFAULT_DELIVERY_FEE = 4;
export const DEFAULT_DELIVERY_ETA = "22 دقيقة";

export const SITE_URL =
  typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:3000";

export const PAYMENT_ACCOUNT = {
  accountName: process.env.NEXT_PUBLIC_PAYMENT_ACCOUNT_NAME ?? "",
  bankName: process.env.NEXT_PUBLIC_PAYMENT_BANK_NAME ?? "",
  accountNumber: process.env.NEXT_PUBLIC_PAYMENT_ACCOUNT_NUMBER ?? "",
};

export const PAYMENT_INSTRUCTIONS =
  "Please pay the exact amount to the account above and return to this page to confirm.";
