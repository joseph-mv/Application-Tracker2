import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { ApplicationList } from "@/features/application/components/application-list";
import { getSession } from "@/features/auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

async function DashboardContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return <ApplicationList />;
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Button asChild>
          <Link href="/applications/new">Add Application</Link>
        </Button>
      </div>
      <Suspense fallback={<div className="h-64" aria-hidden="true" />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
