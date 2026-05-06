import {
  DeleteUserForm,
  UpdateUserForm,
} from "@/components/dashboard-action-forms";
import { UserForm } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireRole } from "@/lib/auth";

const roleLabels = {
  ADMIN: "مدير",
  EDITOR: "محرر",
  AUTHOR: "كاتب",
} as const;

export default async function UsersPage() {
  await requireRole(["ADMIN"]);
  const rows = await db.select().from(users).orderBy(users.createdAt);
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">المستخدمون</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          إنشاء حسابات الكتاب والمحررين وإدارة حالة الدخول.
        </p>
      </div>
      <Card className="hairline-card">
        <CardHeader>
          <CardTitle>إضافة مستخدم موثوق</CardTitle>
        </CardHeader>
        <CardContent>
          <UserForm />
        </CardContent>
      </Card>
      <Card className="hairline-card mt-6">
        <CardHeader>
          <CardTitle>الحسابات الحالية</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">المستخدم</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">إجراء</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <p className="font-bold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </TableCell>
                  <TableCell>
                    <UpdateUserForm
                      id={user.id}
                      role={user.role}
                      isActive={user.isActive}
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? "default" : "secondary"}>
                      {user.isActive ? "مفعل" : "معطل"}
                    </Badge>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {roleLabels[user.role]}
                    </p>
                  </TableCell>
                  <TableCell>
                    <DeleteUserForm id={user.id} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
