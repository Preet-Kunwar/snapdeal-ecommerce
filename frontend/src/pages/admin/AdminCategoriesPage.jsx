import { useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import AlertMessage from "../../components/AlertMessage";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import productService from "../../services/productService";
import { getApiErrorMessage } from "../../utils/formatters";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await productService.getCategories();
      setCategories(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load categories."),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);
    try {
      setSaving(true);
      if (editingId) {
        await productService.updateCategory(editingId, { name, description });
        setAlert({ type: "success", message: "Category updated." });
      } else {
        await productService.createCategory({ name, description });
        setAlert({ type: "success", message: "Category created." });
      }
      resetForm();
      loadCategories();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to save category."),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || "");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productService.deleteCategory(deleteTarget.id);
      setAlert({
        type: "success",
        message: `Deleted category "${deleteTarget.name}".`,
      });
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not delete category."),
      });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Categories</h1>
        <p className="text-sm text-slate-500">
          Organize products into categories.
        </p>
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h2 className="font-semibold text-slate-900">
            {editingId ? "Edit Category" : "Add Category"}
          </h2>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#e40046] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c4003c] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Table */}
        <div className="lg:col-span-2">
          {loading ? (
            <LoadingSpinner label="Loading categories..." />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Products</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs text-slate-500">{cat.description}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {cat.products_count ?? 0}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(cat)}
                          className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[#e40046] hover:bg-[#fff0f4]"
                        >
                          <Edit className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Categories with assigned products cannot be deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
