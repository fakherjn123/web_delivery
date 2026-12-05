"use client";

import { useEffect, useMemo } from "react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { DeliveryCoordinates } from "@/lib/utils/whatsapp";

const ELL_JEM_CENTER: [number, number] = [35.2964, 10.7062];

function MapClickHandler({
  onChange,
}: {
  onChange: (location: DeliveryCoordinates) => void;
}) {
  useMapEvents({
    click(event) {
      onChange({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });
  return null;
}

function MapCenter({ location }: { location: DeliveryCoordinates | null }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.flyTo([location.latitude, location.longitude], Math.max(map.getZoom(), 15));
    } else {
      map.flyTo(ELL_JEM_CENTER, 13);
    }
  }, [location, map]);

  return null;
}

export function LocationPickerMap({
  location,
  onChange,
}: {
  location: DeliveryCoordinates | null;
  onChange: (location: DeliveryCoordinates) => void;
}) {
  const markerIcon = useMemo(
    () =>
      divIcon({
        className: "delivery-map-marker",
        html: '<span aria-hidden="true">📍</span>',
        iconSize: [36, 36],
        iconAnchor: [18, 32],
      }),
    [],
  );
  const center: [number, number] = location
    ? [location.latitude, location.longitude]
    : ELL_JEM_CENTER;

  return (
    <MapContainer
      center={center}
      zoom={location ? 15 : 13}
      scrollWheelZoom
      className="h-64 w-full rounded-xl"
      aria-label="خريطة اختيار موقع التوصيل"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onChange={onChange} />
      <MapCenter location={location} />
      {location && (
        <Marker
          position={[location.latitude, location.longitude]}
          icon={markerIcon}
        />
      )}
    </MapContainer>
  );
}
