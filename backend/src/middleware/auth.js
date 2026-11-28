async function authenticate(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    return res.status(503).json({ error: "Supabase Auth is not configured on the backend." });
  }
  try {
    const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return res.status(401).json({ error: "Invalid or expired session." });
    const user = await response.json();
    const profileResponse = await fetch(`${process.env.SUPABASE_URL}/rest/v1/profiles?id=eq.${user.id}&select=role`, {
      headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    });
    const [profile] = await profileResponse.json();
    if (!profile) return res.status(403).json({ error: "A library profile is required." });
    req.user = { id: user.id, email: user.email, token, role: profile.role };
    next();
  } catch { res.status(503).json({ error: "Authentication service is unavailable." }); }
}

function allowRoles(...roles) {
  return async (req, res, next) => {
    try {
      const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/profiles?id=eq.${req.user.id}&select=role`, {
        headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${req.user.token}` },
      });
      const [profile] = await response.json();
      if (!profile || !roles.includes(profile.role)) return res.status(403).json({ error: "You do not have permission to do that." });
      req.user.role = profile.role;
      next();
    } catch { res.status(403).json({ error: "Unable to verify your permissions." }); }
  };
}
module.exports = { authenticate, allowRoles };
