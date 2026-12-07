// =====================================================================
//  HOUSE OF LALITYA — site configuration
//
//  The Supabase project URL is configured below. Set SUPABASE_ANON_KEY as
//  an Environment Variable in Vercel (recommended — read by /api/config),
//  or paste the public anon key below. Security is enforced by Row Level
//  Security in supabase/schema.sql.
//  NEVER put the service_role key here.
//
//  If no keys are found, the site runs in DEMO MODE (data is stored
//  in the browser only) so you can preview everything immediately.
// =====================================================================
export const CONFIG = {
  supabaseUrl: "https://odzzfbzmtvqaanqhfgvv.supabase.co",
  supabaseAnonKey: "",   // e.g. "eyJhbGciOiJI..."

  store: {
    name: "House of Lalitya",
    tagline: "Elegant · Feminine · You",
    phone: "+91 93464 21486",
    whatsapp: "919346421486",               // country code + number, no "+" or spaces
    email: "concierge@houseoflalitya.in",
    address: "10-32-5/c, Cooperative Colony, Christina Peta 7th Line, Kavali, Nellore District, Andhra Pradesh 524201",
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
