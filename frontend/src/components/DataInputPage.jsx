import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Database,
  Download,
  FileSpreadsheet,
  PlusCircle,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import {
  fetchCustomers,
  formatINR,
  getTemplateDownloadUrl,
  loadDemoDataset,
  saveCustomer,
  uploadDataset,
} from "../api";
import AdSlot from "./AdSlot";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";

const INITIAL_FORM = {
  customer_id: "",
  tenure_months: 12,
  monthly_spend: 2500,
  support_tickets: 1,
  contract_type: "Monthly",
  days_since_last_activity: 10,
  churned: 0,
};

export default function DataInputPage({
  theme,
  onToggleTheme,
  onBackHome,
  onProceedToAnalysis,
  totalCustomers,
  onDataUpdated,
  userPlan = "free",
  onOpenPricing,
  currentUser,
  onLogout,
  onSignIn,
  onDatasetLoaded,
}) {
  const [inputMode, setInputMode] = useState("upload"); // 'upload' | 'manual'
  const [importMode, setImportMode] = useState("replace"); // 'replace' | 'append'
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [recentRows, setRecentRows] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const fileInputRef = useRef(null);

  const loadRecent = useCallback(async () => {
    try {
      const data = await fetchCustomers(5);
      setRecentRows(data.recent || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent, totalCustomers]);

  const handleFileProcess = async (file) => {
    if (!file) return;
    setErrorMsg("");
    setSuccessMsg("");

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".csv") && !lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls")) {
      setErrorMsg("Invalid file type. Please upload a .csv or .xlsx file.");
      return;
    }

    setUploading(true);
    try {
      const res = await uploadDataset(file, importMode);
      setSuccessMsg(
        `Successfully imported ${res.imported_rows} row${res.imported_rows === 1 ? "" : "s"} (${
          importMode === "replace" ? "replaced existing data" : "appended / updated"
        }). Total in database: ${res.total_rows}.`
      );
      await onDataUpdated();
      await loadRecent();
      onDatasetLoaded?.();
    } catch (err) {
      setErrorMsg(err.message || "Failed to validate and import file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleLoadDemo = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoadingDemo(true);
    try {
      await loadDemoDataset();
      await onDataUpdated();
      onDatasetLoaded?.();
      onProceedToAnalysis();
    } catch (err) {
      setErrorMsg(err.message || "Could not load demo dataset.");
    } finally {
      setLoadingDemo(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!form.customer_id.trim()) {
      setErrorMsg("Customer ID is required.");
      return;
    }
    setSavingManual(true);
    try {
      const res = await saveCustomer({
        ...form,
        customer_id: form.customer_id.trim(),
        tenure_months: Number(form.tenure_months),
        monthly_spend: Number(form.monthly_spend),
        support_tickets: Number(form.support_tickets),
        days_since_last_activity: Number(form.days_since_last_activity),
        churned: Number(form.churned),
      });
      setSuccessMsg(`Saved customer ${res.customer.customer_id} to SQLite.`);
      setForm((prev) => ({ ...INITIAL_FORM, contract_type: prev.contract_type }));
      await onDataUpdated();
      await loadRecent();
      onDatasetLoaded?.();
    } catch (err) {
      setErrorMsg(err.message || "Could not save customer.");
    } finally {
      setSavingManual(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] dark:bg-[#111315] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col">
      {/* Top Header */}
      <header className="border-b border-[#E2E8F0] dark:border-[#2C2F33] bg-white/80 dark:bg-[#16181A]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-5 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to Home"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] px-2.5 sm:px-3 py-1.5 text-xs font-semibold hover:border-[#84CC16] dark:hover:border-[#B8F34E] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Home</span>
            </button>
            <Logo size="sm" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {totalCustomers > 0 && (
              <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#1E2023] px-3 py-1 text-xs font-medium text-[#64748B] dark:text-[#8A8F98]">
                <Database className="w-3.5 h-3.5 text-[#059669] dark:text-[#10B981]" />
                {totalCustomers} records ready
              </span>
            )}
            <button
              type="button"
              onClick={onOpenPricing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] hover:border-[#84CC16] dark:hover:border-[#B8F34E] px-2.5 sm:px-3 py-2 text-xs font-bold transition-colors"
            >
              <Crown className="w-3.5 h-3.5 text-[#059669] dark:text-[#B8F34E]" />
              <span className="hidden xs:inline sm:inline">
                {userPlan === "pro" ? "Pro" : userPlan === "adfree" ? "Ad-Free" : "Upgrade"}
              </span>
            </button>
            <UserMenu user={currentUser} onLogout={onLogout} onSignIn={onSignIn} />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Title & Segmented Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Load Customer Data
            </h1>
            <p className="text-sm text-[#64748B] dark:text-[#8A8F98] mt-1">
              Import a CSV/Excel file, use the 120-row demo dataset, or enter records manually.
            </p>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#16181A] self-start shrink-0">
            <button
              type="button"
              onClick={() => {
                setInputMode("upload");
                setErrorMsg("");
              }}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all text-center sm:whitespace-nowrap ${
                inputMode === "upload"
                  ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm"
                  : "text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              Upload Dataset (CSV / Excel)
            </button>
            <button
              type="button"
              onClick={() => {
                setInputMode("manual");
                setErrorMsg("");
              }}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all text-center sm:whitespace-nowrap ${
                inputMode === "manual"
                  ? "bg-[#84CC16] dark:bg-[#B8F34E] text-[#0F172A] shadow-sm"
                  : "text-[#64748B] dark:text-[#8A8F98] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              Enter Data Manually
            </button>
          </div>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-sm text-[#DC2626] dark:text-[#FCA5A5]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#EF4444]" />
            <div>
              <div className="font-semibold">Validation / Import Error</div>
              <div className="mt-0.5 text-xs sm:text-sm opacity-90">{errorMsg}</div>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#10B981]/40 bg-[#10B981]/10 p-4 text-sm text-[#059669] dark:text-[#6EE7B7]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#10B981]" />
            <div>
              <div className="font-semibold">Data Saved</div>
              <div className="mt-0.5 text-xs sm:text-sm opacity-90">{successMsg}</div>
            </div>
          </div>
        )}

        {inputMode === "upload" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload Zone */}
            <div className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-6 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-base font-bold">Upload CSV or Excel</h2>
                  <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                    Instant schema validation against the 7 required customer columns
                  </p>
                </div>

                {/* Replace vs Append toggle */}
                <div className="inline-flex p-1 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A]">
                  <button
                    type="button"
                    onClick={() => setImportMode("replace")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      importMode === "replace"
                        ? "bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                        : "text-[#64748B] dark:text-[#8A8F98]"
                    }`}
                  >
                    Replace All Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode("append")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      importMode === "append"
                        ? "bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                        : "text-[#64748B] dark:text-[#8A8F98]"
                    }`}
                  >
                    Append / Update
                  </button>
                </div>
              </div>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-150 ${
                  isDragging
                    ? "border-[#84CC16] dark:border-[#B8F34E] bg-[#84CC16]/10 dark:bg-[#B8F34E]/10"
                    : "border-[#CBD5E1] dark:border-[#2C2F33] hover:border-[#84CC16] dark:hover:border-[#B8F34E] bg-[#F8FAFC] dark:bg-[#16181A]/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => handleFileProcess(e.target.files?.[0])}
                />
                <div className="mx-auto w-12 h-12 rounded-2xl bg-[#84CC16]/15 dark:bg-[#B8F34E]/15 flex items-center justify-center mb-4">
                  <UploadCloud className="w-6 h-6 text-[#059669] dark:text-[#B8F34E]" />
                </div>
                <p className="text-sm font-bold">
                  {uploading ? "Validating & importing dataset..." : "Drag & drop your .csv or .xlsx file here"}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-1">
                  or click to browse from your computer
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-mono text-[#64748B] dark:text-[#8A8F98]">
                  {[
                    "customer_id",
                    "tenure_months",
                    "monthly_spend",
                    "support_tickets",
                    "contract_type",
                    "days_since_last_activity",
                    "churned",
                  ].map((col) => (
                    <span
                      key={col}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1E2023] border border-[#E2E8F0] dark:border-[#2C2F33]"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick-Start Card */}
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 text-[#059669] dark:text-[#10B981] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Quick Start
                </div>
                <h2 className="text-base font-bold mt-3">Ready in One Click</h2>
                <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-1 leading-relaxed">
                  Download a 10-row Excel template to fill in your own accounts, or launch instantly with our 120-row SaaS demo dataset.
                </p>
              </div>

              <div className="mt-6 space-y-3">
                <a
                  href={getTemplateDownloadUrl()}
                  download="churnview_sample_template.xlsx"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] hover:border-[#059669] dark:hover:border-[#10B981] px-4 py-3 text-xs font-bold transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#059669] dark:text-[#10B981]" />
                  <span>Download Sample Excel Template</span>
                  <Download className="w-3.5 h-3.5 opacity-70" />
                </a>

                <button
                  type="button"
                  onClick={handleLoadDemo}
                  disabled={loadingDemo}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-3 text-xs font-extrabold shadow-md shadow-[#84CC16]/15 dark:shadow-[#B8F34E]/15 transition-all disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{loadingDemo ? "Loading 120 Rows..." : "Load Demo Dataset (120 rows)"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Manual Entry Mode */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <form
              onSubmit={handleManualSubmit}
              className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-bold">Add Customer Record</h2>
                <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                  Inserts or updates by Customer ID directly in SQLite
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Customer ID</label>
                <input
                  type="text"
                  placeholder="e.g. CUST-2001"
                  value={form.customer_id}
                  onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Tenure (Months)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.tenure_months}
                    onChange={(e) => setForm({ ...form, tenure_months: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Monthly Spend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.monthly_spend}
                    onChange={(e) => setForm({ ...form, monthly_spend: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Support Tickets</label>
                  <input
                    type="number"
                    min="0"
                    value={form.support_tickets}
                    onChange={(e) => setForm({ ...form, support_tickets: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Days Since Activity</label>
                  <input
                    type="number"
                    min="0"
                    value={form.days_since_last_activity}
                    onChange={(e) => setForm({ ...form, days_since_last_activity: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Contract Type</label>
                  <select
                    value={form.contract_type}
                    onChange={(e) => setForm({ ...form, contract_type: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Annual">Annual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Status</label>
                  <select
                    value={form.churned}
                    onChange={(e) => setForm({ ...form, churned: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
                  >
                    <option value={0}>Active (0)</option>
                    <option value={1}>Churned (1)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingManual}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-4 py-3 text-xs font-extrabold transition-all disabled:opacity-60"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{savingManual ? "Saving..." : "Save Customer Record"}</span>
              </button>
            </form>

            {/* Live Preview of Last 5 Saved Rows */}
            <div className="lg:col-span-3 min-w-0 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 sm:p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold">Last 5 Saved Rows</h2>
                  <p className="text-xs text-[#64748B] dark:text-[#8A8F98] mt-0.5">
                    Live preview from SQLite (`churn_data.db`)
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F8FAFC] dark:bg-[#16181A] border border-[#E2E8F0] dark:border-[#2C2F33]">
                  Total: {totalCustomers}
                </span>
              </div>

              {recentRows.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-xs text-[#64748B] dark:text-[#8A8F98]">
                  No records saved yet. Add your first customer on the left or switch to Upload Mode.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#2C2F33] text-[#64748B] dark:text-[#8A8F98]">
                        <th className="py-2.5 pr-3 font-semibold">ID</th>
                        <th className="py-2.5 px-2 font-semibold">Contract</th>
                        <th className="py-2.5 px-2 font-semibold">Tenure</th>
                        <th className="py-2.5 px-2 font-semibold">Spend</th>
                        <th className="py-2.5 px-2 font-semibold">Tickets</th>
                        <th className="py-2.5 pl-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]/60 dark:divide-[#2C2F33]/60">
                      {recentRows.map((row) => (
                        <tr key={row.customer_id}>
                          <td className="py-2.5 pr-3 font-mono font-semibold">{row.customer_id}</td>
                          <td className="py-2.5 px-2">{row.contract_type}</td>
                          <td className="py-2.5 px-2">{row.tenure_months}m</td>
                          <td className="py-2.5 px-2">{formatINR(row.monthly_spend)}</td>
                          <td className="py-2.5 px-2">{row.support_tickets}</td>
                          <td className="py-2.5 pl-2">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                row.churned === 1
                                  ? "bg-[#EF4444]/15 text-[#EF4444]"
                                  : "bg-[#10B981]/15 text-[#059669] dark:text-[#10B981]"
                              }`}
                            >
                              {row.churned === 1 ? "Churned" : "Active"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Gated Proceed to Analysis Bar */}
        <div className="mt-8 rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                totalCustomers > 0
                  ? "bg-[#10B981]/15 text-[#059669] dark:text-[#10B981]"
                  : "bg-[#F1F5F9] dark:bg-[#16181A] text-[#64748B] dark:text-[#8A8F98]"
              }`}
            >
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">
                {totalCustomers > 0
                  ? `${totalCustomers} Customer Record${totalCustomers === 1 ? "" : "s"} Ready for Analysis`
                  : "Waiting for Customer Data"}
              </div>
              <div className="text-xs text-[#64748B] dark:text-[#8A8F98]">
                {totalCustomers > 0
                  ? totalCustomers >= 10
                    ? "Random Forest churn model is ready to score active accounts."
                    : "You can inspect metrics now. Add 10+ rows (with Active & Churned) to enable Random Forest training."
                  : "Upload a CSV/Excel file, load the demo dataset, or save at least 1 manual record to proceed."}
              </div>
            </div>
          </div>

          {totalCustomers > 0 && (
            <button
              type="button"
              onClick={onProceedToAnalysis}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] px-6 py-3 text-sm font-extrabold shadow-md shadow-[#84CC16]/15 dark:shadow-[#B8F34E]/15 transition-all shrink-0"
            >
              <span>Proceed to Analysis</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
        </div>

        {/* Non-intrusive Leaderboard Ad Slot at bottom of Data Input page */}
        <div className="mt-6">
          <AdSlot variant="banner" userPlan={userPlan} onOpenPricing={onOpenPricing} />
        </div>
      </main>
    </div>
  );
}
