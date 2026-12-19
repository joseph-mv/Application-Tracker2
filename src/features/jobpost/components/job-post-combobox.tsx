"use client";

import { useEffect, useRef, useState } from "react";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import type { JobPostSummary } from "@/features/jobpost";
import { searchJobPosts } from "@/features/jobpost/api";
import { ApiNetworkError, ApiRequestError } from "@/lib/api";

const SEARCH_DEBOUNCE_MS = 300;

interface JobPostComboboxProps {
  companyId: number;
  value: JobPostSummary | null;
  onChange: (jobPost: JobPostSummary | null) => void;
  onCreateRequested: () => void;
  disabled?: boolean;
}

export function JobPostCombobox({
  companyId,
  value,
  onChange,
  onCreateRequested,
  disabled,
}: JobPostComboboxProps) {
  const [lastValue, setLastValue] = useState(value);
  const [inputValue, setInputValue] = useState(value?.title ?? "");
  const [options, setOptions] = useState<JobPostSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (value !== lastValue) {
    setLastValue(value);
    setInputValue(value?.title ?? "");
  }

  const trimmedQuery = inputValue.trim();

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setIsSearching(true);
      searchJobPosts({ companyId, q: trimmedQuery || undefined })
        .then((jobPosts) => {
          setOptions(jobPosts);
          setSearchError(null);
        })
        .catch((error: unknown) => {
          setOptions([]);
          if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
            setSearchError(error.message);
          } else {
            setSearchError("Something went wrong while loading job posts.");
          }
        })
        .finally(() => setIsSearching(false));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [companyId, trimmedQuery]);

  return (
    <Combobox
      items={options}
      value={value}
      onValueChange={(jobPost: JobPostSummary | null) => onChange(jobPost)}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      itemToStringLabel={(jobPost: JobPostSummary | null) => jobPost?.title ?? ""}
      isItemEqualToValue={(a: JobPostSummary, b: JobPostSummary) => a.id === b.id}
      filter={null}
      disabled={disabled}
    >
      <ComboboxInput placeholder="Search job posts..." showClear />
      <ComboboxContent>
        <ComboboxList>
          {(jobPost: JobPostSummary) => (
            <ComboboxItem key={jobPost.id} value={jobPost}>
              {jobPost.title}
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty>
          {isSearching
            ? "Loading job posts..."
            : searchError
              ? searchError
              : "No job posts found for this company."}
        </ComboboxEmpty>
        <div className="border-t p-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onCreateRequested}
          >
            <PlusIcon />
            {trimmedQuery ? `Create job post "${trimmedQuery}"` : "Create job post"}
          </Button>
        </div>
      </ComboboxContent>
    </Combobox>
  );
}
