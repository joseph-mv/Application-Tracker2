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
import type { CompanySummary } from "@/features/company";
import { searchCompanies } from "@/features/company/api";
import { ApiNetworkError, ApiRequestError } from "@/lib/api";

const SEARCH_DEBOUNCE_MS = 300;

interface CompanyComboboxProps {
  value: CompanySummary | null;
  onChange: (company: CompanySummary | null) => void;
  onCreateRequested: () => void;
  disabled?: boolean;
}

export function CompanyCombobox({
  value,
  onChange,
  onCreateRequested,
  disabled,
}: CompanyComboboxProps) {
  const [lastValue, setLastValue] = useState(value);
  const [inputValue, setInputValue] = useState(value?.name ?? "");
  const [options, setOptions] = useState<CompanySummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the input text in sync when the selected company changes externally
  // (e.g. after creating a company), without reaching for an effect.
  if (value !== lastValue) {
    setLastValue(value);
    setInputValue(value?.name ?? "");
  }

  const trimmedQuery = inputValue.trim();

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const query = trimmedQuery;
    if (!query) {
      return;
    }

    debounceRef.current = setTimeout(() => {
      setIsSearching(true);
      searchCompanies({ q: query })
        .then((companies) => {
          setOptions(companies);
          setSearchError(null);
        })
        .catch((error: unknown) => {
          setOptions([]);
          if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
            setSearchError(error.message);
          } else {
            setSearchError("Something went wrong while searching companies.");
          }
        })
        .finally(() => setIsSearching(false));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [trimmedQuery]);

  return (
    <Combobox
      items={trimmedQuery ? options : []}
      value={value}
      onValueChange={(company: CompanySummary | null) => onChange(company)}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      itemToStringLabel={(company: CompanySummary | null) => company?.name ?? ""}
      isItemEqualToValue={(a: CompanySummary, b: CompanySummary) => a.id === b.id}
      filter={null}
      disabled={disabled}
    >
      <ComboboxInput placeholder="Search companies..." showClear />
      <ComboboxContent>
        <ComboboxList>
          {(company: CompanySummary) => (
            <ComboboxItem key={company.id} value={company}>
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{company.name}</span>
                {company.domain && (
                  <span className="text-muted-foreground truncate text-xs">{company.domain}</span>
                )}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty>
          {!trimmedQuery
            ? "Type to search companies."
            : isSearching
              ? "Searching..."
              : searchError
                ? searchError
                : "No companies found."}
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
            {trimmedQuery ? `Create company "${trimmedQuery}"` : "Create company"}
          </Button>
        </div>
      </ComboboxContent>
    </Combobox>
  );
}
