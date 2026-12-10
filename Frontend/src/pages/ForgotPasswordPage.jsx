import { useState } from "react";
import { Link } from "react-router-dom";
import { Zap, CheckCircle2, AlertCircle } from "lucide-react";
import { authService } from "../services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setMessage("If an account exists for this email, a password reset link has been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset email.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Zap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-ink">EV Buddy</span>
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-ink">Reset your password</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Enter your registered email and we&apos;ll send you a reset link.
        </p>

        {message && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Email</label>
            <input
              type="email"
              required
              className="input-field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-secondary">
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}