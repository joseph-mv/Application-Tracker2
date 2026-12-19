"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { searchApplications } from "@/features/application/api";
import type { ApplicationSummary } from "@/features/application/service";
import { ApiRequestError } from "@/lib/api";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; applications: ApplicationSummary[] };

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function ApplicationList() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    searchApplications({})
      .then((applications) => {
        if (!cancelled) setState({ status: "ready", applications });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof ApiRequestError ? error.message : "Could not load applications.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return <p className="text-muted-foreground text-sm">Loading applications…</p>;
  }

  if (state.status === "error") {
    return (
      <p role="alert" className="text-destructive text-sm">
        {state.message}
      </p>
    );
  }

  if (state.applications.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        No applications yet. Add your first one to get started.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {state.applications.map((application) => (
        <li key={application.id}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="truncate">{application.jobPostTitle}</CardTitle>
              <CardDescription className="truncate">{application.companyName}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{application.currentStageName}</Badge>
              <time
                dateTime={new Date(application.createdAt).toISOString()}
                className="text-muted-foreground text-xs"
              >
                {dateFormatter.format(new Date(application.createdAt))}
              </time>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
