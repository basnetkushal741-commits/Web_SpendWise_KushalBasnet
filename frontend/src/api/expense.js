import { api } from "./client";

// scope: "all" is for admins only
export function getExpenses({ search = "", category = "", scope = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (scope) params.set("scope", scope);
  const query = params.toString();
  return api(`/expenses${query ? `?${query}` : ""}`);
}

export function getExpenseById(id) {
  return api(`/expenses/${id}`);
}

export function createExpense(data) {
  return api("/expenses", { method: "POST", body: data });
}

export function updateExpense(id, data) {
  return api(`/expenses/${id}`, { method: "PUT", body: data });
}

export function deleteExpense(id) {
  return api(`/expenses/${id}`, { method: "DELETE" });
}
