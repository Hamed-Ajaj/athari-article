import { PostForm } from "@/components/forms";
import { SectionTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getAllCategories, getAllTags } from "@/lib/data";
import { canPublish } from "@/lib/permissions";

export default async function NewPostPage() {
  const user = await requireUser();
  const [categories, tags] = await Promise.all([
    getAllCategories(),
    getAllTags(),
  ]);
  return (
    <>
      <SectionTitle title="مقال جديد" />
      <PostForm
        categories={categories}
        tags={tags}
        canPublish={canPublish(user.role)}
      />
    </>
  );
}
