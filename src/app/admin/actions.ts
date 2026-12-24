"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { properties as staticProperties } from "@/data/properties";
import { propertyToRow } from "@/lib/propertyStore";
import { slugify } from "@/lib/slug";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

/** What the property form receives back when a save fails. */
export interface FormState {
  error?: string;
}

/** Refresh every public page that renders property data. */
function revalidatePublicPages(propertyId?: string) {
  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/sitemap.xml");
  revalidatePath("/locations/[location]", "page");
  if (propertyId) revalidatePath(`/properties/${propertyId}`);
}

function parseList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseNumber(value: FormDataEntryValue | null): number {
  if (typeof value !== "string") return 0;
  const cleaned = value.replace(/[,\s₹]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function parseFacilities(
  value: FormDataEntryValue | null
): { name: string; distance: string; type: string }[] {
  // One per line: "Railway Station | 4 KM | transport"
  return parseList(value).map((line) => {
    const [name = "", distance = "", type = "other"] = line
      .split("|")
      .map((part) => part.trim());
    return { name, distance, type: type || "other" };
  });
}

function buildRowFromForm(formData: FormData, id: string) {
  const areaValue = parseNumber(formData.get("areaValue"));
  const price = parseNumber(formData.get("price"));
  const explicitPerYard = parseNumber(formData.get("pricePerSqYard"));

  // If they only fill in total price, work out the per-yard rate for them
  // (and vice versa) so the listing always shows both.
  const pricePerSqYard =
    explicitPerYard || (areaValue > 0 ? Math.round(price / areaValue) : 0);
  const totalPrice = price || Math.round(pricePerSqYard * areaValue);

  return {
    id,
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    price: totalPrice,
    price_per_sq_yard: pricePerSqYard,
    location: String(formData.get("location") ?? "").trim(),
    area_value: areaValue,
    area_unit: String(formData.get("areaUnit") ?? "Sq. Yards").trim(),
    type: String(formData.get("type") ?? "residential"),
    category: String(formData.get("category") ?? "plot"),
    features: parseList(formData.get("features")),
    amenities: parseList(formData.get("amenities")),
    nearby_facilities: parseFacilities(formData.get("nearbyFacilities")),
    images: parseList(formData.get("images")),
    video_url: String(formData.get("videoUrl") ?? "").trim() || null,
    agent_name:
      String(formData.get("agentName") ?? "").trim() || "Roshan Singh Shah",
    agent_phone:
      String(formData.get("agentPhone") ?? "").trim() || "+91-8383815279",
    agent_email:
      String(formData.get("agentEmail") ?? "").trim() ||
      "shahproperties03@gmail.com",
    agent_facebook: String(formData.get("agentFacebook") ?? "").trim() || null,
    posted_date:
      String(formData.get("postedDate") ?? "") ||
      new Date().toISOString().slice(0, 10),
    status: String(formData.get("status") ?? "available"),
    sort_order: Math.round(parseNumber(formData.get("sortOrder"))),
  };
}

export async function createProperty(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "The database is not connected." };

  const title = String(formData.get("title") ?? "").trim();
  const requestedId = String(formData.get("id") ?? "").trim();

  let id = requestedId ? slugify(requestedId) : slugify(title);
  if (!id) id = `plot-${Date.now()}`;

  // Make sure the web address is not already taken.
  const { data: existing } = await supabase
    .from("properties")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (existing) id = `${id}-${Date.now().toString().slice(-4)}`;

  const row = buildRowFromForm(formData, id);

  const { error } = await supabase.from("properties").insert(row);
  // Returning the message keeps everything the user typed on screen,
  // instead of throwing them onto an error page with the form lost.
  if (error) return { error: error.message };

  revalidatePublicPages(id);
  redirect("/admin?saved=1");
}

export async function updateProperty(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "The database is not connected." };

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "This listing is missing its web address." };

  const row = buildRowFromForm(formData, id);

  const { error } = await supabase
    .from("properties")
    .update(row)
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePublicPages(id);
  redirect("/admin?saved=1");
}

export async function deleteProperty(id: string): Promise<ActionResult> {
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Database is not connected." };

  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePublicPages(id);
  return { ok: true };
}

export async function setPropertyStatus(
  id: string,
  status: string
): Promise<ActionResult> {
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Database is not connected." };

  const { error } = await supabase
    .from("properties")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePublicPages(id);
  return { ok: true };
}

/**
 * One-click import of the nine properties that currently live in
 * src/data/properties.ts, so the database starts out matching the site.
 * Safe to run more than once — existing rows are left alone.
 */
export async function importStaticProperties(): Promise<
  ActionResult & { imported?: number }
> {
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Database is not connected." };

  const { data: existing, error: readError } = await supabase
    .from("properties")
    .select("id");

  if (readError) return { ok: false, error: readError.message };

  const existingIds = new Set((existing ?? []).map((r) => r.id));
  const toInsert = staticProperties
    .filter((p) => !existingIds.has(p.id))
    .map((p, index) => ({ ...propertyToRow(p), sort_order: index }));

  if (toInsert.length === 0) {
    return { ok: true, imported: 0 };
  }

  const { error } = await supabase.from("properties").insert(toInsert);
  if (error) return { ok: false, error: error.message };

  revalidatePublicPages();
  return { ok: true, imported: toInsert.length };
}

export async function setLeadStatus(
  id: string,
  status: string
): Promise<ActionResult> {
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "Database is not connected." };

  const { error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/leads");
  return { ok: true };
}
