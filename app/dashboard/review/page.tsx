import { desc, eq } from "drizzle-orm";
import { ReviewPostForm } from "@/components/dashboard-action-forms";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export default async function ReviewPage() {
  await requireRole(["ADMIN", "EDITOR"]);
  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      excerpt: posts.excerpt,
      authorName: users.name,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.status, "IN_REVIEW"))
    .orderBy(desc(posts.updatedAt));
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-emerald-950">المراجعة</h1>
      <div className="grid gap-4">
        {rows.map((post) => (
          <article
            key={post.id}
            className="rounded-lg border border-stone-200 p-4"
          >
            <h2 className="text-xl font-bold">{post.title}</h2>
            <p className="mt-2 text-stone-600">{post.excerpt}</p>
            <p className="mt-2 text-sm text-stone-500">
              الكاتب: {post.authorName}
            </p>
            <ReviewPostForm id={post.id} />
          </article>
        ))}
      </div>
    </>
  );
}
