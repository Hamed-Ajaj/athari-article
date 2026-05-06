import type { PostStatus, Role } from "@/db/schema";

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}

export function canReview(role: Role) {
  return role === "ADMIN" || role === "EDITOR";
}

export function canManageTaxonomy(role: Role) {
  return role === "ADMIN" || role === "EDITOR";
}

export function canPublish(role: Role) {
  return role === "ADMIN" || role === "EDITOR";
}

export function canEditPost(
  role: Role,
  userId: string,
  authorId: string,
  status: PostStatus,
) {
  if (role === "ADMIN" || role === "EDITOR") {
    return true;
  }

  return userId === authorId && (status === "DRAFT" || status === "REJECTED");
}

export function canDeletePost(role: Role) {
  return role === "ADMIN";
}
