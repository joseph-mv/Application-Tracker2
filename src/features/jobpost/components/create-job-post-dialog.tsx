"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createJobPost } from "@/features/jobpost/api";
import { createJobPostSchema } from "@/features/jobpost/schemas";
import type { JobPostSummary } from "@/features/jobpost/service";
import { RoleCombobox } from "@/features/role/components/role-combobox";
import type { RoleSummary } from "@/features/role/service";
import { ApiRequestError } from "@/lib/api";

// react-hook-form types the form by the schema's *input* shape (before the
// `z.coerce`/`emptyToUndefined` preprocessors run), which is what `zodResolver` expects.
type CreateJobPostFormValues = z.input<typeof createJobPostSchema>;

interface CreateJobPostDialogProps {
  companyId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (jobPost: JobPostSummary) => void;
}

export function CreateJobPostDialog({
  companyId,
  open,
  onOpenChange,
  onCreated,
}: CreateJobPostDialogProps) {
  const [selectedRole, setSelectedRole] = useState<RoleSummary | null>(null);
  const [wasOpen, setWasOpen] = useState(open);

  // Clear the role combobox's local selection when the dialog closes, without
  // reaching for an effect for a plain setState call.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) {
      setSelectedRole(null);
    }
  }

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateJobPostFormValues>({
    resolver: zodResolver(createJobPostSchema),
    defaultValues: {
      title: "",
      companyId,
      jobDescription: "",
      roleId: undefined,
      link: "",
      country: "",
      expiryAt: "",
    },
  });

  useEffect(() => {
    if (!open) {
      reset({
        title: "",
        companyId,
        jobDescription: "",
        roleId: undefined,
        link: "",
        country: "",
        expiryAt: "",
      });
    }
  }, [open, companyId, reset]);

  async function onSubmit(values: CreateJobPostFormValues) {
    try {
      const jobPost = await createJobPost(createJobPostSchema.parse({ ...values, companyId }));
      onCreated(jobPost);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        for (const [field, messages] of Object.entries(error.fields ?? {})) {
          if (messages?.[0]) {
            setError(field as keyof CreateJobPostFormValues, { message: messages[0] });
          }
        }
        setError("root", { message: error.message });
        return;
      }

      setError("root", { message: "Something went wrong. Please try again." });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] scrollbar-none overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create job post</DialogTitle>
          <DialogDescription>Add a new job post for this company.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="job-post-title">Title</FieldLabel>
              <Input id="job-post-title" autoComplete="off" required {...register("title")} />
              <FieldError errors={errors.title && [errors.title]} />
            </Field>
            <Field data-invalid={!!errors.jobDescription}>
              <FieldLabel htmlFor="job-post-description">Job description</FieldLabel>
              <Textarea id="job-post-description" required {...register("jobDescription")} />
              <FieldError errors={errors.jobDescription && [errors.jobDescription]} />
            </Field>
            <Field data-invalid={!!errors.roleId}>
              <FieldLabel htmlFor="job-post-role">Role</FieldLabel>
              <RoleCombobox
                value={selectedRole}
                onChange={(role) => {
                  setSelectedRole(role);
                  setValue("roleId", role?.id, { shouldValidate: true });
                }}
              />
              <FieldError errors={errors.roleId && [errors.roleId]} />
            </Field>
            <Field data-invalid={!!errors.link}>
              <FieldLabel htmlFor="job-post-link">Link</FieldLabel>
              <Input
                id="job-post-link"
                type="url"
                autoComplete="off"
                placeholder="https://example.com/careers/role"
                {...register("link")}
              />
              <FieldError errors={errors.link && [errors.link]} />
            </Field>
            <Field data-invalid={!!errors.country}>
              <FieldLabel htmlFor="job-post-country">Country</FieldLabel>
              <Input id="job-post-country" autoComplete="off" {...register("country")} />
              <FieldError errors={errors.country && [errors.country]} />
            </Field>
            <Field data-invalid={!!errors.expiryAt}>
              <FieldLabel htmlFor="job-post-expiry">Expiry date</FieldLabel>
              <Input id="job-post-expiry" type="date" {...register("expiryAt")} />
              <FieldError errors={errors.expiryAt && [errors.expiryAt]} />
            </Field>
            {errors.root?.message && (
              <p role="alert" className="text-destructive text-sm">
                {errors.root.message}
              </p>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create job post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
