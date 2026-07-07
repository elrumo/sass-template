export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  future: { compatibilityVersion: 4 },
  devtools: { enabled: false },

  modules: [
    "@nuxt/ui",
    "@vueuse/nuxt",
  ],

  // ── Runtime Config ──────────────────────────────────────────
  runtimeConfig: {
    // Server-only
    openaiApiKey: process.env.AI_OPENAI_API_KEY || "",

    public: {
      // Parse
      parseAppId: process.env.NUXT_PUBLIC_PARSE_APP_ID || "your-app-id",
      parseServerUrl: process.env.NUXT_PUBLIC_PARSE_SERVER_URL || "http://localhost:1337/parse",

      // Plausible Analytics (optional)
      plausible: {
        enabled: process.env.NUXT_PUBLIC_PLAUSIBLE_ENABLED === "true",
        domain: process.env.NUXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
        scriptUrl: process.env.NUXT_PUBLIC_PLAUSIBLE_SCRIPT_URL || "https://plausible.io/js/script.js",
        proxyEndpoint: process.env.NUXT_PUBLIC_PLAUSIBLE_PROXY_ENDPOINT || "",
      },

      // AI
      ai: {
        model: process.env.AI_MODEL || "gpt-4o",
      },
    },
  },

  // ── Plausible: only load script on client when enabled ─────
  app: {
    head: {
      script: [],
    },
  },
});
