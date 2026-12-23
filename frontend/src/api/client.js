// One place for every call to the backend.
// credentials: "include" sends and receives the httpOnly login cookie.
const API_URL = import.meta.env.VITE_API_URL;

export async function api(path, { method = "GET", body } = {}) {
  let response;
  // files go as FormData, the browser sets its content type
  const isForm = body instanceof FormData;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    // the response had no JSON body
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}
