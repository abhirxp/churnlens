import React from "react";
import { Aperture } from "lucide-react";

export default function Logo({ size = "md" }) {
  const isLarge = size === "lg";
  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none">
      <div
        className={`flex items-center justify-center rounded-xl bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm ${
          isLarge ? "w-11 h-11" : "w-8 h-8 sm:w-9 sm:h-9"
        }`}
      >
        <Aperture className={isLarge ? "w-6 h-6 stroke-[2.4]" : "w-4 h-4 sm:w-5 sm:h-5 stroke-[2.4]"} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] ${
            isLarge ? "text-2xl" : "text-base sm:text-lg"
          }`}
        >
          Churn<span className="text-[#059669] dark:text-[#B8F34E]">View</span>
        </span>
        {isLarge && (
          <span className="text-[11px] font-medium uppercase tracking-widest text-[#64748B] dark:text-[#8A8F98] mt-1">
            Retention Intelligence
          </span>
        )}
      </div>
    </div>
  );
}
