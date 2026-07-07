import { requireAuth } from "~/server/utils/requireAuth";

/**
 * GET /api/auth/me
 *
 * Returns the authenticated user's profile.
 * Requires a valid Parse session token in Authorization or X-Parse-Session-Token header.
 */
export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const user = auth.user;

  return {
    id: user.id,
    username: user.get("username"),
    email: user.get("email"),
    createdAt: user.get("createdAt"),
    sessionToken: auth.sessionToken,
  };
});
