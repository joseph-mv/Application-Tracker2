import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getSession } from "@/features/auth";
import { NewApplicationForm } from "@/features/application/components/new-application-form";

export const metadata: Metadata = {
  title: "Add Application",
};

export default async function NewApplicationPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Add Application</h1>
      <NewApplicationForm />
    </main>
  );
}
