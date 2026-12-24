import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, getPostBySlug, getRelatedPosts } from "@/data/blog";
import { siteUrl, business } from "@/lib/site";
import type { BlogSection } from "@/data/blogTypes";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) return { title: "Article Not Found" };

  const url = `${siteUrl}/blog/${post.slug}`;

  return {
    title: post.metaTitle,
    // The key takeaway doubles as the description: it is a direct answer,
    // which is what both search snippets and answer engines want.
    description: post.keyTakeaway.slice(0, 300),
    keywords: post.keywords,
    authors: [{ name: post.author }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author],
      images: [{ url: post.image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle,
      description: post.excerpt,
    },
  };
}

function SectionBlock({ section }: { section: BlogSection }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-gray-900 mb-4 scroll-mt-24">
        {section.heading}
      </h2>

      {section.paragraphs?.map((paragraph, i) => (
        <p key={i} className="text-gray-700 leading-relaxed mb-4 text-[17px]">
          {paragraph}
        </p>
      ))}

      {section.bullets && (
        <ul className="space-y-2.5 my-5">
          {section.bullets.map((bullet, i) => (
            <li key={i} className="flex gap-3 text-gray-700 leading-relaxed">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0"
              />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {section.table && (
        <div className="overflow-x-auto my-6 -mx-4 sm:mx-0">
          <table className="w-full min-w-[480px] text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {section.table.headers.map((header, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="text-left font-semibold text-gray-900 px-4 py-3 border border-gray-200"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, i) => (
                <tr key={i} className="even:bg-gray-50/60">
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className="px-4 py-3 border border-gray-200 text-gray-700"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section.callout && (
        <aside className="my-6 border-l-4 border-emerald-500 bg-emerald-50 px-5 py-4 rounded-r-lg">
          <p className="text-emerald-900 leading-relaxed">{section.callout}</p>
        </aside>
      )}
    </section>
  );
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const related = getRelatedPosts(slug);
  const url = `${siteUrl}/blog/${post.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: `${siteUrl}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: {
      "@type": "Person",
      name: post.author,
      worksFor: { "@type": "RealEstateAgent", name: business.name },
    },
    publisher: {
      "@type": "Organization",
      name: business.name,
      url: siteUrl,
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    about: { "@type": "Place", name: "Dehradun, Uttarakhand, India" },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <main className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-emerald-100 mb-4">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/blog" className="hover:text-white">
              Blog
            </Link>
          </nav>

          <span className="inline-block px-3 py-1 bg-white/15 rounded-full text-sm font-medium mb-4">
            {post.category}
          </span>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
            {post.title}
          </h1>

          <p className="mt-5 text-emerald-50 text-lg leading-relaxed">
            {post.excerpt}
          </p>

          <div className="mt-6 text-sm text-emerald-100 flex flex-wrap gap-x-4 gap-y-1">
            <span>{post.author}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.updated ?? post.date}>
              Updated{" "}
              {new Date(post.updated ?? post.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>
        </div>
      </div>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {/* The short answer, placed where both readers and answer engines look. */}
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-6">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
            The short answer
          </h2>
          <p className="text-gray-800 leading-relaxed text-[17px]">
            {post.keyTakeaway}
          </p>
        </div>

        {post.sections.length > 2 && (
          <nav aria-label="On this page" className="mt-10">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
              On this page
            </h2>
            <ol className="space-y-1.5">
              {post.sections.map((section, i) => (
                <li key={i}>
                  <a
                    href={`#section-${i}`}
                    className="text-emerald-700 hover:underline"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {post.sections.map((section, i) => (
          <div key={i} id={`section-${i}`}>
            <SectionBlock section={section} />
          </div>
        ))}

        {post.faqs.length > 0 && (
          <section className="mt-14 pt-10 border-t border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Common questions
            </h2>
            <div className="space-y-5">
              {post.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-gray-200 p-5 bg-white"
                >
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 rounded-xl bg-emerald-600 text-white p-8">
          <h2 className="text-2xl font-bold mb-3">
            Looking at plots in Dehradun?
          </h2>
          <p className="text-emerald-50 leading-relaxed mb-6">
            We deal in verified, registry-ready plots and will tell you plainly
            when a plot is not right for you. Papers are checked before anything
            is shown.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/properties"
              className="px-5 py-2.5 bg-white text-emerald-700 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
            >
              See available plots
            </Link>
            <a
              href={`tel:${business.phone}`}
              className="px-5 py-2.5 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 transition-colors"
            >
              Call {business.phone}
            </a>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              Related reading
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="block rounded-xl border border-gray-200 p-5 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors"
                >
                  <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                    {item.category}
                  </span>
                  <h3 className="font-semibold text-gray-900 mt-1.5 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    {item.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
