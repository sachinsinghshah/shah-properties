import { Property } from "@/types";
import { properties as staticProperties } from "@/data/properties";
import { createPublicSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Single source of truth for property data.
 *
 * Reads from Supabase when it is configured, and falls back to the
 * hand-written list in src/data/properties.ts otherwise. That means the
 * site keeps working exactly as it does today until the database is set
 * up, and switches over with no code change once the env vars are in.
 */

/** Shape of a row in public.properties */
export interface PropertyRow {
  id: string;
  title: string;
  description: string;
  price: number;
  price_per_sq_yard: number;
  location: string;
  area_value: number;
  area_unit: string;
  type: string;
  category: string;
  features: string[] | null;
  amenities: string[] | null;
  nearby_facilities: { name: string; distance: string; type: string }[] | null;
  images: string[] | null;
  video_url: string | null;
  agent_name: string | null;
  agent_phone: string | null;
  agent_email: string | null;
  agent_facebook: string | null;
  posted_date: string;
  status: string;
  sort_order: number;
}

export function rowToProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    price: Number(row.price) || 0,
    pricePerSqYard: Number(row.price_per_sq_yard) || 0,
    location: row.location ?? "",
    area: {
      value: Number(row.area_value) || 0,
      unit: row.area_unit || "Sq. Yards",
    },
    type: row.type,
    category: row.category,
    features: row.features ?? [],
    amenities: row.amenities ?? [],
    nearbyFacilities: row.nearby_facilities ?? [],
    images: row.images?.length ? row.images : ["/images/image1.jpg"],
    videoUrl: row.video_url ?? undefined,
    agent: {
      name: row.agent_name ?? "Roshan Singh Shah",
      phone: row.agent_phone ?? "+91-8383815279",
      email: row.agent_email ?? "shahproperties03@gmail.com",
      facebook: row.agent_facebook ?? undefined,
    },
    postedDate: row.posted_date,
    status: row.status,
  };
}

export function propertyToRow(
  property: Property
): Omit<PropertyRow, "sort_order"> & { sort_order?: number } {
  return {
    id: property.id,
    title: property.title,
    description: property.description,
    price: property.price,
    price_per_sq_yard: property.pricePerSqYard,
    location: property.location,
    area_value: property.area.value,
    area_unit: property.area.unit,
    type: property.type,
    category: property.category,
    features: property.features,
    amenities: property.amenities,
    nearby_facilities: property.nearbyFacilities,
    images: property.images,
    video_url: property.videoUrl ?? null,
    agent_name: property.agent.name,
    agent_phone: property.agent.phone,
    agent_email: property.agent.email,
    agent_facebook: property.agent.facebook ?? null,
    posted_date: property.postedDate,
    status: property.status,
  };
}

/** Every property, newest first. Falls back to the static list. */
export async function getAllProperties(): Promise<Property[]> {
  if (!isSupabaseConfigured) return staticProperties;

  const supabase = createPublicSupabase();
  if (!supabase) return staticProperties;

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("posted_date", { ascending: false });

  if (error || !data) {
    // Only an outage or a misconfiguration falls back. An empty table is a
    // real answer: once the database is the source of truth, deleting every
    // listing must actually empty the site rather than resurrect this file.
    console.error("[propertyStore] Supabase read failed:", error?.message);
    return staticProperties;
  }

  return (data as PropertyRow[]).map(rowToProperty);
}

/** Only properties buyers should see listed. */
export async function getAvailableProperties(): Promise<Property[]> {
  const all = await getAllProperties();
  return all.filter((p) => p.status !== "sold");
}

export async function getPropertyById(
  id: string
): Promise<Property | undefined> {
  const all = await getAllProperties();
  return all.find((p) => p.id === id);
}

export async function getSimilarProperties(
  propertyId: string,
  count = 3
): Promise<Property[]> {
  const all = await getAllProperties();
  const property = all.find((p) => p.id === propertyId);
  if (!property) return [];

  const similar = all.filter(
    (p) =>
      p.id !== propertyId &&
      p.status !== "sold" &&
      p.type === property.type &&
      p.category === property.category
  );

  const primaryArea = property.location.split(",")[0].trim();

  return [...similar]
    .sort((a, b) => {
      const aMatches = a.location.includes(primaryArea) ? 1 : 0;
      const bMatches = b.location.includes(primaryArea) ? 1 : 0;
      return bMatches - aMatches;
    })
    .slice(0, count);
}

export async function getFilteredProperties(filters: {
  type?: string;
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
}): Promise<Property[]> {
  const all = await getAvailableProperties();

  return all.filter((property) => {
    if (filters.type && property.type !== filters.type) return false;
    if (filters.category && property.category !== filters.category) return false;
    if (
      filters.location &&
      !property.location.toLowerCase().includes(filters.location.toLowerCase())
    )
      return false;
    if (filters.minPrice && property.price < filters.minPrice) return false;
    if (filters.maxPrice && property.price > filters.maxPrice) return false;
    if (filters.minArea && property.area.value < filters.minArea) return false;
    if (filters.maxArea && property.area.value > filters.maxArea) return false;
    return true;
  });
}

/** Distinct locality names, for filters and location landing pages. */
export async function getLocalities(): Promise<string[]> {
  const all = await getAvailableProperties();
  const set = new Set<string>();
  all.forEach((p) => {
    const first = p.location.split(",")[0].trim();
    if (first) set.add(first);
  });
  return [...set].sort();
}
