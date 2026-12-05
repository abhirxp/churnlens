import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { clearAllData, fetchAnalytics, fetchStatus } from "./api";
import { clearActiveSession, getActiveSession } from "./auth";
import AuthPage from "./components/AuthPage";
import DashboardPage from "./components/DashboardPage";
import DataInputPage from "./components/DataInputPage";
import PopupAdModal from "./components/PopupAdModal";
import PricingModal from "./components/PricingModal";
import WelcomePage from "./components/WelcomePage";

const VALID_PLANS = ["free", "adfree", "pro"];

const PLAN_LABELS = {
  free: "ChurnView Free Plan (₹0/mo)",
  adfree: "ChurnView Ad-Free Plan (₹199/mo)",
  pro: "ChurnView Pro Plan (₹499/mo)",
};

const EMPTY_ANALYTICS = {
  total_customers: 0,
  active_customers: 0,
  churned_customers: 0,
  overall_churn_rate: 0,
  monthly_revenue_at_risk: 0,
  avg_tenure: 0,
  model_trained: false,
  test_accuracy: null,
  contract_breakdown: [],
  feature_importances: [],
  scatter_data: [],
  high_risk_customers: [],
};

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("churnlens_theme");
    return saved === "light" ? "light" : "dark";
  });

  const [currentUser, setCurrentUser] = useState(() => getActiveSession());

  const [userPlan, setUserPlan] = useState(() => {
    if (!getActiveSession()) {
      localStorage.removeItem("churnlens_user_plan");
      return "free";
    }
    const saved = localStorage.getItem("churnlens_user_plan");
    if (saved === "ad_free") return "adfree";
    return VALID_PLANS.includes(saved) ? saved : "free";
  });
  const [planToast, setPlanToast] = useState("");
  const [pricingOpen, setPricingOpen] = useState(false);
  const [pendingUpgrade, setPendingUpgrade] = useState(
    () => sessionStorage.getItem("churnview_pending_upgrade") === "true"
  );
  const [popupAdOpen, setPopupAdOpen] = useState(false);
  const [popupPromoIndex, setPopupPromoIndex] = useState(0);
  const pendingDatasetAdRef = useRef(false);
  const postLoadTimerRef = useRef(null);
  const lastPopupAtRef = useRef(0);
  const [step, setStep] = useState(() => {
    const savedStep = sessionStorage.getItem("churnview_step");
    if (savedStep === "input" || savedStep === "dashboard") return savedStep;
    return "welcome";
  }); // 'welcome' | 'auth' | 'input' | 'dashboard'
  const [postAuthStep, setPostAuthStep] = useState("dashboard");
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
    if (currentUser) {
      localStorage.setItem("churnlens_user_plan", userPlan);
    }
  }, [userPlan, currentUser]);

  useEffect(() => {
    if (!planToast) return;
    const timer = setTimeout(() => setPlanToast(""), 3200);
    return () => clearTimeout(timer);
  }, [planToast]);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await fetchStatus();
      setTotalCustomers(status.total_customers || 0);
      if ((status.total_customers || 0) > 0) {
        sessionStorage.setItem("churnview_guest_has_data", "true");
      }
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
      if ((data.total_customers || 0) > 0) {
        sessionStorage.setItem("churnview_guest_has_data", "true");
      }
      return data;
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const clearPostLoadTimer = useCallback(() => {
    if (postLoadTimerRef.current) {
      clearTimeout(postLoadTimerRef.current);
      postLoadTimerRef.current = null;
    }
  }, []);

  const openPopupAdIfAllowed = useCallback(() => {
    if (userPlan !== "free" || step !== "dashboard" || pricingOpen || popupAdOpen) {
      return;
    }
    const now = Date.now();
    const cooldownMs = 90_000;
    if (lastPopupAtRef.current !== 0 && now - lastPopupAtRef.current < cooldownMs) {
      return;
    }
    lastPopupAtRef.current = now;
    setPopupPromoIndex((prev) => prev + 1);
    setPopupAdOpen(true);
  }, [userPlan, step, pricingOpen, popupAdOpen]);

  const handleDatasetLoaded = useCallback(() => {
    if (userPlan === "free") {
      pendingDatasetAdRef.current = true;
    }
  }, [userPlan]);

  const handleClosePopupAd = useCallback(() => {
    setPopupAdOpen(false);
    lastPopupAtRef.current = Date.now();
  }, []);

  const handleSelectPlan = useCallback(
    (nextPlan) => {
      const normalized = VALID_PLANS.includes(nextPlan) ? nextPlan : "free";
      if (!currentUser && normalized !== "free") {
        setUserPlan("free");
        return;
      }
      setUserPlan(normalized);
      if (normalized !== "free") {
        setPopupAdOpen(false);
        pendingDatasetAdRef.current = false;
        clearPostLoadTimer();
      }
      setPlanToast(`Switched to ${PLAN_LABELS[normalized]}`);
    },
    [currentUser, clearPostLoadTimer]
  );

  const handleRequireAuthForUpgrade = useCallback(() => {
    setPendingUpgrade(true);
    sessionStorage.setItem("churnview_pending_upgrade", "true");
    setPricingOpen(false);
    setPopupAdOpen(false);
    setPostAuthStep(step === "input" ? "input" : "dashboard");
    setStep("auth");
  }, [step]);

  const handleProceedToAnalysis = useCallback(async () => {
    setStep("dashboard");
    await refreshAnalytics();
  }, [refreshAnalytics]);

  const handleGetStarted = useCallback(async () => {
    if (currentUser) {
      await handleProceedToAnalysis();
      return;
    }
    setPostAuthStep("dashboard");
    setStep("auth");
  }, [currentUser, handleProceedToAnalysis]);

  const handleAuthenticated = useCallback(
    async (session) => {
      const shouldResumeUpgrade =
        pendingUpgrade || sessionStorage.getItem("churnview_pending_upgrade") === "true";
      setPendingUpgrade(false);
      sessionStorage.removeItem("churnview_pending_upgrade");
      setCurrentUser(session);
      if (session?.isFirstTime || !localStorage.getItem("churnlens_user_plan")) {
        setUserPlan("free");
        localStorage.setItem("churnlens_user_plan", "free");
      }
      setPlanToast(`Signed in as ${session.email}`);
      if (postAuthStep === "input") {
        setStep("input");
        await refreshStatus();
      } else {
        await handleProceedToAnalysis();
      }
      if (shouldResumeUpgrade) {
        setPricingOpen(true);
      }
    },
    [pendingUpgrade, postAuthStep, handleProceedToAnalysis, refreshStatus]
  );

  const handleContinueWithoutLogin = useCallback(async () => {
    localStorage.removeItem("churnlens_user_plan");
    sessionStorage.removeItem("churnview_guest_has_data");
    sessionStorage.removeItem("churnview_pending_upgrade");
    setPendingUpgrade(false);
    lastPopupAtRef.current = 0;
    pendingDatasetAdRef.current = false;
    clearPostLoadTimer();
    setPopupAdOpen(false);
    setUserPlan("free");
    setAnalytics(EMPTY_ANALYTICS);
    setTotalCustomers(0);
    try {
      await clearAllData();
    } catch {
      // ignore if backend unavailable
    }
    setStep("dashboard");
    setPlanToast("Entered ChurnView in Guest Mode (Free Plan)");
  }, [clearPostLoadTimer]);

  const handleOpenSignIn = useCallback((returnStep = "dashboard") => {
    setPostAuthStep(returnStep);
    setStep("auth");
  }, []);

  const handleLogout = useCallback(() => {
    clearActiveSession();
    localStorage.removeItem("churnlens_user_plan");
    sessionStorage.removeItem("churnview_step");
    sessionStorage.removeItem("churnview_guest_has_data");
    sessionStorage.removeItem("churnview_pending_upgrade");
    setPendingUpgrade(false);
    lastPopupAtRef.current = 0;
    pendingDatasetAdRef.current = false;
    clearPostLoadTimer();
    setPopupAdOpen(false);
    setCurrentUser(null);
    setUserPlan("free");
    setPricingOpen(false);
    setAnalytics(EMPTY_ANALYTICS);
    setTotalCustomers(0);
    setStep("welcome");
    setPlanToast("Logged out of ChurnView");
  }, [clearPostLoadTimer]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  useEffect(() => {
    if (step === "input" || step === "dashboard" || step === "welcome") {
      sessionStorage.setItem("churnview_step", step);
    }
  }, [step]);

  useEffect(() => {
    const guestHasData = sessionStorage.getItem("churnview_guest_has_data") === "true";
    if (currentUser || guestHasData) {
      refreshStatus();
      if (step === "dashboard") {
        refreshAnalytics();
      }
    } else if (step === "dashboard") {
      setAnalytics(EMPTY_ANALYTICS);
      setTotalCustomers(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userPlan !== "free" || step !== "dashboard" || pricingOpen) {
      setPopupAdOpen(false);
      clearPostLoadTimer();
      if (userPlan !== "free") {
        pendingDatasetAdRef.current = false;
      }
    }
  }, [userPlan, step, pricingOpen, clearPostLoadTimer]);

  // Trigger interstitial ad ~1.5s after Demo Dataset or CSV/Excel upload finishes loading on dashboard
  useEffect(() => {
    if (
      userPlan === "free" &&
      step === "dashboard" &&
      !pricingOpen &&
      !loadingAnalytics &&
      (analytics?.total_customers || 0) > 0 &&
      pendingDatasetAdRef.current
    ) {
      pendingDatasetAdRef.current = false;
      clearPostLoadTimer();
      postLoadTimerRef.current = setTimeout(() => {
        openPopupAdIfAllowed();
      }, 1500);
    }
  }, [
    userPlan,
    step,
    pricingOpen,
    loadingAnalytics,
    analytics,
    clearPostLoadTimer,
    openPopupAdIfAllowed,
  ]);

  // Periodic dashboard pop-up ad every 2.5 minutes for Free tier users only
  useEffect(() => {
    if (userPlan !== "free" || step !== "dashboard" || pricingOpen || popupAdOpen) {
      return;
    }
    const interval = setInterval(() => {
      openPopupAdIfAllowed();
    }, 150_000);
    return () => clearInterval(interval);
  }, [userPlan, step, pricingOpen, popupAdOpen, openPopupAdIfAllowed]);

  useEffect(() => () => clearPostLoadTimer(), [clearPostLoadTimer]);

  const handleDataCleared = async () => {
    sessionStorage.removeItem("churnview_guest_has_data");
    setAnalytics(EMPTY_ANALYTICS);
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
          onGetStarted={handleGetStarted}
          currentUser={currentUser}
          onLogout={handleLogout}
          onSignIn={() => handleOpenSignIn("dashboard")}
        />
      ) : step === "auth" ? (
        <AuthPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onAuthenticated={handleAuthenticated}
          onContinueWithoutLogin={handleContinueWithoutLogin}
          onBackHome={() => setStep("welcome")}
          pendingUpgrade={pendingUpgrade}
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
          currentUser={currentUser}
          onLogout={handleLogout}
          onSignIn={() => handleOpenSignIn("input")}
          onDatasetLoaded={handleDatasetLoaded}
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
          currentUser={currentUser}
          onLogout={handleLogout}
          onSignIn={() => handleOpenSignIn("dashboard")}
          onDatasetLoaded={handleDatasetLoaded}
        />
      )}

      <PopupAdModal
        isOpen={popupAdOpen && !pricingOpen && step === "dashboard"}
        onClose={handleClosePopupAd}
        onGoAdFree={() => setPricingOpen(true)}
        userPlan={userPlan}
        promoIndex={popupPromoIndex}
      />

      <PricingModal
        isOpen={pricingOpen}
        onClose={() => setPricingOpen(false)}
        userPlan={userPlan}
        onSelectPlan={handleSelectPlan}
        isGuest={!currentUser}
        onRequireAuth={handleRequireAuthForUpgrade}
      />

      {planToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2.5 rounded-xl border border-[#10B981]/50 bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] px-4 py-3 text-xs font-bold shadow-xl shadow-black/20"
        >
          <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#B8F34E] shrink-0" />
          <span>{planToast}</span>
        </div>
      )}
    </>
  );
}
