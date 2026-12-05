import React, { useEffect, useState } from "react";
import { ArrowUpRight, Crown, Megaphone, Sparkles, X } from "lucide-react";

const SPONSOR_PROMOS = [
  {
    badge: "Analytics Partner",
    headline: "Scale Retention Workflows with PulseCRM",
    body: "Sync churn scores straight into automated WhatsApp, Slack, and HubSpot playbooks — built for fast-moving Indian SaaS teams.",
    cta: "Explore Partner Offer",
    tag: "SPONSORED · 30-DAY FREE TRIAL",
  },
  {
    badge: "Cloud Infrastructure",
    headline: "Zero-Latency Postgres & ML Hosting on Render",
    body: "Deploy Python FastAPI microservices and scheduled scoring pipelines in seconds with automatic TLS and instant rollbacks.",
    cta: "Claim Developer Credits",
    tag: "SPONSORED · DEVELOPER PERK",
  },
  {
    badge: "Revenue Ops",
    headline: "Automate Renewal Invoices & UPI AutoPay",
    body: "Recover failed monthly subscriptions automatically and convert month-to-month buyers into annual contracts.",
    cta: "See Renewal Suite",
    tag: "SPONSORED · FINTECH",
  },
];

export default function PopupAdModal({
  isOpen,
  onClose,
  onGoAdFree,
  userPlan = "free",
  promoIndex = 0,
}) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!isOpen || userPlan !== "free") {
      setCountdown(3);
      return;
    }

    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, userPlan]);

  if (!isOpen || userPlan !== "free") {
    return null;
  }

  const promo = SPONSOR_PROMOS[promoIndex % SPONSOR_PROMOS.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sponsored advertisement"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
        {/* Top Header: Sponsored Badge + 3s Countdown Close Button */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
            <Megaphone className="w-3 h-3 text-[#059669] dark:text-[#B8F34E]" />
            <span>Sponsored · Advertisement</span>
          </span>

          <button
            type="button"
            disabled={countdown > 0}
            onClick={onClose}
            aria-label={countdown > 0 ? `Close available in ${countdown} seconds` : "Close advertisement"}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
              countdown > 0
                ? "border-[#E2E8F0] dark:border-[#2C2F33] bg-white/60 dark:bg-[#1E2023]/60 text-[#64748B] dark:text-[#8A8F98] cursor-not-allowed"
                : "border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
            }`}
          >
            {countdown > 0 ? (
              <span>Close in {countdown}s...</span>
            ) : (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </>
            )}
          </button>
        </div>

        {/* Ad Content Body */}
        <div className="p-5 sm:p-6">
          {/* // Paste Google AdSense interstitial <ins> tag or custom sponsor HTML here */}
          <div className="relative overflow-hidden rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#10B981]/15 blur-2xl"
            />

            <div className="relative space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-[#B8F34E]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{promo.badge}</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-[#E2E8F0] dark:border-[#2C2F33] text-[#64748B] dark:text-[#8A8F98]">
                  {promo.tag}
                </span>
              </div>

              <h3 className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {promo.headline}
              </h3>

              <p className="text-xs sm:text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {promo.body}
              </p>

              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-2 text-xs font-bold text-[#059669] dark:text-[#10B981]">
                  <span>{promo.cta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Secondary CTA to Go Ad-Free */}
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-[#2C2F33] flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoAdFree();
              }}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#059669] dark:text-[#B8F34E] hover:underline underline-offset-4 transition-colors"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Tired of pop-ups? Go Ad-Free for ₹199/mo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
