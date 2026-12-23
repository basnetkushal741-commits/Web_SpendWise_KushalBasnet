import { api } from "./client";

export function getCategories() {
  return api("/categories");
}

// admin only
export function createCategory(data) {
  return api("/categories", { method: "POST", body: data });
}

export function updateCategory(id, data) {
  return api(`/categories/${id}`, { method: "PUT", body: data });
}

export function deleteCategory(id) {
  return api(`/categories/${id}`, { method: "DELETE" });
}
