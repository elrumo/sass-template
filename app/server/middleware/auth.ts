import { getAuthUser } from "~/server/utils/parseAuth";

/**
 * Global server middleware: attaches parsed auth info to context.
 *
 * This does NOT block requests — it's informational only.
 * Use `requireAuth()` in individual API routes that need protection.
 *
 * The event context will have:
 *   event.context.auth = { user, sessionToken } | null
 */
export default defineEventHandler(async (event) => {
  // Skip for non-API routes and public paths
  const path = getRequestURL(event).pathname;
  if (!path.startsWith("/api/")) return;

  // Attempt to extract auth (non-blocking)
  try {
    const auth = await getAuthUser(event);
    event.context.auth = auth;
  } catch {
    event.context.auth = null;
  }
});
