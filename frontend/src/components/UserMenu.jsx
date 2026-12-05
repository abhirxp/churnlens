import React from "react";
import { LogIn, LogOut, User } from "lucide-react";

export default function UserMenu({ user, onLogout, onSignIn }) {
  if (!user) {
    return (
      <div className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0">
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] px-2.5 py-1 text-[11px] font-semibold text-[#64748B] dark:text-[#8A8F98]">
          <User className="w-3 h-3" />
          <span>Guest</span>
        </span>
        {onSignIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-2.5 sm:px-3 py-1.5 text-xs font-extrabold transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
      <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] px-2 sm:px-2.5 py-1.5 min-w-0">
        <span
          title={user.email}
          className="w-6 h-6 rounded-full bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] flex items-center justify-center text-[10px] font-extrabold shrink-0"
        >
          {user.initials}
        </span>
        <span className="hidden sm:inline text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] max-w-[160px] truncate">
          {user.email}
        </span>
      </div>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Logout"
        title="Logout"
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] hover:border-[#EF4444]/60 hover:text-[#EF4444] px-2.5 sm:px-3 py-2 text-xs font-bold transition-colors shrink-0"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span className="hidden md:inline">Logout</span>
      </button>
    </div>
  );
}
