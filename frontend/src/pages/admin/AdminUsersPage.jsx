import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";
import AlertMessage from "../../components/AlertMessage";
import LoadingSpinner from "../../components/LoadingSpinner";
import Pagination from "../../components/Pagination";
import useAuth from "../../hooks/useAuth";
import adminService from "../../services/adminService";
import { formatDate, getApiErrorMessage } from "../../utils/formatters";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers({ page, page_size: 8, search });
      setUsers(data.results || []);
      setTotalCount(data.count || 0);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load users."),
      });
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleActive = async (targetUser) => {
    setAlert(null);
    try {
      const res = await adminService.toggleUserActive(targetUser.id);
      setAlert({ type: "success", message: res.message });
      loadUsers();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not update user status."),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
        <p className="text-sm text-slate-500">{totalCount} registered user(s)</p>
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
          placeholder="Search by username or email..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Username</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {u.username}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.role === "ADMIN"
                            ? "bg-[#fff0f4] text-[#e40046]"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {u.orders_count ?? 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[#e40046] hover:bg-[#fff0f4]"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                      {u.id !== currentUser?.id && (
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u)}
                          className={`rounded px-2.5 py-1 text-xs font-semibold ${
                            u.is_active
                              ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                        >
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      )}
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

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              User Details: {selectedUser.username}
            </h3>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Name:</span>{" "}
                {selectedUser.first_name} {selectedUser.last_name}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Email:</span>{" "}
                {selectedUser.email}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Role:</span>{" "}
                {selectedUser.role}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Phone:</span>{" "}
                {selectedUser.profile?.phone || "N/A"}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Address:</span>{" "}
                {[
                  selectedUser.profile?.address,
                  selectedUser.profile?.city,
                  selectedUser.profile?.country,
                ]
                  .filter(Boolean)
                  .join(", ") || "N/A"}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Joined:</span>{" "}
                {formatDate(selectedUser.date_joined)}
              </p>
            </div>
            <div className="mt-6 text-right">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
