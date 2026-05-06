import { DeleteTagForm } from "@/components/dashboard-action-forms";
import { TagForm } from "@/components/forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAllTags } from "@/lib/data";

export default async function TagsPage() {
  await requireRole(["ADMIN", "EDITOR"]);
  const tags = await getAllTags();
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">الوسوم</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          كلمات مفتاحية تساعد القارئ على تتبع الموضوعات الدقيقة.
        </p>
      </div>
      <Card className="hairline-card">
        <CardHeader>
          <CardTitle>وسم جديد</CardTitle>
        </CardHeader>
        <CardContent>
          <TagForm />
        </CardContent>
      </Card>
      <Card className="hairline-card mt-6">
        <CardHeader>
          <CardTitle>الوسوم الحالية</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center justify-between gap-3 rounded-xl border bg-background p-3"
            >
              <div>
                <p className="font-bold">{tag.name}</p>
                <p className="text-sm text-muted-foreground">
                  /tags/{tag.slug}
                </p>
              </div>
              <DeleteTagForm id={tag.id} />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
