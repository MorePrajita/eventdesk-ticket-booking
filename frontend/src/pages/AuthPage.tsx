import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Ticket } from "lucide-react";
import { loginUser, registerUser } from "../api/auth";
import { useAuth } from "../context/AuthContext";

interface AuthPageProps {
  initialMode: "login" | "register";
}

export function AuthPage({ initialMode }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage(null);
  }, [initialMode]);

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setErrorMessage(null);
    navigate(nextMode === "login" ? "/login" : "/register", { replace: true });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    if (mode === "register" && name.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    setSubmitting(true);
    try {
      const session =
        mode === "login"
          ? await loginUser(trimmedEmail, password)
          : await registerUser(name.trim(), trimmedEmail, password);

      setSession(session.token, session.user);

      const state = location.state as { from?: string } | null;
      navigate(state?.from || "/bookings/me", { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "We couldn't sign you in. Check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-12">
      {/* Left Espresso Editorial Panel */}
      <aside className="lg:col-span-5 bg-espresso text-cream px-8 py-12 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 text-cream mb-12">
            <span className="w-8 h-8 rounded-lg bg-blush text-espresso flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">EventDesk</span>
          </Link>

          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blush/85 mb-3">
            Your next good story
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12] mb-4">
            Find your way into something memorable.
          </h1>
          <p className="text-sm text-cream/75 leading-relaxed max-w-md pb-8 border-b border-cream/15">
            Thoughtfully selected live events, straightforward booking, and all
            your plans in one beautifully simple place.
          </p>

          <blockquote className="mt-6 text-xs text-cream/70 flex items-start gap-2">
            <span className="text-blush font-bold text-sm leading-none">“</span>
            <span>The best nights rarely begin with staying in.</span>
          </blockquote>
        </div>

        <div className="mt-12 pt-4 flex items-center gap-4 text-[11px] text-cream/60">
          <span className="font-semibold text-cream">18 OCT</span>
          <span className="h-px flex-1 bg-mauve/35" />
          <span className="font-semibold text-cream">24 OCT</span>
          <span className="h-px flex-1 bg-mauve/35" />
          <span className="font-semibold text-cream">02 NOV</span>
        </div>
      </aside>

      {/* Right Cream Auth Card */}
      <main className="lg:col-span-7 bg-cream px-6 py-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-md rounded-2xl bg-white border border-espresso/12 p-7 sm:p-8 shadow-xs">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta mb-1.5">
            Welcome to EventDesk
          </p>
          <h2 className="text-2xl font-bold text-espresso">
            {mode === "login" ? "Good to see you" : "Create your account"}
          </h2>
          <p className="text-xs text-espresso/70 mt-1 mb-6">
            {mode === "login"
              ? "Sign in to book events and manage your tickets."
              : "Sign up to reserve seats and keep track of your bookings."}
          </p>

          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 p-1 rounded-xl bg-cream border border-espresso/10 mb-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-white text-espresso shadow-2xs"
                  : "text-espresso/70 hover:text-espresso"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-white text-espresso shadow-2xs"
                  : "text-espresso/70 hover:text-espresso"
              }`}
            >
              Create account
            </button>
          </div>

          {/* Inline Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-blush/45 border border-mauve px-3.5 py-3 flex items-start gap-2.5 text-espresso"
            >
              <AlertCircle className="w-4 h-4 text-espresso shrink-0 mt-0.5" />
              <div className="text-xs leading-snug">
                <p className="font-semibold">
                  {mode === "login"
                    ? "We couldn't sign you in"
                    : "Account creation failed"}
                </p>
                <p className="text-espresso/80 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-espresso mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-espresso mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-espresso/15 text-sm text-espresso placeholder:text-espresso/40 focus:outline-none focus:border-terracotta"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-terracotta text-cream text-sm font-medium hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign in →"
                : "Create account →"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-espresso/70">
            {mode === "login" ? (
              <>
                New to EventDesk?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="font-semibold text-espresso underline underline-offset-2 cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-semibold text-espresso underline underline-offset-2 cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <p className="mt-5 text-[11px] text-espresso/55 text-center">
          By continuing, you agree to our Terms and Privacy Policy.
        </p>
      </main>
    </div>
  );
}