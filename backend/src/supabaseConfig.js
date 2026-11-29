function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

module.exports = { getSupabaseConfig };
