import { api } from "./client";

// scope: "all" is for admins only
export function getGoals({ scope = "" } = {}) {
  const query = scope ? `?scope=${encodeURIComponent(scope)}` : "";
  return api(`/goals${query}`);
}

export function getGoalById(id) {
  return api(`/goals/${id}`);
}

export function createGoal(data) {
  return api("/goals", { method: "POST", body: data });
}

export function updateGoal(id, data) {
  return api(`/goals/${id}`, { method: "PUT", body: data });
}

export function contributeToGoal(id, amount) {
  return api(`/goals/${id}/contribute`, { method: "POST", body: { amount } });
}

export function deleteGoal(id) {
  return api(`/goals/${id}`, { method: "DELETE" });
}
