const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed (${response.status})`);
  }
  return data;
}

export async function reviewPullRequest(prUrl, forceRefresh = false) {
  const response = await fetch(`${API_BASE}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pr_url: prUrl, force_refresh: forceRefresh }),
  });
  return readResponse(response);
}

export async function getAuditHistory() {
  return readResponse(await fetch(`${API_BASE}/api/history`));
}

export { API_BASE };
