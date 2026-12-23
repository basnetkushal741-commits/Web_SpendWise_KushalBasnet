// VITE_API_URL ends with /api, uploaded pictures live at the server root
const SERVER_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

export function uploadUrl(relativePath) {
  return `${SERVER_URL}/uploads/${relativePath}`;
}

// receipts are private, so they are opened through the api
export function receiptUrl(expenseId) {
  return `${import.meta.env.VITE_API_URL}/expenses/${expenseId}/receipt`;
}
