"use client";

import { useState, useRef } from "react";
import type { Category, Product } from "@/lib/data/products";

interface Props {
  categories: Category[];
  onAdd: (categoryId: string, product: Product) => void;
  onUpdate: (categoryId: string, productId: string, data: Partial<Product>) => void;
  onDelete: (categoryId: string, productId: string) => void;
}

const EMPTY_PRODUCT: Omit<Product, "id"> = {
  name: "",
  description: "",
  price: 0,
  imageUrl: "",
  tags: [],
};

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
    <div className="space-y-2">
      <label className="block text-xs font-medium text-gray-400">Image du produit</label>
      <div
        onClick={() => ref.current?.click()}
        className="relative cursor-pointer border-2 border-dashed border-gray-700 hover:border-orange-500 rounded-xl overflow-hidden transition-colors group"
        style={{ minHeight: "120px" }}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="preview" className="w-full h-32 object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500 group-hover:text-orange-400 transition-colors">
            <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm">Cliquez pour uploader une image</span>
          </div>
        )}
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-xs text-red-400 hover:text-red-300 transition"
        >
          Supprimer l&apos;image
        </button>
      )}
    </div>
  );
}

function ProductForm({
  initial,
  categoryId,
  categories,
  onSave,
  onCancel,
}: {
  initial?: Product;
  categoryId?: string;
  categories: Category[];
  onSave: (catId: string, product: Product) => void;
  onCancel: () => void;
}) {
  const [catId, setCatId] = useState(categoryId ?? categories[0]?.id ?? "");
  const [form, setForm] = useState<Omit<Product, "id">>({
    ...EMPTY_PRODUCT,
    ...(initial ? { ...initial } : {}),
  });

  const set = (key: keyof typeof form, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catId) return;
    const id = initial?.id ?? `prod_${Date.now()}`;
    onSave(catId, { ...form, id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Category selector (only for new products) */}
      {!initial && (
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Catégorie *</label>
          <select
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-400 mb-1">Nom du produit *</label>
          <input
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="ex: Burger Spécial"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-400 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Description du produit..."
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 resize-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Prix (DT) *</label>
          <input
            required
            type="number"
            min="0"
            step="0.001"
            value={form.price}
            onChange={(e) => set("price", parseFloat(e.target.value) || 0)}
            placeholder="0.000"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Tags (séparés par virgule)</label>
          <input
            value={form.tags.join(", ")}
            onChange={(e) =>
              set(
                "tags",
                e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
              )
            }
            placeholder="ex: Wings, Popular"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Calories (optionnel)</label>
          <input
            value={form.calories ?? ""}
            onChange={(e) => set("calories", e.target.value)}
            placeholder="ex: 420 kcal"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Nombre de wings (optionnel)</label>
          <input
            type="number"
            min="0"
            value={form.wingsCount ?? ""}
            onChange={(e) =>
              set("wingsCount", e.target.value ? parseInt(e.target.value) : undefined)
            }
            placeholder="ex: 6"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Image upload */}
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

export function ProductsManager({ categories, onAdd, onUpdate, onDelete }: Props) {
  const [selectedCat, setSelectedCat] = useState(categories[0]?.id ?? "");
  const [showAdd, setShowAdd] = useState(false);
  const [editingProduct, setEditingProduct] = useState<{ catId: string; product: Product } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const currentCategory = categories.find((c) => c.id === selectedCat);

  const handleAdd = (catId: string, product: Product) => {
    onAdd(catId, product);
    setShowAdd(false);
  };

  const handleUpdate = (catId: string, product: Product) => {
    onUpdate(catId, product.id, product);
    setEditingProduct(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-xl font-bold">Gestion des Produits</h2>
        <button
          onClick={() => setShowAdd(true)}
          disabled={categories.length === 0}
          className="bg-orange-500 hover:bg-orange-600 disabled:hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold px-4 py-2 rounded-xl transition flex items-center gap-2"
        >
          <span>+</span> Nouveau produit
        </button>
      </div>

      {/* Category filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition ${
              selectedCat === cat.id
                ? "bg-orange-500 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            <span>{cat.emoji}</span>
            {cat.name}
            <span className="text-xs opacity-75">({cat.products.length})</span>
          </button>
        ))}
      </div>

      {/* Add form modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Ajouter un produit</h3>
            <ProductForm
              categories={categories}
              onSave={handleAdd}
              onCancel={() => setShowAdd(false)}
            />
          </div>
        </div>
      )}

      {/* Edit form modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Modifier le produit</h3>
            <ProductForm
              initial={editingProduct.product}
              categoryId={editingProduct.catId}
              categories={categories}
              onSave={(catId, product) => handleUpdate(catId, product)}
              onCancel={() => setEditingProduct(null)}
            />
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="text-3xl mb-3">🗑️</div>
            <h3 className="text-white font-bold mb-2">Supprimer ce produit ?</h3>
            <p className="text-gray-400 text-sm mb-5">Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (deletingId && selectedCat) {
                    onDelete(selectedCat, deletingId);
                  }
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

      {/* Products grid */}
      {!currentCategory || currentCategory.products.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <div className="text-5xl mb-3">📭</div>
          <p>Aucun produit dans cette catégorie</p>
          {categories.length > 0 ? (
            <button
              onClick={() => setShowAdd(true)}
              className="mt-3 text-orange-400 hover:text-orange-300 text-sm transition"
            >
              + Ajouter le premier produit
            </button>
          ) : (
            <p className="mt-3 text-sm text-gray-500">
              Créez d’abord une catégorie dans l’onglet Catégories.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentCategory.products.map((product) => (
            <div
              key={product.id}
              className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition group"
            >
              {/* Product image */}
              <div className="relative h-36 bg-gray-800 overflow-hidden">
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-600">
                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Product info */}
              <div className="p-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="text-white font-semibold text-sm leading-tight">{product.name}</h3>
                  <span className="text-orange-400 font-bold text-sm whitespace-nowrap">
                    {product.price.toLocaleString()} DT
                  </span>
                </div>
                {product.description && (
                  <p className="text-gray-500 text-xs line-clamp-2 mb-2">{product.description}</p>
                )}
                {product.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap mb-2">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() =>
                      setEditingProduct({ catId: selectedCat, product })
                    }
                    className="flex-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 py-1.5 rounded-lg transition"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => setDeletingId(product.id)}
                    className="flex-1 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded-lg transition"
                  >
                    🗑️ Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
