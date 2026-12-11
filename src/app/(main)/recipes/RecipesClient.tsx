"use client";

import { useEffect, useState } from "react";
import { Grid, Box, Typography } from "@mui/material";

import { PageTitle } from "@/components";
import { RecipeCard } from "@/components/RecipeCard/RecipeCard";

// import { useRouter } from "next/navigation";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { EmptyState } from "@/components/EmptyState";

import { gridSize, pageContainerStyle } from "./styles";
import { LastRecipes } from "@/utils/LastRecipes";

import type { Recipe } from "@/types";
import { useAdminRefetch, useHydrateSSR, useNonAdminRefetch } from "./effects";
import ActiveRecipeFilters from "./ActiveRecipeFilters";
import type { FilterState } from "@/models/filters";

import { useFavoritesStore } from "@/stores/useFavoritesStore";
import type { ApiErrorPayload } from "@/models/apiResponse";
import ShowSnackbar from "@/components/ShowSnackBar";

interface RecipesClientProps {
    initialRecipes: Recipe[];
    initialFavorites: string[];
    hasActiveFilters: boolean;
    filters: Partial<FilterState>;
    recipesError: boolean;
    favoritesLoadError: ApiErrorPayload | null;
}

export default function RecipesClient({ initialRecipes, filters, initialFavorites, hasActiveFilters, recipesError, favoritesLoadError }: RecipesClientProps) {
    const [displayRecipes, setDisplayRecipes] = useState<Recipe[]>(initialRecipes);

    useHydrateSSR(initialRecipes, setDisplayRecipes);

    useNonAdminRefetch(setDisplayRecipes);
    useAdminRefetch(setDisplayRecipes);
    const hydrated = useFavoritesStore(state => state.hydrated);
    const setFavorites = useFavoritesStore(state => state.setFavorites);

    useEffect(() => {
        if (!hydrated && initialFavorites.length > 0) {
            setFavorites(initialFavorites);
        }
    }, [hydrated, initialFavorites, setFavorites]);
    useEffect(() => {
        LastRecipes.save(`${window.location.pathname}${window.location.search}`);
    }, [filters]);
    // useEffect(() => {
    //     LastRecipes.save(`${window.location.pathname}${window.location.search}`);
    // }, []);

    if (displayRecipes.length === 0) {
        return (
            <Box sx={pageContainerStyle}>
                <ShowSnackbar error={favoritesLoadError} />
                <PageTitle title="Przepisy" />
                <ActiveRecipeFilters filters={filters} hasActiveFilters={hasActiveFilters} />

                {recipesError ? (
                    <EmptyState title="Nie udało się załadować przepisów" description="Spróbuj ponownie później." />
                ) : hasActiveFilters ? (
                    <EmptyState icon={<SearchOffIcon />} title="Nie znaleziono przepisów" description="Spróbuj zmienić filtry i wyszukaj ponownie." /*actionLabel="Wyczyść filtry" onAction={() => router.push("/recipes")} */ />
                ) : (
                    <Typography variant="h6" textAlign="center" mt={4}>
                        Brak przepisów do wyświetlenia.
                    </Typography>
                )}
            </Box>
        );
    }

    return (
        <Box sx={pageContainerStyle}>
            <ShowSnackbar error={favoritesLoadError} />
            <PageTitle title="Przepisy" />
            <ActiveRecipeFilters filters={filters} hasActiveFilters={hasActiveFilters} />
            <Grid container spacing={3} justifyContent="center">
                {displayRecipes.map(recipe => (
                    <Grid
                        size={gridSize}
                        key={recipe._id}
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <RecipeCard recipe={recipe} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}
