import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import useAuth from "../hooks/useAuth";
import authService from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    country: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileAlert, setProfileAlert] = useState(null);
  const [passwordAlert, setPasswordAlert] = useState(null);

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.profile?.phone || "",
        address: user.profile?.address || "",
        city: user.profile?.city || "",
        postal_code: user.profile?.postal_code || "",
        country: user.profile?.country || "",
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileAlert(null);
    try {
      setSavingProfile(true);
      await authService.updateProfile(profileForm);
      await refreshProfile();
      setProfileAlert({ type: "success", message: "Profile updated successfully." });
    } catch (err) {
      setProfileAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to update profile."),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordAlert(null);
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordAlert({ type: "error", message: "New passwords do not match." });
      return;
    }
    try {
      setSavingPassword(true);
      await authService.changePassword(passwordForm);
      setPasswordForm({ old_password: "", new_password: "", confirm_password: "" });
      setPasswordAlert({ type: "success", message: "Password changed successfully." });
    } catch (err) {
      setPasswordAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to change password."),
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">
          Signed in as <span className="font-semibold">{user?.username}</span> ({user?.role})
        </p>
      </div>

      {/* Profile Details */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Personal &amp; Shipping Information
        </h2>
        <AlertMessage
          type={profileAlert?.type}
          message={profileAlert?.message}
          onClose={() => setProfileAlert(null)}
        />

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                First Name
              </label>
              <input
                type="text"
                value={profileForm.first_name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, first_name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Last Name
              </label>
              <input
                type="text"
                value={profileForm.last_name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, last_name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Phone
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Street Address
            </label>
            <textarea
              rows="2"
              value={profileForm.address}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, address: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, city: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Postal Code
              </label>
              <input
                type="text"
                value={profileForm.postal_code}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, postal_code: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Country
              </label>
              <input
                type="text"
                value={profileForm.country}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, country: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-[#e40046] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c4003c] disabled:opacity-50"
          >
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </section>

      {/* Change Password */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Change Password</h2>
        <AlertMessage
          type={passwordAlert?.type}
          message={passwordAlert?.message}
          onClose={() => setPasswordAlert(null)}
        />

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.old_password}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, old_password: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.new_password}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, new_password: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.confirm_password}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    confirm_password: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-50"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
