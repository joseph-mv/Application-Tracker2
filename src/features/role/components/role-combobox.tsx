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
import type { RoleSummary } from "@/features/role";
import { createRole, searchRoles } from "@/features/role/api";
import { ApiNetworkError, ApiRequestError } from "@/lib/api";

const SEARCH_DEBOUNCE_MS = 300;

interface RoleComboboxProps {
  value: RoleSummary | null;
  onChange: (role: RoleSummary | null) => void;
  disabled?: boolean;
}

export function RoleCombobox({ value, onChange, disabled }: RoleComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<RoleSummary[]>([]);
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
      searchRoles({ q: trimmedQuery || undefined })
        .then((roles) => {
          setOptions(roles);
          setSearchError(null);
        })
        .catch((error: unknown) => {
          setOptions([]);
          if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
            setSearchError(error.message);
          } else {
            setSearchError("Something went wrong while loading roles.");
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
    }
  }

  function handleSelect(role: RoleSummary | null) {
    onChange(role);
    handleOpenChange(false);
  }

  async function handleCreateRole() {
    if (!trimmedQuery || isCreating) {
      return;
    }

    setIsCreating(true);
    setCreateError(null);
    try {
      const role = await createRole({ name: trimmedQuery });
      handleSelect(role);
    } catch (error) {
      if (error instanceof ApiRequestError || error instanceof ApiNetworkError) {
        setCreateError(error.message);
      } else {
        setCreateError("Something went wrong while creating the role.");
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
              {value?.name ?? "Select role..."}
            </span>
            <ChevronsUpDownIcon className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search roles..." value={query} onValueChange={setQuery} />
            <CommandList>
              <CommandEmpty>
                {isSearching ? "Loading roles..." : (searchError ?? "No roles found.")}
              </CommandEmpty>
              {options.length > 0 && (
                <CommandGroup>
                  {options.map((role) => {
                    const selected = role.id === value?.id;
                    return (
                      <CommandItem
                        key={role.id}
                        value={String(role.id)}
                        data-checked={selected}
                        onSelect={() => handleSelect(selected ? null : role)}
                      >
                        {role.name}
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
                    onSelect={() => void handleCreateRole()}
                  >
                    <PlusIcon />
                    {isCreating ? "Creating..." : `Create role "${trimmedQuery}"`}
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
