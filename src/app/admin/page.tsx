import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/AdminOverview";

export const metadata: Metadata = {
  title: "Operations dashboard",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminOverview />;
}
