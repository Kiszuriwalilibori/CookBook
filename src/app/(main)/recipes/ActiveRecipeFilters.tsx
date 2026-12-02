"use client";

import { Box, Button } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { useRouter } from "next/navigation";

import { containerSx, clearButtonSx } from "./ActiveRecipeFilters.styles";

import { FilterSummary } from "@/components/RecipeFilters/parts";
import type { FilterState } from "@/models/filters";

interface ActiveRecipeFiltersProps {
    filters: Partial<FilterState>;
    hasActiveFilters: boolean;
}

export default function ActiveRecipeFilters({ filters, hasActiveFilters }: ActiveRecipeFiltersProps) {
    const router = useRouter();

    return (
        <Box sx={containerSx(hasActiveFilters)} aria-hidden={!hasActiveFilters}>
            <FilterSummary filters={filters} />

            {hasActiveFilters && (
                <Button sx={clearButtonSx} variant="contained" color="secondary" size="small" startIcon={<ClearIcon />} onClick={() => router.push("/recipes")}>
                    Wyczyść filtry
                </Button>
            )}
        </Box>
    );
}
