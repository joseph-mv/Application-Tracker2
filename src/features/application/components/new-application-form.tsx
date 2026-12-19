"use client";

import { useState } from "react";

import { CompanySelectSection } from "@/features/company/components/company-select-section";
import type { CompanySummary } from "@/features/company/service";
import { JobPostSelectSection } from "@/features/jobpost/components/job-post-select-section";
import type { JobPostSummary } from "@/features/jobpost/service";

export function NewApplicationForm() {
  const [selectedCompany, setSelectedCompany] = useState<CompanySummary | null>(null);
  const [selectedJobPost, setSelectedJobPost] = useState<JobPostSummary | null>(null);

  return (
    <div className="flex flex-col gap-6">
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
    </div>
  );
}
