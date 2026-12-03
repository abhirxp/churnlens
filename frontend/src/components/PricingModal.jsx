import React from "react";
import { Check, Crown, ShieldCheck, Sparkles, X } from "lucide-react";

export default function PricingModal({ isOpen, onClose, userPlan, onSelectPlan }) {
  if (!isOpen) return null;

  const choosePlan = (plan) => {
    onSelectPlan(plan);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-[#B8F34E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ChurnLens Plans</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
              Choose Your Workspace Experience
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
              Current tier:{" "}
              <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {userPlan === "pro"
                  ? "ChurnLens Pro (₹499/mo)"
                  : userPlan === "ad_free"
                  ? "Ad-Free (₹199/mo)"
                  : "Free (₹0/mo · Ads Enabled)"}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pricing modal"
            className="p-2 rounded-xl text-[#64748B] dark:text-[#8A8F98] hover:bg-[#F1F5F9] dark:hover:bg-[#2C2F33] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Paid Plans */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Card 1 — Ad-Free */}
          <div
            className={`rounded-2xl border p-6 bg-white dark:bg-[#1E2023] flex flex-col justify-between transition-all ${
              userPlan === "ad_free"
                ? "border-[#84CC16] dark:border-[#B8F34E] ring-1 ring-[#84CC16]/40 dark:ring-[#B8F34E]/40"
                : "border-[#E2E8F0] dark:border-[#2C2F33]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#10B981]" />
                  <span>Ad-Free</span>
                </div>
                {userPlan === "ad_free" && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#10B981]/15 text-[#059669] dark:text-[#10B981]">
                    Active
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight">₹199</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-[#8A8F98]">
                  / month
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
                Zero distractions for lean analytics teams.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs">
                {[
                  "Clean distraction-free workspace",
                  "Removes all banner & sidebar ads",
                  "Includes all core analytics & What-If Simulator",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#059669] dark:text-[#10B981] shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => choosePlan("ad_free")}
              className={`mt-7 w-full rounded-xl py-3 px-4 text-xs font-extrabold transition-all ${
                userPlan === "ad_free"
                  ? "border border-[#059669] dark:border-[#10B981] text-[#059669] dark:text-[#10B981] bg-[#10B981]/10"
                  : "border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
              }`}
            >
              {userPlan === "ad_free" ? "Ad-Free Active (Demo)" : "Activate Ad-Free (Demo)"}
            </button>
          </div>

          {/* Card 2 — ChurnLens Pro */}
          <div
            className={`relative rounded-2xl border p-6 bg-white dark:bg-[#1E2023] flex flex-col justify-between transition-all shadow-lg shadow-[#10B981]/10 dark:shadow-[#10B981]/15 ${
              userPlan === "pro"
                ? "border-[#84CC16] dark:border-[#B8F34E] ring-2 ring-[#84CC16]/30 dark:ring-[#B8F34E]/30"
                : "border-[#059669]/60 dark:border-[#10B981]/60"
            }`}
          >
            {/* Subtle emerald radial highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#10B981]/15 blur-2xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold">
                  <Crown className="w-4 h-4 text-[#059669] dark:text-[#B8F34E]" />
                  <span>ChurnLens Pro</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A]">
                  Best Value
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight">₹499</span>
                <span className="text-xs font-medium text-[#64748B] dark:text-[#8A8F98]">
                  / month
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
                Complete retention automation & outreach toolkit.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs">
                {[
                  "Everything in Ad-Free (Zero Ads)",
                  "AI-guided retention offers for High-Risk customers",
                  "Ready-to-send WhatsApp/Email outreach scripts",
                  "One-click Offer Campaign CSV/Excel export",
                ].map((feature, idx) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#059669] dark:text-[#B8F34E] shrink-0 mt-0.5" />
                    <span className={idx === 0 ? "font-bold" : ""}>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => choosePlan("pro")}
              className="relative mt-7 w-full rounded-xl py-3 px-4 text-xs font-extrabold bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] shadow-md shadow-[#84CC16]/20 dark:shadow-[#B8F34E]/15 transition-all"
            >
              {userPlan === "pro" ? "Pro Active (Demo)" : "Activate Pro (Demo)"}
            </button>
          </div>
        </div>

        {/* Footer with Switch back to Free (Demo) */}
        <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-[#2C2F33] bg-white/70 dark:bg-[#1E2023]/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B] dark:text-[#8A8F98]">
            Demo mode — switch plans anytime to preview ads, ad-free, and Pro retention tools.
          </span>
          <button
            type="button"
            onClick={() => choosePlan("free")}
            className="font-semibold text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] underline underline-offset-4 transition-colors"
          >
            {userPlan === "free" ? "Currently on Free Tier (₹0/mo)" : "Switch back to Free (Demo)"}
          </button>
        </div>
      </div>
    </div>
  );
}
