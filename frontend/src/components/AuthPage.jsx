import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  X,
} from "lucide-react";
import {
  hasRealGoogleClientId,
  signInManual,
  signInWithGoogle,
  signUpManual,
  validateEmail,
} from "../auth";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const DEMO_GMAIL_ACCOUNTS = [
  { name: "Aarav Sharma", email: "aarav.sharma@gmail.com" },
  { name: "Priya Nair", email: "priya.nair@gmail.com" },
];

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function AuthPage({
  theme,
  onToggleTheme,
  onAuthenticated,
  onContinueWithoutLogin,
  onBackHome,
  pendingUpgrade = false,
}) {
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [customGmail, setCustomGmail] = useState("");
  const [googleError, setGoogleError] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const session =
        mode === "signup"
          ? signUpManual({ fullName, email, password })
          : signInManual({ email, password });
      onAuthenticated(session);
    } catch (err) {
      setErrorMsg(err.message || "Authentication failed.");
    }
  };

  const handleOpenGoogle = () => {
    setGoogleError("");
    setCustomGmail("");
    // Modular check for future real OAuth wiring with VITE_GOOGLE_CLIENT_ID
    if (hasRealGoogleClientId() && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
      return;
    }
    setGoogleModalOpen(true);
  };

  const handleSelectDemoGmail = (account) => {
    try {
      const session = signInWithGoogle(account);
      setGoogleModalOpen(false);
      onAuthenticated(session);
    } catch (err) {
      setGoogleError(err.message || "Could not sign in with Google.");
    }
  };

  const handleCustomGmailSubmit = (e) => {
    e.preventDefault();
    setGoogleError("");
    const clean = customGmail.trim().toLowerCase();
    if (!validateEmail(clean)) {
      setGoogleError("Please enter a valid Gmail address (e.g. name@gmail.com).");
      return;
    }
    try {
      const session = signInWithGoogle({ email: clean });
      setGoogleModalOpen(false);
      onAuthenticated(session);
    } catch (err) {
      setGoogleError(err.message || "Could not sign in with Google.");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-4 py-10 bg-[#F4F6F8] dark:bg-[#111315]">
      {/* Subtle emerald radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-[560px] h-[560px] rounded-full bg-[#059669]/10 dark:bg-[#10B981]/15 blur-[130px]" />
      </div>

      {/* Top-left Back & Top-right Dark/Light toggle */}
      {onBackHome && (
        <div className="absolute top-5 left-5 z-20">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#84CC16] dark:hover:border-[#B8F34E] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
        </div>
      )}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      {/* Centered Auth Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white/95 dark:bg-[#1E2023]/95 backdrop-blur-md p-6 sm:p-8 shadow-xl shadow-black/5 dark:shadow-black/40">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-3 text-xs sm:text-sm text-[#64748B] dark:text-[#8A8F98]">
            Simple, actionable customer churn intelligence.
          </p>
        </div>

        {pendingUpgrade && (
          <div className="mt-4 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-3.5 py-2.5 text-xs font-semibold text-[#059669] dark:text-[#B8F34E] text-center">
            Sign in or create an account to upgrade your ChurnView plan.
          </div>
        )}

        {/* Sign In / Create Account Tabs */}
        <div className="mt-6 grid grid-cols-2 p-1 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === "signin"
                ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm"
                : "text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === "signup"
                ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm"
                : "text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Inline Validation Error */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#DC2626] dark:text-[#FCA5A5]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Manual Email & Password Form */}
        <form onSubmit={handleManualSubmit} noValidate className="mt-5 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#0F172A] dark:text-[#F8FAFC]">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] dark:text-[#8A8F98] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#0F172A] dark:text-[#F8FAFC]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] dark:text-[#8A8F98] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#0F172A] dark:text-[#F8FAFC]">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] dark:text-[#8A8F98] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] pl-10 pr-10 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] py-3 px-4 text-sm font-extrabold shadow-md shadow-[#84CC16]/20 dark:shadow-[#B8F34E]/15 transition-all"
          >
            <span>{mode === "signup" ? "Create Account" : "Sign In"}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#2C2F33]" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
            or continue with
          </span>
          <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#2C2F33]" />
        </div>

        {/* Continue with Google Button */}
        <button
          type="button"
          onClick={handleOpenGoogle}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#84CC16] dark:hover:border-[#B8F34E] py-3 px-4 text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] transition-all"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        {/* Continue without signing in (Guest Mode) */}
        {onContinueWithoutLogin && (
          <button
            type="button"
            onClick={onContinueWithoutLogin}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#2C2F33] hover:border-[#84CC16] dark:hover:border-[#B8F34E] bg-transparent py-2.5 px-4 text-xs font-semibold text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-all"
          >
            <span>Continue without signing in (Guest Mode)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Footer mode switch link */}
        <p className="mt-5 text-center text-xs text-[#64748B] dark:text-[#8A8F98]">
          {mode === "signin" ? "New to ChurnView? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
            className="font-bold text-[#059669] dark:text-[#B8F34E] hover:underline"
          >
            {mode === "signin" ? "Create Account" : "Sign In"}
          </button>
        </p>
      </div>

      {/* Lightweight Google Account Selector Modal */}
      {googleModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose a Google account"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] dark:border-[#2C2F33]">
              <div className="flex items-center gap-2.5">
                <GoogleIcon />
                <div>
                  <h2 className="text-sm font-extrabold">Sign in with Google</h2>
                  <p className="text-[11px] text-[#64748B] dark:text-[#8A8F98]">
                    Choose a Gmail account to continue to ChurnView
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGoogleModalOpen(false)}
                aria-label="Close Google sign-in modal"
                className="p-1.5 rounded-lg text-[#64748B] dark:text-[#8A8F98] hover:bg-[#F1F5F9] dark:hover:bg-[#2C2F33]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {googleError && (
                <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#DC2626] dark:text-[#FCA5A5]">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#EF4444]" />
                  <span>{googleError}</span>
                </div>
              )}

              <div className="space-y-2">
                {DEMO_GMAIL_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleSelectDemoGmail(acc)}
                    className="w-full flex items-center gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#84CC16] dark:hover:border-[#B8F34E] px-3.5 py-2.5 text-left transition-all"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] flex items-center justify-center text-xs font-extrabold shrink-0">
                      {acc.name
                        .split(" ")
                        .map((p) => p[0])
                        .join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{acc.name}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#8A8F98] truncate">
                        {acc.email}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8A8F98] shrink-0" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#2C2F33]" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
                  or enter your Gmail
                </span>
                <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#2C2F33]" />
              </div>

              <form onSubmit={handleCustomGmailSubmit} className="flex gap-2">
                <input
                  type="email"
                  placeholder="yourname@gmail.com"
                  value={customGmail}
                  onChange={(e) => setCustomGmail(e.target.value)}
                  className="flex-1 min-w-0 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3 py-2 text-xs outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-2 text-xs font-extrabold shrink-0 transition-all"
                >
                  Continue
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
