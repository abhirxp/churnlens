import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Crown,
  Download,
  FileSpreadsheet,
  Filter,
  Lock,
  Mail,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { formatINR, getExportUrl } from "../../api";
import AdSlot from "../AdSlot";

const CONTRACT_FILTERS = ["All", "Monthly", "Quarterly", "Annual"];
const PAGE_SIZE = 50;

export default function HighRiskView({ analytics, userPlan = "free", onOpenPricing }) {
  const [minRisk, setMinRisk] = useState(0);
  const [contractFilter, setContractFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [copiedKey, setCopiedKey] = useState("");

  const isPro = userPlan === "pro";

  const rows = useMemo(() => {
    const list = analytics?.high_risk_customers || [];
    return list
      .filter(
        (c) =>
          c.churn_risk >= minRisk &&
          (contractFilter === "All" || c.contract_type === contractFilter)
      )
      .sort(
        (a, b) =>
          b.churn_risk - a.churn_risk || b.monthly_spend - a.monthly_spend
      );
  }, [analytics, minRisk, contractFilter]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const visibleRows = isPro
    ? rows.slice(startIdx, startIdx + PAGE_SIZE)
    : rows.slice(0, 3);
  const lockedRows = isPro ? [] : rows.slice(3, 8);
  const hasLockedRows = !isPro && rows.length > 3;

  const totalFilteredRevenue = useMemo(
    () => rows.reduce((sum, c) => sum + c.monthly_spend, 0),
    [rows]
  );

  const badgeClass = (tier) => {
    if (tier === "High") {
      return "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30";
    }
    if (tier === "Medium") {
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    }
    return "bg-[#10B981]/15 text-[#059669] dark:text-[#10B981] border-[#10B981]/30";
  };

  const progressColor = (risk) => {
    if (risk >= 50) return "bg-[#EF4444]";
    if (risk >= 25) return "bg-amber-500";
    return "bg-[#10B981]";
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // silent fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">High-Risk Customers</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#8A8F98] mt-0.5">
            Active accounts scored by the Random Forest model and sorted by highest churn risk
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={getExportUrl({
              format: "xlsx",
              scope: "high_risk",
              minRisk,
              contractType: contractFilter,
            })}
            download="churnview_high_risk_customers.xlsx"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] hover:border-[#059669] dark:hover:border-[#10B981] px-4 py-2.5 text-xs font-bold transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#059669] dark:text-[#10B981]" />
            <span>Export Excel (.xlsx)</span>
          </a>
          <a
            href={getExportUrl({
              format: "csv",
              scope: "high_risk",
              minRisk,
              contractType: contractFilter,
            })}
            download="churnview_high_risk_customers.csv"
            className="inline-flex items-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-2.5 text-xs font-extrabold transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Pro Retention Offers Banner (Locked vs Unlocked) */}
      {isPro ? (
        <div className="rounded-2xl border border-[#10B981]/40 bg-[#10B981]/10 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold">
                  ChurnView Pro: Retention Offers & Outreach Scripts Active
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A]">
                  PRO
                </span>
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] mt-0.5">
                Click <strong>Script</strong> on any row to copy ready-to-send WhatsApp & Email outreach, or export the full campaign.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={getExportUrl({
                format: "xlsx",
                scope: "campaign",
                minRisk,
                contractType: contractFilter,
              })}
              download="churnview_offer_campaign.xlsx"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/40 bg-white dark:bg-[#1E2023] hover:border-[#10B981] px-3.5 py-2 text-xs font-bold transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669] dark:text-[#10B981]" />
              <span>Export Campaign (.xlsx)</span>
            </a>
            <a
              href={getExportUrl({
                format: "csv",
                scope: "campaign",
                minRisk,
                contractType: contractFilter,
              })}
              download="churnview_offer_campaign.csv"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-3.5 py-2 text-xs font-extrabold transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Campaign (.csv)</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] dark:bg-[#16181A] border border-[#E2E8F0] dark:border-[#2C2F33] text-[#64748B] dark:text-[#8A8F98] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold">
                  AI-Guided Retention Offers & Outreach Scripts
                </h2>
                <span className="whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E2E8F0] dark:bg-[#2C2F33] text-[#64748B] dark:text-[#8A8F98]">
                  Pro Feature
                </span>
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                Unlock personalized retention offers, ready-to-send WhatsApp/Email scripts, and one-click Offer Campaign exports.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPricing}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-2.5 text-xs font-extrabold shrink-0 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrade to Pro · ₹499/mo</span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex-1 max-w-md">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-[#8A8F98]">
              <Filter className="w-3.5 h-3.5" />
              Minimum Churn Risk (%)
            </span>
            <span className="font-mono font-bold text-[#0F172A] dark:text-[#B8F34E]">
              ≥ {minRisk}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="5"
            value={minRisk}
            onChange={(e) => {
              setMinRisk(Number(e.target.value));
              setPage(1);
            }}
            className="w-full churn-slider bg-[#E2E8F0] dark:bg-[#2C2F33]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#64748B] dark:text-[#8A8F98] mr-1">
            Contract:
          </span>
          {CONTRACT_FILTERS.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setContractFilter(type);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                contractFilter === type
                  ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] border-transparent"
                  : "border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="text-xs text-[#64748B] dark:text-[#8A8F98] lg:text-right">
          <div>
            Showing <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">{rows.length}</span> active
          </div>
          <div>
            MRR: <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">{formatINR(totalFilteredRevenue)}</span>
          </div>
        </div>
      </div>

      {/* Free-tier Ad Banner above High-Risk Customers table */}
      <AdSlot variant="banner" userPlan={userPlan} onOpenPricing={onOpenPricing} />

      {/* Customer Risk Table */}
      <div className="min-w-0 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] overflow-hidden">
        {rows.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <ShieldAlert className="w-8 h-8 mx-auto text-[#64748B] dark:text-[#8A8F98] mb-3 opacity-70" />
            <div className="text-sm font-bold">No Active Customers Match Current Filters</div>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-1">
              Lower the minimum churn risk threshold or select All contract types.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98] whitespace-nowrap">
                  <th className="py-3 px-3.5 font-semibold">Customer ID</th>
                  <th className="py-3 px-2.5 font-semibold">Contract</th>
                  <th className="py-3 px-2.5 font-semibold">Tenure</th>
                  <th className="py-3 px-2.5 font-semibold">Spend</th>
                  <th className="py-3 px-2.5 font-semibold">Tickets</th>
                  <th className="py-3 px-2.5 font-semibold">Inactive</th>
                  <th className="py-3 px-2.5 font-semibold w-36">Churn Risk (%)</th>
                  <th className="py-3 px-2.5 font-semibold">Tier</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Retention Offer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]/70 dark:divide-[#2C2F33]/70">
                {visibleRows.map((row) => (
                  <tr
                    key={row.customer_id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-[#16181A]/60 transition-colors whitespace-nowrap"
                  >
                    <td className="py-3 px-3.5 font-mono font-bold text-xs">
                      {row.customer_id}
                    </td>
                    <td className="py-3 px-2.5">{row.contract_type}</td>
                    <td className="py-3 px-2.5">{row.tenure_months}m</td>
                    <td className="py-3 px-2.5 font-semibold">
                      {formatINR(row.monthly_spend)}
                    </td>
                    <td className="py-3 px-2.5">{row.support_tickets}</td>
                    <td className="py-3 px-2.5">{row.days_since_last_activity}d</td>
                    <td className="py-3 px-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#E2E8F0] dark:bg-[#2C2F33] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${progressColor(
                              row.churn_risk
                            )}`}
                            style={{ width: `${Math.min(100, Math.max(3, row.churn_risk))}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-xs w-11 text-right">
                          {row.churn_risk}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badgeClass(
                          row.risk_tier
                        )}`}
                      >
                        {row.risk_tier}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      {isPro ? (
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(row)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 hover:bg-[#10B981]/20 text-[#059669] dark:text-[#B8F34E] px-2.5 py-1 text-[11px] font-bold transition-colors"
                          title={row.retention_offer}
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Script</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenPricing}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#84CC16] dark:hover:border-[#B8F34E] text-[#64748B] dark:text-[#8A8F98] px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Pro</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pro Pagination Bar when > PAGE_SIZE rows */}
        {isPro && rows.length > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-xs">
            <span className="text-[#64748B] dark:text-[#8A8F98]">
              Showing{" "}
              <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, rows.length)}
              </strong>{" "}
              of <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{rows.length}</strong>{" "}
              active high-risk customers
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] font-semibold disabled:opacity-40 hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
              >
                Previous
              </button>
              <span className="font-mono text-[11px] px-2">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] font-semibold disabled:opacity-40 hover:border-[#84CC16] dark:hover:border-[#B8F34E]"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Blurred Remaining Rows + Frosted-Glass Pro Gate (Free & Ad-Free) */}
        {hasLockedRows && (
          <div className="relative min-h-[240px] border-t border-[#E2E8F0]/70 dark:border-[#2C2F33]/70 overflow-hidden">
            {/* Blurred Preview Rows */}
            <div
              aria-hidden="true"
              className="blur-sm select-none pointer-events-none opacity-45 overflow-hidden"
            >
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-[#E2E8F0]/70 dark:divide-[#2C2F33]/70">
                  {lockedRows.map((row) => (
                    <tr key={row.customer_id} className="whitespace-nowrap">
                      <td className="py-3 px-3.5 font-mono font-bold text-xs">
                        {row.customer_id}
                      </td>
                      <td className="py-3 px-2.5">{row.contract_type}</td>
                      <td className="py-3 px-2.5">{row.tenure_months}m</td>
                      <td className="py-3 px-2.5 font-semibold">
                        {formatINR(row.monthly_spend)}
                      </td>
                      <td className="py-3 px-2.5">{row.support_tickets}</td>
                      <td className="py-3 px-2.5">{row.days_since_last_activity}d</td>
                      <td className="py-3 px-2.5 w-36">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#E2E8F0] dark:bg-[#2C2F33] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${progressColor(row.churn_risk)}`}
                              style={{ width: `${Math.min(100, Math.max(3, row.churn_risk))}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-xs w-11 text-right">
                            {row.churn_risk}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badgeClass(
                            row.risk_tier
                          )}`}
                        >
                          {row.risk_tier}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] px-2.5 py-1 text-[11px]">
                          <Lock className="w-3 h-3" />
                          Pro
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Frosted-Glass CTA Overlay */}
            <div className="absolute inset-0 flex items-center justify-center p-4 bg-gradient-to-b from-white/55 via-white/80 to-white/95 dark:from-[#1E2023]/55 dark:via-[#1E2023]/80 dark:to-[#1E2023]/95 backdrop-blur-[2px]">
              <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white/95 dark:bg-[#16181A]/95 p-5 sm:p-6 text-center shadow-2xl">
                <div className="mx-auto w-10 h-10 rounded-xl bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#059669] dark:text-[#B8F34E] flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
                  Unlock all {rows.length} high-risk customers with Pro (₹499/mo)
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-1">
                  Showing top 3 highest-churn customers · {rows.length - 3} more accounts hidden
                </p>
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-5 py-2.5 text-xs font-extrabold shadow-md shadow-[#84CC16]/20 dark:shadow-[#B8F34E]/15 transition-all"
                >
                  <Crown className="w-4 h-4" />
                  <span>Upgrade to Pro</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Outreach Script Modal (Pro) */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#E2E8F0] dark:border-[#2C2F33]">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-[#B8F34E]">
                  Personalized Outreach · {selectedCustomer.customer_id}
                </div>
                <h3 className="text-base font-extrabold mt-0.5">
                  {selectedCustomer.retention_offer}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close outreach script modal"
                className="p-1.5 rounded-lg text-[#64748B] dark:text-[#8A8F98] hover:bg-[#F1F5F9] dark:hover:bg-[#2C2F33]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
              {/* WhatsApp Script */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] dark:text-[#10B981]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp Message
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedCustomer.whatsapp_script, "wa")}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023]"
                  >
                    {copiedKey === "wa" ? (
                      <>
                        <Check className="w-3 h-3 text-[#10B981]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {selectedCustomer.whatsapp_script}
                </p>
              </div>

              {/* Email Script */}
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] dark:text-[#B8F34E]">
                    <Mail className="w-3.5 h-3.5" />
                    Email Template
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `Subject: ${selectedCustomer.email_subject}\n\n${selectedCustomer.email_body}`,
                        "email"
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023]"
                  >
                    {copiedKey === "email" ? (
                      <>
                        <Check className="w-3 h-3 text-[#10B981]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="text-xs font-bold mb-1.5">
                  Subject: {selectedCustomer.email_subject}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {selectedCustomer.email_body}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
