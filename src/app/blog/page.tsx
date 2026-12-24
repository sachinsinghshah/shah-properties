import Link from "next/link";
import { Metadata } from "next";
import { blogPosts } from "@/data/blog";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Dehradun Property Guides & Market Insights",
  description:
    "Practical guides to buying property in Dehradun: the 2025 Uttarakhand land law, stamp duty and registration costs, locality comparisons, and what is driving prices in 2026.",
  keywords: [
    "dehradun real estate blog",
    "property buying tips dehradun",
    "dehradun property market trends",
    "uttarakhand land law",
    "real estate investment dehradun",
  ],
  alternates: { canonical: `${siteUrl}/blog` },
  openGraph: {
    title: "Dehradun Property Guides & Market Insights | Shah Properties",
    description:
      "Practical guides to buying property in Dehradun — land law, costs, localities and market trends.",
    url: `${siteUrl}/blog`,
  },
};

export default function BlogPage() {
  const [featured, ...rest] = blogPosts;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-emerald-50">
      <section className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 text-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-5">
            Dehradun Property Guides
          </h1>
          <p className="text-xl text-emerald-100 max-w-3xl mx-auto leading-relaxed">
            What the law says, what the paperwork means, and what it actually
            costs to buy a plot here.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="block bg-white rounded-2xl border border-gray-200 p-7 md:p-10 mb-8 hover:border-emerald-400 hover:shadow-md transition-all"
            >
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold mb-4">
                {featured.category}
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-3">
                {featured.title}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-5 max-w-3xl">
                {featured.excerpt}
              </p>
              <div className="text-sm text-gray-500 flex flex-wrap gap-x-3 gap-y-1">
                <span>{featured.author}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={featured.updated ?? featured.date}>
                  {new Date(
                    featured.updated ?? featured.date
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
                <span aria-hidden="true">·</span>
                <span>{featured.readTime}</span>
              </div>
            </Link>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="flex flex-col bg-white rounded-2xl border border-gray-200 p-6 hover:border-emerald-400 hover:shadow-md transition-all"
              >
                <span className="inline-block self-start px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold mb-3">
                  {post.category}
                </span>
                <h2 className="text-lg font-bold text-gray-900 leading-snug mb-2.5">
                  {post.title}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed flex-grow">
                  {post.excerpt}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 flex gap-2">
                  <time dateTime={post.updated ?? post.date}>
                    {new Date(post.updated ?? post.date).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", year: "numeric" }
                    )}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
