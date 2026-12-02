"use client";

import { Box } from "@mui/material";

import { FilterSummary } from "@/components/RecipeFilters/parts";
import type { FilterState } from "@/models/filters";

interface ActiveRecipeFiltersProps {
    filters: Partial<FilterState>;
    hasActiveFilters: boolean;
}

export default function ActiveRecipeFilters({ filters, hasActiveFilters }: ActiveRecipeFiltersProps) {
    return (
        <Box
            sx={{
                minHeight: 36,
                visibility: hasActiveFilters ? "visible" : "hidden",
            }}
            aria-hidden={!hasActiveFilters}
        >
            <FilterSummary filters={filters} />
        </Box>
    );
}
