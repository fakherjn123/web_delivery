import { WHATSAPP_NUMBER } from "../constants";
import { productCategories, type Category } from "./products";
import mockRestaurants from "./mock-restaurants.json";

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  location: string;
  imageUrl: string;
  whatsappNumber: string;
  categories: Category[];
  adminManagedMenu?: boolean;
  hours?: string;
  open?: boolean;
  off?: string;
  rating?: string;
  delivery?: number;
  eta?: string;
}

export const defaultRestaurants: Restaurant[] = mockRestaurants.map((restaurant, index) => ({
  id: index === 0 ? "kays-turks" : restaurant.id,
  name: restaurant.name,
  description: `${restaurant.cuisine} في مدينة الجم.`,
  cuisine: restaurant.cuisine,
  location: "مدينة الجم، تونس",
  imageUrl: restaurant.image,
  whatsappNumber: WHATSAPP_NUMBER,
  categories: index === 0 || index === 3 ? productCategories : index === 4 ? productCategories.slice(2) : productCategories.slice(1),
  adminManagedMenu: true,
  hours: restaurant.hours,
  open: restaurant.open,
  off: restaurant.off,
  rating: restaurant.rating,
  delivery: restaurant.delivery,
  eta: restaurant.eta,
}));

export const restaurants = defaultRestaurants;

const tunisianDays: Record<string, string[]> = {
  sun: ["sunday", "dimanche", "الأحد"],
  mon: ["monday", "lundi", "الاثنين", "الإثنين"],
  tue: ["tuesday", "mardi", "الثلاثاء"],
  wed: ["wednesday", "mercredi", "الأربعاء"],
  thu: ["thursday", "jeudi", "الخميس"],
  fri: ["friday", "vendredi", "الجمعة"],
  sat: ["saturday", "samedi", "السبت"],
};

const weekdayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function isRestaurantOpenNow(restaurant: Restaurant, now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  const day = part("weekday").toLowerCase();
  const currentMinutes = Number(part("hour")) * 60 + Number(part("minute"));
  const closedDay = (restaurant.off ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const isOffDay = (weekday: string) =>
    tunisianDays[weekday]?.some((name) =>
      closedDay.includes(
        name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
      ),
    ) ?? false;

  const hours = restaurant.hours?.match(
    /(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/,
  );
  if (!hours) return !isOffDay(day) && (restaurant.open ?? true);

  const openingMinutes = Number(hours[1]) * 60 + Number(hours[2]);
  const closingMinutes = Number(hours[3]) * 60 + Number(hours[4]);
  if (openingMinutes <= closingMinutes) {
    return (
      !isOffDay(day) &&
      currentMinutes >= openingMinutes &&
      currentMinutes < closingMinutes
    );
  }

  if (currentMinutes >= openingMinutes) return !isOffDay(day);
  if (currentMinutes < closingMinutes) {
    const previousDay = weekdayKeys[
      (weekdayKeys.indexOf(day) + weekdayKeys.length - 1) % weekdayKeys.length
    ];
    return !isOffDay(previousDay);
  }
  return false;
}
