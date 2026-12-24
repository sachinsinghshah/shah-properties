export interface BlogSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  callout?: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Shorter, keyword-led title for the browser tab and search results. */
  metaTitle: string;
  excerpt: string;
  category: string;
  author: string;
  /** ISO date, used for Article structured data and the sitemap. */
  date: string;
  updated?: string;
  readTime: string;
  image: string;
  /**
   * A direct, self-contained answer to the question in the title.
   * Rendered near the top of the article and reused as the meta
   * description, because answer engines quote this kind of passage.
   */
  keyTakeaway: string;
  sections: BlogSection[];
  faqs: BlogFaq[];
  keywords: string[];
  relatedSlugs: string[];
}
