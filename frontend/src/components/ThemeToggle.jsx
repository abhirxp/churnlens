import React from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ theme, onToggle, compact = false }) {
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#84CC16] dark:hover:border-[#B8F34E] transition-all duration-150 ${
        compact ? "px-2.5 py-2 text-xs font-medium" : "px-3 py-2 text-xs font-semibold"
      }`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-[#B8F34E]" />
          {!compact && <span className="hidden sm:inline">Light</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#059669]" />
          {!compact && <span className="hidden sm:inline">Dark</span>}
        </>
      )}
    </button>
  );
}
