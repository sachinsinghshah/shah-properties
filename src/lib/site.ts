/**
 * One place for the public base URL, so canonicals, sitemaps and
 * structured data can never drift apart again.
 *
 * Set NEXT_PUBLIC_BASE_URL in the hosting environment. When the custom
 * domain is ready, change it there only — nothing in the code needs editing.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://shahproperties.8bitcode.in"
).replace(/\/$/, "");

export const siteName = "Shah Properties";

export const business = {
  name: "Shah Properties",
  owner: "Roshan Singh Shah",
  phone: "+91-8383815279",
  email: "shahproperties03@gmail.com",
  city: "Dehradun",
  state: "Uttarakhand",
  country: "IN",
  postalCode: "248001",
  latitude: 30.3165,
  longitude: 78.0322,
  areasServed: [
    "Dehradun",
    "Kalyanpur",
    "Pondha",
    "Dholas",
    "Vikas Nagar",
    "Selaqui",
    "Shimla Bypass Road",
  ],
  openingHours: "Mo-Su 09:00-20:00",
};
