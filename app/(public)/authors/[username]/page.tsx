import { notFound } from "next/navigation";
import { ArticleCard, PublicShell, SectionTitle } from "@/components/ui";
import { getAuthorPage } from "@/lib/data";

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const data = await getAuthorPage((await params).username);
  if (!data) notFound();
  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionTitle
          title={data.author.name}
          subtitle={data.author.bio ?? "كاتب في المدونة"}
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
