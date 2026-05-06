import { LoginForm } from "@/components/forms";
import { PublicShell } from "@/components/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <PublicShell>
      <section className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-4 py-16">
        <Card className="hairline-card w-full rounded-3xl">
          <CardHeader className="space-y-3 text-center">
            <CardTitle className="text-3xl tracking-normal">
              دخول الكتاب
            </CardTitle>
            <p className="text-muted-foreground">
              الدخول متاح فقط للحسابات التي ينشئها المدير.
            </p>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}
