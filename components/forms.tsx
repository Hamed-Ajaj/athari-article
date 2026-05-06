"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea as UITextarea } from "@/components/ui/textarea";
import type { PostStatus } from "@/db/schema";
import {
  createCategoryAction,
  createPostAction,
  createTagAction,
  createUserAction,
  loginAction,
  updatePostAction,
  updateSettingsAction,
} from "@/lib/actions";
import { slugifyArabic } from "@/lib/slug";
import {
  loginSchema,
  postSchema,
  settingsSchema,
  tagSchema,
  taxonomySchema,
  userSchema,
} from "@/lib/validators";

type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

type ClientErrors = Record<string, string | undefined>;

function flattenErrors(errors: Record<string, string[] | undefined>) {
  return Object.fromEntries(
    Object.entries(errors).map(([key, value]) => [key, value?.[0]]),
  );
}

function useClientErrors() {
  const [errors, setErrors] = useState<ClientErrors>({});

  return {
    errors,
    clearError(name: string) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
    setFieldErrors(fieldErrors: Record<string, string[] | undefined>) {
      setErrors(flattenErrors(fieldErrors));
    },
  };
}

function useActionToasts(state: FormState) {
  const previousKey = useRef<string>("");

  useEffect(() => {
    if (!state.message) {
      return;
    }
    const key = `${state.ok ? "ok" : "err"}:${state.message}`;
    if (previousKey.current === key) {
      return;
    }
    previousKey.current = key;

    if (state.ok) {
      toast.success(state.message);
      return;
    }
    toast.error(state.message);
  }, [state.message, state.ok]);
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  error,
  onChange,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
  error?: string;
  onChange?: () => void;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name} className="text-sm font-bold">
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ""}
        aria-invalid={Boolean(error)}
        onChange={onChange}
        className="h-11 rounded-xl bg-card"
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

function Textarea({
  label,
  name,
  defaultValue,
  rows = 5,
  required,
  error,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
  required?: boolean;
  error?: string;
  onChange?: () => void;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name} className="text-sm font-bold">
        {label}
      </Label>
      <UITextarea
        id={name}
        name={name}
        rows={rows}
        required={required}
        defaultValue={defaultValue ?? ""}
        aria-invalid={Boolean(error)}
        onChange={onChange}
        className="rounded-xl bg-card text-base leading-8"
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

function Message({ state }: { state: FormState }) {
  if (!state.message) {
    return null;
  }
  return (
    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      {state.message}
    </p>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);

  return (
    <form
      action={action}
      className="grid gap-4"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = loginSchema.safeParse({
          email: formData.get("email"),
          password: formData.get("password"),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      <Field
        label="البريد الإلكتروني"
        name="email"
        type="email"
        required
        error={errors.email ?? state.errors?.email?.[0]}
        onChange={() => clearError("email")}
      />
      <Field
        label="كلمة المرور"
        name="password"
        type="password"
        required
        error={errors.password ?? state.errors?.password?.[0]}
        onChange={() => clearError("password")}
      />
      <Button type="submit" disabled={pending} className="h-11 rounded-xl">
        {pending ? "جار التحقق..." : "دخول"}
      </Button>
    </form>
  );
}

export function PostForm({
  post,
  categories,
  tags,
  selectedCategories = [],
  selectedTags = [],
  canPublish,
}: {
  post?: {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    canonicalUrl: string | null;
    status: PostStatus;
  };
  categories: { id: number; name: string }[];
  tags: { id: number; name: string }[];
  selectedCategories?: number[];
  selectedTags?: number[];
  canPublish: boolean;
}) {
  const [state, action, pending] = useActionState(
    post ? updatePostAction : createPostAction,
    {},
  );
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);

  return (
    <form
      action={action}
      className="grid gap-6"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = postSchema.safeParse({
          title: formData.get("title"),
          slug:
            formData.get("slug") ||
            slugifyArabic(String(formData.get("title") ?? "")),
          excerpt: formData.get("excerpt"),
          content: formData.get("content"),
          coverImage: formData.get("coverImage"),
          categoryIds: formData.getAll("categoryIds").map(Number),
          tagIds: formData.getAll("tagIds").map(Number),
          seoTitle: formData.get("seoTitle"),
          seoDescription: formData.get("seoDescription"),
          canonicalUrl: formData.get("canonicalUrl"),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="title" className="font-bold">
            العنوان
          </Label>
          <Input
            id="title"
            name="title"
            required
            defaultValue={post?.title ?? ""}
            aria-invalid={Boolean(errors.title ?? state.errors?.title?.[0])}
            onBlur={(event) => {
              const slugInput = event.currentTarget.form?.elements.namedItem(
                "slug",
              ) as HTMLInputElement | null;
              if (slugInput && !slugInput.value) {
                slugInput.value = slugifyArabic(event.currentTarget.value);
              }
            }}
            onChange={() => clearError("title")}
            className="h-11 rounded-xl bg-card"
          />
          {(errors.title ?? state.errors?.title?.[0]) ? (
            <p className="text-sm text-destructive">
              {errors.title ?? state.errors?.title?.[0]}
            </p>
          ) : null}
        </div>
        <Field
          label="الرابط المختصر"
          name="slug"
          defaultValue={post?.slug}
          required
          error={errors.slug ?? state.errors?.slug?.[0]}
          onChange={() => clearError("slug")}
        />
      </div>
      <Textarea
        label="المقتطف"
        name="excerpt"
        defaultValue={post?.excerpt}
        required
        error={errors.excerpt ?? state.errors?.excerpt?.[0]}
        onChange={() => clearError("excerpt")}
      />
      <Textarea
        label="المحتوى بصيغة Markdown"
        name="content"
        rows={16}
        defaultValue={post?.content}
        required
        error={errors.content ?? state.errors?.content?.[0]}
        onChange={() => clearError("content")}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="صورة الغلاف"
          name="coverImage"
          defaultValue={post?.coverImage}
          error={errors.coverImage ?? state.errors?.coverImage?.[0]}
          onChange={() => clearError("coverImage")}
        />
        <Field
          label="الرابط القانوني Canonical"
          name="canonicalUrl"
          defaultValue={post?.canonicalUrl}
          error={errors.canonicalUrl ?? state.errors?.canonicalUrl?.[0]}
          onChange={() => clearError("canonicalUrl")}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="عنوان SEO"
          name="seoTitle"
          defaultValue={post?.seoTitle}
          error={errors.seoTitle ?? state.errors?.seoTitle?.[0]}
          onChange={() => clearError("seoTitle")}
        />
        <Textarea
          label="وصف SEO"
          name="seoDescription"
          defaultValue={post?.seoDescription}
          error={errors.seoDescription ?? state.errors?.seoDescription?.[0]}
          onChange={() => clearError("seoDescription")}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">التصنيفات</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center gap-3 text-sm font-medium"
              >
                <Checkbox
                  name="categoryIds"
                  value={String(category.id)}
                  defaultChecked={selectedCategories.includes(category.id)}
                />
                {category.name}
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">الوسوم</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center gap-3 text-sm font-medium"
              >
                <Checkbox
                  name="tagIds"
                  value={String(tag.id)}
                  defaultChecked={selectedTags.includes(tag.id)}
                />
                {tag.name}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          name="intent"
          value="draft"
          disabled={pending}
          variant="outline"
        >
          حفظ مسودة
        </Button>
        <Button
          type="submit"
          name="intent"
          value="submit"
          disabled={pending}
          variant="secondary"
        >
          إرسال للمراجعة
        </Button>
        {canPublish ? (
          <Button
            type="submit"
            name="intent"
            value="publish"
            disabled={pending}
          >
            نشر
          </Button>
        ) : null}
      </div>
    </form>
  );
}

export function UserForm() {
  const [state, action] = useActionState(createUserAction, {});
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);

  return (
    <form
      action={action}
      className="grid gap-5"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = userSchema.safeParse({
          name: formData.get("name"),
          username: formData.get("username"),
          email: formData.get("email"),
          password: formData.get("password"),
          role: formData.get("role"),
          bio: formData.get("bio"),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="الاسم"
          name="name"
          required
          error={errors.name}
          onChange={() => clearError("name")}
        />
        <Field
          label="اسم المستخدم"
          name="username"
          required
          error={errors.username}
          onChange={() => clearError("username")}
        />
        <Field
          label="البريد"
          name="email"
          type="email"
          required
          error={errors.email}
          onChange={() => clearError("email")}
        />
        <Field
          label="كلمة المرور"
          name="password"
          type="password"
          required
          error={errors.password}
          onChange={() => clearError("password")}
        />
      </div>
      <div className="grid gap-2">
        <Label className="font-bold">الدور</Label>
        <Select name="role" defaultValue="AUTHOR">
          <SelectTrigger className="h-11 rounded-xl bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="AUTHOR">كاتب</SelectItem>
            <SelectItem value="EDITOR">محرر</SelectItem>
            <SelectItem value="ADMIN">مدير</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Textarea
        label="نبذة"
        name="bio"
        error={errors.bio}
        onChange={() => clearError("bio")}
      />
      <Button type="submit" className="w-fit rounded-xl">
        إنشاء مستخدم
      </Button>
    </form>
  );
}

export function CategoryForm() {
  const [state, action] = useActionState(createCategoryAction, {});
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);
  return (
    <form
      action={action}
      className="grid gap-4"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = taxonomySchema.safeParse({
          name: formData.get("name"),
          slug:
            formData.get("slug") ||
            slugifyArabic(String(formData.get("name") ?? "")),
          description: formData.get("description"),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      <Field
        label="الاسم"
        name="name"
        required
        error={errors.name}
        onChange={() => clearError("name")}
      />
      <Field
        label="الرابط المختصر"
        name="slug"
        error={errors.slug}
        onChange={() => clearError("slug")}
      />
      <Textarea
        label="الوصف"
        name="description"
        error={errors.description}
        onChange={() => clearError("description")}
      />
      <Button type="submit" className="w-fit rounded-xl">
        حفظ
      </Button>
    </form>
  );
}

export function TagForm() {
  const [state, action] = useActionState(createTagAction, {});
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);
  return (
    <form
      action={action}
      className="grid gap-4"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = tagSchema.safeParse({
          name: formData.get("name"),
          slug:
            formData.get("slug") ||
            slugifyArabic(String(formData.get("name") ?? "")),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      <Field
        label="الاسم"
        name="name"
        required
        error={errors.name}
        onChange={() => clearError("name")}
      />
      <Field
        label="الرابط المختصر"
        name="slug"
        error={errors.slug}
        onChange={() => clearError("slug")}
      />
      <Button type="submit" className="w-fit rounded-xl">
        حفظ
      </Button>
    </form>
  );
}

export function SettingsForm({
  settings,
}: {
  settings: {
    siteName: string;
    siteDescription: string;
    siteUrl: string;
    defaultSeoImage: string | null;
  };
}) {
  const [state, action] = useActionState(updateSettingsAction, {});
  const { errors, setFieldErrors, clearError } = useClientErrors();
  useActionToasts(state);
  return (
    <form
      action={action}
      className="grid gap-4"
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const parsed = settingsSchema.safeParse({
          siteName: formData.get("siteName"),
          siteDescription: formData.get("siteDescription"),
          siteUrl: formData.get("siteUrl"),
          defaultSeoImage: formData.get("defaultSeoImage"),
        });
        if (!parsed.success) {
          event.preventDefault();
          setFieldErrors(parsed.error.flatten().fieldErrors);
        }
      }}
    >
      <Message state={state} />
      <Field
        label="اسم الموقع"
        name="siteName"
        defaultValue={settings.siteName}
        required
        error={errors.siteName}
        onChange={() => clearError("siteName")}
      />
      <Textarea
        label="وصف الموقع"
        name="siteDescription"
        defaultValue={settings.siteDescription}
        required
        error={errors.siteDescription}
        onChange={() => clearError("siteDescription")}
      />
      <Field
        label="رابط الموقع"
        name="siteUrl"
        defaultValue={settings.siteUrl}
        required
        error={errors.siteUrl}
        onChange={() => clearError("siteUrl")}
      />
      <Field
        label="صورة SEO الافتراضية"
        name="defaultSeoImage"
        defaultValue={settings.defaultSeoImage}
        error={errors.defaultSeoImage}
        onChange={() => clearError("defaultSeoImage")}
      />
      <Button type="submit" className="w-fit rounded-xl">
        حفظ الإعدادات
      </Button>
    </form>
  );
}
