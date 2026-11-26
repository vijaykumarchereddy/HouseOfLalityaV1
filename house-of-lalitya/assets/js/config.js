// =====================================================================
//  HOUSE OF LALITYA — site configuration
//
//  Supabase keys: EITHER set SUPABASE_URL + SUPABASE_ANON_KEY as
//  Environment Variables in Vercel (recommended — read by /api/config),
//  OR paste them below. The anon key is safe to expose (security is
//  enforced by Row Level Security in supabase/schema.sql).
//  NEVER put the service_role key here.
//
//  If no keys are found, the site runs in DEMO MODE (data is stored
//  in the browser only) so you can preview everything immediately.
// =====================================================================
export const CONFIG = {
  supabaseUrl: "",       // e.g. "https://abcdxyz.supabase.co"
  supabaseAnonKey: "",   // e.g. "eyJhbGciOiJI..."

  store: {
    name: "House of Lalitya",
    tagline: "Elegant · Feminine · You",
    phone: "+91 98204 55120",
    whatsapp: "919820455120",               // country code + number, no "+" or spaces
    email: "concierge@houseoflalitya.in",
    address: "24 Pali Hill Road, Bandra West, Mumbai 400050, Maharashtra, India",
    hours: "Mon–Sat, 10 AM – 7 PM",
    gstin: "27AABCH8812K1Z5",
    instagram: "https://instagram.com/",
    // Keep these two in sync with public.shipping_for() in supabase/schema.sql
    freeShippingThreshold: 1999,
    shippingFee: 99,
    gstPercent: 5,                          // shown as "included" on invoices
    returnDays: 7,
  },
};
