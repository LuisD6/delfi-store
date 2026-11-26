'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCategory, deleteCategory, updateCategory } from "@/actions";

interface CategoryItem {
  id: string;
  name: string;
  productCount: number;
}

interface Props {
  initialCategories: CategoryItem[];
}

export const CategoriesManager = ({ initialCategories }: Props) => {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    setFeedback(null);
    const resp = await createCategory(newName);
    setBusy(false);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      setNewName("");
      router.refresh();
    }
  };

  const handleSaveEdit = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    const resp = await updateCategory(id, editingName);
    setBusy(false);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      setEditingId(null);
      setEditingName("");
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    const resp = await deleteCategory(id);
    setBusy(false);
    setConfirmDeleteId(null);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 mt-4">
      {feedback && (
        <div
          className={`rounded-xl p-3 text-sm font-medium border ${
            feedback.ok
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nueva categoría (ej. Vestidos, Deportes, Perfumería)"
          maxLength={60}
          className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
          required
        />
        <button
          type="submit"
          disabled={busy}
          className="btn-primary rounded-full px-6 py-2.5 text-sm font-bold disabled:bg-neutral-400"
        >
          Crear categoría
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-2xl border border-neutral-200 shadow-sm">
        <table className="min-w-full text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-600">
            <tr>
              <th className="px-5 py-3.5 font-bold">Nombre</th>
              <th className="px-5 py-3.5 font-bold">Productos</th>
              <th className="px-5 py-3.5 font-bold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-sm">
            {initialCategories.map((cat) => (
              <tr key={cat.id} className="hover:bg-neutral-50/50">
                <td className="px-5 py-3.5 font-semibold text-neutral-900">
                  {editingId === cat.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      maxLength={60}
                      className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm w-full max-w-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  ) : (
                    cat.name
                  )}
                </td>
                <td className="px-5 py-3.5 text-neutral-600">
                  {cat.productCount} {cat.productCount === 1 ? "producto" : "productos"}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {editingId === cat.id ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSaveEdit(cat.id)}
                          className="rounded-full bg-neutral-950 px-3 py-1 text-xs font-bold text-white"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditingId(cat.id);
                            setEditingName(cat.name);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:bg-neutral-100"
                        >
                          Renombrar
                        </button>

                        {confirmDeleteId === cat.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDelete(cat.id)}
                              className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteId(cat.id)}
                            className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            Eliminar
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
