import { api } from "./client";

export function getBudgets({ month = "", scope = "" } = {}) {
  const params = new URLSearchParams();
  if (month) params.set("month", month);
  if (scope) params.set("scope", scope);
  const query = params.toString();
  return api(`/budgets${query ? `?${query}` : ""}`);
}

export function createBudget(data) {
  return api("/budgets", { method: "POST", body: data });
}

export function updateBudget(id, data) {
  return api(`/budgets/${id}`, { method: "PUT", body: data });
}

export function deleteBudget(id) {
  return api(`/budgets/${id}`, { method: "DELETE" });
}
