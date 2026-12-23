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

// receipt: an image or a PDF, only the owner of the expense can change it
export function uploadReceipt(id, file) {
  const form = new FormData();
  form.append("receipt", file);
  return api(`/expenses/${id}/receipt`, { method: "PUT", body: form });
}

export function removeReceipt(id) {
  return api(`/expenses/${id}/receipt`, { method: "DELETE" });
}

// receipts are private, so fetch them with the login cookie and turn the
// bytes into a temporary local url the browser can show or open
export async function fetchReceiptBlob(id) {
  let response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}/expenses/${id}/receipt`, {
      credentials: "include",
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  if (!response.ok) throw new Error("Could not load the receipt");
  return response.blob();
}
