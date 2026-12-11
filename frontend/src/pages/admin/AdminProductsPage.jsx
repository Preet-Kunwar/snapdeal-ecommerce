import { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../../components/AlertMessage";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import Pagination from "../../components/Pagination";
import productService from "../../services/productService";
import { formatPrice, getApiErrorMessage } from "../../utils/formatters";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts({
        page,
        page_size: 8,
        search,
        ordering: "-created_at",
      });
      setProducts(data.results || []);
      setTotalCount(data.count || 0);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load products."),
      });
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleStockQuickSave = async (product, newStock) => {
    const parsed = Number(newStock);
    if (Number.isNaN(parsed) || parsed < 0) return;
    try {
      const formData = new FormData();
      formData.append("stock", String(parsed));
      await productService.updateProduct(product.id, formData);
      setAlert({
        type: "success",
        message: `Updated stock for "${product.name}".`,
      });
      loadProducts();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to update stock."),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await productService.deleteProduct(deleteTarget.id);
      setAlert({
        type: "success",
        message: `Deleted "${deleteTarget.name}".`,
      });
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not delete product."),
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
          <p className="text-sm text-slate-500">{totalCount} total product(s)</p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#e40046] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c4003c]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Brand</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-10 w-10 rounded-md object-cover"
                          />
                        )}
                        <span>{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {product.category_name}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{product.brand}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-5 py-3">
                      <input
                        type="number"
                        min="0"
                        defaultValue={product.stock}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== product.stock) {
                            handleStockQuickSave(product, e.target.value);
                          }
                        }}
                        aria-label={`Stock for ${product.name}`}
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.is_available
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {product.is_available ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right space-x-2">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[#e40046] hover:bg-[#fff0f4]"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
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

          <Pagination
            currentPage={page}
            totalCount={totalCount}
            pageSize={8}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
