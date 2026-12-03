import React, { useCallback, useEffect, useState } from "react";
import { fetchAnalytics, fetchStatus } from "./api";
import DashboardPage from "./components/DashboardPage";
import DataInputPage from "./components/DataInputPage";
import PricingModal from "./components/PricingModal";
import WelcomePage from "./components/WelcomePage";

const VALID_PLANS = ["free", "ad_free", "pro"];

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("churnlens_theme");
    return saved === "light" ? "light" : "dark";
  });

  const [userPlan, setUserPlan] = useState(() => {
    const saved = localStorage.getItem("churnlens_user_plan");
    return VALID_PLANS.includes(saved) ? saved : "free";
  });

  const [pricingOpen, setPricingOpen] = useState(false);
  const [step, setStep] = useState("welcome"); // 'welcome' | 'input' | 'dashboard'
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("churnlens_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("churnlens_user_plan", userPlan);
  }, [userPlan]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await fetchStatus();
      setTotalCustomers(status.total_customers || 0);
      return status;
    } catch {
      return null;
    }
  }, []);

  const refreshAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const data = await fetchAnalytics();
      setAnalytics(data);
      setTotalCustomers(data.total_customers || 0);
      return data;
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const handleProceedToAnalysis = async () => {
    setStep("dashboard");
    await refreshAnalytics();
  };

  const handleDataCleared = async () => {
    setAnalytics(null);
    setTotalCustomers(0);
    setStep("input");
    await refreshStatus();
  };

  return (
    <>
      {step === "welcome" ? (
        <WelcomePage
          theme={theme}
          onToggleTheme={toggleTheme}
          totalCustomers={totalCustomers}
          onGetStarted={() => setStep("input")}
        />
      ) : step === "input" ? (
        <DataInputPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onBackHome={() => setStep("welcome")}
          onProceedToAnalysis={handleProceedToAnalysis}
          totalCustomers={totalCustomers}
          onDataUpdated={refreshStatus}
          userPlan={userPlan}
          onOpenPricing={() => setPricingOpen(true)}
        />
      ) : (
        <DashboardPage
          theme={theme}
          onToggleTheme={toggleTheme}
          analytics={analytics}
          loadingAnalytics={loadingAnalytics}
          onRefreshAnalytics={refreshAnalytics}
          onNavigateInput={() => setStep("input")}
          onDataCleared={handleDataCleared}
          userPlan={userPlan}
          onOpenPricing={() => setPricingOpen(true)}
        />
      )}

      <PricingModal
        isOpen={pricingOpen}
        onClose={() => setPricingOpen(false)}
        userPlan={userPlan}
        onSelectPlan={setUserPlan}
      />
    </>
  );
}
