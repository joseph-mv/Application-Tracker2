import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { getSession } from "@/features/auth";

async function HomeActions() {
  const session = await getSession();

  if (session) {
    return (
      <Button asChild>
        <Link href="/dashboard">Go to dashboard</Link>
      </Button>
    );
  }

  return (
    <div className="flex gap-3">
      <Button asChild>
        <Link href="/signup">Sign up</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/login">Log in</Link>
      </Button>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Application Tracker</h1>
      <p className="text-muted-foreground max-w-md">
        Keep every job application in one place. Track companies, roles, and interview stages
        without the spreadsheet mess.
      </p>
      <Suspense fallback={<div className="h-9" aria-hidden="true" />}>
        <HomeActions />
      </Suspense>
    </main>
  );
}
