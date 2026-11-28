const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is missing or empty. backend/.env was loaded, but it does not contain a non-empty DATABASE_URL. Add your real Supabase PostgreSQL connection string before starting the API.",
  );
}

function getConnectionDetails(value) {
  try {
    const url = new URL(value);
    return {
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || "5432 (default)",
      username: url.username ? `${decodeURIComponent(url.username).slice(0, 2)}***` : "missing",
      database: url.pathname.slice(1) || "missing",
      passwordPresent: Boolean(url.password),
      sslMode: url.searchParams.get("sslmode") || "configured by pool",
    };
  } catch {
    return null;
  }
}

const connectionDetails = getConnectionDetails(connectionString);
if (!connectionDetails || !["postgres:", "postgresql:"].includes(connectionDetails.protocol)) {
  throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
}
console.log("PostgreSQL connection target:", connectionDetails);

const pool = new Pool({
  connectionString,
  // Supabase PostgreSQL requires TLS. This is compatible with Supabase's
  // managed certificates; use rejectUnauthorized:true with a configured CA
  // when your deployment environment provides the Supabase CA certificate.
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

function redactDatabaseSecrets(message) {
  let safeMessage = String(message || "Unknown PostgreSQL error");
  if (connectionString) {
    safeMessage = safeMessage.split(connectionString).join("[DATABASE_URL redacted]");
    try {
      const password = decodeURIComponent(new URL(connectionString).password);
      if (password) safeMessage = safeMessage.split(password).join("[password redacted]");
    } catch { /* The malformed URL itself is never logged. */ }
  }
  return safeMessage;
}

pool.on("error", (error) => {
  console.error("Unexpected database pool error:", {
    code: error.code || "unknown",
    message: redactDatabaseSecrets(error.message),
  });
});

pool.redactDatabaseSecrets = redactDatabaseSecrets;
module.exports = pool;
