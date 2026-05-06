import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, posts, settings, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import { slugifyArabic } from "@/lib/slug";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const categoryNames = [
  "العقيدة",
  "الفقه",
  "السيرة",
  "الحديث",
  "التزكية",
  "ردود وشبهات",
];

async function main() {
  const name = process.env.INITIAL_ADMIN_NAME;
  const email = process.env.INITIAL_ADMIN_EMAIL;
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!name || !email || !password) {
    throw new Error(
      "INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, and INITIAL_ADMIN_PASSWORD are required",
    );
  }

  const existingAdmin = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase()),
  });
  if (!existingAdmin) {
    await auth.api.createUser({
      body: {
        name,
        email,
        password,
        role: "ADMIN" as never,
        data: {
          username: "admin",
          bio: "مدير الموقع",
          isActive: true,
        },
      },
    });
    await db
      .update(users)
      .set({ role: "ADMIN", emailVerified: true })
      .where(eq(users.email, email.toLowerCase()));
  }

  const currentSettings = await db.query.settings.findFirst();
  if (!currentSettings) {
    await db.insert(settings).values({
      siteName: "مدونة العلم الشرعي",
      siteDescription: "مقالات عربية موثوقة في العقيدة والفقه والسيرة والحديث.",
      siteUrl,
    });
  }

  for (const categoryName of categoryNames) {
    const slug = slugifyArabic(categoryName);
    const exists = await db.query.categories.findFirst({
      where: eq(categories.slug, slug),
    });
    if (!exists) {
      await db.insert(categories).values({ name: categoryName, slug });
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const admin = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });
    const existingPost = await db.query.posts.findFirst({
      where: eq(posts.slug, "طلب-العلم-وبناء-اليقين"),
    });
    if (admin && !existingPost) {
      await db.insert(posts).values({
        title: "طلب العلم وبناء اليقين",
        slug: "طلب-العلم-وبناء-اليقين",
        excerpt:
          "تذكير مختصر بأهمية التدرج في طلب العلم والرجوع إلى المصادر الموثوقة.",
        content:
          "## مدخل\nطلب العلم عبادة جليلة تحتاج إلى إخلاص وصبر وتدرج.\n\n- ابدأ بالأصول.\n- الزم أهل العلم.\n- راجع ما تقرأه قبل نشره.",
        status: "PUBLISHED",
        authorId: admin.id,
        publishedAt: new Date(),
      });
    }
  }
}

main()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
