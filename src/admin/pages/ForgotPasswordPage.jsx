import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Input, Label } from "../components/FormControls";
import { api, apiError } from "../api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/api/admin/forgot-password", {
        email: email.trim(),
      });
      setMessage(data.message);
    } catch (requestError) {
      setError(apiError(requestError, "Could not request a reset link"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your admin email and we'll send you a secure reset link."
    >
      {message ? (
        <div className="space-y-4">
          <Alert tone="success">{message}</Alert>
          <p className="text-sm text-muted">
            The link expires in 30 minutes and can only be used once. Check the server console if
            SMTP is not configured.
          </p>
          <Link
            to="/admin/login"
            className="inline-flex text-sm font-semibold text-gold hover:underline"
          >
            ← Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <Button type="submit" loading={submitting} className="w-full">
            Send reset link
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
