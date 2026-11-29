function redactDatabaseSecrets(message) {
  let safeMessage = String(message || "Unknown server error");

  // Never leave a PostgreSQL URL in an error, even if the database driver
  // formats it differently from the current DATABASE_URL value.
  safeMessage = safeMessage.replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[DATABASE_URL redacted]");

  const secretEntries = Object.entries(process.env).filter(([name, value]) =>
    value && value.length >= 6 && /PASSWORD|SECRET|TOKEN|ANON_KEY|SERVICE_ROLE|DATABASE_URL|CONNECTION_STRING/i.test(name),
  );
  for (const [, value] of secretEntries) {
    safeMessage = safeMessage.split(value).join("[REDACTED]");
  }

  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    try {
      const parsed = new URL(connectionString);
      for (const credential of [parsed.username, parsed.password]) {
        if (!credential) continue;
        safeMessage = safeMessage.split(credential).join("[REDACTED]");
        try {
          const decoded = decodeURIComponent(credential);
          if (decoded) safeMessage = safeMessage.split(decoded).join("[REDACTED]");
        } catch { /* Keep the encoded form redacted when it is malformed. */ }
      }
    } catch { /* The connection string itself is never included in output. */ }
  }

  // Redact credentials formatted as key/value pairs in driver or upstream errors.
  return safeMessage
    .replace(/\b(password|passwd|username|user|token|secret|api[_-]?key|authorization)\b\s*[:=]\s*("[^"]*"|'[^']*'|[^\s,;]+)/gi, "$1=[REDACTED]")
    .replace(/\bBearer\s+[^\s,;]+/gi, "Bearer [REDACTED]");
}

module.exports = redactDatabaseSecrets;
