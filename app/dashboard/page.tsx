import { BookMarked, Clock3, FileText, Inbox, Users } from "lucide-react";
import { SectionTitle } from "@/components/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats } from "@/lib/data";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const items = [
    { label: "كل المقالات", value: stats.posts, Icon: FileText },
    { label: "المسودات", value: stats.drafts, Icon: Clock3 },
    { label: "قيد المراجعة", value: stats.inReview, Icon: Inbox },
    { label: "المنشور", value: stats.published, Icon: BookMarked },
    { label: "المستخدمون", value: stats.users, Icon: Users },
  ];
  return (
    <>
      <SectionTitle title="الرئيسية" subtitle="نظرة سريعة على حالة المدونة." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {items.map(({ label, value, Icon }) => (
          <Card key={label} className="hairline-card rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold text-muted-foreground">
                {label}
              </CardTitle>
              <Icon className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold tracking-normal">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
