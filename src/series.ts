// Turns src/data/series.json, the one place a series is defined, into what
// the pages need. A post never says which series it belongs to: its part
// number, the "of 7", and its previous and next links are all worked out here
// at build time, so adding a part is one new line in series.json.

import seriesData from './data/series.json';
import { slugOf, type CardType } from './posts';

interface PostModule {
  url: string;
  frontmatter: {
    title: string;
    pubDate: string | Date;
    description?: string;
    type?: CardType;
    image?: { url?: string };
  };
}

export interface SeriesPart {
  number: number;
  title: string;
  url: string;
  pubDate: string;
  description?: string;
  slug: string;
  type: CardType;
  image?: string;
}

export interface Series {
  slug: string;
  title: string;
  description: string;
  parts: SeriesPart[];
  /** The part whose image represents the series. */
  cover: SeriesPart;
  /** Date of the newest part. */
  updated: string;
}

export interface PostSeries {
  series: Series;
  part: SeriesPart;
  previous?: SeriesPart;
  next?: SeriesPart;
}

interface SeriesEntry {
  title: string;
  description: string;
  /** Optional post slug to use as the cover; defaults to the newest part with an image. */
  cover?: string;
  posts: string[];
}

/** Every series. A bad series.json fails the build. */
function readSeries(): Series[] {
  // Must stay inside the function. Posts import the layout, which imports this
  // file, so at the top level the bundled build sees every post as undefined.
  const postModules = import.meta.glob<PostModule>('./pages/posts/*.{md,mdx}', { eager: true });
  const posts = new Map(Object.values(postModules).map((post) => [slugOf(post.url), post]));

  const entries = Object.entries(seriesData) as [string, SeriesEntry][];

  return entries.map(([slug, { title, description, cover, posts: postSlugs }]) => {
    const parts = postSlugs.map((postSlug, index) => {
      const post = posts.get(postSlug);
      if (!post) throw new Error(`series.json: "${slug}" lists "${postSlug}", which isn't a post.`);

      // A post can be shared between series, but can only hold one place in each.
      if (postSlugs.indexOf(postSlug) !== index)
        throw new Error(`series.json: "${slug}" lists "${postSlug}" more than once.`);

      return {
        number: index + 1,
        slug: postSlug,
        title: post.frontmatter.title,
        url: post.url,
        pubDate: new Date(post.frontmatter.pubDate).toISOString().slice(0, 10),
        description: post.frontmatter.description,
        type: post.frontmatter.type ?? ('quest' as const),
        image: post.frontmatter.image?.url,
      };
    });

    const coverPart = cover
      ? parts.find((part) => part.slug === cover)
      : parts.findLast((part) => part.image);
    if (cover && !coverPart)
      throw new Error(`series.json: "${slug}" has cover "${cover}", which isn't one of its posts.`);

    return {
      slug,
      title,
      description,
      parts,
      cover: coverPart ?? parts[0],
      updated: parts
        .map((part) => part.pubDate)
        .sort()
        .at(-1)!,
    };
  });
}

/** Every series, most recently updated first, including ones just started. */
export function getAllSeries(): Series[] {
  return readSeries().sort((a, b) => b.updated.localeCompare(a.updated));
}

/**
 * Where a post sits in every series it belongs to, in series.json order. Empty
 * if it isn't in one. A shared post has its own part number and neighbours in
 * each series. A one-post series has nothing to navigate, so it's left out
 * until a second part exists. Takes a URL or pathname.
 */
export function getPostSeries(url: string): PostSeries[] {
  const postSlug = slugOf(url);

  return readSeries()
    .filter((series) => series.parts.length > 1)
    .flatMap((series) => {
      const index = series.parts.findIndex((part) => part.slug === postSlug);
      if (index === -1) return [];

      return {
        series,
        part: series.parts[index],
        previous: series.parts[index - 1],
        next: series.parts[index + 1],
      };
    });
}

/** Every campaign a post is a chapter of, including ones with only that chapter so far. */
export function getCampaigns(url: string) {
  const postSlug = slugOf(url);

  return readSeries().flatMap((series) => {
    const part = series.parts.find((item) => item.slug === postSlug);
    return part ? [{ series, part }] : [];
  });
}
