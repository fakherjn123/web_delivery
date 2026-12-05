"use client";

import { useState } from "react";
import type { Flavor } from "@/lib/data/flavors";

interface Props {
  flavors: Flavor[];
  onAdd: (flavor: Flavor) => void;
  onUpdate: (id: string, data: Partial<Flavor>) => void;
  onDelete: (id: string) => void;
}

const EMOJIS = ["🌶️", "🧄", "🍯", "🌪️", "⭐", "🔥", "🍋", "🧅", "🫚", "🌿", "🍃", "💥", "🍫", "🧂", "🥜"];

function FlavorForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Flavor;
  onSave: (flavor: Flavor) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    id: initial?.id ?? "",
    name: initial?.name ?? "",
    emoji: initial?.emoji ?? "🌶️",
    description: initial?.description ?? "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = (initial?.id ?? form.id) || `flavor_${Date.now()}`;
    onSave({ ...form, id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Emoji picker */}
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-2">Emoji</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => set("emoji", e)}
              className={`text-xl p-2 rounded-lg transition ${
                form.emoji === e
                  ? "bg-orange-500/30 ring-2 ring-orange-500"
                  : "bg-gray-800 hover:bg-gray-700"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
        <input
          value={form.emoji}
          onChange={(e) => set("emoji", e.target.value)}
          placeholder="Ou écrivez un emoji personnalisé"
          className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Nom de la saveur *</label>
        <input
          required
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="ex: Harissa Tunisienne"
          className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
        />
      </div>

      {!initial && (
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">ID (identifiant, facultatif)</label>
          <input
            value={form.id}
            onChange={(e) => set("id", e.target.value.toLowerCase().replace(/\s/g, "-"))}
            placeholder="ex: harissa-tunisienne"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Description *</label>
        <textarea
          required
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Décrivez la saveur en quelques mots..."
          rows={3}
          className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 resize-none"
        />
      </div>

      {/* Preview */}
      <div className="bg-gray-800/50 rounded-xl p-3 border border-gray-700">
        <p className="text-xs text-gray-500 mb-1">Aperçu :</p>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{form.emoji}</span>
          <div>
            <p className="text-white text-sm font-semibold">{form.name || "Nom de la saveur"}</p>
            <p className="text-gray-400 text-xs">{form.description || "Description..."}</p>
          </div>
        </div>
      </div>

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

export function FlavorsManager({ flavors, onAdd, onUpdate, onDelete }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingFlavor, setEditingFlavor] = useState<Flavor | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAdd = (flavor: Flavor) => {
    onAdd(flavor);
    setShowAdd(false);
  };

  const handleUpdate = (flavor: Flavor) => {
    onUpdate(flavor.id, flavor);
    setEditingFlavor(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-xl font-bold">Gestion des Saveurs</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition flex items-center gap-2"
        >
          <span>+</span> Nouvelle saveur
        </button>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Ajouter une saveur</h3>
            <FlavorForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingFlavor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-white font-bold text-lg mb-4">Modifier la saveur</h3>
            <FlavorForm
              initial={editingFlavor}
              onSave={handleUpdate}
              onCancel={() => setEditingFlavor(null)}
            />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="text-3xl mb-3">🌶️</div>
            <h3 className="text-white font-bold mb-2">Supprimer cette saveur ?</h3>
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

      {/* Flavors grid */}
      {flavors.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <div className="text-5xl mb-3">🌶️</div>
          <p>Aucune saveur enregistrée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flavors.map((flavor) => (
            <div
              key={flavor.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition"
            >
              <div className="flex items-start gap-3 mb-3">
                <span className="text-3xl">{flavor.emoji}</span>
                <div className="flex-1">
                  <h3 className="text-white font-semibold">{flavor.name}</h3>
                  <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{flavor.description}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingFlavor(flavor)}
                  className="flex-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 py-1.5 rounded-lg transition"
                >
                  ✏️ Modifier
                </button>
                <button
                  onClick={() => setDeletingId(flavor.id)}
                  className="flex-1 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded-lg transition"
                >
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
