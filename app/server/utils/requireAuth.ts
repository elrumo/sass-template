/**
 * Helper for API routes that require authentication.
 * Throws a 401 if no valid Parse session is found.
 *
 * Usage in an API route:
 *   const auth = await requireAuth(event);
 *   // auth.user — the authenticated Parse User
 *   // auth.sessionToken — the session token
 */
export async function requireAuth(event: any): Promise<{ user: any; sessionToken: string }> {
  const auth = event.context.auth;
  if (!auth?.user) {
    throw createError({
      statusCode: 401,
      message: "Authentication required. Provide a valid Parse session token.",
    });
  }
  return auth;
}
