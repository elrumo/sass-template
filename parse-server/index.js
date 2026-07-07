const express = require("express");
const { ParseServer } = require("parse-server");

const config = {
  databaseURI: process.env.MONGO_URI || "mongodb://admin:change-me-mongo@mongo:27017/parse?authSource=admin",
  appId: process.env.PARSE_APP_ID || "your-app-id",
  masterKey: process.env.PARSE_MASTER_KEY || "your-master-key",
  serverURL: process.env.PARSE_SERVER_URL || "http://0.0.0.0:1337/parse",
  appName: process.env.PARSE_APP_NAME || "MySaaSApp",
  allowClientClassCreation: false,
  directAccess: true,
};

// Public server URL (for password reset links, email verification, etc.)
if (process.env.PARSE_PUBLIC_SERVER_URL) {
  config.publicServerURL = process.env.PARSE_PUBLIC_SERVER_URL;
}

// ── Redis Cache (optional) ──────────────────────────────────
if (process.env.ENABLE_REDIS === "true" && process.env.REDIS_URL) {
  config.cacheAdapter = {
    module: "parse-server/lib/Adapters/Cache/RedisCacheAdapter",
    options: {
      url: process.env.REDIS_URL,
    },
  };
  console.log("[Parse Server] Redis caching enabled");
}

// ── S3 File Storage (optional) ──────────────────────────────
if (process.env.ENABLE_S3 === "true") {
  const s3Options = {
    bucket: process.env.S3_BUCKET || "my-parse-bucket",
    region: process.env.S3_REGION || "us-east-1",
  };

  if (process.env.S3_ACCESS_KEY) {
    s3Options.accessKey = process.env.S3_ACCESS_KEY;
  }
  if (process.env.S3_SECRET_KEY) {
    s3Options.secretKey = process.env.S3_SECRET_KEY;
  }
  if (process.env.S3_ENDPOINT) {
    s3Options.endpoint = process.env.S3_ENDPOINT;
  }
  if (process.env.S3_FORCE_PATH_STYLE === "true") {
    s3Options.forcePathStyle = true;
  }

  config.filesAdapter = {
    module: "@parse/s3-files-adapter",
    options: s3Options,
  };
  console.log(`[Parse Server] S3 file storage enabled (bucket: ${s3Options.bucket})`);
} else {
  console.log("[Parse Server] Using default GridFS file storage");
}

// ── Start Server ────────────────────────────────────────────
const api = new ParseServer(config);
const app = express();

app.use("/parse", api);

const port = process.env.PORT || 1337;
app.listen(port, () => {
  console.log(`[Parse Server] Running on port ${port}`);
  console.log(`[Parse Server] App ID: ${config.appId}`);
  console.log(`[Parse Server] Server URL: ${config.serverURL}`);
});
