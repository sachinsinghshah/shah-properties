/**
 * Central place to answer: "is Supabase wired up yet?"
 *
 * The site must keep working before the database exists, so every data
 * path checks this first and falls back to the static property list in
 * src/data/properties.ts when it is false.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const PROPERTY_IMAGE_BUCKET = "property-images";
