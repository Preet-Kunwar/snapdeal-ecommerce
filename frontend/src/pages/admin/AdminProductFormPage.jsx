import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AlertMessage from "../../components/AlertMessage";
import LoadingSpinner from "../../components/LoadingSpinner";
import productService from "../../services/productService";
import { getApiErrorMessage } from "../../utils/formatters";

export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category: "",
    name: "",
    brand: "",
    price: "",
    stock: "0",
    description: "",
    is_available: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const catRes = await productService.getCategories();
        const catList = Array.isArray(catRes) ? catRes : catRes.results || [];
        setCategories(catList);

        if (isEditing) {
          const prod = await productService.getProductById(id);
          setFormData({
            category: String(prod.category),
            name: prod.name || "",
            brand: prod.brand || "",
            price: prod.price || "",
            stock: String(prod.stock ?? 0),
            description: prod.description || "",
            is_available: Boolean(prod.is_available),
          });
          setExistingImage(prod.image || "");
        } else if (catList.length > 0) {
          setFormData((prev) => ({ ...prev, category: String(catList[0].id) }));
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load form data."));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setSaving(true);
      const payload = new FormData();
      payload.append("category", formData.category);
      payload.append("name", formData.name);
      payload.append("brand", formData.brand);
      payload.append("price", formData.price);
      payload.append("stock", formData.stock);
      payload.append("description", formData.description);
      payload.append("is_available", String(formData.is_available));
      if (imageFile) {
        payload.append("image", imageFile);
      }

      if (isEditing) {
        await productService.updateProduct(id, payload);
      } else {
        await productService.createProduct(payload);
      }
      navigate("/admin/products");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to save product."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product form..." />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#e40046]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">
          {isEditing ? "Edit Product" : "Add New Product"}
        </h1>

        <AlertMessage type="error" message={error} onClose={() => setError("")} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, category: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Brand *
              </label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, brand: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={formData.price}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, price: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.stock}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, stock: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description *
            </label>
            <textarea
              rows="4"
              required
              value={formData.description}
              onChange={(e) =>
                setFormData((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Product Image
            </label>
            {existingImage && !imageFile && (
              <img
                src={existingImage}
                alt="Current product"
                className="mb-2 h-24 w-24 rounded-lg border object-cover"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-[#fff0f4] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#e40046] hover:file:bg-[#ffe0ea]"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={formData.is_available}
              onChange={(e) =>
                setFormData((f) => ({ ...f, is_available: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-[#e40046]"
            />
            Product is available for purchase
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/admin/products"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#e40046] px-6 py-2 text-sm font-semibold text-white hover:bg-[#c4003c] disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEditing
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
