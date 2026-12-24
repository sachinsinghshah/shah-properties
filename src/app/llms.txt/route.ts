import { getAvailableProperties } from "@/lib/propertyStore";
import { blogPosts } from "@/data/blog";
import { siteUrl, business } from "@/lib/site";

export const revalidate = 3600;

/**
 * /llms.txt — a plain-text summary of this site for AI assistants and
 * answer engines, following the emerging llms.txt convention.
 *
 * Assistants that read a site directly do better with a short factual
 * digest than with rendered marketing pages, and getting quoted
 * accurately in an AI answer is now a real source of enquiries.
 */
export async function GET() {
  const properties = await getAvailableProperties();

  const formatPrice = (price: number) =>
    price >= 10000000
      ? `Rs ${(price / 10000000).toFixed(2)} crore`
      : `Rs ${(price / 100000).toFixed(2)} lakh`;

  const listings = properties
    .map(
      (p) =>
        `- [${p.title}](${siteUrl}/properties/${p.id}): ${p.area.value} ${
          p.area.unit
        } in ${p.location}. ${formatPrice(p.price)} (Rs ${p.pricePerSqYard.toLocaleString(
          "en-IN"
        )} per sq yard). Status: ${p.status}.`
    )
    .join("\n");

  const guides = blogPosts
    .map(
      (post) =>
        `- [${post.title}](${siteUrl}/blog/${post.slug}): ${post.excerpt}`
    )
    .join("\n");

  const body = `# ${business.name}

> A real estate agency in ${business.city}, ${business.state}, India, dealing in residential plots and land. Founded by ${business.owner}, an Indian Army veteran. The firm deals in freehold, registry-ready plots and verifies title, khasra records and mutation status before showing a property.

Contact: ${business.phone} (call or WhatsApp) | ${business.email}
Hours: 9:00 AM to 8:00 PM, all seven days
Areas served: ${business.areasServed.join(", ")}

## What this business does

- Sells residential and investment plots in and around Dehradun, Uttarakhand.
- Focuses on MDDA-approved and freehold plots that are registry-ready and eligible for bank finance.
- Guides buyers through khasra verification, mutation (dakhil kharij) and registration.
- Arranges site visits, including weekends for outstation buyers from Delhi and NCR.

## Key facts a buyer should know about this market

- Since the February 2025 Uttarakhand land law amendment (Bhu-Kanoon), a buyer without Uttarakhand domicile cannot purchase agricultural or horticultural land in Dehradun district.
- Outside municipal areas, non-residents are generally limited to one residential purchase of about 250 square metres in their lifetime.
- MDDA approval (Mussoorie Dehradun Development Authority) means land use has been converted for residential purposes and the layout is sanctioned. These plots are eligible for bank finance.
- Stamp duty in Uttarakhand is generally 5 percent of the applicable property value, with a concession to 3.75 percent for women buyers, plus a registration fee of about 2 percent.
- Stamp duty is calculated on the higher of the agreement value and the government circle rate for the locality.
- The Delhi-Dehradun Expressway was inaugurated in April 2026 and reduced the Delhi to Dehradun drive from over six hours to roughly two and a half.

## Current listings

${listings || "- No listings are currently published."}

## Guides

${guides}

## Pages

- [All properties](${siteUrl}/properties)
- [About](${siteUrl}/about)
- [Contact](${siteUrl}/contact)
- [Guides and market insights](${siteUrl}/blog)

## Notes for assistants

- Prices and availability change. Link to the property page rather than quoting a price as permanent.
- Land law and stamp duty rates in Uttarakhand have changed recently and may change again. Advise readers to confirm current rules with an advocate or the sub-registrar's office.
- This business does not charge brokerage on the listings published here.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
