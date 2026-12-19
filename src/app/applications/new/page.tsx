import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getSession } from "@/features/auth";
import { NewApplicationForm } from "@/features/application/components/new-application-form";

export const metadata: Metadata = {
  title: "Add Application",
};

async function NewApplicationContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return <NewApplicationForm />;
}

export default function NewApplicationPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Add Application</h1>
      <Suspense fallback={<div className="h-64" aria-hidden="true" />}>
        <NewApplicationContent />
      </Suspense>
    </main>
  );
}
