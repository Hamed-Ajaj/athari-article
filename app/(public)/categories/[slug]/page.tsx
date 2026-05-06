import { notFound } from "next/navigation";
import { ArticleCard, PublicShell, SectionTitle } from "@/components/ui";
import { getCategoryPage } from "@/lib/data";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const data = await getCategoryPage((await params).slug);
  if (!data) notFound();
  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionTitle
          title={data.category.name}
          subtitle={data.category.description ?? "مقالات هذا التصنيف"}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {data.posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
