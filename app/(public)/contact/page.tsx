import { PublicShell, SectionTitle } from "@/components/ui";

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <SectionTitle
          title="تواصل"
          subtitle="للملاحظات العلمية أو طلبات التصحيح."
        />
        <div className="rounded-lg border border-stone-200 bg-white p-6 leading-8">
          <p>
            يمكن تخصيص بريد التواصل من إعدادات النشر أو إضافة نموذج تواصل لاحقا.
          </p>
          <p className="mt-3 text-stone-600">
            المدونة لا تجمع حسابات عامة ولا تفتح التسجيل للزوار.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
