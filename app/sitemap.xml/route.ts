import { getAllCategories, getPublicPosts, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const [settings, posts, categories] = await Promise.all([
    getSettings(),
    getPublicPosts(),
    getAllCategories(),
  ]);
  const base = settings.siteUrl.replace(/\/$/, "");
  const urls = [
    "",
    "/articles",
    "/about",
    "/contact",
    ...posts.map((post) => `/articles/${post.slug}`),
    ...categories.map((category) => `/categories/${category.slug}`),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${base}${path}</loc><lastmod>${new Date().toISOString()}</lastmod></url>`).join("\n")}
</urlset>`;

  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
