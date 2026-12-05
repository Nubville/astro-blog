// Every list of posts on the site reads from here, so sorting, dates and
// thumbnails can't drift apart between pages.

export type CardType = 'quest' | 'spellbook' | 'lore' | 'character';

interface PostModule {
  url: string;
  frontmatter: {
    title: string;
    pubDate: string | Date;
    description?: string;
    type?: CardType;
    tags?: string[];
    image?: { url?: string };
  };
}

export interface Post {
  slug: string;
  url: string;
  title: string;
  description?: string;
  pubDate: string;
  type: CardType;
  tags: string[];
  image?: string;
}

/** Glyphs are decoration: always show the type's name beside one. */
export const TYPE_GLYPH: Record<CardType, string> = {
  quest: '⚔',
  spellbook: '✦',
  lore: '🗺',
  character: '⬡',
};

export const THUMB = { width: 760, height: 475 };

export const slugOf = (url: string) => url.replace(/\/$/, '').split('/').pop() ?? '';

/** The resized copy of a post's hero image, built by pages/thumbs. */
export const thumbOf = (post: { slug: string; image?: string }) =>
  post.image ? `/thumbs/${post.slug}.webp` : undefined;

// pubDate is a day, not a moment. Formatting in UTC stops it slipping back a
// day on a machine west of Greenwich.
export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

/** Every post, newest first. */
export function getPosts(): Post[] {
  // Must stay inside the function — see the same note in series.ts.
  const modules = import.meta.glob<PostModule>('./pages/posts/*.{md,mdx}', { eager: true });

  return Object.values(modules)
    .map(({ url, frontmatter }) => ({
      slug: slugOf(url),
      url,
      title: frontmatter.title,
      description: frontmatter.description,
      pubDate: new Date(frontmatter.pubDate).toISOString().slice(0, 10),
      type: frontmatter.type ?? 'quest',
      tags: frontmatter.tags ?? [],
      image: frontmatter.image?.url,
    }))
    .sort(
      // Two posts can share a day. The post-NN slug reflects writing order.
      (a, b) => b.pubDate.localeCompare(a.pubDate) || b.slug.localeCompare(a.slug)
    );
}
