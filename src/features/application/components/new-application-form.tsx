"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createApplication } from "@/features/application/api";
import { createApplicationSchema } from "@/features/application/schemas";
import type { ApplicationStageSummary } from "@/features/applicationstage";
import { StageCombobox } from "@/features/applicationstage/components/stage-combobox";
import { CompanySelectSection } from "@/features/company/components/company-select-section";
import type { CompanySummary } from "@/features/company/service";
import { JobPostSelectSection } from "@/features/jobpost/components/job-post-select-section";
import type { JobPostSummary } from "@/features/jobpost/service";
import { ApiRequestError } from "@/lib/api";

type FieldErrors = Partial<Record<"jobPostId" | "currentStageId" | "link", string>>;

export function NewApplicationForm() {
  const router = useRouter();
  const [selectedCompany, setSelectedCompany] = useState<CompanySummary | null>(null);
  const [selectedJobPost, setSelectedJobPost] = useState<JobPostSummary | null>(null);
  const [selectedStage, setSelectedStage] = useState<ApplicationStageSummary | null>(null);
  const [link, setLink] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [rootError, setRootError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRootError(null);

    const parsed = createApplicationSchema.safeParse({
      jobPostId: selectedJobPost?.id,
      currentStageId: selectedStage?.id,
      link,
    });
    if (!parsed.success) {
      const flat = z.flattenError(parsed.error).fieldErrors;
      setFieldErrors({
        jobPostId: flat.jobPostId?.[0],
        currentStageId: flat.currentStageId?.[0],
        link: flat.link?.[0],
      });
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    try {
      await createApplication(parsed.data);
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError) {
        const fields = error.fields ?? {};
        setFieldErrors({
          jobPostId: fields.jobPostId?.[0],
          currentStageId: fields.currentStageId?.[0],
          link: fields.link?.[0],
        });
        setRootError(error.message);
      } else {
        setRootError("Something went wrong. Please try again.");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <CompanySelectSection
        value={selectedCompany}
        onChange={(company) => {
          setSelectedCompany(company);
          setSelectedJobPost(null);
        }}
      />
      <JobPostSelectSection
        companyId={selectedCompany?.id ?? null}
        value={selectedJobPost}
        onChange={setSelectedJobPost}
      />
      {fieldErrors.jobPostId && (
        <p role="alert" className="text-destructive text-sm">
          {fieldErrors.jobPostId}
        </p>
      )}
      <Field data-invalid={!!fieldErrors.currentStageId}>
        <FieldLabel>Stage</FieldLabel>
        <StageCombobox value={selectedStage} onChange={setSelectedStage} />
        <FieldError
          errors={
            fieldErrors.currentStageId ? [{ message: fieldErrors.currentStageId }] : undefined
          }
        />
      </Field>
      <Field data-invalid={!!fieldErrors.link}>
        <FieldLabel htmlFor="application-link">Link (optional)</FieldLabel>
        <Input
          id="application-link"
          type="url"
          placeholder="https://..."
          value={link}
          onChange={(event) => setLink(event.target.value)}
        />
        <FieldError errors={fieldErrors.link ? [{ message: fieldErrors.link }] : undefined} />
      </Field>
      {rootError && (
        <p role="alert" className="text-destructive text-sm">
          {rootError}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => router.push("/dashboard")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
