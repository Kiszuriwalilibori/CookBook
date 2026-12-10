import type { FilterState } from "@/models/filters";

const STORAGE_KEY = "recipe-search-filters";

export class RecipeSearchFiltersStorage {
    static get(): Partial<FilterState> | null {
        if (typeof window === "undefined") return null;

        try {
            const savedFilters = localStorage.getItem(STORAGE_KEY);

            if (!savedFilters) return null;

            const parsed: unknown = JSON.parse(savedFilters);

            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
                return null;
            }

            return parsed as Partial<FilterState>;
        } catch {
            return null;
        }
    }

    static set(filters: FilterState): void {
        if (typeof window === "undefined") return;

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
        } catch {
            // Brak możliwości zapisania filtrów nie blokuje wyszukiwania.
        }
    }

    static clear(): void {
        if (typeof window === "undefined") return;

        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // Brak możliwości wyczyszczenia storage nie blokuje działania aplikacji.
        }
    }
}
