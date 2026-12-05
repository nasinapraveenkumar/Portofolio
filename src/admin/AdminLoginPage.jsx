import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAdminAuth } from "./AdminAuthContext";
import { useToast } from "./components/ToastContext";

export const AdminLoginPage = () => {
  const { login } = useAdminAuth();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both your admin email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success("Signed in to Admin Console");
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--adm-bg)] text-[var(--adm-text)] flex flex-col justify-between p-6">
      <div className="max-w-md w-full mx-auto pt-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to portfolio
        </Link>
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--adm-text-muted)]">
          <span className="w-2 h-2 rounded-full bg-[var(--adm-accent)]" />
          <span>NPK Console</span>
        </div>
      </div>

      <div className="w-full max-w-[390px] mx-auto my-auto py-10">
        <div className="admin-panel p-7 space-y-6">
          <div className="space-y-1.5">
            <div className="w-9 h-9 rounded-md bg-[var(--adm-accent-soft)] border border-[var(--adm-accent)]/30 flex items-center justify-center mb-3">
              <Lock className="w-4 h-4 text-[var(--adm-accent)]" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">
              Sign in to Admin
            </h1>
            <p className="text-xs text-[var(--adm-text-muted)] leading-relaxed">
              Enter your administrator credentials to manage portfolio content, inbox messages, and site settings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="admin-label">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--adm-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="admin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="admin-label">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--adm-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="admin-input pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-[var(--adm-danger-soft)] border border-red-500/25 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="admin-btn-primary w-full py-2.5 text-sm"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-[11px] text-center text-[var(--adm-text-subtle)] mt-4">
          Private console · Protected by HTTP-only session cookies
        </p>
      </div>

      <div className="h-4" />
    </div>
  );
};
