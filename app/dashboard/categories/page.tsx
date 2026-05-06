import { DeleteCategoryForm } from "@/components/dashboard-action-forms";
import { CategoryForm } from "@/components/forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAllCategories } from "@/lib/data";

export default async function CategoriesPage() {
  await requireRole(["ADMIN", "EDITOR"]);
  const categories = await getAllCategories();
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">التصنيفات</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          تنظيم المقالات حسب أبواب العلم والمباحث الرئيسة.
        </p>
      </div>
      <Card className="hairline-card">
        <CardHeader>
          <CardTitle>تصنيف جديد</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryForm />
        </CardContent>
      </Card>
      <Card className="hairline-card mt-6">
        <CardHeader>
          <CardTitle>التصنيفات الحالية</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between gap-3 rounded-xl border bg-background p-3"
            >
              <div>
                <p className="font-bold">{category.name}</p>
                <p className="text-sm text-muted-foreground">
                  /categories/{category.slug}
                </p>
              </div>
              <DeleteCategoryForm id={category.id} />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
