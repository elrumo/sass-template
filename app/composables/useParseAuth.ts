/**
 * Parse Auth composable for client-side authentication.
 * Wraps Parse JS SDK for login, signup, logout, and session management.
 */
export function useParseAuth() {
  const config = useRuntimeConfig();
  const user = useState<import("parse").User | null>("parse-user", () => null);
  const isLoggedIn = computed(() => !!user.value);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // ── Initialize Parse (client-side) ──────────────────────────
  async function initParse() {
    if (typeof window === "undefined") return null;
    const Parse = await import("parse");
    Parse.initialize(config.public.parseAppId);
    Parse.serverURL = config.public.parseServerUrl;
    return Parse;
  }

  // ── Restore session from localStorage ───────────────────────
  async function restoreSession() {
    const Parse = await initParse();
    if (!Parse) return;

    const current = Parse.User.current();
    if (current) {
      user.value = current;
    }
  }

  // ── Login ───────────────────────────────────────────────────
  async function login(email: string, password: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const Parse = await initParse();
      if (!Parse) throw new Error("Parse not available on server");

      const loggedIn = await Parse.User.logIn(email, password);
      user.value = loggedIn;
      return loggedIn;
    } catch (e: any) {
      error.value = e.message || "Login failed";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  // ── Signup ──────────────────────────────────────────────────
  async function signup(username: string, email: string, password: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const Parse = await initParse();
      if (!Parse) throw new Error("Parse not available on server");

      const newUser = new Parse.User();
      newUser.set("username", username);
      newUser.set("email", email);
      newUser.set("password", password);
      await newUser.signUp();
      user.value = newUser;
      return newUser;
    } catch (e: any) {
      error.value = e.message || "Signup failed";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  // ── Logout ──────────────────────────────────────────────────
  async function logout() {
    const Parse = await initParse();
    if (Parse) {
      await Parse.User.logOut();
    }
    user.value = null;
    navigateTo(config.public.auth.loginRoute || "/login");
  }

  // ── Get session token for API calls ─────────────────────────
  function getSessionToken(): string | null {
    if (typeof window === "undefined") return null;
    return user.value?.getSessionToken?.() || null;
  }

  // ── Build headers for authenticated API calls ───────────────
  function getAuthHeaders(): Record<string, string> {
    const token = getSessionToken();
    if (!token) return {};
    return {
      "X-Parse-Session-Token": token,
      Authorization: `Bearer ${token}`,
    };
  }

  // ── Fetch authenticated user profile from our API ───────────
  async function fetchMe() {
    return $fetch("/api/auth/me", {
      headers: getAuthHeaders(),
    });
  }

  return {
    user: readonly(user),
    isLoggedIn,
    isLoading: readonly(isLoading),
    error: readonly(error),
    restoreSession,
    login,
    signup,
    logout,
    getSessionToken,
    getAuthHeaders,
    fetchMe,
  };
}
