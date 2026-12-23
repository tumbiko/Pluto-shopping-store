import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import Dashboard from "@/components/admin/Dashboard";
import { getAdminUser } from "@/lib/admin";
import { getAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store analytics",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  // Everyone except a signed-in admin gets a plain "not found"
  const admin = await getAdminUser();
  if (!admin) notFound();

  const { range } = await searchParams;
  const data = await getAnalytics(range);

  return (
    <div className="bg-gray-50 dark:bg-[#121212] min-h-screen">
      <Container className="mx-auto w-full max-w-7xl py-8 md:py-10">
        <header className="mb-6">
          <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back, {admin.firstName || "admin"}</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Store analytics</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Showing the last {data.rangeLabel.toLowerCase()}. Money figures are what customers actually paid, in MWK.
          </p>
        </header>
        <Dashboard data={data} />
      </Container>
    </div>
  );
}
