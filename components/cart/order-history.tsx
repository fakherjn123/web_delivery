"use client";

import { useState } from "react";
import { Clock3, X } from "lucide-react";
import type { OrderHistoryEntry } from "@/lib/utils/order-history";
import { formatPrice } from "@/lib/utils/price";

export function OrderHistory({ orders }: { orders: OrderHistoryEntry[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="mx-auto flex max-w-7xl justify-start px-4 pt-3 sm:px-7">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-sky-700 shadow-sm hover:bg-sky-50"
        >
          <Clock3 size={16} />
          طلباتي السابقة ({orders.length})
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-history-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <header className="mb-5 flex items-center justify-between">
              <div>
                <h2 id="order-history-title" className="text-xl font-black text-slate-900">
                  طلباتي السابقة
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  محفوظة على هذا الجهاز فقط.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fermer l’historique"
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>

            {orders.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-8 text-center text-slate-500">
                لا توجد طلبات محفوظة بعد.
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-slate-100 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900">{order.restaurantName}</h3>
                        <p className="text-xs text-slate-500">
                          {Number.isNaN(Date.parse(order.completedAt))
                            ? order.completedAt
                            : new Intl.DateTimeFormat("ar-TN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }).format(new Date(order.completedAt))}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {order.type === "grocery" ? "فُتح واتساب للطلب" : "أُرسلت عبر واتساب"}
                      </span>
                    </div>
                    {order.type === "grocery" ? (
                      <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
                        {order.groceryList}
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-1 text-sm text-slate-700">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            {item.quantity} × {item.name} —{" "}
                            {formatPrice(item.price * item.quantity)}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
                      <span className="text-slate-500">
                        التوصيل {formatPrice(order.deliveryFee)} · {order.estimatedDelivery}
                      </span>
                      <strong className="text-sky-700">
                        {order.total === null ? "السعر النهائي بعد التأكيد" : formatPrice(order.total)}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
