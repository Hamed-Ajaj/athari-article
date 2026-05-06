import { getPublicPosts, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const [settings, posts] = await Promise.all([
    getSettings(),
    getPublicPosts(),
  ]);
  const base = settings.siteUrl.replace(/\/$/, "");
  const items = posts
    .map((post) => {
      const url = `${base}/articles/${post.slug}`;
      return `<item>
        <title>${escapeXml(post.title)}</title>
        <link>${url}</link>
        <guid>${url}</guid>
        <description>${escapeXml(post.excerpt)}</description>
        <pubDate>${post.publishedAt?.toUTCString() ?? new Date().toUTCString()}</pubDate>
      </item>`;
    })
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0">
      <channel>
        <title>${escapeXml(settings.siteName)}</title>
        <link>${base}</link>
        <description>${escapeXml(settings.siteDescription)}</description>
        ${items}
      </channel>
    </rss>`,
    {
      headers: { "content-type": "application/rss+xml; charset=utf-8" },
    },
  );
}
