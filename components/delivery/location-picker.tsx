"use client";

import dynamic from "next/dynamic";
import type { DeliveryCoordinates } from "@/lib/utils/whatsapp";

const LocationMap = dynamic(
  () => import("./location-picker-map").then((module) => module.LocationPickerMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-64 place-items-center rounded-xl bg-sky-50 text-sm text-slate-500">
        جاري تحميل الخريطة...
      </div>
    ),
  },
);

interface Props {
  location: DeliveryCoordinates | null;
  onChange: (location: DeliveryCoordinates | null) => void;
}

export function DeliveryLocationPicker({ location, onChange }: Props) {
  const locateMe = () => {
    if (!navigator.geolocation) {
      window.alert("المتصفح لا يدعم تحديد الموقع.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        onChange({
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      (error) => {
        console.error("Impossible de récupérer la position de livraison.", error);
        window.alert("تعذر تحديد موقعك. تحقق من صلاحية الوصول للموقع وحاول مجدداً.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-700">حدد موقع التوصيل على الخريطة</p>
        <button
          type="button"
          onClick={locateMe}
          className="shrink-0 rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700 hover:bg-sky-100"
        >
          موقعي الحالي
        </button>
      </div>
      <LocationMap location={location} onChange={onChange} />
      {location ? (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-emerald-700">
            تم تحديد الموقع: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
          </p>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-bold text-rose-600 hover:text-rose-700"
          >
            إزالة الموقع
          </button>
        </div>
      ) : (
        <p className="text-xs text-slate-500">انقر على الخريطة لاختيار نقطة التسليم.</p>
      )}
      <p className="text-[11px] text-slate-400">
        الخريطة من OpenStreetMap وقد يتلقى مزودها طلبات المنطقة المعروضة. إحداثيات موقعك الدقيقة تُضاف إلى رسالة واتساب عند إرسال الطلب.
      </p>
    </div>
  );
}
