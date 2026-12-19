"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import type { JobPostSummary } from "@/features/jobpost";

import { CreateJobPostDialog } from "./create-job-post-dialog";
import { JobPostCombobox } from "./job-post-combobox";

interface JobPostSelectSectionProps {
  companyId: number | null;
  value: JobPostSummary | null;
  onChange: (jobPost: JobPostSummary | null) => void;
}

export function JobPostSelectSection({ companyId, value, onChange }: JobPostSelectSectionProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  return (
    <Field>
      <FieldLabel htmlFor="job-post">Job post</FieldLabel>
      {companyId ? (
        <>
          <JobPostCombobox
            companyId={companyId}
            value={value}
            onChange={onChange}
            onCreateRequested={() => setIsCreateDialogOpen(true)}
          />
          <CreateJobPostDialog
            companyId={companyId}
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
            onCreated={(jobPost) => {
              onChange(jobPost);
              setIsCreateDialogOpen(false);
            }}
          />
        </>
      ) : (
        <FieldDescription id="job-post">Select a company first.</FieldDescription>
      )}
    </Field>
  );
}
