import { MetadataRoute } from "next";
import { getAvailableProperties } from "@/lib/propertyStore";
import { blogPosts } from "@/data/blog";
import { siteUrl } from "@/lib/site";

/**
 * Only real, indexable pages belong here.
 *
 * Filtered listing URLs such as /properties?location=kalyanpur were
 * removed: Google treats them as duplicates of /properties, so listing
 * them spent crawl budget without ever adding an indexed page. The
 * /locations/* landing pages do that job properly.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getAvailableProperties();

  const staticPages: MetadataRoute.Sitemap = (
    [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/properties`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/tools`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${siteUrl}/tools/mortgage-calculator`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/tools/property-valuation`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ] as const
  ).map((page) => ({ ...page, lastModified: new Date() }));

  const propertyPages: MetadataRoute.Sitemap = properties.map((property) => ({
    url: `${siteUrl}/properties/${property.id}`,
    lastModified: new Date(property.postedDate),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const locationPages: MetadataRoute.Sitemap = [
    "kalyanpur",
    "pondha",
    "dholas",
    "vikas-nagar",
    "dehradun",
    "saharanpur",
  ].map((location) => ({
    url: `${siteUrl}/locations/${location}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...propertyPages, ...blogPages, ...locationPages];
}
