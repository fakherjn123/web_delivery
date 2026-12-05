"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Restaurant } from "@/lib/data/restaurants";
import { DEFAULT_DELIVERY_ETA, DEFAULT_DELIVERY_FEE } from "@/lib/constants";

interface Props {
  restaurants: Restaurant[];
  onAdd: (restaurant: Restaurant) => void;
  onUpdate: (id: string, data: Partial<Restaurant>) => void;
  onDelete: (id: string) => void;
}

type RestaurantFormData = Required<Pick<
  Restaurant,
  | "name"
  | "description"
  | "cuisine"
  | "location"
  | "imageUrl"
  | "whatsappNumber"
  | "hours"
  | "off"
  | "delivery"
  | "eta"
>>;

const EMPTY_FORM: RestaurantFormData = {
  name: "",
  description: "",
  cuisine: "",
  location: "",
  imageUrl: "",
  whatsappNumber: "",
  hours: "10:00 – 01:00",
  off: "الجمعة",
  delivery: DEFAULT_DELIVERY_FEE,
  eta: DEFAULT_DELIVERY_ETA,
};

function isValidHoursRange(value: string): boolean {
  const match = value.match(
    /^\s*(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})\s*$/,
  );
  if (!match) return false;
  const [openingHour, openingMinute, closingHour, closingMinute] = match
    .slice(1)
    .map(Number);
  return (
    openingHour < 24 &&
    closingHour < 24 &&
    openingMinute < 60 &&
    closingMinute < 60
  );
}

function RestaurantForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Restaurant;
  onSave: (form: RestaurantFormData) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<RestaurantFormData>(
    initial
      ? {
          name: initial.name,
          description: initial.description,
          cuisine: initial.cuisine,
          location: initial.location,
          imageUrl: initial.imageUrl,
          whatsappNumber: initial.whatsappNumber,
          hours: initial.hours ?? EMPTY_FORM.hours,
          off: initial.off ?? EMPTY_FORM.off,
          delivery: initial.delivery ?? EMPTY_FORM.delivery,
          eta: initial.eta ?? EMPTY_FORM.eta,
        }
      : EMPTY_FORM,
  );

  const set = <Key extends keyof RestaurantFormData>(
    key: Key,
    value: RestaurantFormData[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const whatsappNumber = form.whatsappNumber.replace(/\D/g, "");
    if (whatsappNumber.length < 8 || whatsappNumber.length > 15) {
      toast.error("Saisissez un numéro WhatsApp international valide, sans le signe +.");
      return;
    }
    if (!isValidHoursRange(form.hours)) {
      toast.error("Saisissez les horaires au format HH:MM – HH:MM.");
      return;
    }
    if (!Number.isFinite(form.delivery) || form.delivery < 0) {
      toast.error("Les frais de livraison doivent être un nombre positif ou nul.");
      return;
    }
    if (!form.eta.trim() || !form.off.trim()) {
      toast.error("Saisissez le délai estimé et le jour de fermeture.");
      return;
    }

    const imageUrl = form.imageUrl.trim();
    if (imageUrl && !imageUrl.startsWith("/")) {
      try {
        const parsedUrl = new URL(imageUrl);
        if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
          throw new Error("Le lien de l'image doit utiliser HTTP ou HTTPS.");
        }
      } catch {
        toast.error("Saisissez une URL d'image valide ou un chemin local commençant par /.");
        return;
      }
    }

    onSave({
      ...form,
      imageUrl,
      whatsappNumber,
      hours: form.hours.trim(),
      off: form.off.trim(),
      eta: form.eta.trim(),
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-700 bg-gray-800 px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-400">
          Nom du restaurant *
        </label>
        <input
          required
          maxLength={70}
          value={form.name}
          onChange={(event) => set("name", event.target.value)}
          placeholder="Ex. Chez Sami"
          className={inputClass}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Type de cuisine *
          </label>
          <input
            required
            value={form.cuisine}
            onChange={(event) => set("cuisine", event.target.value)}
            placeholder="Ex. Cuisine tunisienne"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Ville / adresse *
          </label>
          <input
            required
            value={form.location}
            onChange={(event) => set("location", event.target.value)}
            placeholder="Ex. Mahdia"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-400">
          Description *
        </label>
        <textarea
          required
          value={form.description}
          onChange={(event) => set("description", event.target.value)}
          placeholder="Présentez le restaurant en quelques mots."
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-400">
          Numéro WhatsApp international *
        </label>
        <input
          required
          type="tel"
          value={form.whatsappNumber}
          onChange={(event) => set("whatsappNumber", event.target.value)}
          placeholder="Ex. 21629015948 (sans +)"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-gray-500">
          Le numéro doit inclure l&apos;indicatif du pays et ne pas contenir le signe +.
        </p>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-400">
          Adresse de l&apos;image (facultatif)
        </label>
        <input
          type="text"
          value={form.imageUrl}
          onChange={(event) => set("imageUrl", event.target.value)}
          placeholder="https://... ou /images/restaurant.jpg"
          className={inputClass}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Horaires (HH:MM – HH:MM) *
          </label>
          <input
            required
            value={form.hours}
            onChange={(event) => set("hours", event.target.value)}
            placeholder="10:00 – 01:00"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Jour de fermeture *
          </label>
          <input
            required
            value={form.off}
            onChange={(event) => set("off", event.target.value)}
            placeholder="الجمعة"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Frais de livraison (DT) *
          </label>
          <input
            required
            type="number"
            min="0"
            step="0.1"
            value={form.delivery}
            onChange={(event) => set("delivery", Number(event.target.value))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Délai estimé *
          </label>
          <input
            required
            value={form.eta}
            onChange={(event) => set("eta", event.target.value)}
            placeholder="22 دقيقة"
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl bg-gray-800 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-gray-700"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
        >
          {initial ? "Enregistrer" : "Ajouter le restaurant"}
        </button>
      </div>
    </form>
  );
}

function makeRestaurantId(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "restaurant"}-${Date.now().toString(36)}`;
}

export function RestaurantsManager({
  restaurants,
  onAdd,
  onUpdate,
  onDelete,
}: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Restaurant | null>(null);
  const [deleting, setDeleting] = useState<Restaurant | null>(null);

  const handleAdd = (form: RestaurantFormData) => {
    try {
      onAdd({
        ...form,
        id: makeRestaurantId(form.name),
        categories: [],
        adminManagedMenu: true,
      });
      setShowAdd(false);
      toast.success("Restaurant ajouté. Sélectionnez-le pour créer sa carte.");
    } catch (error) {
      console.error("Impossible d'ajouter le restaurant.", error);
      toast.error("Impossible d'enregistrer le restaurant. Vérifiez l'espace disponible.");
    }
  };

  const handleUpdate = (form: RestaurantFormData) => {
    if (!editing) return;
    try {
      onUpdate(editing.id, form);
      setEditing(null);
      toast.success("Restaurant mis à jour.");
    } catch (error) {
      console.error("Impossible de modifier le restaurant.", error);
      toast.error("Impossible d'enregistrer les modifications.");
    }
  };

  const handleDelete = () => {
    if (!deleting) return;
    try {
      onDelete(deleting.id);
      toast.success("Restaurant supprimé.");
      setDeleting(null);
    } catch (error) {
      console.error("Impossible de supprimer le restaurant.", error);
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer le restaurant.");
    }
  };

  const modal = (
    title: string,
    content: React.ReactNode,
    onClose: () => void,
  ) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
        <h3 className="mb-5 text-lg font-bold text-white">{title}</h3>
        {content}
        <button type="button" onClick={onClose} className="sr-only">
          Fermer
        </button>
      </div>
    </div>
  );

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Gestion des restaurants</h2>
          <p className="mt-1 text-sm text-gray-400">
            Ajoutez vos établissements et configurez leurs menus dans les onglets Produits et Catégories.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
        >
          + Ajouter un restaurant
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {restaurants.map((restaurant) => (
          <article
            key={restaurant.id}
            className="flex gap-4 rounded-2xl border border-gray-800 bg-gray-900 p-4"
          >
            {restaurant.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={restaurant.imageUrl}
                alt=""
                className="h-24 w-24 shrink-0 rounded-xl bg-gray-800 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-gray-800 text-3xl">
                🍽️
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold text-white">{restaurant.name}</h3>
              <p className="mt-1 text-xs text-gray-400">
                {restaurant.cuisine} · {restaurant.location}
              </p>
              <p className="mt-1 text-xs text-gray-500">WhatsApp : {restaurant.whatsappNumber}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setEditing(restaurant)}
                  className="rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-200 hover:bg-gray-700"
                >
                  Modifier
                </button>
                {restaurant.id !== "kays-turks" && (
                  <button
                    onClick={() => setDeleting(restaurant)}
                    className="rounded-lg bg-red-950/60 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-900"
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {showAdd &&
        modal(
          "Ajouter un restaurant",
          <RestaurantForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />,
          () => setShowAdd(false),
        )}
      {editing &&
        modal(
          "Modifier le restaurant",
          <RestaurantForm
            initial={editing}
            onSave={handleUpdate}
            onCancel={() => setEditing(null)}
          />,
          () => setEditing(null),
        )}
      {deleting &&
        modal(
          "Supprimer le restaurant ?",
          <div>
            <p className="mb-5 text-sm text-gray-300">
              « {deleting.name} » et sa carte ne seront plus affichés sur le site.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleting(null)}
                className="flex-1 rounded-xl bg-gray-800 py-2.5 text-sm text-gray-300 hover:bg-gray-700"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>,
          () => setDeleting(null),
        )}
    </section>
  );
}
