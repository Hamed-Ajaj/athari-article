import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { PostForm } from "@/components/forms";
import { SectionTitle } from "@/components/ui";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { getPostTermIds } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getAllCategories, getAllTags } from "@/lib/data";
import { canEditPost, canPublish } from "@/lib/permissions";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const id = Number((await params).id);
  const post = await db.query.posts.findFirst({ where: eq(posts.id, id) });
  if (!post) {
    notFound();
  }
  if (!canEditPost(user.role, user.id, post.authorId, post.status)) {
    redirect("/dashboard/posts");
  }
  const [categories, tags, termIds] = await Promise.all([
    getAllCategories(),
    getAllTags(),
    getPostTermIds(id),
  ]);
  return (
    <>
      <SectionTitle title="تعديل المقال" subtitle={post.status} />
      <PostForm
        post={post}
        categories={categories}
        tags={tags}
        selectedCategories={termIds.categoryIds}
        selectedTags={termIds.tagIds}
        canPublish={canPublish(user.role)}
      />
    </>
  );
}
