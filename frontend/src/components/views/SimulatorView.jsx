import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { formatINR, predictWhatIf } from "../../api";

const CONTRACTS = ["Monthly", "Quarterly", "Annual"];

export default function SimulatorView() {
  const [inputs, setInputs] = useState({
    tenure_months: 6,
    monthly_spend: 2800,
    support_tickets: 3,
    days_since_last_activity: 28,
    contract_type: "Monthly",
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await predictWhatIf(inputs);
        if (active) setPrediction(res);
      } catch {
        // silent
      } finally {
        if (active) setLoading(false);
      }
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [inputs]);

  const prob = prediction?.churn_probability ?? 0;
  const tier = prediction?.risk_tier ?? "Medium";

  const bannerTheme =
    tier === "High"
      ? {
          wrap: "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#DC2626] dark:text-[#FCA5A5]",
          icon: <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />,
          gauge: "text-[#EF4444]",
          bar: "bg-[#EF4444]",
          pill: "bg-[#EF4444]/15 text-[#EF4444]",
        }
      : tier === "Medium"
      ? {
          wrap: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />,
          gauge: "text-amber-500",
          bar: "bg-amber-500",
          pill: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        }
      : {
          wrap: "border-[#10B981]/40 bg-[#10B981]/10 text-[#059669] dark:text-[#6EE7B7]",
          icon: <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />,
          gauge: "text-[#059669] dark:text-[#10B981]",
          bar: "bg-[#10B981]",
          pill: "bg-[#10B981]/15 text-[#059669] dark:text-[#10B981]",
        };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">What-If Simulator</h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#8A8F98] mt-0.5">
          Adjust customer attributes to simulate real-time churn probability and retention strategy
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Controls Panel */}
        <div className="lg:col-span-3 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-6 space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal className="w-4 h-4 text-[#059669] dark:text-[#B8F34E]" />
            <span>Customer Scenario Parameters</span>
          </div>

          {/* Contract Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#64748B] dark:text-[#8A8F98] mb-2">
              Contract Type
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {CONTRACTS.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInputs((prev) => ({ ...prev, contract_type: type }))}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    inputs.contract_type === type
                      ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] border-transparent shadow-sm"
                      : "border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Tenure Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span>Tenure (Months)</span>
              <span className="font-mono font-bold text-[#0F172A] dark:text-[#B8F34E]">
                {inputs.tenure_months} mos
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="60"
              value={inputs.tenure_months}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, tenure_months: Number(e.target.value) }))
              }
              className="w-full churn-slider bg-[#E2E8F0] dark:bg-[#2C2F33]"
            />
          </div>

          {/* Monthly Spend Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span>Monthly Spend (₹)</span>
              <span className="font-mono font-bold text-[#0F172A] dark:text-[#B8F34E]">
                {formatINR(inputs.monthly_spend)}
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="15000"
              step="250"
              value={inputs.monthly_spend}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, monthly_spend: Number(e.target.value) }))
              }
              className="w-full churn-slider bg-[#E2E8F0] dark:bg-[#2C2F33]"
            />
          </div>

          {/* Support Tickets Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span>Support Tickets</span>
              <span className="font-mono font-bold text-[#0F172A] dark:text-[#B8F34E]">
                {inputs.support_tickets} tickets
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="12"
              value={inputs.support_tickets}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, support_tickets: Number(e.target.value) }))
              }
              className="w-full churn-slider bg-[#E2E8F0] dark:bg-[#2C2F33]"
            />
          </div>

          {/* Days Since Last Activity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span>Days Since Last Activity</span>
              <span className="font-mono font-bold text-[#0F172A] dark:text-[#B8F34E]">
                {inputs.days_since_last_activity} days
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              value={inputs.days_since_last_activity}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  days_since_last_activity: Number(e.target.value),
                }))
              }
              className="w-full churn-slider bg-[#E2E8F0] dark:bg-[#2C2F33]"
            />
          </div>
        </div>

        {/* Prediction Card */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
                  Predicted Churn Probability
                </span>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${bannerTheme.pill}`}>
                  {tier} Risk
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className={`text-5xl font-extrabold tracking-tight ${bannerTheme.gauge}`}>
                  {prob}%
                </span>
                {loading && (
                  <span className="text-xs text-[#64748B] dark:text-[#8A8F98]">Updating...</span>
                )}
              </div>

              <div className="mt-4 h-3 w-full rounded-full bg-[#E2E8F0] dark:bg-[#2C2F33] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${bannerTheme.bar}`}
                  style={{ width: `${Math.min(100, Math.max(3, prob))}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-[#64748B] dark:text-[#8A8F98]">
                {prediction?.model_trained
                  ? "Scored live by your trained Random Forest model."
                  : "Scored using heuristic rules (load 10+ mixed records for Random Forest)."}
              </p>
            </div>

            {/* Color-Coded Retention Recommendation Banner */}
            <div className={`mt-6 rounded-2xl border p-4 flex items-start gap-3 ${bannerTheme.wrap}`}>
              {bannerTheme.icon}
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider mb-1">
                  Retention Playbook
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {prediction?.recommendation || "Adjust sliders to simulate customer retention scenarios."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
