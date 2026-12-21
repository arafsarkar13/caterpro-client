// Server-side helper for PUBLIC Express endpoints (no login needed).
// Dashboard pages fetch their own data in the browser with lib/api.js instead.
const base = () => (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export async function apiGet(path) {
  try {
    const response = await fetch(`${base()}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error(`API request failed: ${path}`, error.message);
    return null;
  }
}
