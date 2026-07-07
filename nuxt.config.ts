export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  future: { compatibilityVersion: 4 },
  devtools: { enabled: false },
  modules: ["@nuxt/ui"],

  runtimeConfig: {
    public: {
      parseAppId: process.env.NUXT_PUBLIC_PARSE_APP_ID || "your-app-id",
      parseServerUrl: process.env.NUXT_PUBLIC_PARSE_SERVER_URL || "http://localhost:1337/parse",
    },
  },
});
