import { api } from "./client";

// formData holds name, email, password and the avatar file
export function registerUser(formData) {
  return api("/auth/register", { method: "POST", body: formData });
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
