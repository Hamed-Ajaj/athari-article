import type { Metadata } from "next";
import {
  Geist,
  IBM_Plex_Sans_Arabic,
  Noto_Naskh_Arabic,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const dynamic = "force-dynamic";

const arabic = Noto_Naskh_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ibm-plex-sans-arabic",
});

export const metadata: Metadata = {
  title: {
    default: "مدونة العلم الشرعي",
    template: "%s | مدونة العلم الشرعي",
  },
  description: "مدونة عربية إسلامية خاصة بالنشر العلمي الموثوق.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={cn(
        "h-full",
        "antialiased",
        arabic.variable,
        ibmPlexSansArabic.variable,
        "font-sans",
        geist.variable,
      )}
    >
      <body className="min-h-full bg-stone-50 text-stone-950">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
