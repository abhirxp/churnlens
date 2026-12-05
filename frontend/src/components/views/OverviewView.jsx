import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Clock,
  IndianRupee,
  TrendingDown,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { formatINR } from "../../api";
import AdSlot from "../AdSlot";

export default function OverviewView({
  analytics,
  theme,
  userPlan = "free",
  onOpenPricing,
}) {
  const isDark = theme === "dark";
  const [donutMetric, setDonutMetric] = useState("total"); // 'total' | 'churned'

  const colors = useMemo(
    () => ({
      lime: isDark ? "#B8F34E" : "#84CC16",
      emerald: isDark ? "#10B981" : "#059669",
      slate: isDark ? "#64748B" : "#94A3B8",
      danger: "#EF4444",
      grid: isDark ? "#2C2F33" : "#E2E8F0",
      axis: isDark ? "#8A8F98" : "#64748B",
      tooltipBg: isDark ? "#16181A" : "#FFFFFF",
      tooltipBorder: isDark ? "#2C2F33" : "#E2E8F0",
      text: isDark ? "#F8FAFC" : "#0F172A",
    }),
    [isDark]
  );

  const contractColors = {
    Monthly: colors.lime,
    Quarterly: colors.emerald,
    Annual: colors.slate,
  };

  const activeScatter = useMemo(
    () => (analytics?.scatter_data || []).filter((d) => d.churned === 0),
    [analytics]
  );
  const churnedScatter = useMemo(
    () => (analytics?.scatter_data || []).filter((d) => d.churned === 1),
    [analytics]
  );

  const donutTotal = useMemo(() => {
    const list = analytics?.contract_breakdown || [];
    return list.reduce((sum, item) => sum + (item[donutMetric] || 0), 0);
  }, [analytics, donutMetric]);

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {/* Top Bar with Model Accuracy Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Overview</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#8A8F98] mt-0.5">
            Portfolio health, contract exposure, and Random Forest churn drivers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {analytics.total_customers >= 20 && analytics.test_accuracy !== null ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-bold text-[#059669] dark:text-[#10B981]">
              <Award className="w-4 h-4" />
              <span>80/20 RF Test Accuracy: {analytics.test_accuracy}%</span>
            </div>
          ) : analytics.model_trained ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#84CC16]/40 bg-[#84CC16]/10 dark:bg-[#B8F34E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#4d7c0f] dark:text-[#B8F34E]">
              <Award className="w-4 h-4" />
              <span>RF Model Trained ({analytics.total_customers} rows · 20+ needed for 80/20 split)</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              <span>Heuristic Scoring (Need 10+ rows with both Active & Churned for RF)</span>
            </div>
          )}
        </div>
      </div>

      {/* Row of 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
              Total Customers
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#84CC16]/15 dark:bg-[#B8F34E]/15 flex items-center justify-center text-[#4d7c0f] dark:text-[#B8F34E]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight">
            {analytics.total_customers}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
            {analytics.active_customers} Active · {analytics.churned_customers} Churned
          </div>
        </div>

        {/* KPI 2 */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
              Overall Churn Rate
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EF4444]/15 flex items-center justify-center text-[#EF4444]">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-[#EF4444]">
            {analytics.overall_churn_rate}%
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
            {analytics.churned_customers} of {analytics.total_customers} accounts lost
          </div>
        </div>

        {/* KPI 3 */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
              Monthly Revenue at Risk
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 flex items-center justify-center text-[#059669] dark:text-[#10B981]">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight">
            {formatINR(analytics.monthly_revenue_at_risk)}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
            Active customers with ≥ 50% churn risk
          </div>
        </div>

        {/* KPI 4 */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
              Avg. Tenure
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#84CC16]/15 dark:bg-[#B8F34E]/15 flex items-center justify-center text-[#4d7c0f] dark:text-[#B8F34E]">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight">
            {analytics.avg_tenure}{" "}
            <span className="text-base font-semibold text-[#64748B] dark:text-[#8A8F98]">mos</span>
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-[#8A8F98]">
            Mean relationship duration
          </div>
        </div>
      </div>

      {/* Slim Leaderboard Ad Banner below KPI cards */}
      <AdSlot variant="banner" userPlan={userPlan} onOpenPricing={onOpenPricing} />

      {/* 2-Column Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Donut Chart by Contract Type */}
        <div className="min-w-0 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold">Breakdown by Contract Type</h2>
              <p className="text-xs text-[#64748B] dark:text-[#8A8F98]">
                Customer distribution & churn concentration
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
              <button
                type="button"
                onClick={() => setDonutMetric("total")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  donutMetric === "total"
                    ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A]"
                    : "text-[#64748B] dark:text-[#8A8F98]"
                }`}
              >
                All Accounts
              </button>
              <button
                type="button"
                onClick={() => setDonutMetric("churned")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  donutMetric === "churned"
                    ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A]"
                    : "text-[#64748B] dark:text-[#8A8F98]"
                }`}
              >
                Churned
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="relative h-[300px] w-full">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.contract_breakdown}
                    dataKey={donutMetric}
                    nameKey="contract_type"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {(analytics.contract_breakdown || []).map((entry) => (
                      <Cell
                        key={entry.contract_type}
                        fill={contractColors[entry.contract_type] || colors.slate}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const item = payload[0]?.payload;
                      const val = payload[0]?.value ?? 0;
                      return (
                        <div className="rounded-xl border border-[#2C2F33] bg-[#16181A] px-3.5 py-2.5 shadow-xl text-xs text-[#FFFFFF]">
                          <div className="font-bold text-[#FFFFFF]">
                            {item?.contract_type}
                          </div>
                          <div className="mt-0.5 text-[#FFFFFF]">
                            {val} accounts ({item?.churn_rate}% churn)
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center label */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold">{donutTotal}</span>
                <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8A8F98]">
                  {donutMetric === "total" ? "Customers" : "Churned"}
                </span>
              </div>
            </div>

            {/* Custom Contract Legend */}
            <div className="space-y-3">
              {(analytics.contract_breakdown || []).map((item) => (
                <div
                  key={item.contract_type}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: contractColors[item.contract_type] }}
                    />
                    <div>
                      <div className="text-xs font-bold">{item.contract_type}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#8A8F98]">
                        {item.total} total · {item.churned} churned
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-extrabold ${
                      item.churn_rate >= 40
                        ? "text-[#EF4444]"
                        : "text-[#059669] dark:text-[#10B981]"
                    }`}
                  >
                    {item.churn_rate}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Horizontal Bar Chart of Top Churn Drivers */}
        <div className="min-w-0 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold">Top Churn Drivers</h2>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98]">
              Random Forest feature importance (%) across your portfolio
            </p>
          </div>

          {analytics.feature_importances && analytics.feature_importances.length > 0 ? (
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={analytics.feature_importances}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke={colors.grid}
                  />
                  <XAxis
                    type="number"
                    domain={[0, "dataMax + 5"]}
                    tick={{ fill: colors.axis, fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    width={130}
                    tick={{ fill: colors.text, fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)" }}
                    contentStyle={{
                      backgroundColor: colors.tooltipBg,
                      borderColor: colors.tooltipBorder,
                      borderRadius: "12px",
                      color: colors.text,
                      fontSize: "12px",
                    }}
                    formatter={(value) => [`${value}%`, "Importance"]}
                  />
                  <Bar
                    dataKey="importance"
                    fill={colors.emerald}
                    radius={[0, 8, 8, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[#64748B] dark:text-[#8A8F98] text-center px-6 py-12">
              Feature importances appear once at least 10 customer records with both Active and Churned accounts are loaded.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Full-Width Scatter Plot: Tenure vs Monthly Spend */}
      <div className="min-w-0 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold">Tenure vs. Monthly Spend</h2>
            <p className="text-xs text-[#64748B] dark:text-[#8A8F98]">
              Bubble size reflects support ticket volume · Hover any point to inspect account details
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: colors.lime }}
              />
              Active
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: colors.danger }}
              />
              Churned
            </span>
          </div>
        </div>

        <div className="w-full h-[300px]">
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
              <XAxis
                type="number"
                dataKey="tenure_months"
                name="Tenure"
                unit="m"
                tick={{ fill: colors.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="monthly_spend"
                name="Monthly Spend"
                tickFormatter={(v) => `₹${v}`}
                tick={{ fill: colors.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <ZAxis
                type="number"
                dataKey="support_tickets"
                range={[50, 320]}
                name="Support Tickets"
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: colors.axis }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const pt = payload[0].payload;
                  return (
                    <div
                      className="rounded-xl border px-3.5 py-2.5 shadow-lg text-xs space-y-1"
                      style={{
                        backgroundColor: colors.tooltipBg,
                        borderColor: colors.tooltipBorder,
                        color: colors.text,
                      }}
                    >
                      <div className="font-bold flex items-center justify-between gap-4">
                        <span className="font-mono">{pt.customer_id}</span>
                        <span
                          className={
                            pt.churned === 1
                              ? "text-[#EF4444]"
                              : "text-[#059669] dark:text-[#10B981]"
                          }
                        >
                          {pt.status}
                        </span>
                      </div>
                      <div>Contract: {pt.contract_type}</div>
                      <div>Tenure: {pt.tenure_months} mos</div>
                      <div>Spend: {formatINR(pt.monthly_spend)}/mo</div>
                      <div>Tickets: {pt.support_tickets}</div>
                      <div>Inactive: {pt.days_since_last_activity} days</div>
                    </div>
                  );
                }}
              />
              <Scatter name="Active" data={activeScatter} fill={colors.lime} fillOpacity={0.85} />
              <Scatter name="Churned" data={churnedScatter} fill={colors.danger} fillOpacity={0.85} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
