// Read-only database queries for the public pages (feed and idea details).
//
// Caching: "use cache" keeps the result in memory so many visitors don't hit
// the database for the same page. cacheTag("ideas") labels the result; when an
// idea, vote or comment changes, we will call updateTag("ideas") to refresh it.
// Rule BR04: the public only ever sees APPROVED ideas (never pending,
// rejected or archived ones).

import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import type { FeedParams } from "@/lib/feed-params";
import { db } from "@/server/db";

export const FEED_PAGE_SIZE = 20;

const PREVIEW_LENGTH = 280;

export async function getFeedPage({ page, q, category, sort }: FeedParams) {
  "use cache";
  cacheLife("minutes");
  cacheTag("ideas");
  // The arguments are part of the cache key: each search/filter/page is cached separately.

  const where: Prisma.IdeaWhereInput = {
    status: "APPROVED", // BR04: always, whatever the search says
    ...(category && { category }),
    // F7: case-insensitive text search in the title or the description (SQL: ILIKE).
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [ideas, total] = await Promise.all([
    db.idea.findMany({
      where,
      // BR11: pinned (featured) ideas always first, then the chosen order.
      orderBy: [
        { isFeatured: "desc" },
        ...(sort === "popular" ? [{ votes: { _count: "desc" as const } }] : []),
        { publishedAt: "desc" },
        { id: "desc" },
      ],
      skip: (page - 1) * FEED_PAGE_SIZE,
      take: FEED_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        isFeatured: true,
        publishedAt: true,
        author: { select: { username: true } },
        _count: { select: { votes: true, comments: true } },
      },
    }),
    db.idea.count({ where }),
  ]);

  return {
    // Send only a short preview of each description to the browser.
    ideas: ideas.map((idea) => ({
      ...idea,
      description:
        idea.description.length > PREVIEW_LENGTH
          ? `${idea.description.slice(0, PREVIEW_LENGTH).trimEnd()}…`
          : idea.description,
    })),
    total,
    pageCount: Math.max(1, Math.ceil(total / FEED_PAGE_SIZE)),
  };
}

export async function getPublicIdea(id: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("ideas", `idea-${id}`);

  return db.idea.findFirst({
    where: { id, status: "APPROVED" },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      isFeatured: true,
      publishedAt: true,
      author: { select: { username: true, fullName: true, avatarUrl: true } },
      _count: { select: { votes: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          userId: true, // lets the page show "Edit" on your own comments
          user: { select: { username: true } },
        },
      },
    },
  });
}

/** A member's public profile: picture, name, bio and approved ideas only (BR04). */
export async function getPublicProfile(username: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("ideas");

  return db.user.findUnique({
    where: { username: username.toLowerCase() },
    select: {
      username: true,
      fullName: true,
      bio: true,
      avatarUrl: true,
      createdAt: true,
      ideas: {
        where: { status: "APPROVED" },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 50,
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          isFeatured: true,
          publishedAt: true,
          author: { select: { username: true } },
          _count: { select: { votes: true, comments: true } },
        },
      },
    },
  });
}

/** For the sitemap: approved ideas and the members who wrote them. */
export async function getSitemapData() {
  "use cache";
  cacheLife("hours");
  cacheTag("ideas");

  const ideas = await db.idea.findMany({
    where: { status: "APPROVED" },
    orderBy: { publishedAt: "desc" },
    take: 5000,
    select: { id: true, updatedAt: true, isFeatured: true, author: { select: { username: true } } },
  });
  const authors = [...new Set(ideas.map((idea) => idea.author.username))];
  return { ideas, authors };
}

export type FeedIdea = Awaited<ReturnType<typeof getFeedPage>>["ideas"][number];
