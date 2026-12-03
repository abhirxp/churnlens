import React from "react";
import { Megaphone, Sparkles } from "lucide-react";

export default function AdSlot({ variant = "banner", userPlan = "free", onOpenPricing }) {
  if (userPlan === "ad_free" || userPlan === "pro") {
    return null;
  }

  const isBanner = variant === "banner";

  if (isBanner) {
    return (
      <aside
        aria-label="Sponsored advertisement"
        className="w-full max-h-[90px] overflow-hidden rounded-2xl border border-dashed border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] px-4 py-2.5 flex flex-col justify-between transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98] whitespace-nowrap">
            <Megaphone className="w-3 h-3 opacity-75 shrink-0" />
            Sponsored · Ad
          </span>
          <button
            type="button"
            onClick={onOpenPricing}
            className="whitespace-nowrap shrink-0 text-[11px] font-semibold text-[#059669] dark:text-[#B8F34E] hover:underline transition-colors"
          >
            Remove Ads · ₹199/mo
          </button>
        </div>

        {/* // Paste Google AdSense <ins> tag or custom sponsor HTML here */}
        <div className="mt-1.5 flex items-center justify-between gap-4 rounded-xl bg-[#F8FAFC] dark:bg-[#16181A] border border-[#E2E8F0]/70 dark:border-[#2C2F33]/70 px-3.5 py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#10B981]/15 text-[#059669] dark:text-[#10B981] shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98] truncate">
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                AdSense Leaderboard Slot (728×90)
              </span>{" "}
              — Connect your sponsor creative or AdSense unit here.
            </p>
          </div>
          <span className="hidden sm:inline-block shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-md border border-[#E2E8F0] dark:border-[#2C2F33] text-[#64748B] dark:text-[#8A8F98]">
            AD SPACE
          </span>
        </div>
      </aside>
    );
  }

  // variant === "sidebar" (desktop lg+ only)
  return (
    <aside
      aria-label="Sponsored sidebar advertisement"
      className="hidden lg:block w-full rounded-2xl border border-dashed border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-3 transition-colors"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
          Sponsored
        </span>
        <button
          type="button"
          onClick={onOpenPricing}
          className="whitespace-nowrap text-[10px] font-semibold text-[#059669] dark:text-[#B8F34E] hover:underline transition-colors"
        >
          Remove Ads · ₹199/mo
        </button>
      </div>

      {/* // Paste Google AdSense <ins> tag or custom sponsor HTML here */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#16181A] border border-[#E2E8F0]/70 dark:border-[#2C2F33]/70 p-3 text-center space-y-1">
        <div className="mx-auto w-7 h-7 rounded-lg bg-[#10B981]/15 text-[#059669] dark:text-[#10B981] flex items-center justify-center">
          <Megaphone className="w-3.5 h-3.5" />
        </div>
        <div className="text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Partner Spotlight
        </div>
        <p className="text-[10px] leading-snug text-[#64748B] dark:text-[#8A8F98]">
          Drop Google AdSense or custom sponsor HTML in AdSlot.jsx
        </p>
      </div>
    </aside>
  );
}
