import React from "react";
import { ArrowRight, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";

export default function WelcomePage({
  theme,
  onToggleTheme,
  onGetStarted,
  totalCustomers,
  currentUser,
  onLogout,
  onSignIn,
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-6 py-12 bg-[#F4F6F8] dark:bg-[#111315]">
      {/* Subtle emerald radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-[620px] h-[620px] rounded-full bg-[#059669]/10 dark:bg-[#10B981]/15 blur-[130px]" />
      </div>

      {/* Top-right User Menu & Dark/Light toggle */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2.5">
        {currentUser && <UserMenu user={currentUser} onLogout={onLogout} onSignIn={onSignIn} />}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      {/* Centered Hero Card */}
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white/95 dark:bg-[#1E2023]/95 backdrop-blur-md p-8 sm:p-11 shadow-xl shadow-black/5 dark:shadow-black/40 transition-all duration-200">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" />

          <h1 className="mt-7 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Spot churn risk before revenue walks out.
          </h1>

          <p className="mt-3 text-base sm:text-lg text-[#64748B] dark:text-[#8A8F98] max-w-md">
            Simple, actionable customer churn intelligence.
          </p>

          {/* Compact capability pills */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-3.5">
              <Sparkles className="w-4 h-4 text-[#059669] dark:text-[#B8F34E] mb-1.5" />
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Random Forest ML
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                Auto-trained 80/20 validated scoring
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-3.5">
              <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#10B981] mb-1.5" />
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Revenue at Risk
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                Prioritize high-value active accounts
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-3.5">
              <SlidersHorizontal className="w-4 h-4 text-[#059669] dark:text-[#B8F34E] mb-1.5" />
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                What-If Simulator
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                Test retention levers in real time
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onGetStarted}
            className="mt-8 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl px-8 py-3.5 text-sm font-bold bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] shadow-lg shadow-[#84CC16]/20 dark:shadow-[#B8F34E]/15 transition-all duration-150 active:scale-[0.99]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          {totalCustomers > 0 && (
            <p className="mt-4 text-xs text-[#64748B] dark:text-[#8A8F98]">
              {totalCustomers} customer record{totalCustomers === 1 ? "" : "s"} currently saved in workspace
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
