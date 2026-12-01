import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Input, Label } from "../components/FormControls";
import { api, apiError, validationDetails } from "../api";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/api/admin/reset-password", {
        token,
        password: form.password,
      });
      setDone(true);
    } catch (requestError) {
      setError(validationDetails(requestError) || apiError(requestError, "Could not reset password"));
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="Invalid reset link" subtitle="This link is missing its reset token.">
        <Alert tone="error">The reset link is invalid or incomplete.</Alert>
        <Link
          to="/admin/forgot-password"
          className="mt-4 inline-flex text-sm font-semibold text-gold hover:underline"
        >
          Request a new link →
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={done ? "Password updated" : "Choose a new password"}
      subtitle={done ? "You can now sign in with your new password." : "Use at least 8 characters."}
    >
      {done ? (
        <Link
          to="/admin/login"
          className="inline-flex rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-light"
        >
          Go to sign in
        </Link>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <div>
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
            />
          </div>

          <div>
            <Label htmlFor="confirm">Confirm password</Label>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.confirm}
              onChange={(event) =>
                setForm((current) => ({ ...current, confirm: event.target.value }))
              }
            />
          </div>

          <Button type="submit" loading={submitting} className="w-full">
            Update password
          </Button>

          <p className="text-center text-xs text-muted">
            <Link to="/admin/login" className="hover:text-gold">
              ← Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
