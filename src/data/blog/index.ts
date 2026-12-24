import { BlogPost } from "../blogTypes";
import { post as landLaw } from "./uttarakhand-land-law";
import { post as buyingGuide } from "./buying-guide";
import { post as market2026 } from "./market-2026";
import { post as kalyanpurVsPondha } from "./kalyanpur-vs-pondha";
import { post as bestAreas } from "./best-areas";

/** Newest first — this is the order the blog index renders in. */
export const blogPosts: BlogPost[] = [
  market2026,
  kalyanpurVsPondha,
  bestAreas,
  landLaw,
  buyingGuide,
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getRelatedPosts(slug: string): BlogPost[] {
  const post = getPostBySlug(slug);
  if (!post) return [];
  return post.relatedSlugs
    .map((related) => getPostBySlug(related))
    .filter((p): p is BlogPost => Boolean(p));
}

export type { BlogPost };
