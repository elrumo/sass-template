/**
 * Plausible Analytics client plugin.
 * Conditionally injects the Plausible script tag when enabled via runtime config.
 *
 * Self-hosted Plausible users: set NUXT_PUBLIC_PLAUSIBLE_SCRIPT_URL to your instance.
 * Proxy setups: set NUXT_PUBLIC_PLAUSIBLE_PROXY_ENDPOINT and NUXT_PUBLIC_PLAUSIBLE_SCRIPT_URL
 * to "/js/script.js" so the script is served from your own domain.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const plausible = config.public.plausible;

  if (!plausible.enabled || !plausible.domain) {
    return;
  }

  // Build script src
  let scriptSrc = plausible.scriptUrl;
  const attrs: Record<string, string> = {
    defer: "true",
    "data-domain": plausible.domain,
  };

  // Proxy endpoint: rewrite script src to your domain
  if (plausible.proxyEndpoint) {
    scriptSrc = plausible.proxyEndpoint;
  }

  // Inject <script> into <head>
  nuxtApp.hook("app:head", (head) => {
    head.script = head.script || [];
    head.script.push({
      src: scriptSrc,
      defer: true,
      tagPosition: "head",
    });
    // Add data-domain as a raw attribute via tagAttrs
    head.tagAttrs = head.tagAttrs || {};
    head.tagAttrs["data-domain"] = plausible.domain;
  });
});
