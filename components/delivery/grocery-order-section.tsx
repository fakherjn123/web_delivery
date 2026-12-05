"use client";

import { useState } from "react";
import { ShoppingBasket, X } from "lucide-react";
import { toast } from "sonner";
import { DeliveryLocationPicker } from "@/components/delivery/location-picker";
import {
  DEFAULT_DELIVERY_ETA,
  DEFAULT_DELIVERY_FEE,
} from "@/lib/constants";
import type { DeliveryCoordinates } from "@/lib/utils/whatsapp";
import { generateGroceryWhatsAppMessage, openWhatsApp } from "@/lib/utils/whatsapp";
import { formatPrice } from "@/lib/utils/price";

interface Props {
  onOrderSent: (items: string, deliveryFee: number) => void;
}

export function GroceryOrderSection({ onOrderSent }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState<DeliveryCoordinates | null>(null);

  const sendOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = generateGroceryWhatsAppMessage(
      items,
      address,
      phone,
      location,
      DEFAULT_DELIVERY_FEE,
      DEFAULT_DELIVERY_ETA,
    );
    const openedWindow = openWhatsApp(message);

    if (!openedWindow) {
      toast.error("Impossible d’ouvrir WhatsApp. Autorisez les fenêtres pop-up puis réessayez.");
      return;
    }

    onOrderSent(items, DEFAULT_DELIVERY_FEE);
    toast.success("La liste de courses est prête dans WhatsApp.");
    setItems("");
    setAddress("");
    setPhone("");
    setLocation(null);
    setIsOpen(false);
  };

  return (
    <section className="mx-auto my-8 max-w-7xl px-4 sm:px-7">
      <div className="flex flex-col gap-4 rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="text-sm font-bold text-sky-700">خضر وغلال ومقاضي</p>
          <h2 className="mt-1 text-xl font-black text-slate-900">
            اطلب قائمتك عبر واتساب
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            التوصيل {formatPrice(DEFAULT_DELIVERY_FEE)} · حوالي {DEFAULT_DELIVERY_ETA} · الدفع نقداً عند الاستلام
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 font-bold text-white transition hover:bg-sky-700"
        >
          <ShoppingBasket size={19} />
          اطلب خضر وغلال
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setIsOpen(false)}
        >
          <form
            onSubmit={sendOrder}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[94vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900">طلب خضر وغلال</h3>
                <p className="mt-1 text-sm text-slate-500">
                  اكتب الأصناف والكميات التي تحتاجها.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق"
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <label className="block space-y-1">
              <span className="text-sm font-bold text-slate-700">قائمة المشتريات *</span>
              <textarea
                required
                rows={4}
                value={items}
                onChange={(event) => setItems(event.target.value)}
                placeholder="مثال: 1 كغ طماطم، 2 كغ بطاطا..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-sky-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-bold text-slate-700">العنوان *</span>
              <input
                required
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-sky-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-bold text-slate-700">رقم الهاتف *</span>
              <input
                required
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-sky-500"
              />
            </label>

            <DeliveryLocationPicker location={location} onChange={setLocation} />

            <p className="rounded-xl bg-sky-50 p-3 text-sm font-medium text-sky-800">
              التوصيل: {formatPrice(DEFAULT_DELIVERY_FEE)} · {DEFAULT_DELIVERY_ETA} · الدفع نقداً عند الاستلام
            </p>

            <button
              type="submit"
              className="w-full rounded-xl bg-sky-600 py-3 font-bold text-white hover:bg-sky-700"
            >
              إرسال القائمة عبر واتساب
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
