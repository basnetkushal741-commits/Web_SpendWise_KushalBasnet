import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // when the site opens, ask the backend if the cookie is still valid
  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    await loginUser(credentials);
    // /me returns the full user, including created_at
    const data = await getCurrentUser();
    setUser(data.user);
    return data.user;
  }

  async function register(formData) {
    await registerUser(formData);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
        // after the profile or picture changes
        updateUser: (changes) => setUser((current) => ({ ...current, ...changes })),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
