/**
 * Composable for interacting with Plausible Analytics.
 * Provides methods to track custom events and page views.
 */
export function usePlausible() {
  const config = useRuntimeConfig();
  const plausible = config.public.plausible;

  const isEnabled = computed(() => plausible.enabled && !!plausible.domain);

  /**
   * Track a custom Plausible event.
   * @param eventName - The event name (e.g. "Signup", "Purchase")
   * @param props - Optional custom properties for the event
   */
  function trackEvent(eventName: string, props?: Record<string, string | number | boolean>) {
    if (!isEnabled.value) return;
    if (typeof window === "undefined") return;

    // Plausible's custom event API
    const w = window as any;
    if (w.plausible) {
      w.plausible(eventName, { props });
    }
  }

  /**
   * Track a page view (useful for SPA route changes).
   * Plausible auto-tracks page views with the script, but this
   * is useful if you need manual control.
   */
  function trackPageView(url?: string) {
    if (!isEnabled.value) return;
    if (typeof window === "undefined") return;

    const w = window as any;
    if (w.plausible) {
      w.plausible("pageview", url ? { u: url } : undefined);
    }
  }

  return {
    isEnabled,
    trackEvent,
    trackPageView,
  };
}
