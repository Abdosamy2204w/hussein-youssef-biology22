import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "حسين يوسف | منصة الأحياء",
  description: "منصة تعليم الأحياء للمرحلة الثانوية",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
