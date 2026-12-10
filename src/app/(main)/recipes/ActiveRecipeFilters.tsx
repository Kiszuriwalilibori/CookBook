"use client";

import { Box, Button } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { useRouter } from "next/navigation";

import { containerSx, clearButtonSx } from "./ActiveRecipeFilters.styles";

import { FilterSummary } from "@/components/RecipeFilters/parts";
import type { FilterState } from "@/models/filters";
import { LastRecipes } from "@/utils/LastRecipes";
import { recipeSearchFiltersStorage } from "@/utils/recipeSearchFiltersStorage";

interface ActiveRecipeFiltersProps {
    filters: Partial<FilterState>;
    hasActiveFilters: boolean;
}

export default function ActiveRecipeFilters({ filters, hasActiveFilters }: ActiveRecipeFiltersProps) {
    const router = useRouter();

    const handleClear = () => {
        recipeSearchFiltersStorage.clear();
        LastRecipes.clear();
        router.push("/recipes");
    };
    return (
        <Box sx={containerSx(hasActiveFilters)} aria-hidden={!hasActiveFilters}>
            <FilterSummary filters={filters} />

            {hasActiveFilters && (
                <Button sx={clearButtonSx} variant="contained" color="secondary" size="small" startIcon={<ClearIcon />} onClick={handleClear}>
                    Wyczyść filtry
                </Button>
            )}
        </Box>
    );
}
