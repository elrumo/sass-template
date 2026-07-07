import Parse from "parse/node.js";

let initialized = false;

/**
 * Initialize Parse once per server process.
 * Subsequent calls are no-ops.
 */
function ensureParseInit() {
  if (initialized) return;
  const config = useRuntimeConfig();
  Parse.initialize(config.public.parseAppId, undefined, config.parseMasterKey);
  Parse.serverURL = config.public.parseServerUrl;
  initialized = true;
}

/**
 * Server-side Parse session validation helper.
 * Validates a session token against Parse Server and returns the user.
 *
 * Returns null if the token is invalid or expired.
 */
export async function validateSessionToken(sessionToken: string): Promise<InstanceType<typeof Parse.User> | null> {
  ensureParseInit();

  try {
    const user = await Parse.User.become(sessionToken);
    return user;
  } catch {
    return null;
  }
}

/**
 * Event handler helper: extract and validate Parse session from request headers.
 *
 * Checks for:
 *   - Authorization: Bearer <sessionToken>
 *   - X-Parse-Session-Token: <sessionToken>
 *
 * Returns { user, sessionToken } or null if not authenticated.
 */
export async function getAuthUser(event: any): Promise<{ user: InstanceType<typeof Parse.User>; sessionToken: string } | null> {
  // Try Authorization header first
  let sessionToken: string | undefined;
  const authHeader = getHeader(event, "authorization");
  if (authHeader?.startsWith("Bearer ")) {
    sessionToken = authHeader.slice(7).trim();
  }

  // Fallback to X-Parse-Session-Token header
  if (!sessionToken) {
    sessionToken = getHeader(event, "x-parse-session-token") || undefined;
  }

  if (!sessionToken) return null;

  const user = await validateSessionToken(sessionToken);
  if (!user) return null;

  return { user, sessionToken };
}
