import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin | First Advantage Learning", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen text-base">{children}</div>;
}
