const STORAGE_KEY = "recipe-search-filters";

export const recipeSearchFiltersStorage = {
    clear(): void {
        if (typeof window === "undefined") return;

        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // Brak możliwości usunięcia zapisu.
        }
    },
};
