import React, { useEffect, useState } from "react";
import { Check, Crown, Layers, Lock, LogIn, ShieldCheck, Sparkles, X } from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Free Plan",
    price: "₹0",
    tagline: "Core churn analytics for quick exploration.",
    icon: Layers,
    popular: false,
    ctaLabel: "Switch to Free",
    features: [
      "120-row Demo Dataset & 10-row Sample Excel Template",
      "CSV / Excel upload & Manual Customer Entry",
      "Overview Dashboard, Risk Distribution & Top Churn Drivers",
      "What-If Retention Simulator",
      "View top 3 highest-churn customers",
      "Ad-supported experience",
    ],
  },
  {
    id: "adfree",
    name: "Ad-Free",
    price: "₹199",
    tagline: "Clean, distraction-free analytics workspace.",
    icon: ShieldCheck,
    popular: false,
    ctaLabel: "Activate Ad-Free",
    features: [
      "Everything in Free",
      "100% Ad-Free, distraction-free workspace",
      "Clean dashboard for client & team demos",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹499",
    tagline: "Full high-risk customer intelligence & exports.",
    icon: Crown,
    popular: true,
    ctaLabel: "Upgrade to Pro",
    features: [
      "Everything in Ad-Free",
      "Full Point-Wise Retention Playbook",
      "Unlock ALL high-risk / max-churn customer rows (no 3-row limit)",
      "Higher dataset row limits (up to 10,000+ customers)",
      "Persistent cloud storage & always-on fast performance",
      "Exportable high-risk action lists (CSV / PDF)",
    ],
  },
];

export default function PricingModal({
  isOpen,
  onClose,
  userPlan,
  onSelectPlan,
  isGuest = false,
  onRequireAuth,
}) {
  const [guestPromptHighlight, setGuestPromptHighlight] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setGuestPromptHighlight(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const choosePlan = (planId) => {
    if (isGuest && planId !== "free") {
      setGuestPromptHighlight(true);
      return;
    }
    onSelectPlan(planId);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-[#B8F34E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ChurnView Plans</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
              Choose Your ChurnView Plan
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
              Switch instantly between ChurnView Free, Ad-Free, and Pro for live demos.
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

        {/* Guest Mode Sign-In Notice */}
        {isGuest && (
          <div
            role="status"
            className={`mx-4 sm:mx-6 mt-4 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
              guestPromptHighlight
                ? "border-[#84CC16] dark:border-[#B8F34E] bg-[#84CC16]/15 dark:bg-[#B8F34E]/15 ring-2 ring-[#84CC16]/40 dark:ring-[#B8F34E]/40"
                : "border-[#10B981]/40 bg-[#10B981]/10"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#059669] dark:text-[#B8F34E] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Please sign in to upgrade your plan
                </div>
                <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-[#CBD5E1] mt-0.5">
                  Guest Mode is limited to the Free Plan. Sign in or create an account to activate Ad-Free or Pro.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRequireAuth}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-2.5 text-xs font-extrabold shrink-0 transition-all shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In to Upgrade</span>
            </button>
          </div>
        )}

        {/* 3-Column Responsive Pricing Grid */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isActive = userPlan === plan.id;
            const isPro = plan.id === "pro";

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border p-5 sm:p-6 bg-white dark:bg-[#1E2023] flex flex-col justify-between transition-all ${
                  isPro
                    ? "border-[#10B981] dark:border-[#10B981] shadow-lg shadow-[#10B981]/15"
                    : isActive
                    ? "border-[#84CC16] dark:border-[#B8F34E] ring-1 ring-[#84CC16]/40 dark:ring-[#B8F34E]/40"
                    : "border-[#E2E8F0] dark:border-[#2C2F33]"
                }`}
              >
                {isPro && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#10B981]/15 blur-2xl"
                  />
                )}

                <div className="relative">
                  {/* Top Row: Name + Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-2 text-sm font-bold">
                      <Icon
                        className={`w-4 h-4 ${
                          isPro
                            ? "text-[#059669] dark:text-[#B8F34E]"
                            : "text-[#059669] dark:text-[#10B981]"
                        }`}
                      />
                      <span>{plan.name}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {plan.popular && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#10B981]/15 text-[#059669] dark:bg-[#B8F34E] dark:text-[#0F172A]">
                          Most Popular
                        </span>
                      )}
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#4d7c0f] dark:text-[#B8F34E] border border-[#84CC16]/40 dark:border-[#B8F34E]/40">
                          Current Plan
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold tracking-tight">{plan.price}</span>
                    <span className="text-xs font-medium text-[#64748B] dark:text-[#8A8F98]">
                      / month
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
                    {plan.tagline}
                  </p>

                  {/* Feature List */}
                  <ul className="mt-5 space-y-2.5 text-xs">
                    {plan.features.map((feature, idx) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro
                              ? "text-[#059669] dark:text-[#B8F34E]"
                              : "text-[#059669] dark:text-[#10B981]"
                          }`}
                        />
                        <span
                          className={
                            idx === 0 && plan.id !== "free" ? "font-bold" : undefined
                          }
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  onClick={() => choosePlan(plan.id)}
                  className={`relative mt-7 w-full rounded-xl py-3 px-4 text-xs font-extrabold transition-all ${
                    isPro
                      ? "bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] shadow-md shadow-[#84CC16]/20 dark:shadow-[#B8F34E]/15"
                      : isActive
                      ? "border border-[#059669] dark:border-[#10B981] text-[#059669] dark:text-[#10B981] bg-[#10B981]/10"
                      : "border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
                  }`}
                >
                  {isActive
                    ? "Current Plan"
                    : isGuest && plan.id !== "free"
                    ? "Sign In to Upgrade"
                    : plan.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
