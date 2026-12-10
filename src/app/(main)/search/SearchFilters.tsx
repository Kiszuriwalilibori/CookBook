"use client";

import { useEffect, useState } from "react";
import { RecipeFilters } from "@/components";
import { initialFilters } from "@/hooks/useFilters";
import { FilterState } from "@/models/filters";
import { RecipeFilter } from "@/types";
import { RecipeSearchFiltersStorage } from "@/utils/RecipeSearchFilterStorage";

interface SearchFiltersProps {
    options: RecipeFilter;
}

export default function SearchFilters({ options }: SearchFiltersProps) {
    const [initialValues, setInitialValues] = useState<FilterState>(initialFilters);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const savedFilters = RecipeSearchFiltersStorage.get();

            if (savedFilters) {
                setInitialValues({
                    ...initialFilters,
                    ...savedFilters,
                });
            }
        } catch {
            // Ignorujemy nieprawidłowy zapis.
        }

        setReady(true);
    }, []);

    const handleFiltersChange = (filters: FilterState) => {
        try {
            RecipeSearchFiltersStorage.set(filters);
        } catch {
            // Brak możliwości zapisania filtrów nie blokuje wyszukiwania.
        }
    };

    if (!ready) return null;

    return <RecipeFilters options={options} initialValues={initialValues} onFiltersChange={handleFiltersChange} />;
}
