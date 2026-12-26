"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { getContentLanguage } from "@/lib/content-language";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";

interface SearchBarProps {
  defaultValue?: string;
  autoFocus?: boolean;
  isFetching?: boolean;
  compact?: boolean;
}

export function SearchBar({
  defaultValue = "",
  autoFocus = false,
  isFetching = false,
  compact = false,
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const [debouncedValue, setDebouncedValue] = useState("");
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = "book-search-suggestions";
  const { data: metadata } = useApiCapabilities();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [value]);

  const { data: suggestionData } = useQuery({
    queryKey: ["book-suggestions", debouncedValue],
    queryFn: () => api.get<{ suggestions: Array<{ title: string; author: string | null }> }>("/api/books/suggest", { params: { query: debouncedValue } }).then((response) => response.data.suggestions),
    enabled: metadata?.capabilities.autocomplete === true && debouncedValue.length >= 2 && debouncedValue === value.trim(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const suggestions = debouncedValue === value.trim() ? suggestionData ?? [] : [];

  const submitSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsSuggestionOpen(false);
    router.push(`/search?query=${encodeURIComponent(trimmed)}`);
  };

  const chooseSuggestion = (query: string) => {
    setValue(query);
    setActiveSuggestion(-1);
    submitSearch(query);
  };

  // Auto-focus on mount
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  // Keyboard shortcut: "/" to focus
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const isEditable =
        active?.tagName === "INPUT" ||
        active?.tagName === "TEXTAREA" ||
        active?.tagName === "SELECT" ||
        active?.isContentEditable === true;

      if (
        e.key === "/" &&
        !isEditable &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSuggestionOpen && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
      chooseSuggestion(suggestions[activeSuggestion].title);
      return;
    }
    submitSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full">
      {compact ? (
        <div
          className="flex items-center gap-1.5 rounded-xl border px-3 py-1 transition-shadow focus-within:ring-2 focus-within:ring-[var(--color-primary)]"
          style={{
            backgroundColor: "var(--color-bg-muted)",
            borderColor: "var(--color-border)",
          }}
        >
          <span className="pointer-events-none shrink-0">
            {isFetching ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" style={{ color: "var(--color-primary)" }} />
            ) : (
              <Search aria-hidden="true" className="h-4 w-4" style={{ color: "var(--color-text-muted)" }} />
            )}
          </span>

          <input
            ref={inputRef}
            type="search"
            id="search-input"
            name="query"
            aria-label="Search books by title, author, or publisher"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setActiveSuggestion(-1);
              setIsSuggestionOpen(true);
            }}
            placeholder="Search books by title, author, or publisher…"
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isSuggestionOpen && suggestions.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={activeSuggestion >= 0 ? `${listboxId}-${activeSuggestion}` : undefined}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && suggestions.length > 0) {
                event.preventDefault();
                setIsSuggestionOpen(true);
                setActiveSuggestion((current) => (current + 1) % suggestions.length);
              } else if (event.key === "ArrowUp" && suggestions.length > 0) {
                event.preventDefault();
                setActiveSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1);
              } else if (event.key === "Escape") {
                setIsSuggestionOpen(false);
                setActiveSuggestion(-1);
              }
            }}
            onFocus={() => setIsSuggestionOpen(true)}
            onBlur={() => setIsSuggestionOpen(false)}
            className="search-input-bare min-h-9 min-w-0 flex-1 appearance-none bg-transparent px-1.5 text-sm"
            style={{ color: "var(--color-text-primary)" }}
          />

          {value && (
            <button
              type="button"
              aria-label={pathname === "/search" ? "Clear search and results" : "Clear search"}
              onClick={() => {
                setValue("");
                inputRef.current?.focus();
                if (pathname === "/search") router.replace("/search");
              }}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
              style={{ color: "var(--color-text-muted)" }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="submit"
            disabled={!value.trim()}
            className="min-h-9 shrink-0 cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: "var(--color-primary)", color: "var(--color-on-primary)" }}
          >
            Search
          </button>
        </div>
      ) : (
        <div className="relative flex gap-2">
          <div className="relative flex-1 flex items-center">
            {/* Leading icon */}
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              {isFetching ? (
                <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" style={{ color: "var(--color-primary)" }} />
              ) : (
                <Search aria-hidden="true" className="w-4 h-4" style={{ color: "var(--color-text-muted)" }} />
              )}
            </div>

            <input
              ref={inputRef}
              type="search"
              id="search-input"
              name="query"
              aria-label="Search books by title, author, or publisher"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setActiveSuggestion(-1);
                setIsSuggestionOpen(true);
              }}
              placeholder="Search books…"
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isSuggestionOpen && suggestions.length > 0}
              aria-controls={listboxId}
              aria-activedescendant={activeSuggestion >= 0 ? `${listboxId}-${activeSuggestion}` : undefined}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" && suggestions.length > 0) {
                  event.preventDefault();
                  setIsSuggestionOpen(true);
                  setActiveSuggestion((current) => (current + 1) % suggestions.length);
                } else if (event.key === "ArrowUp" && suggestions.length > 0) {
                  event.preventDefault();
                  setActiveSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1);
                } else if (event.key === "Escape") {
                  setIsSuggestionOpen(false);
                  setActiveSuggestion(-1);
                }
              }}
              className={`w-full appearance-none rounded-xl py-3 pl-10 ${value ? "pr-12" : "pr-3"} text-sm transition-all sm:pr-12`}
              style={{
                backgroundColor: "var(--color-bg-muted)",
                border: "1px solid var(--color-border)",
                color: "var(--color-text-primary)",
                outline: "none",
              }}
              onFocus={(e) => {
                e.currentTarget.style.boxShadow = `0 0 0 2px var(--color-primary)`;
                setIsSuggestionOpen(true);
              }}
              onBlur={(e) => {
                e.currentTarget.style.boxShadow = "none";
                setIsSuggestionOpen(false);
              }}
            />

            {/* Clear button */}
            {value && (
              <button
                type="button"
                aria-label={pathname === "/search" ? "Clear search and results" : "Clear search"}
                onClick={() => {
                  setValue("");
                  inputRef.current?.focus();
                  if (pathname === "/search") router.replace("/search");
                }}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Search Button */}
          <button
            type="submit"
            disabled={!value.trim()}
            className="min-h-11 cursor-pointer px-3 py-3 rounded-xl text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
            style={{ backgroundColor: "var(--color-primary)", color: "var(--color-on-primary)" }}
          >
            Search
          </button>
        </div>
      )}
      {isSuggestionOpen && value.trim().length >= 2 && suggestions.length > 0 && (
        <ul id={listboxId} role="listbox" aria-label="Book suggestions" className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 max-h-72 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-1.5 shadow-xl">
          {suggestions.map((suggestion, index) => (
            <li
              key={`${suggestion.title}-${suggestion.author ?? ""}`}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === activeSuggestion}
              onPointerDown={(event) => {
                event.preventDefault();
                chooseSuggestion(suggestion.title);
              }}
              className={`cursor-pointer rounded-lg px-3 py-2.5 text-sm ${index === activeSuggestion ? "bg-[var(--color-bg-muted)]" : "hover:bg-[var(--color-bg-muted)]"}`}
            >
              <span lang={getContentLanguage(suggestion.title)} className="block font-medium text-[var(--color-text-primary)]">{suggestion.title}</span>
              {suggestion.author && <span lang={getContentLanguage(suggestion.author)} className="mt-0.5 block text-xs text-[var(--color-text-secondary)]">{suggestion.author}</span>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
