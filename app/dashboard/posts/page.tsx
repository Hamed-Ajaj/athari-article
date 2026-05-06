import Link from "next/link";
import { DeletePostForm } from "@/components/dashboard-action-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PostStatus } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardPosts } from "@/lib/data";
import { canEditPost } from "@/lib/permissions";

const statusLabels: Record<PostStatus, string> = {
  DRAFT: "مسودة",
  IN_REVIEW: "قيد المراجعة",
  PUBLISHED: "منشور",
  REJECTED: "مرفوض",
  ARCHIVED: "مؤرشف",
};

export default async function DashboardPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: PostStatus }>;
}) {
  const user = await requireUser();
  const status = (await searchParams).status;
  const posts = await getDashboardPosts(user.id, user.role, status);
  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal">المقالات</h1>
          <p className="mt-1 text-muted-foreground">
            إدارة المسودات والمراجعة والنشر من مكان واحد.
          </p>
        </div>
        <Link
          href="/dashboard/posts/new"
          className={buttonVariants({ className: "rounded-xl" })}
        >
          مقال جديد
        </Link>
      </div>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {["DRAFT", "IN_REVIEW", "PUBLISHED", "REJECTED", "ARCHIVED"].map(
          (item) => (
            <Link
              key={item}
              href={`/dashboard/posts?status=${item}`}
              className={buttonVariants({
                variant: status === item ? "default" : "secondary",
                size: "sm",
                className: "rounded-full",
              })}
            >
              {statusLabels[item as PostStatus]}
            </Link>
          ),
        )}
      </div>
      <Card className="hairline-card overflow-hidden rounded-2xl">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">العنوان</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الكاتب</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-bold">{post.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="rounded-full">
                      {statusLabels[post.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>{post.authorName}</TableCell>
                  <TableCell className="flex gap-2">
                    {canEditPost(
                      user.role,
                      user.id,
                      post.authorId,
                      post.status,
                    ) ? (
                      <Link
                        href={`/dashboard/posts/${post.id}/edit`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        تعديل
                      </Link>
                    ) : null}
                    {user.role === "ADMIN" ? (
                      <DeletePostForm id={post.id} />
                    ) : null}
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
