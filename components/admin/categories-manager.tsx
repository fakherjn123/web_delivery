"use client";

import { useState, useRef } from "react";
import type { Category } from "@/lib/data/products";

interface Props {
  categories: Category[];
  onAdd: (cat: Category) => void;
  onUpdate: (id: string, data: Partial<Category>) => void;
  onDelete: (id: string) => void;
}

function ImageUploader({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1">Image de la catégorie</label>
      <div
        onClick={() => ref.current?.click()}
        className="relative cursor-pointer border-2 border-dashed border-gray-700 hover:border-orange-500 rounded-xl overflow-hidden transition-colors group"
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="preview" className="w-full h-28 object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center h-28 text-gray-500 group-hover:text-orange-400 transition-colors">
            <svg className="w-7 h-7 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Cliquer pour uploader</span>
          </div>
        )}
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      {value && (
        <button type="button" onClick={() => onChange("")} className="text-xs text-red-400 hover:text-red-300 transition mt-1">
          Supprimer l&apos;image
        </button>
      )}
    </div>
  );
}

function CategoryForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Category;
  onSave: (cat: Category) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    id: initial?.id ?? "",
    name: initial?.name ?? "",
    emoji: initial?.emoji ?? "🍽️",
    description: initial?.description ?? "",
    imageUrl: initial?.imageUrl ?? "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = (initial?.id ?? form.id) || `cat_${Date.now()}`;
    onSave({
      ...form,
      id,
      products: initial?.products ?? [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Emoji *</label>
          <input
            required
            value={form.emoji}
            onChange={(e) => set("emoji", e.target.value)}
            placeholder="🍔"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 text-center text-2xl"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">ID (identifiant, facultatif)</label>
          <input
            value={form.id}
            onChange={(e) => set("id", e.target.value.toLowerCase().replace(/\s/g, "-"))}
            placeholder="ex: sandwichs"
            disabled={!!initial}
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 disabled:opacity-50"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-400 mb-1">Nom de la catégorie *</label>
          <input
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="ex: SANDWICHS"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Description de la catégorie..."
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 resize-none"
          />
        </div>
      </div>

      <ImageUploader value={form.imageUrl} onChange={(v) => set("imageUrl", v)} />

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl text-sm font-medium transition"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-xl text-sm font-bold transition"
        >
          {initial ? "Enregistrer" : "Ajouter"}
        </button>
      </div>
    </form>
  );
}

export function CategoriesManager({ categories, onAdd, onUpdate, onDelete }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAdd = (cat: Category) => {
    onAdd(cat);
    setShowAdd(false);
  };

  const handleUpdate = (cat: Category) => {
    onUpdate(cat.id, cat);
    setEditingCat(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-xl font-bold">Gestion des Catégories</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition flex items-center gap-2"
        >
          <span>+</span> Nouvelle catégorie
        </button>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Ajouter une catégorie</h3>
            <CategoryForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingCat && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Modifier la catégorie</h3>
            <CategoryForm
              initial={editingCat}
              onSave={handleUpdate}
              onCancel={() => setEditingCat(null)}
            />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="text-3xl mb-3">⚠️</div>
            <h3 className="text-white font-bold mb-2">Supprimer cette catégorie ?</h3>
            <p className="text-gray-400 text-sm mb-5">
              Tous les produits de cette catégorie seront également supprimés.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  onDelete(deletingId);
                  setDeletingId(null);
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-bold transition"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Categories list */}
      <div className="space-y-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:border-gray-700 transition"
          >
            {/* Image or emoji */}
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
              {cat.imageUrl && !cat.imageUrl.startsWith("data:") ? (
                // For external URLs use img tag - local paths won't load in admin
                <div className="flex items-center justify-center w-full h-full text-3xl">
                  {cat.emoji}
                </div>
              ) : cat.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center w-full h-full text-3xl">
                  {cat.emoji}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-lg">{cat.emoji}</span>
                <h3 className="text-white font-semibold text-sm">{cat.name}</h3>
              </div>
              <p className="text-gray-500 text-xs line-clamp-1">{cat.description}</p>
              <p className="text-gray-600 text-xs mt-0.5">{cat.products.length} produit(s)</p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => setEditingCat(cat)}
                className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition"
              >
                ✏️ Modifier
              </button>
              <button
                onClick={() => setDeletingId(cat.id)}
                className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg transition"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
