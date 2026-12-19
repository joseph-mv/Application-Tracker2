"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import type { CompanySummary } from "@/features/company";

import { CompanyCombobox } from "./company-combobox";
import { CreateCompanyDialog } from "./create-company-dialog";

interface CompanySelectSectionProps {
  value: CompanySummary | null;
  onChange: (company: CompanySummary | null) => void;
}

export function CompanySelectSection({ value, onChange }: CompanySelectSectionProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  return (
    <>
      <Field>
        <FieldLabel htmlFor="company">Company</FieldLabel>
        <CompanyCombobox
          value={value}
          onChange={onChange}
          onCreateRequested={() => setIsCreateDialogOpen(true)}
        />
      </Field>
      <CreateCompanyDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCreated={(company) => {
          onChange(company);
          setIsCreateDialogOpen(false);
        }}
      />
    </>
  );
}
