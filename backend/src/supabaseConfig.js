function getSupabaseConfig() {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  let url;
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      const path = parsed.pathname.replace(/\/+$/, "");
      // SUPABASE_URL must be the project origin. Remove common API endpoint
      // suffixes copied from the dashboard so Auth and REST paths are joined
      // from the root instead of becoming /rest/v1/auth/v1/....
      if (["", "/rest/v1", "/auth/v1"].includes(path)) {
        url = parsed.origin;
      }
    } catch { /* Invalid URLs are treated as missing configuration. */ }
  }
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

module.exports = { getSupabaseConfig };
