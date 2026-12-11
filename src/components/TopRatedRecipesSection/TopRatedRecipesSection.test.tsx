// Testy sprawdzają:
// - pobieranie i wyświetlanie najwyżej ocenianych przepisów,
// - zwracanie null, gdy nie ma przepisów do wyświetlenia,
// - obsługę błędu pobierania: komunikat dla użytkownika i logowanie błędu.

import React from "react";
import { render, screen } from "@testing-library/react";
import TopRatedRecipesSection from "./TopRatedRecipesSection";
import getTopRatedRecipes from "@/utils/getTopRatedRecipes";
import type { Recipe } from "@/types";

jest.mock("@/utils/getTopRatedRecipes", () => ({
    __esModule: true,
    default: jest.fn(),
}));

jest.mock("@/components/RecipeCard/RecipeCard", () => ({
    __esModule: true,
    RecipeCard: ({ recipe }: { recipe: { _id: string; title?: string } }) => (
        <div data-testid="recipe-card" data-recipe-id={recipe._id}>
            {recipe.title}
        </div>
    ),
}));

const mockedGetTopRatedRecipes = getTopRatedRecipes as jest.MockedFunction<typeof getTopRatedRecipes>;

describe("TopRatedRecipesSection", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test("fetches and displays top rated recipes", async () => {
        const recipes = [
            { _id: "recipe-1", title: "Zupa pomidorowa" },
            { _id: "recipe-2", title: "Pierogi" },
        ] as Recipe[];

        mockedGetTopRatedRecipes.mockResolvedValueOnce(recipes);

        const element = await TopRatedRecipesSection();
        render(element as React.ReactElement);

        expect(mockedGetTopRatedRecipes).toHaveBeenCalledWith(6);
        expect(screen.getAllByTestId("recipe-card")).toHaveLength(2);
        expect(screen.getByText("Zupa pomidorowa")).toBeInTheDocument();
        expect(screen.getByText("Pierogi")).toBeInTheDocument();
    });

    test("returns null when there are no recipes", async () => {
        mockedGetTopRatedRecipes.mockResolvedValueOnce([]);

        const element = await TopRatedRecipesSection();

        expect(element).toBeNull();
    });

    test("displays an error message and logs the error when fetching fails", async () => {
        const error = new Error("Top rated recipes fetch failed");

        mockedGetTopRatedRecipes.mockRejectedValueOnce(error);

        const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        try {
            const element = await TopRatedRecipesSection();
            render(element as React.ReactElement);

            expect(screen.getByText("Nie udało się pobrać najwyżej ocenianych przepisów.")).toBeInTheDocument();

            expect(consoleErrorSpy).toHaveBeenCalledWith("Error fetching top rated recipes:", error);
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });
});
