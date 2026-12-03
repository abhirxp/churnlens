const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function handleResponse(res) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) {
        message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json();
}

export async function fetchStatus() {
  const res = await fetch(`${API_BASE}/api/status`);
  return handleResponse(res);
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/api/analytics`);
  return handleResponse(res);
}

export async function fetchCustomers(limitRecent = 5) {
  const res = await fetch(`${API_BASE}/api/customers?limit_recent=${limitRecent}`);
  return handleResponse(res);
}

export async function saveCustomer(payload) {
  const res = await fetch(`${API_BASE}/api/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function uploadDataset(file, mode = "replace") {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("mode", mode);
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function loadDemoDataset() {
  const res = await fetch(`${API_BASE}/api/demo`, { method: "POST" });
  return handleResponse(res);
}

export async function predictWhatIf(payload) {
  const res = await fetch(`${API_BASE}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function clearAllData() {
  const res = await fetch(`${API_BASE}/api/clear`, { method: "DELETE" });
  return handleResponse(res);
}

export function getTemplateDownloadUrl() {
  return `${API_BASE}/api/template`;
}

export function getExportUrl({
  format = "xlsx",
  scope = "all",
  minRisk = 0,
  contractType = "All",
} = {}) {
  const params = new URLSearchParams({
    format,
    scope,
    min_risk: String(minRisk),
    contract_type: contractType,
  });
  return `${API_BASE}/api/export?${params.toString()}`;
}

export function formatINR(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}
