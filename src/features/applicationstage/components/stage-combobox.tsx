"use client";

import { useEffect, useState } from "react";
import { ChevronsUpDownIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ApplicationStageSummary } from "@/features/applicationstage";
import { createApplicationStage, searchApplicationStages } from "@/features/applicationstage/api";
import { ApiNetworkError, ApiRequestError } from "@/lib/api";

const SEARCH_DEBOUNCE_MS = 300;

interface StageComboboxProps {
  value: ApplicationStageSummary | null;
  onChange: (stage: ApplicationStageSummary | null) => void;
  disabled?: boolean;
}

export function StageCombobox({ value, onChange, disabled }: StageComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<ApplicationStageSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const trimmedQuery = query.trim();
  const showCreate = !!trimmedQuery && !isSearching && !searchError && options.length === 0;

  useEffect(() => {
    if (!open) {
      return;
    }

    const timeout = setTimeout(() => {
      setIsSearching(true);
      searchApplicationStages({ q: trimmedQuery || undefined })
        .then((stages) => {
          setOptions(stages);
          setSearchError(null);
        })
        .catch((error: unknown) => {
          setOptions([]);
          if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
            setSearchError(error.message);
          } else {
            setSearchError("Something went wrong while loading stages.");
          }
        })
        .finally(() => setIsSearching(false));
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [open, trimmedQuery]);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setCreateError(null);
    }
  }

  function handleSelect(stage: ApplicationStageSummary | null) {
    onChange(stage);
    handleOpenChange(false);
  }

  async function handleCreateStage() {
    if (!trimmedQuery || isCreating) {
      return;
    }

    setIsCreating(true);
    setCreateError(null);
    try {
      const stage = await createApplicationStage({ name: trimmedQuery });
      handleSelect(stage);
    } catch (error) {
      if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
        setCreateError(error.message);
      } else {
        setCreateError("Something went wrong while creating the stage.");
      }
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="w-full justify-between font-normal"
          >
            <span className={value ? undefined : "text-muted-foreground"}>
              {value?.name ?? "Select stage..."}
            </span>
            <ChevronsUpDownIcon className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search stages..." value={query} onValueChange={setQuery} />
            <CommandList>
              <CommandEmpty>
                {isSearching ? "Loading stages..." : (searchError ?? "No stages found.")}
              </CommandEmpty>
              {options.length > 0 && (
                <CommandGroup>
                  {options.map((stage) => {
                    const selected = stage.id === value?.id;
                    return (
                      <CommandItem
                        key={stage.id}
                        value={String(stage.id)}
                        data-checked={selected}
                        onSelect={() => handleSelect(selected ? null : stage)}
                      >
                        {stage.name}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}
              {showCreate && (
                <CommandGroup>
                  <CommandItem
                    value="__create__"
                    disabled={isCreating}
                    onSelect={() => void handleCreateStage()}
                  >
                    <PlusIcon />
                    {isCreating ? "Creating..." : `Create stage "${trimmedQuery}"`}
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {createError && (
        <p role="alert" className="text-destructive text-xs">
          {createError}
        </p>
      )}
    </div>
  );
}
