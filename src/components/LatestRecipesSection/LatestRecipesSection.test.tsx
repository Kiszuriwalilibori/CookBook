// Testy sprawdzają:
// - pobieranie i wyświetlanie najnowszych przepisów,
// - zwracanie null, gdy nie ma przepisów do wyświetlenia,
// - obsługę błędu pobierania: komunikat dla użytkownika i logowanie błędu.

import React from "react";
import { render, screen } from "@testing-library/react";
import LatestRecipesSection from "./LatestRecipesSection";
import getLatestRecipes from "@/components/LatestRecipesSection/getLatestRecipes";
import type { Recipe } from "@/types";

jest.mock("./getLatestRecipes", () => ({
    __esModule: true,
    default: jest.fn(),
}));

jest.mock("@/components/RecipeCard/RecipeCard", () => ({
    __esModule: true,
    default: ({ recipe }: { recipe: { _id: string; title?: string } }) => (
        <div data-testid="recipe-card" data-recipe-id={recipe._id}>
            {recipe.title}
        </div>
    ),
}));

const mockedGetLatestRecipes = getLatestRecipes as jest.MockedFunction<typeof getLatestRecipes>;

describe("LatestRecipesSection", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test("fetches and displays latest recipes", async () => {
        const recipes = [
            { _id: "recipe-1", title: "Zupa pomidorowa" },
            { _id: "recipe-2", title: "Pierogi" },
        ] as Recipe[];

        mockedGetLatestRecipes.mockResolvedValueOnce(recipes);

        const element = await LatestRecipesSection();
        render(element as React.ReactElement);

        expect(mockedGetLatestRecipes).toHaveBeenCalledWith(6);
        expect(screen.getAllByTestId("recipe-card")).toHaveLength(2);
        expect(screen.getByText("Zupa pomidorowa")).toBeInTheDocument();
        expect(screen.getByText("Pierogi")).toBeInTheDocument();
    });

    test("returns null when there are no recipes", async () => {
        mockedGetLatestRecipes.mockResolvedValueOnce([]);

        const element = await LatestRecipesSection();

        expect(element).toBeNull();
    });

    test("displays an error message and logs the error when fetching fails", async () => {
        const error = new Error("Latest recipes fetch failed");

        mockedGetLatestRecipes.mockRejectedValueOnce(error);

        const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        try {
            const element = await LatestRecipesSection();
            render(element as React.ReactElement);

            expect(screen.getByText("Nie udało się pobrać najnowszych przepisów.")).toBeInTheDocument();

            expect(consoleErrorSpy).toHaveBeenCalledWith("Error fetching latest recipes:", error);
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });
});
