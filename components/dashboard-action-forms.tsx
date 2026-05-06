"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deleteCategoryAction,
  deletePostAction,
  deleteTagAction,
  deleteUserAction,
  reviewPostAction,
  updateUserAction,
} from "@/lib/actions";

type FormState = {
  ok?: boolean;
  message?: string;
};

function useActionFeedback(state: FormState) {
  const router = useRouter();

  useEffect(() => {
    if (!state.message) {
      return;
    }
    if (state.ok) {
      toast.success(state.message);
      router.refresh();
      return;
    }
    toast.error(state.message);
  }, [router, state.message, state.ok]);
}

export function DeletePostForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(deletePostAction, {});
  useActionFeedback(state);

  return (
    <form action={action}>
      <Input type="hidden" name="id" value={id} />
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        حذف
      </Button>
    </form>
  );
}

export function ReviewPostForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(reviewPostAction, {});
  useActionFeedback(state);

  return (
    <form action={action} className="mt-4 flex flex-wrap gap-2">
      <Input type="hidden" name="id" value={id} />
      <Input
        name="reviewNote"
        placeholder="ملاحظة المراجعة"
        className="min-w-56 rounded-md border px-3 py-2"
      />
      <Button type="submit" name="intent" value="publish" disabled={pending}>
        اعتماد ونشر
      </Button>
      <Button
        type="submit"
        name="intent"
        value="draft"
        variant="outline"
        disabled={pending}
      >
        إرجاع لمسودة
      </Button>
      <Button
        type="submit"
        name="intent"
        value="reject"
        variant="destructive"
        disabled={pending}
      >
        رفض
      </Button>
    </form>
  );
}

export function UpdateUserForm({
  id,
  role,
  isActive,
}: {
  id: string;
  role: "ADMIN" | "EDITOR" | "AUTHOR";
  isActive: boolean;
}) {
  const [state, action, pending] = useActionState(updateUserAction, {});
  useActionFeedback(state);

  return (
    <form action={action} className="flex items-center gap-3">
      <Input type="hidden" name="id" value={id} />
      <select
        name="role"
        defaultValue={role}
        className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
        aria-label="الدور"
      >
        <option value="AUTHOR">كاتب</option>
        <option value="EDITOR">محرر</option>
        <option value="ADMIN">مدير</option>
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input
          name="isActive"
          type="checkbox"
          defaultChecked={isActive}
          className="size-4 accent-emerald-800"
        />
        مفعل
      </label>
      <Button type="submit" size="sm" disabled={pending}>
        حفظ
      </Button>
    </form>
  );
}

export function DeleteUserForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(deleteUserAction, {});
  useActionFeedback(state);

  return (
    <form action={action}>
      <Input type="hidden" name="id" value={id} />
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        حذف
      </Button>
    </form>
  );
}

export function DeleteCategoryForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(deleteCategoryAction, {});
  useActionFeedback(state);

  return (
    <form action={action}>
      <Input type="hidden" name="id" value={id} />
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        حذف
      </Button>
    </form>
  );
}

export function DeleteTagForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(deleteTagAction, {});
  useActionFeedback(state);

  return (
    <form action={action}>
      <Input type="hidden" name="id" value={id} />
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        حذف
      </Button>
    </form>
  );
}
