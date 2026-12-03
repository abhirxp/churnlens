import React, { useEffect, useState } from "react";
import { AlertCircle, Save, UserPlus, X } from "lucide-react";
import { fetchCustomers, saveCustomer } from "../api";

const EMPTY_CUSTOMER = {
  customer_id: "",
  tenure_months: 12,
  monthly_spend: 2500,
  support_tickets: 1,
  contract_type: "Monthly",
  days_since_last_activity: 10,
  churned: 0,
};

export default function CustomerModal({ isOpen, onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState("__NEW__");
  const [form, setForm] = useState(EMPTY_CUSTOMER);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setSelectedId("__NEW__");
    setForm(EMPTY_CUSTOMER);
    fetchCustomers(5)
      .then((res) => setCustomers(res.customers || []))
      .catch(() => setCustomers([]));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectChange = (val) => {
    setSelectedId(val);
    setError("");
    if (val === "__NEW__") {
      setForm(EMPTY_CUSTOMER);
      return;
    }
    const found = customers.find((c) => c.customer_id === val);
    if (found) {
      setForm({
        customer_id: found.customer_id,
        tenure_months: found.tenure_months,
        monthly_spend: found.monthly_spend,
        support_tickets: found.support_tickets,
        contract_type: found.contract_type,
        days_since_last_activity: found.days_since_last_activity,
        churned: found.churned,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.customer_id.trim()) {
      setError("Customer ID is required.");
      return;
    }
    setSaving(true);
    try {
      await saveCustomer({
        ...form,
        customer_id: form.customer_id.trim(),
        tenure_months: Number(form.tenure_months),
        monthly_spend: Number(form.monthly_spend),
        support_tickets: Number(form.support_tickets),
        days_since_last_activity: Number(form.days_since_last_activity),
        churned: Number(form.churned),
      });
      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save customer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-white dark:bg-[#1E2023] text-[#0F172A] dark:text-[#F8FAFC] shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#E2E8F0] dark:border-[#2C2F33]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#84CC16]/20 dark:bg-[#B8F34E]/20 flex items-center justify-center text-[#059669] dark:text-[#B8F34E]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Add / Edit Customer</h3>
              <p className="text-[11px] text-[#64748B] dark:text-[#8A8F98]">
                Immediately updates SQLite, Random Forest scoring & charts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] dark:text-[#8A8F98] hover:bg-[#F1F5F9] dark:hover:bg-[#2C2F33] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#DC2626] dark:text-[#FCA5A5]">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#EF4444]" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5">Select Customer</label>
            <select
              value={selectedId}
              onChange={(e) => handleSelectChange(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
            >
              <option value="__NEW__">+ Add New Customer</option>
              {customers.map((c) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.customer_id} ({c.contract_type} · {c.churned === 1 ? "Churned" : "Active"})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Customer ID</label>
              <input
                type="text"
                value={form.customer_id}
                disabled={selectedId !== "__NEW__"}
                placeholder="e.g. CUST-2050"
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E] disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Contract Type</label>
              <select
                value={form.contract_type}
                onChange={(e) => setForm({ ...form, contract_type: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annual">Annual</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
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

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Tickets</label>
              <input
                type="number"
                min="0"
                value={form.support_tickets}
                onChange={(e) => setForm({ ...form, support_tickets: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Inactive Days</label>
              <input
                type="number"
                min="0"
                value={form.days_since_last_activity}
                onChange={(e) => setForm({ ...form, days_since_last_activity: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-3 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold mb-1.5">Status</label>
              <select
                value={form.churned}
                onChange={(e) => setForm({ ...form, churned: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] bg-[#F8FAFC] dark:bg-[#16181A] px-2.5 py-2.5 text-sm outline-none focus:border-[#84CC16] dark:focus:border-[#B8F34E]"
              >
                <option value={0}>Active (0)</option>
                <option value={1}>Churned (1)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#2C2F33] text-xs font-semibold hover:bg-[#F8FAFC] dark:hover:bg-[#16181A] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#84CC16] hover:bg-[#75b812] dark:bg-[#B8F34E] dark:hover:bg-[#a7e637] text-[#0F172A] text-xs font-extrabold transition-all disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : selectedId === "__NEW__" ? "Add Customer" : "Update Customer"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
