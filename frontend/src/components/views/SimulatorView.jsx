import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Crown,
  Headset,
  Lock,
  MailCheck,
  Repeat,
  Rocket,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { formatINR, predictWhatIf } from "../../api";
import AdSlot from "../AdSlot";

const CONTRACTS = ["Monthly", "Quarterly", "Annual"];

function buildRetentionPlaybook(inputs, tier, prob) {
  if (tier === "Low") {
    const lowPoints = [
      {
        id: "low-checkin",
        icon: MailCheck,
        title: "Send a Satisfaction & Value Check-In",
        why: `Simulated churn risk is low (${prob}%) with ${inputs.tenure_months} month(s) on ${
          inputs.contract_type === "Annual" ? "an" : "a"
        } ${inputs.contract_type} plan.`,
        next: "Send a short quarterly pulse check or appreciation note confirming their team is hitting key goals.",
      },
      {
        id: "low-referral",
        icon: Award,
        title: "Invite for a Referral or Product Review",
        why: `Stable engagement (${inputs.days_since_last_activity}d since activity, ${inputs.support_tickets} support ticket(s)) makes this a strong advocate profile.`,
        next: "Ask the primary champion for a short customer review or share a referral bonus link.",
      },
      {
        id: "low-upsell",
        icon: TrendingUp,
        title:
          inputs.monthly_spend >= 5000
            ? "Explore VIP Expansion & Multi-Seat Upsell"
            : "Present Next-Tier Feature & Plan Upgrades",
        why: `At ${formatINR(inputs.monthly_spend)}/mo spend and low churn risk, the account is primed for healthy expansion.`,
        next:
          inputs.contract_type === "Monthly"
            ? "Introduce an Annual plan incentive alongside premium analytics add-ons before next billing."
            : "Schedule an account expansion review highlighting advanced automation and team seat bundles.",
      },
    ];

    return {
      priorityLabel: "Low Risk",
      subtitle: "Maintain & Grow — keep momentum high and unlock expansion value.",
      points: lowPoints,
    };
  }

  const points = [];

  if (inputs.contract_type === "Monthly") {
    points.push({
      id: "contract",
      icon: Repeat,
      title: "Switch to an Annual or Quarterly Plan",
      why: "Monthly contracts carry the highest churn risk due to zero switching commitment.",
      next: "Offer a 15%–20% discount or 1 complimentary month to lock in an Annual or Quarterly term.",
    });
  }

  if (inputs.support_tickets >= 3) {
    points.push({
      id: "tickets",
      icon: Headset,
      title: "Resolve Open Support Friction Immediately",
      why: `Customer has logged ${inputs.support_tickets} support tickets, pointing to unresolved product friction.`,
      next: "Assign a senior support rep for a priority root-cause 1-on-1 call within 24 hours.",
    });
  }

  if (inputs.days_since_last_activity >= 20) {
    points.push({
      id: "inactivity",
      icon: CalendarClock,
      title: "Trigger a Re-Engagement Check-In",
      why: `Customer has been inactive for ${inputs.days_since_last_activity} days, signaling dropping adoption.`,
      next: "Send a personalized re-engagement email and offer a quick 15-minute workflow walkthrough.",
    });
  }

  if (inputs.tenure_months < 6) {
    points.push({
      id: "tenure",
      icon: Rocket,
      title: "Run an Early-Stage Onboarding Check-In",
      why: `Tenure is only ${inputs.tenure_months} month(s), when early time-to-value gaps trigger fast churn.`,
      next: "Schedule a guided onboarding review to ensure core integrations and team setup are complete.",
    });
  }

  if (inputs.monthly_spend >= 5000) {
    points.push({
      id: "vip",
      icon: Crown,
      title: "Flag as Priority VIP Account",
      why: `High monthly spend (${formatINR(inputs.monthly_spend)}/mo) puts significant recurring revenue at stake.`,
      next: "Escalate directly to an Account Manager for executive outreach and a tailored retention credit.",
    });
  }

  if (points.length === 0) {
    points.push(
      {
        id: "proactive-review",
        icon: ClipboardList,
        title: "Schedule a Proactive Account Health Review",
        why: `Simulated ${prob}% churn risk places this ${inputs.contract_type} account in the ${tier} watch zone.`,
        next: "Reach out with a 15-minute value review to uncover any unspoken workflow or pricing concerns.",
      },
      {
        id: "adoption-tips",
        icon: Sparkles,
        title: "Share Targeted Feature Adoption Tips",
        why: `With ${inputs.days_since_last_activity}d inactivity and ${inputs.support_tickets} ticket(s), deeper stickiness will reduce risk.`,
        next: "Send 2–3 tailored tips or templates tied to their highest-value use cases and monitor weekly usage.",
      }
    );
  }

  return {
    priorityLabel: tier === "High" ? "High Priority" : "Medium Priority",
    subtitle:
      tier === "High"
        ? "Immediate Intervention — execute these retention steps within 24–48 hours."
        : "Proactive Watch — address friction signals early before risk escalates.",
    points,
  };
}

export default function SimulatorView({ userPlan = "free", onOpenPricing }) {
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
  const isPro = userPlan === "pro";

  const playbook = useMemo(
    () => buildRetentionPlaybook(inputs, tier, prob),
    [inputs, tier, prob]
  );

  const bannerTheme =
    tier === "High"
      ? {
          wrap: "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#DC2626] dark:text-[#FCA5A5]",
          icon: <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0" />,
          gauge: "text-[#EF4444]",
          bar: "bg-[#EF4444]",
          pill: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
          bulletNum: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
        }
      : tier === "Medium"
      ? {
          wrap: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          gauge: "text-amber-500",
          bar: "bg-amber-500",
          pill: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
          bulletNum: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
        }
      : {
          wrap: "border-[#10B981]/40 bg-[#10B981]/10 text-[#059669] dark:text-[#6EE7B7]",
          icon: <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />,
          gauge: "text-[#059669] dark:text-[#10B981]",
          bar: "bg-[#10B981]",
          pill: "bg-[#10B981]/15 text-[#059669] dark:text-[#B8F34E] border-[#10B981]/30",
          bulletNum: "bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#4d7c0f] dark:text-[#B8F34E] border-[#84CC16]/30 dark:border-[#B8F34E]/30",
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
        <div className="lg:col-span-3 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6 space-y-6">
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
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
                  Predicted Churn Probability
                </span>
                <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${bannerTheme.pill}`}>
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

            {/* Scenario Snapshot Pills */}
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#2C2F33] space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8A8F98]">
                Active Risk Signals
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  {inputs.contract_type} Plan
                </span>
                <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  {inputs.tenure_months}m Tenure
                </span>
                <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  {formatINR(inputs.monthly_spend)}/mo
                </span>
                <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  {inputs.support_tickets} Tickets
                </span>
                <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  {inputs.days_since_last_activity}d Inactive
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Point-Wise Retention Playbook Card */}
      <section
        aria-label="Retention Playbook"
        className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#2C2F33]">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-xl border ${bannerTheme.wrap}`}>
              {bannerTheme.icon}
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">Retention Playbook</h2>
              <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                {playbook.subtitle}
              </p>
            </div>
          </div>

          <span
            className={`self-start sm:self-center inline-flex items-center px-3 py-1 rounded-full border text-xs font-extrabold whitespace-nowrap ${bannerTheme.pill}`}
          >
            {playbook.priorityLabel}
          </span>
        </div>

        <div className="relative min-h-[260px] overflow-hidden rounded-xl">
          <ol
            aria-hidden={!isPro}
            className={`space-y-3.5 ${
              userPlan === "pro"
                ? ""
                : "blur-sm select-none pointer-events-none opacity-45"
            }`}
          >
            {playbook.points.map((point, index) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.id}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] p-4 flex flex-col sm:flex-row sm:items-start gap-3.5"
                >
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-extrabold flex items-center justify-center ${bannerTheme.bulletNum}`}
                    >
                      {index + 1}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-white dark:bg-[#1E2023] border border-[#E2E8F0] dark:border-[#2C2F33] flex items-center justify-center text-[#059669] dark:text-[#B8F34E]">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {point.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      <span className="font-bold text-[#0F172A] dark:text-[#CBD5E1]">
                        Why It Matters:{" "}
                      </span>
                      {point.why}
                    </p>
                    <p className="text-xs leading-relaxed text-[#334155] dark:text-[#E2E8F0]">
                      <span className="font-bold text-[#059669] dark:text-[#B8F34E]">
                        What to Do Next:{" "}
                      </span>
                      {point.next}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {userPlan !== "pro" && (
            <div className="absolute inset-0 flex items-center justify-center p-4 bg-gradient-to-b from-white/55 via-white/80 to-white/95 dark:from-[#1E2023]/55 dark:via-[#1E2023]/80 dark:to-[#1E2023]/95 backdrop-blur-[2px]">
              <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white/95 dark:bg-[#16181A]/95 p-5 sm:p-6 text-center shadow-2xl">
                <div className="mx-auto w-10 h-10 rounded-xl bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 text-[#059669] dark:text-[#B8F34E] flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
                  Unlock the Retention Playbook with Pro (₹499/mo)
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-1">
                  Get step-by-step, tailored retention actions for every simulated scenario.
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
          )}
        </div>
      </section>

      {/* Free-tier bottom Ad Slot */}
      <AdSlot variant="banner" userPlan={userPlan} onOpenPricing={onOpenPricing} />
    </div>
  );
}
