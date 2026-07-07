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

  // Proxy endpoint: rewrite script src to your domain
  if (plausible.proxyEndpoint) {
    scriptSrc = plausible.proxyEndpoint;
  }

  // Inject <script> into <head>
  // data-domain must be on the script tag itself, not global tagAttrs
  nuxtApp.hook("app:head", (head) => {
    head.script = head.script || [];
    head.script.push({
      src: scriptSrc,
      defer: true,
      "data-domain": plausible.domain,
      tagPosition: "head",
    } as any);
  });
});
