import { headers } from "next/headers";
import { auth } from "./auth";

// Read the logged-in user on the server (used by protected pages).
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
