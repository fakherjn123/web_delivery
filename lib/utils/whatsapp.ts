import {
  type Product,
  type ProductCustomization,
  productCategories,
} from "../data/products";

import {
  BRAND_NAME,
  DEFAULT_DELIVERY_ETA,
  WHATSAPP_BASE_URL,
} from "../constants";
import { formatPrice } from "./price";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  description?: string;
  baseProductId?: string;
  customization?: ProductCustomization;
  restaurantId?: string;
  restaurantName?: string;
  restaurantPhone?: string;
};

export interface CheckoutForm {
  address: string;
  phone: string;
  notes: string;
  coordinates: DeliveryCoordinates | null;
}

export interface DeliveryCoordinates {
  latitude: number;
  longitude: number;
}

export function generateWhatsAppMessage(
  cart: CartItem[],
  total: number,
  form: CheckoutForm,
  deliveryFee = 0,
  estimatedDelivery = DEFAULT_DELIVERY_ETA,
): string {
  const lines: string[] = [];
  const restaurantName = cart[0]?.restaurantName || BRAND_NAME;

  lines.push(`Bonjour ${restaurantName} !`);
  lines.push("");
  lines.push("Ma commande :");

  const findByName = (name: string): Product | undefined => {
    for (const category of productCategories) {
      for (const product of category.products) {
        if (product.name === name.trim()) return product;
      }
    }
    return undefined;
  };

  cart.forEach((item) => {
    lines.push(`- ${item.name}`);
    lines.push(`  Quantité : ${item.quantity}`);

    if (item.description) {
      const parts = item.description.split(" | ");

      parts.forEach((part) => {
        const section = part.trim();

        if (section.startsWith("Dip:")) {
          lines.push(`  Sauce offerte : ${section.replace(/^Dip:\s*/i, "")}`);
          return;
        }

        if (section.startsWith("Extra Dips:")) {
          const list = section.replace(/^Extra Dips:\s*/i, "").split(",");
          lines.push("  Sauces supplémentaires :");

          list.forEach((name) => {
            const product = findByName(name);
            const price = product ? ` (${formatPrice(product.price)})` : "";
            lines.push(`    - ${name.trim()}${price}`);
          });
          return;
        }

        if (section.startsWith("Drinks:")) {
          const list = section.replace(/^Drinks:\s*/i, "").split(",");
          lines.push("  Boissons :");

          list.forEach((entry) => {
            const match = entry.trim().match(/(.+?) x(\d+)$/);

            if (match) {
              const name = match[1].trim();
              const quantity = parseInt(match[2], 10) || 1;
              const product = findByName(name);
              const price = product ? product.price * quantity : 0;
              lines.push(
                `    - ${name} x${quantity} - ${formatPrice(price)}`,
              );
              return;
            }

            const name = entry.trim();
            const product = findByName(name);
            const price = product ? product.price : 0;
            lines.push(`    - ${name} - ${formatPrice(price)}`);
          });
          return;
        }

        lines.push(`  ${section}`);
      });
    }

    lines.push(`  Sous-total : ${formatPrice(item.price * item.quantity)}`);
    lines.push("");
  });

  if (deliveryFee > 0) {
    lines.push(`Frais de livraison : ${formatPrice(deliveryFee)}`);
  }
  lines.push(`*Total : ${formatPrice(total)}*`);
  lines.push(`Délai estimé : ${estimatedDelivery}`);
  lines.push("Paiement : espèces à la livraison");
  lines.push("");

  if (form.address) {
    lines.push("Adresse de livraison :");
    lines.push(form.address);
    lines.push("");
  }

  if (form.phone) {
    lines.push("Téléphone :");
    lines.push(form.phone);
    lines.push("");
  }

  if (form.coordinates) {
    const { latitude, longitude } = form.coordinates;
    lines.push("Point de livraison sur la carte :");
    lines.push(
      `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`,
    );
    lines.push("");
  }

  if (form.notes) {
    lines.push("Notes :");
    lines.push(form.notes);
    lines.push("");
  }

  lines.push("Merci de confirmer les modalités de paiement et de livraison.");

  return encodeURIComponent(lines.join("\n"));
}

export function generateGroceryWhatsAppMessage(
  items: string,
  address: string,
  phone: string,
  coordinates: DeliveryCoordinates | null,
  deliveryFee: number,
  estimatedDelivery = DEFAULT_DELIVERY_ETA,
): string {
  const lines = [
    `Bonjour ${BRAND_NAME} !`,
    "",
    "Je souhaite commander des fruits et légumes :",
    items.trim(),
    "",
    `Frais de livraison : ${formatPrice(deliveryFee)}`,
    `Délai estimé : ${estimatedDelivery}`,
    "Paiement : espèces à la livraison",
    "",
    `Adresse : ${address.trim()}`,
    `Téléphone : ${phone.trim()}`,
  ];

  if (coordinates) {
    const { latitude, longitude } = coordinates;
    lines.push(
      `Point sur la carte : https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`,
    );
  }

  return encodeURIComponent(lines.join("\n"));
}

export function generateBuyNowMessage(product: Product): string {
  let message =
    `Bonjour ${BRAND_NAME} !\n\n` +
    `*Ma commande :*\n- ${product.name} x1 - ${formatPrice(product.price)}\n\n` +
    `*Total : ${formatPrice(product.price)}*\n\n`;

  message += "Merci de confirmer les modalités de paiement et de livraison.";
  return encodeURIComponent(message);
}

export function openWhatsApp(message: string, phone?: string) {
  const destination = phone
    ? `https://wa.me/${phone.replace(/\D/g, "")}`
    : WHATSAPP_BASE_URL;
  return window.open(`${destination}?text=${message}`, "_blank");
}
