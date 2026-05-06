"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  categories,
  type PostStatus,
  postCategories,
  posts,
  postTags,
  type Role,
  settings,
  tags,
  users,
} from "@/db/schema";
import { auth, requireRole, requireUser } from "@/lib/auth";
import {
  canDeletePost,
  canEditPost,
  canManageTaxonomy,
  canManageUsers,
  canPublish,
  canReview,
} from "@/lib/permissions";
import { slugifyArabic } from "@/lib/slug";
import {
  loginSchema,
  postSchema,
  settingsSchema,
  tagSchema,
  taxonomySchema,
  userSchema,
} from "@/lib/validators";

type ActionState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

function extractRateLimitRetryAfter(error: unknown): string | null {
  if (!error || typeof error !== "object") {
    return null;
  }

  const candidate = error as {
    status?: number;
    statusCode?: number;
    headers?: Record<string, string>;
    response?: {
      status?: number;
      headers?: {
        get?: (name: string) => string | null;
      };
    };
  };

  const status =
    candidate.status ??
    candidate.statusCode ??
    candidate.response?.status ??
    null;
  if (status !== 429) {
    return null;
  }

  const retryAfterFromResponse =
    candidate.response?.headers?.get?.("X-Retry-After");
  if (retryAfterFromResponse) {
    return retryAfterFromResponse;
  }

  const retryAfterFromHeaders =
    candidate.headers?.["x-retry-after"] ??
    candidate.headers?.["X-Retry-After"];
  if (retryAfterFromHeaders) {
    return retryAfterFromHeaders;
  }

  return "";
}

function isUniqueViolation(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }
  const candidate = error as { code?: string; cause?: { code?: string } };
  return candidate.code === "23505" || candidate.cause?.code === "23505";
}

function values(formData: FormData, key: string) {
  return formData.getAll(key).map((value) => Number(value));
}

function optional(value?: string | null) {
  return value?.trim() || null;
}

export async function loginAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await auth.api.signInEmail({
      headers: await headers(),
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
    });
  } catch (error) {
    const retryAfter = extractRateLimitRetryAfter(error);
    if (retryAfter !== null) {
      return {
        message: retryAfter
          ? `محاولات دخول كثيرة. حاول مرة أخرى بعد ${retryAfter} ثانية.`
          : "محاولات دخول كثيرة. حاول مرة أخرى بعد قليل.",
      };
    }
    return { message: "بيانات الدخول غير صحيحة أو الحساب غير مفعل." };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/");
}

async function replacePostTerms(
  postId: number,
  categoryIds: number[],
  tagIds: number[],
) {
  await Promise.all([
    db.delete(postCategories).where(eq(postCategories.postId, postId)),
    db.delete(postTags).where(eq(postTags.postId, postId)),
  ]);

  if (categoryIds.length > 0) {
    await db
      .insert(postCategories)
      .values(categoryIds.map((categoryId) => ({ postId, categoryId })))
      .onConflictDoNothing();
  }

  if (tagIds.length > 0) {
    await db
      .insert(postTags)
      .values(tagIds.map((tagId) => ({ postId, tagId })))
      .onConflictDoNothing();
  }
}

function statusForIntent(
  role: Role,
  intent: string,
  current?: PostStatus,
): PostStatus {
  if (intent === "submit") {
    return "IN_REVIEW";
  }
  if (intent === "publish" && canPublish(role)) {
    return "PUBLISHED";
  }
  if (intent === "archive" && canPublish(role)) {
    return "ARCHIVED";
  }
  return current === "REJECTED" ? "DRAFT" : (current ?? "DRAFT");
}

export async function createPostAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    slug:
      formData.get("slug") ||
      slugifyArabic(String(formData.get("title") ?? "")),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    categoryIds: values(formData, "categoryIds"),
    tagIds: values(formData, "tagIds"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    canonicalUrl: formData.get("canonicalUrl"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const intent = String(formData.get("intent") ?? "draft");
  const status = statusForIntent(user.role, intent);
  let postId: number;
  try {
    const [post] = await db
      .insert(posts)
      .values({
        title: parsed.data.title,
        slug: parsed.data.slug,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        coverImage: optional(parsed.data.coverImage),
        status,
        authorId: user.id,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        seoTitle: optional(parsed.data.seoTitle),
        seoDescription: optional(parsed.data.seoDescription),
        canonicalUrl: optional(parsed.data.canonicalUrl),
      })
      .returning({ id: posts.id });
    postId = post.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        errors: { slug: ["الرابط المختصر مستخدم مسبقًا. اختر رابطًا آخر."] },
      };
    }
    throw error;
  }

  await replacePostTerms(postId, parsed.data.categoryIds, parsed.data.tagIds);
  revalidatePath("/");
  redirect(`/dashboard/posts/${postId}/edit`);
}

export async function updatePostAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const postId = Number(formData.get("id"));
  const existing = await db.query.posts.findFirst({
    where: eq(posts.id, postId),
  });
  if (
    !existing ||
    !canEditPost(user.role, user.id, existing.authorId, existing.status)
  ) {
    return { message: "ليست لديك صلاحية تعديل هذه المقالة." };
  }

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    categoryIds: values(formData, "categoryIds"),
    tagIds: values(formData, "tagIds"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    canonicalUrl: formData.get("canonicalUrl"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const intent = String(formData.get("intent") ?? "draft");
  const status = statusForIntent(user.role, intent, existing.status);
  try {
    await db
      .update(posts)
      .set({
        title: parsed.data.title,
        slug: parsed.data.slug,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        coverImage: optional(parsed.data.coverImage),
        status,
        publishedAt:
          status === "PUBLISHED" && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
        seoTitle: optional(parsed.data.seoTitle),
        seoDescription: optional(parsed.data.seoDescription),
        canonicalUrl: optional(parsed.data.canonicalUrl),
        updatedAt: new Date(),
        reviewNote: null,
      })
      .where(eq(posts.id, postId));
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        errors: { slug: ["الرابط المختصر مستخدم مسبقًا. اختر رابطًا آخر."] },
      };
    }
    throw error;
  }

  await replacePostTerms(postId, parsed.data.categoryIds, parsed.data.tagIds);
  revalidatePath("/");
  return { ok: true, message: "تم حفظ المقالة." };
}

export async function deletePostAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!canDeletePost(user.role)) {
    return { message: "ليست لديك صلاحية حذف المقالات." };
  }
  await db.delete(posts).where(eq(posts.id, Number(formData.get("id"))));
  revalidatePath("/");
  revalidatePath("/dashboard/posts");
  return { ok: true, message: "تم حذف المقالة." };
}

export async function reviewPostAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole(["ADMIN", "EDITOR"]);
  if (!canReview(user.role)) {
    return { message: "ليست لديك صلاحية مراجعة المقالات." };
  }

  const id = Number(formData.get("id"));
  const intent = String(formData.get("intent"));
  const note = optional(String(formData.get("reviewNote") ?? ""));
  const status: PostStatus =
    intent === "publish"
      ? "PUBLISHED"
      : intent === "reject"
        ? "REJECTED"
        : "DRAFT";

  await db
    .update(posts)
    .set({
      status,
      reviewedById: user.id,
      reviewNote: note,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));

  revalidatePath("/");
  revalidatePath("/dashboard/review");
  return { ok: true, message: "تم تحديث حالة المقالة." };
}

export async function createUserAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole(["ADMIN"]);
  if (!canManageUsers(user.role)) {
    return { message: "ليست لديك صلاحية إدارة المستخدمين." };
  }

  const parsed = userSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    bio: formData.get("bio"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await auth.api.createUser({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        data: {
          username: parsed.data.username,
          bio: optional(parsed.data.bio),
          isActive: true,
        },
      },
    });
  } catch (error) {
    console.error("createUserAction failed", error);
    return {
      message:
        process.env.NODE_ENV === "development" && error instanceof Error
          ? `تعذر إنشاء المستخدم: ${error.message}`
          : "تعذر إنشاء المستخدم. تأكد من أن البريد واسم المستخدم غير مستخدمين.",
    };
  }

  await db
    .update(users)
    .set({ role: parsed.data.role })
    .where(eq(users.email, parsed.data.email));

  revalidatePath("/dashboard/users");
  return { ok: true, message: "تم إنشاء المستخدم." };
}

export async function updateUserAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole(["ADMIN"]);
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role")) as Role;
  const isActive = formData.get("isActive") === "on";
  if (id === user.id && role !== "ADMIN") {
    return { message: "لا يمكنك خفض صلاحية حساب المدير الحالي." };
  }

  await db
    .update(users)
    .set({ role, isActive, updatedAt: new Date() })
    .where(eq(users.id, id));
  revalidatePath("/dashboard/users");
  return { ok: true, message: "تم تحديث المستخدم." };
}

export async function deleteUserAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") ?? "");
  const authored = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.authorId, id))
    .limit(1);
  if (authored.length > 0) {
    await db
      .update(users)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(users.id, id));
    revalidatePath("/dashboard/users");
    return { ok: true, message: "تم تعطيل المستخدم لوجود مقالات مرتبطة." };
  } else {
    await db.delete(users).where(eq(users.id, id));
    revalidatePath("/dashboard/users");
    return { ok: true, message: "تم حذف المستخدم." };
  }
}

export async function createCategoryAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!canManageTaxonomy(user.role)) {
    return { message: "ليست لديك صلاحية إدارة التصنيفات." };
  }

  const parsed = taxonomySchema.safeParse({
    name: formData.get("name"),
    slug:
      formData.get("slug") || slugifyArabic(String(formData.get("name") ?? "")),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }
  try {
    await db.insert(categories).values({
      ...parsed.data,
      description: optional(parsed.data.description),
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        errors: { slug: ["الرابط المختصر للتصنيف مستخدم مسبقًا."] },
        message: "لا يمكن إنشاء التصنيف لأن الرابط المختصر مستخدم.",
      };
    }
    throw error;
  }
  revalidatePath("/dashboard/categories");
  return { ok: true, message: "تم حفظ التصنيف." };
}

export async function deleteCategoryAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["ADMIN", "EDITOR"]);
  await db
    .delete(categories)
    .where(eq(categories.id, Number(formData.get("id"))));
  revalidatePath("/dashboard/categories");
  return { ok: true, message: "تم حذف التصنيف." };
}

export async function createTagAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["ADMIN", "EDITOR"]);
  const parsed = tagSchema.safeParse({
    name: formData.get("name"),
    slug:
      formData.get("slug") || slugifyArabic(String(formData.get("name") ?? "")),
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }
  try {
    await db.insert(tags).values(parsed.data);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        errors: { slug: ["الرابط المختصر للوسم مستخدم مسبقًا."] },
        message: "هذا الوسم موجود مسبقًا أو أن رابطه المختصر مستخدم.",
      };
    }
    throw error;
  }
  revalidatePath("/dashboard/tags");
  return { ok: true, message: "تم حفظ الوسم." };
}

export async function deleteTagAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["ADMIN", "EDITOR"]);
  await db.delete(tags).where(eq(tags.id, Number(formData.get("id"))));
  revalidatePath("/dashboard/tags");
  return { ok: true, message: "تم حذف الوسم." };
}

export async function updateSettingsAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["ADMIN"]);
  const parsed = settingsSchema.safeParse({
    siteName: formData.get("siteName"),
    siteDescription: formData.get("siteDescription"),
    siteUrl: formData.get("siteUrl"),
    defaultSeoImage: formData.get("defaultSeoImage"),
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const existing = await db.query.settings.findFirst();
  if (existing) {
    await db
      .update(settings)
      .set({
        ...parsed.data,
        defaultSeoImage: optional(parsed.data.defaultSeoImage),
        updatedAt: new Date(),
      })
      .where(eq(settings.id, existing.id));
  } else {
    await db.insert(settings).values({
      ...parsed.data,
      defaultSeoImage: optional(parsed.data.defaultSeoImage),
    });
  }
  revalidatePath("/");
  return { ok: true, message: "تم حفظ الإعدادات." };
}

export async function bulkDeleteTermsForPost(postId: number) {
  await db.delete(postCategories).where(eq(postCategories.postId, postId));
  await db.delete(postTags).where(eq(postTags.postId, postId));
}

export async function getPostTermIds(postId: number) {
  const [cats, tagRows] = await Promise.all([
    db
      .select({ id: postCategories.categoryId })
      .from(postCategories)
      .where(eq(postCategories.postId, postId)),
    db
      .select({ id: postTags.tagId })
      .from(postTags)
      .where(eq(postTags.postId, postId)),
  ]);
  return {
    categoryIds: cats.map((item) => item.id),
    tagIds: tagRows.map((item) => item.id),
  };
}

export async function archiveMissingTags(ids: number[]) {
  if (ids.length > 0) {
    await db.delete(tags).where(inArray(tags.id, ids));
  }
}
