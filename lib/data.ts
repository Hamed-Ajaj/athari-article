import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import {
  categories,
  type PostStatus,
  postCategories,
  posts,
  postTags,
  tags,
  users,
} from "@/db/schema";

export const getSettings = cache(async () => {
  const row = await db.query.settings.findFirst();
  return (
    row ?? {
      id: 0,
      siteName: "مدونة العلم الشرعي",
      siteDescription: "مقالات عربية موثوقة في العقيدة والفقه والسيرة والحديث.",
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      defaultSeoImage: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  );
});

export async function getPublicPosts(query?: string) {
  const search = query?.trim();
  const where = search
    ? and(
        eq(posts.status, "PUBLISHED"),
        or(
          ilike(posts.title, `%${search}%`),
          ilike(posts.excerpt, `%${search}%`),
          ilike(posts.content, `%${search}%`),
        ),
      )
    : eq(posts.status, "PUBLISHED");

  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      authorName: users.name,
      authorUsername: users.username,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(where)
    .orderBy(desc(posts.publishedAt), desc(posts.createdAt));
}

import { normalizeRouteSlug, slugifyArabic } from "./slug";

export const getPublicPostBySlug = cache(async (slug: string) => {
  const routeSlug = normalizeRouteSlug(slug);
  const normalizedSlug = slugifyArabic(routeSlug);
  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      content: posts.content,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      seoTitle: posts.seoTitle,
      seoDescription: posts.seoDescription,
      canonicalUrl: posts.canonicalUrl,
      authorId: posts.authorId,
      authorName: users.name,
      authorUsername: users.username,
      authorBio: users.bio,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      and(
        or(eq(posts.slug, routeSlug), eq(posts.slug, normalizedSlug)),
        eq(posts.status, "PUBLISHED"),
      ),
    )
    .limit(1);

  const post = rows[0];
  if (!post) {
    return null;
  }

  const [cats, postTagsRows] = await Promise.all([
    db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
      })
      .from(postCategories)
      .innerJoin(categories, eq(postCategories.categoryId, categories.id))
      .where(eq(postCategories.postId, post.id)),
    db
      .select({ id: tags.id, name: tags.name, slug: tags.slug })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, post.id)),
  ]);

  return { ...post, categories: cats, tags: postTagsRows };
});

export async function getRelatedPosts(
  postId: number,
  categoryIds: number[],
  tagIds: number[],
) {
  if (categoryIds.length === 0 && tagIds.length === 0) {
    return [];
  }

  const byCategory =
    categoryIds.length > 0
      ? db
          .select({ postId: postCategories.postId })
          .from(postCategories)
          .where(inArray(postCategories.categoryId, categoryIds))
      : [];
  const byTag =
    tagIds.length > 0
      ? db
          .select({ postId: postTags.postId })
          .from(postTags)
          .where(inArray(postTags.tagId, tagIds))
      : [];

  const [categoryMatches, tagMatches] = await Promise.all([byCategory, byTag]);
  const ids = [
    ...new Set([...categoryMatches, ...tagMatches].map((item) => item.postId)),
  ].filter((id) => id !== postId);

  if (ids.length === 0) {
    return [];
  }

  return db
    .select({ title: posts.title, slug: posts.slug, excerpt: posts.excerpt })
    .from(posts)
    .where(and(eq(posts.status, "PUBLISHED"), inArray(posts.id, ids)))
    .orderBy(desc(posts.publishedAt))
    .limit(3);
}

export async function getAllCategories() {
  return db.select().from(categories).orderBy(categories.name);
}

export async function getAllTags() {
  return db.select().from(tags).orderBy(tags.name);
}

export async function getCategoryPage(slug: string) {
  const routeSlug = normalizeRouteSlug(slug);
  const normalizedSlug = slugifyArabic(routeSlug);
  const category = await db.query.categories.findFirst({
    where: or(
      eq(categories.slug, routeSlug),
      eq(categories.slug, normalizedSlug),
    ),
  });
  if (!category) {
    return null;
  }

  const categoryPosts = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      publishedAt: posts.publishedAt,
      authorName: users.name,
      authorUsername: users.username,
    })
    .from(postCategories)
    .innerJoin(posts, eq(postCategories.postId, posts.id))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      and(
        eq(postCategories.categoryId, category.id),
        eq(posts.status, "PUBLISHED"),
      ),
    )
    .orderBy(desc(posts.publishedAt));

  return { category, posts: categoryPosts };
}

export async function getAuthorPage(username: string) {
  const author = await db.query.users.findFirst({
    where: and(eq(users.username, username), eq(users.isActive, true)),
    columns: {
      id: true,
      name: true,
      username: true,
      bio: true,
      image: true,
      createdAt: true,
    },
  });

  if (!author) {
    return null;
  }

  const authorPosts = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(and(eq(posts.authorId, author.id), eq(posts.status, "PUBLISHED")))
    .orderBy(desc(posts.publishedAt));

  return { author, posts: authorPosts };
}

export async function getDashboardStats() {
  const [allPosts, drafts, inReview, published, usersCount] = await Promise.all(
    [
      db.select({ value: count() }).from(posts),
      db
        .select({ value: count() })
        .from(posts)
        .where(eq(posts.status, "DRAFT")),
      db
        .select({ value: count() })
        .from(posts)
        .where(eq(posts.status, "IN_REVIEW")),
      db
        .select({ value: count() })
        .from(posts)
        .where(eq(posts.status, "PUBLISHED")),
      db.select({ value: count() }).from(users),
    ],
  );

  return {
    posts: allPosts[0]?.value ?? 0,
    drafts: drafts[0]?.value ?? 0,
    inReview: inReview[0]?.value ?? 0,
    published: published[0]?.value ?? 0,
    users: usersCount[0]?.value ?? 0,
  };
}

export async function getDashboardPosts(
  userId: string,
  role: string,
  status?: PostStatus,
) {
  const clauses = [];
  if (role === "AUTHOR") {
    clauses.push(eq(posts.authorId, userId));
  }
  if (status) {
    clauses.push(eq(posts.status, status));
  }

  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      status: posts.status,
      authorId: posts.authorId,
      authorName: users.name,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(clauses.length > 0 ? and(...clauses) : sql`true`)
    .orderBy(desc(posts.updatedAt));
}
