import { api } from "./client";

export function registerUser({ name, email, password }) {
  return api("/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function loginUser({ email, password }) {
  return api("/auth/login", { method: "POST", body: { email, password } });
}

export function logoutUser() {
  return api("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return api("/auth/me");
}
