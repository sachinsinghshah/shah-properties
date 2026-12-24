import type { Metadata } from "next";
import PropertiesBrowser from "./PropertiesBrowser";
import { getAvailableProperties } from "@/lib/propertyStore";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Properties for Sale in Dehradun — Residential Plots & Land",
  description:
    "Browse verified residential plots and land for sale in Dehradun — Kalyanpur, Pondha, Dholas and nearby areas. MDDA approved options, clear title, bank loan facility available.",
  keywords: [
    "plots for sale in dehradun",
    "residential plots dehradun",
    "mdda approved plots dehradun",
    "land for sale dehradun",
    "property dealer dehradun",
  ],
  alternates: { canonical: `${siteUrl}/properties` },
  openGraph: {
    title: "Properties for Sale in Dehradun | Shah Properties",
    description:
      "Verified residential plots and land in Kalyanpur, Pondha, Dholas and nearby Dehradun areas.",
    url: `${siteUrl}/properties`,
  },
};

// Rebuilt on demand when a property changes, otherwise served from cache.
export const revalidate = 60;

export default async function PropertiesPage() {
  const properties = await getAvailableProperties();
  return <PropertiesBrowser allProperties={properties} />;
}
