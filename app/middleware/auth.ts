/**
 * Client-side auth route middleware.
 *
 * Protects pages that require authentication.
 * Whitelisted routes (configured via NUXT_PUBLIC_AUTH_PUBLIC_ROUTES) are always accessible.
 *
 * Usage: define middleware in a page or layout:
 *   definePageMeta({ middleware: 'auth' })
 *
 * Or apply globally by adding to nuxt.config.ts:
 *   app: { middleware: ['auth'] }
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const config = useRuntimeConfig();
  const authConfig = config.public.auth as {
    enabled: boolean;
    loginRoute: string;
    publicRoutes: string[];
  };

  // Skip if auth middleware is disabled
  if (!authConfig.enabled) return;

  // Check if route is public
  const isPublic = authConfig.publicRoutes.some((route: string) => {
    const trimmed = route.trim();
    return to.path === trimmed || to.path.startsWith(trimmed + "/");
  });

  if (isPublic) return;

  // Restore session and check
  const { isLoggedIn, restoreSession } = useParseAuth();
  await restoreSession();

  if (!isLoggedIn.value) {
    return navigateTo(authConfig.loginRoute, {
      query: { redirect: to.fullPath },
    });
  }
});
