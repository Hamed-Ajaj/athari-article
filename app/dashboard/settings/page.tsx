import { SettingsForm } from "@/components/forms";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export default async function SettingsPage() {
  await requireRole(["ADMIN"]);
  const settings = await getSettings();
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-emerald-950">الإعدادات</h1>
      <SettingsForm settings={settings} />
    </>
  );
}
