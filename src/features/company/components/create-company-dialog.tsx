"use client";

import { useEffect } from "react";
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
import { createCompany } from "@/features/company/api";
import { createCompanySchema } from "@/features/company/schemas";
import type { CompanySummary } from "@/features/company/service";
import { ApiRequestError } from "@/lib/api";

// react-hook-form types the form by the schema's *input* shape (before the
// `emptyToUndefined` preprocessors run), which is what `zodResolver` expects.
type CreateCompanyFormValues = z.input<typeof createCompanySchema>;

interface CreateCompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (company: CompanySummary) => void;
}

export function CreateCompanyDialog({ open, onOpenChange, onCreated }: CreateCompanyDialogProps) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCompanyFormValues>({
    resolver: zodResolver(createCompanySchema),
    defaultValues: { name: "", domain: "", linkedinUrl: "" },
  });

  useEffect(() => {
    if (!open) {
      reset({ name: "", domain: "", linkedinUrl: "" });
    }
  }, [open, reset]);

  async function onSubmit(values: CreateCompanyFormValues) {
    try {
      const company = await createCompany(createCompanySchema.parse(values));
      onCreated(company);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        for (const [field, messages] of Object.entries(error.fields ?? {})) {
          if (messages?.[0]) {
            setError(field as keyof CreateCompanyFormValues, { message: messages[0] });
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create company</DialogTitle>
          <DialogDescription>Add a new company to select for this application.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="company-name">Name</FieldLabel>
              <Input id="company-name" autoComplete="off" required {...register("name")} />
              <FieldError errors={errors.name && [errors.name]} />
            </Field>
            <Field data-invalid={!!errors.domain}>
              <FieldLabel htmlFor="company-domain">Domain</FieldLabel>
              <Input
                id="company-domain"
                autoComplete="off"
                placeholder="example.com"
                {...register("domain")}
              />
              <FieldError errors={errors.domain && [errors.domain]} />
            </Field>
            <Field data-invalid={!!errors.linkedinUrl}>
              <FieldLabel htmlFor="company-linkedin-url">LinkedIn URL</FieldLabel>
              <Input
                id="company-linkedin-url"
                type="url"
                autoComplete="off"
                placeholder="https://www.linkedin.com/company/example"
                {...register("linkedinUrl")}
              />
              <FieldError errors={errors.linkedinUrl && [errors.linkedinUrl]} />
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
              {isSubmitting ? "Creating..." : "Create company"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
