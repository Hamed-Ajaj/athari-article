import { ArticleCard, PublicShell, SectionTitle } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getPublicPosts } from "@/lib/data";

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = (await searchParams).q ?? "";
  const posts = await getPublicPosts(q);

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionTitle
          title="المقالات"
          subtitle="ابحث في المقالات المنشورة فقط."
        />
        <Card className="hairline-card mb-8 rounded-2xl">
          <CardContent className="p-4">
            <form className="flex flex-col gap-3 sm:flex-row">
              <Input
                name="q"
                defaultValue={q}
                placeholder="ابحث عن مسألة أو عنوان"
                className="h-12 rounded-xl bg-card text-base"
              />
              <Button type="submit" className="h-12 rounded-xl px-7">
                بحث
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
