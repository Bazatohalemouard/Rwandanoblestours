import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Field, Input } from "../components/FormControls";
import { useAdminAuth } from "../useAdminAuth";
import { api, apiError, validationDetails } from "../api";

export default function SettingsPage() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (form.newPassword !== form.confirm) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await api.post("/api/admin/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
      setSuccess("Password updated successfully.");
    } catch (requestError) {
      setError(
        validationDetails(requestError) || apiError(requestError, "Could not change password")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div>
      <PageHeader title="Settings" description="Manage your admin account and password." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="rounded-2xl border border-sand bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-gold">
                <ShieldCheck size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Admin</p>
                <p className="truncate text-sm font-semibold text-brand">{admin?.email}</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              You are signed in with a secure httpOnly session cookie. Sessions expire automatically.
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={handleLogout}>
              <LogOut size={14} /> Log out
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-sand bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2">
            <KeyRound size={17} className="text-gold" />
            <h2 className="font-display text-lg font-bold text-brand">Change password</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            You will need your current password to set a new one.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error ? <Alert tone="error">{error}</Alert> : null}
            {success ? <Alert tone="success">{success}</Alert> : null}

            <Field label="Current password">
              <Input
                type="password"
                autoComplete="current-password"
                required
                value={form.currentPassword}
                onChange={update("currentPassword")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" hint="min 8 characters">
                <Input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={form.newPassword}
                  onChange={update("newPassword")}
                />
              </Field>
              <Field label="Confirm new password">
                <Input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={form.confirm}
                  onChange={update("confirm")}
                />
              </Field>
            </div>

            <Button type="submit" loading={saving}>
              Update password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
