import { api } from "./client";

export function updateProfile(name) {
  return api("/profile", { method: "PUT", body: { name } });
}

export function changePassword(currentPassword, newPassword) {
  return api("/profile/password", {
    method: "PUT",
    body: { currentPassword, newPassword },
  });
}

export function uploadAvatar(formData) {
  return api("/profile/avatar", { method: "PUT", body: formData });
}

export function removeAvatar() {
  return api("/profile/avatar", { method: "DELETE" });
}

export function deleteAccount(password) {
  return api("/profile", { method: "DELETE", body: { password } });
}
