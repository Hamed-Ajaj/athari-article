import Link from "next/link";
import { ArticleCard, PublicShell } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllCategories, getPublicPosts, getSettings } from "@/lib/data";

export default async function Home() {
  const [settings, posts, categories] = await Promise.all([
    getSettings(),
    getPublicPosts(),
    getAllCategories(),
  ]);
  const latest = posts.slice(0, 6);

  return (
    <PublicShell>
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <Badge className="mb-5 rounded-full" variant="secondary">
              مقالات عربية موثوقة
            </Badge>
            <h1 className="max-w-3xl text-5xl font-bold leading-[1.25] tracking-normal text-foreground md:text-6xl">
              {settings.siteName}
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-10 text-muted-foreground">
              {settings.siteDescription}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/articles"
                className={buttonVariants({
                  size: "lg",
                  className: "rounded-full",
                })}
              >
                تصفح المقالات
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className: "rounded-full",
                })}
              >
                منهج النشر
              </Link>
            </div>
          </div>
          <Card className="hairline-card rounded-3xl">
            <CardHeader>
              <CardTitle className="text-2xl tracking-normal">
                أبواب العلم
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className={buttonVariants({
                    variant: "secondary",
                    className: "rounded-full",
                  })}
                >
                  {category.name}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-normal">أحدث المقالات</h2>
          <Link
            href="/articles"
            className={buttonVariants({
              variant: "ghost",
              className: "rounded-full",
            })}
          >
            كل المقالات
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {latest.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
