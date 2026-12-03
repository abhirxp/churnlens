import React, { useState } from "react";
import {
  AlertTriangle,
  Crown,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { clearAllData, getExportUrl } from "../api";
import AdSlot from "./AdSlot";
import CustomerModal from "./CustomerModal";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import HighRiskView from "./views/HighRiskView";
import OverviewView from "./views/OverviewView";
import SimulatorView from "./views/SimulatorView";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "high-risk", label: "High-Risk Customers", icon: AlertTriangle },
  { id: "simulator", label: "What-If Simulator", icon: SlidersHorizontal },
];

export default function DashboardPage({
  theme,
  onToggleTheme,
  analytics,
  loadingAnalytics,
  onRefreshAnalytics,
  onNavigateInput,
  onDataCleared,
  userPlan = "free",
  onOpenPricing,
}) {
  const [activeView, setActiveView] = useState("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleClearData = async () => {
    setClearing(true);
    try {
      await clearAllData();
      setConfirmClear(false);
      await onDataCleared();
    } finally {
      setClearing(false);
    }
  };

  const planLabel =
    userPlan === "pro"
      ? "Pro Plan · ₹499/mo"
      : userPlan === "ad_free"
      ? "Ad-Free · ₹199/mo"
      : "Free Plan · Upgrade";

  const renderSidebarContent = (isDrawer = false) => (
    <div className="flex flex-col h-full justify-between p-5 overflow-y-auto gap-6">
      <div>
        {/* Logo + Theme Toggle / Close */}
        <div className="flex items-center justify-between gap-2 pb-5 border-b border-[#E2E8F0] dark:border-[#2C2F33]">
          <Logo size="sm" />
          <div className="flex items-center gap-1.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            {isDrawer && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Pills */}
        <nav className="mt-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-150 ${
                  isActive
                    ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm"
                    : "text-[#64748B] dark:text-[#8A8F98] hover:bg-[#F8FAFC] dark:hover:bg-[#1E2023] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Action Buttons & Sidebar Ad */}
      <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#2C2F33] space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setModalOpen(true);
            setMobileMenuOpen(false);
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-3 text-xs font-extrabold shadow-md shadow-[#84CC16]/15 dark:shadow-[#B8F34E]/15 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add / Edit Customer</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenPricing();
            setMobileMenuOpen(false);
          }}
          className={`w-full inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all ${
            userPlan === "pro"
              ? "border-[#10B981]/50 bg-[#10B981]/10 text-[#059669] dark:text-[#10B981]"
              : "border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
          }`}
        >
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <Crown className="w-4 h-4 text-[#059669] dark:text-[#B8F34E] shrink-0" />
            <span>{planLabel}</span>
          </span>
          {userPlan !== "pro" && (
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#4d7c0f] dark:text-[#B8F34E]">
              PRO
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onNavigateInput}
          className="w-full inline-flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] hover:border-[#84CC16] dark:hover:border-[#B8F34E] px-3.5 py-2.5 text-xs font-semibold transition-all"
        >
          <Upload className="w-4 h-4 text-[#64748B] dark:text-[#8A8F98]" />
          <span>Change / Upload Data</span>
        </button>

        <a
          href={getExportUrl({ format: "xlsx", scope: "all" })}
          download="churnlens_customers.xlsx"
          className="w-full inline-flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] hover:border-[#059669] dark:hover:border-[#10B981] px-3.5 py-2.5 text-xs font-semibold transition-all"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#059669] dark:text-[#10B981]" />
          <span>Export to Excel</span>
        </a>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="w-full inline-flex items-center gap-2.5 rounded-xl border border-transparent hover:border-[#EF4444]/40 hover:bg-[#EF4444]/10 text-[#EF4444] px-3.5 py-2.5 text-xs font-semibold transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Data</span>
          </button>
        ) : (
          <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-2.5 space-y-2">
            <p className="text-[11px] font-semibold text-[#DC2626] dark:text-[#FCA5A5]">
              Delete all SQLite records?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={clearing}
                onClick={handleClearData}
                className="flex-1 rounded-lg bg-[#EF4444] text-white py-1.5 text-[11px] font-bold hover:bg-[#DC2626] transition-colors disabled:opacity-60"
              >
                {clearing ? "Clearing..." : "Confirm"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] py-1.5 text-[11px] font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Non-intrusive Compact Sidebar Ad Slot (Desktop lg+ only) */}
        <div className="pt-1 hidden lg:block">
          <AdSlot variant="sidebar" userPlan={userPlan} onOpenPricing={onOpenPricing} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6F8] dark:bg-[#111315] text-[#0F172A] dark:text-[#F8FAFC] flex">
      {/* Desktop Left Sidebar (lg+) */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#16181A] sticky top-0 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#16181A] border-r border-[#E2E8F0] dark:border-[#2C2F33] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Panel */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Header Bar (< lg) */}
        <header className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-white/95 dark:bg-[#16181A]/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Logo size="sm" />
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          {loadingAnalytics && !analytics ? (
            <div className="h-64 flex items-center justify-center text-sm text-[#64748B] dark:text-[#8A8F98]">
              Computing Random Forest churn intelligence...
            </div>
          ) : activeView === "overview" ? (
            <OverviewView
              analytics={analytics}
              theme={theme}
              userPlan={userPlan}
              onOpenPricing={onOpenPricing}
            />
          ) : activeView === "high-risk" ? (
            <HighRiskView
              analytics={analytics}
              userPlan={userPlan}
              onOpenPricing={onOpenPricing}
            />
          ) : (
            <SimulatorView />
          )}
        </main>
      </div>

      {/* Floating Add / Edit Customer Modal */}
      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={onRefreshAnalytics}
      />
    </div>
  );
}
