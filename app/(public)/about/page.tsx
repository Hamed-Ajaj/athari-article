import { PublicShell, SectionTitle } from "@/components/ui";

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <SectionTitle
          title="عن الموقع"
          subtitle="منصة خاصة لنشر المقالات العلمية العربية."
        />
        <div className="prose-arabic">
          <p>
            هذه المدونة مشروع مفتوح المصدر لمدونة إسلامية عربية يديرها كتاب
            موثوقون، ولا تتيح التسجيل العام.
          </p>
          <p>
            تمر المقالات بمسار تحرير ومراجعة قبل النشر، وتظهر للزوار المقالات
            المنشورة فقط.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
