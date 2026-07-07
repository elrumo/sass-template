/**
 * GET /api/test
 *
 * Health-check / smoke-test endpoint.
 * Returns server status, timestamp, and environment info.
 * Nitro's OpenAPI spec auto-documents this at /api/_openapi.
 */
export default defineEventHandler(() => {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    runtime: {
      node: process.version,
      nitro: true,
    },
  };
});
