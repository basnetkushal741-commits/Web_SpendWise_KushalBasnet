import { api } from "./client";

export const RESOURCE_CATEGORIES = [
  "Budgeting",
  "Saving",
  "Templates",
  "Student Tips",
];

export function getResources({ category = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  const query = params.toString();
  return api(`/resources${query ? `?${query}` : ""}`);
}

export function createResource(data) {
  return api("/resources", { method: "POST", body: data });
}

export function updateResource(id, data) {
  return api(`/resources/${id}`, { method: "PUT", body: data });
}

export function deleteResource(id) {
  return api(`/resources/${id}`, { method: "DELETE" });
}

// admin-only PDF upload
export function uploadResourceFile(id, file) {
  const form = new FormData();
  form.append("file", file);
  return api(`/resources/${id}/file`, { method: "PUT", body: form });
}

export function removeResourceFile(id) {
  return api(`/resources/${id}/file`, { method: "DELETE" });
}

// fetch with login cookie and return a blob so the PDF opens safely
export async function fetchResourceBlob(id) {
  let response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}/resources/${id}/file`, {
      credentials: "include",
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  if (!response.ok) throw new Error("Could not open the PDF guide");
  return response.blob();
}
