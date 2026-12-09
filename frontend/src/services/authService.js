// Talks to the Express backend. "/api" is proxied to http://localhost:8000
// by vite.config.js, so the httpOnly login cookie works without CORS.
async function request(path, body) {
  let response;
  try {
    response = await fetch(`/api/auth${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

export function registerUser({ name, email, password }) {
  return request("/register", { name, email, password });
}

export function loginUser({ email, password }) {
  return request("/login", { email, password });
}
