import {
  BookOpen,
  FilePenLine,
  FolderTree,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PenLine,
  Rss,
  Search,
  Settings,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Role } from "@/db/schema";
import { logoutAction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/auth";

const navLink =
  "rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground";

export async function PublicHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <BookOpen className="size-5" />
          </span>
          <span>
            <span className="block text-lg font-bold text-foreground">
              مدونة العلم الشرعي
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">
              مكتبة مقالات محررة
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/articles" className={navLink}>
            المقالات
          </Link>
          <Link href="/about" className={navLink}>
            عن الموقع
          </Link>
          <Link href="/contact" className={navLink}>
            تواصل
          </Link>
        </nav>
        <Link
          href={user ? "/dashboard" : "/login"}
          className={buttonVariants({ className: "rounded-full" })}
        >
          {user ? (
            <>
              <LayoutDashboard className="size-4" />
              لوحة التحرير
            </>
          ) : (
            <>
              <ShieldCheck className="size-4" />
              دخول الكتاب
            </>
          )}
        </Link>
      </div>
    </header>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col paper-surface">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <footer className="mt-24 border-t bg-card/75">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-bold text-foreground">مدونة العلم الشرعي</p>
            <p className="mt-1">محتوى عربي موثوق، يراجع قبل النشر.</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/sitemap.xml"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              خريطة الموقع
            </Link>
            <Link
              href="/rss.xml"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <Rss className="size-4" />
              RSS
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const dashboardLinks: Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Role[];
}> = [
  {
    href: "/dashboard",
    label: "الرئيسية",
    icon: Home,
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
  },
  {
    href: "/dashboard/posts",
    label: "المقالات",
    icon: FilePenLine,
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
  },
  {
    href: "/dashboard/posts/new",
    label: "مقال جديد",
    icon: PenLine,
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
  },
  {
    href: "/dashboard/review",
    label: "المراجعة",
    icon: MessageSquareText,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    href: "/dashboard/users",
    label: "المستخدمون",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    href: "/dashboard/categories",
    label: "التصنيفات",
    icon: FolderTree,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    href: "/dashboard/tags",
    label: "الوسوم",
    icon: Tags,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    href: "/dashboard/settings",
    label: "الإعدادات",
    icon: Settings,
    roles: ["ADMIN"],
  },
];

const roleLabels: Record<Role, string> = {
  ADMIN: "مدير",
  EDITOR: "محرر",
  AUTHOR: "كاتب",
};

function DashboardNavLinks({
  links,
  variant = "desktop",
}: {
  links: typeof dashboardLinks;
  variant?: "desktop" | "mobile";
}) {
  return (
    <nav className="grid gap-1">
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={
            variant === "desktop"
              ? "flex h-11 items-center justify-start gap-3 rounded-xl px-3 text-sidebar-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              : "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
          }
        >
          <item.icon className="size-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function DashboardShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; role: Role };
}) {
  const links = dashboardLinks.filter((item) => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-muted/35">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-l bg-sidebar text-sidebar-foreground lg:block">
          <div className="flex h-full flex-col">
            <div className="p-5">
              <Link href="/" className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                  <BookOpen className="size-5" />
                </span>
                <span>
                  <span className="block font-bold">لوحة التحرير</span>
                  <span className="text-xs text-sidebar-foreground/65">
                    إدارة المحتوى
                  </span>
                </span>
              </Link>
            </div>
            <Separator className="bg-sidebar-border" />
            <div className="p-3">
              <DashboardNavLinks links={links} />
            </div>
            <div className="mt-auto p-4">
              <Card className="border-sidebar-border bg-sidebar-accent/55 text-sidebar-foreground shadow-none">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{user.name}</p>
                      <p className="text-xs text-sidebar-foreground/65">
                        {roleLabels[user.role]}
                      </p>
                    </div>
                    <Badge variant="secondary">{user.role}</Badge>
                  </div>
                  <form action={logoutAction} className="mt-4">
                    <Button
                      type="submit"
                      variant="secondary"
                      className="w-full"
                    >
                      <LogOut className="size-4" />
                      خروج
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </aside>
        <main className="min-w-0">
          <div className="border-b bg-card/80 px-4 py-4 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <Sheet>
                  <SheetTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="lg:hidden"
                      />
                    }
                  >
                    <Menu className="size-4" />
                    <span className="sr-only">فتح القائمة</span>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[320px] p-0">
                    <SheetHeader className="border-b">
                      <SheetTitle className="flex items-center gap-3 text-right">
                        <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                          <BookOpen className="size-5" />
                        </span>
                        لوحة التحرير
                      </SheetTitle>
                    </SheetHeader>
                    <div className="px-4">
                      <DashboardNavLinks links={links} variant="mobile" />
                    </div>
                    <div className="mt-auto border-t p-4">
                      <p className="font-bold">{user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {roleLabels[user.role]}
                      </p>
                      <form action={logoutAction} className="mt-4">
                        <Button
                          type="submit"
                          variant="outline"
                          className="w-full"
                        >
                          <LogOut className="size-4" />
                          خروج
                        </Button>
                      </form>
                    </div>
                  </SheetContent>
                </Sheet>
                <div className="min-w-0">
                  <p className="truncate text-sm text-muted-foreground">
                    أهلا بك، {user.name}
                  </p>
                  <p className="text-xl font-bold">مساحة التحرير</p>
                </div>
              </div>
              <Link
                href="/"
                className={buttonVariants({
                  variant: "outline",
                  className: "rounded-full",
                })}
              >
                عرض الموقع
              </Link>
            </div>
          </div>
          <div className="mx-auto max-w-7xl p-4 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-7 flex flex-col gap-2">
      <Badge className="w-fit rounded-full" variant="secondary">
        مدونة عربية
      </Badge>
      <h1 className="text-3xl font-bold tracking-normal text-foreground md:text-4xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="max-w-2xl text-base leading-8 text-muted-foreground">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export function ArticleCard({
  post,
}: {
  post: {
    title: string;
    slug: string;
    excerpt: string;
    publishedAt: Date | null;
    authorName?: string;
  };
}) {
  return (
    <Card className="hairline-card group overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_24px_70px_rgba(41,37,36,0.1)]">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="rounded-full">
            مقال
          </Badge>
          <span>{post.publishedAt?.toLocaleDateString("ar")}</span>
        </div>
        <CardTitle className="text-2xl leading-[1.55] tracking-normal">
          <Link
            href={`/articles/${post.slug}`}
            className="transition group-hover:text-primary"
          >
            {post.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-3 text-base leading-8">
          {post.excerpt}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{post.authorName ?? "هيئة التحرير"}</span>
        <span className="flex items-center gap-1 text-primary">
          قراءة
          <Search className="size-3.5" />
        </span>
      </CardContent>
    </Card>
  );
}
