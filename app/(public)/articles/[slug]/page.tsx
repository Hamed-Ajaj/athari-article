import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/ui";
import { getPublicPostBySlug, getRelatedPosts, getSettings } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPublicPostBySlug(slug),
    getSettings(),
  ]);
  if (!post) return {};
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt;
  const url = post.canonicalUrl ?? `${settings.siteUrl}/articles/${post.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      url,
      images: post.coverImage ? [post.coverImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPublicPostBySlug(slug),
    getSettings(),
  ]);
  if (!post) notFound();
  const related = await getRelatedPosts(
    post.id,
    post.categories.map((c) => c.id),
    post.tags.map((t) => t.id),
  );
  const publishedDateMiladi = post.publishedAt
    ? new Intl.DateTimeFormat("ar", {
        dateStyle: "long",
      }).format(post.publishedAt)
    : null;
  const publishedDateHijri = post.publishedAt
    ? new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        dateStyle: "long",
      }).format(post.publishedAt)
    : null;
  const url = post.canonicalUrl ?? `${settings.siteUrl}/articles/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    author: { "@type": "Person", name: post.authorName },
    mainEntityOfPage: url,
  };

  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-10">
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is serialized with JSON.stringify.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="mb-6 flex flex-wrap gap-2">
          {post.categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="rounded-md bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-900"
            >
              {category.name}
            </Link>
          ))}
        </div>
        <h1 className="text-4xl font-bold leading-[1.45] text-emerald-950">
          {post.title}
        </h1>
        <p className="mt-4 text-xl leading-10 text-stone-700">{post.excerpt}</p>
        <div className="mt-5 space-y-1 text-sm text-stone-500">
          <p>
            الكاتب:{" "}
            <Link
              href={`/authors/${post.authorUsername}`}
              className="font-semibold text-emerald-900"
            >
              {post.authorName}
            </Link>
          </p>
          {publishedDateHijri ? (
            <p>تاريخ النشر (هجري): {publishedDateHijri}</p>
          ) : null}
          {publishedDateMiladi ? (
            <p>تاريخ النشر (ميلادي): {publishedDateMiladi}</p>
          ) : null}
        </div>
        <div
          className="prose-arabic mt-10"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: renderMarkdown escapes raw HTML before producing limited markup.
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
        />
        {post.tags.length ? (
          <div className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-md bg-stone-100 px-2 py-1 text-sm"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        ) : null}
      </article>
      {related.length ? (
        <section className="mx-auto max-w-3xl px-4">
          <h2 className="mb-4 text-2xl font-bold text-emerald-950">
            مقالات ذات صلة
          </h2>
          <div className="grid gap-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/articles/${item.slug}`}
                className="rounded-md border border-stone-200 bg-white p-4 font-bold"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </PublicShell>
  );
}
