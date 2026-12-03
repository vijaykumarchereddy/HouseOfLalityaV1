// Vercel Serverless Function: GET /api/config
// Hands the PUBLIC Supabase URL + anon key (from Vercel Environment Variables)
// to the browser, so you never have to edit code to connect Supabase.
// Works with the official Supabase ↔ Vercel integration variable names too.
module.exports = (req, res) => {
  const env = process.env;
  const supabaseUrl =
    env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "https://odzzfbzmtvqaanqhfgvv.supabase.co";
  const supabaseAnonKey =
    env.SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "";
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.setHeader("Content-Type", "application/json");
  res.status(200).send(JSON.stringify({ supabaseUrl, supabaseAnonKey }));
};
