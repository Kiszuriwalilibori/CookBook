/*
 * Testy sprawdzają:
 * - pobieranie danych potrzebnych do wyświetlenia strony przepisów,
 * - normalizację początkowych filtrów,
 * - przekazywanie danych do komponentu klienckiego,
 * - obsługę błędów występujących podczas pobierania danych.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import { Recipe, Status } from "@/types";
import type { ApiErrorPayload } from "@/models/apiResponse";
import { getUserFavorites, USER_FAVORITES_LOAD_ERROR } from "@/utils/getUserFavorites";
import { getUserIdFromCookies } from "@/utils/server/getUserIdFromCookies";

// ==================== MOCKS ====================

jest.mock(
    "../../../lib/env",
    () => ({
        projectId: "test-project-id",
        dataset: "test-dataset",
        apiVersion: "2023-01-01",
        useCdn: false,
        token: "test-token",
    }),
    { virtual: true }
);
jest.mock("@/utils/server/getUserIdFromCookies", () => ({
    getUserIdFromCookies: jest.fn().mockResolvedValue(null),
}));

jest.mock("@/utils/getUserFavorites", () => ({
    ...jest.requireActual("@/utils/getUserFavorites"),
    getUserFavorites: jest.fn(),
}));

jest.mock("@/utils/client", () => ({
    client: { fetch: jest.fn() },
}));

jest.mock("@/utils/writeClient", () => ({
    writeClient: { fetch: jest.fn(), create: jest.fn(), delete: jest.fn() },
}));

jest.mock("@/utils/getRecipesForCards", () => ({
    getRecipesForCards: jest.fn(),
}));

jest.mock("@/utils/getRecipeById", () => ({
    getRecipeById: jest.fn(),
}));

jest.mock("./RecipesClient", () => ({
    __esModule: true,
    default: jest.fn(
        ({ initialRecipes, initialFavorites, hasActiveFilters, recipesError, filters, favoritesLoadError }: { initialRecipes?: unknown[]; initialFavorites?: string[]; hasActiveFilters?: boolean; recipesError?: boolean; filters?: Partial<FilterState>; favoritesLoadError?: ApiErrorPayload | null }) =>
            React.createElement("div", {
                "data-testid": "recipes-client",
                "data-props": JSON.stringify({
                    initialRecipes,
                    initialFavorites,
                    hasActiveFilters,
                    recipesError,
                    favoritesLoadError,
                }),
            })
    ),
}));

jest.mock("@/utils/server/getUserFromCookies", () => ({
    getUserFromCookies: jest.fn(),
}));
// ==================== TESTY ====================

import RecipesPage from "./page";
import { getRecipesForCards } from "@/utils/getRecipesForCards";
import { FilterState } from "@/models/filters";

const mockedGetRecipesForCards = getRecipesForCards as jest.MockedFunction<typeof getRecipesForCards>;
const mockedGetUserFavorites = getUserFavorites as jest.MockedFunction<typeof getUserFavorites>;
const mockedGetUserIdFromCookies = getUserIdFromCookies as jest.MockedFunction<typeof getUserIdFromCookies>;
describe("RecipesPage (server component)", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("parses searchParams correctly and normalizes filters", async () => {
        const searchParams = Promise.resolve({
            title: "Pasta",
            cuisine: "Italian",
            tags: ["VEGAN", "Quick"],
            dietary: "GLUTEN-FREE",
            products: ["Tomato"],
            "source.url": "HTTPVal",
            "source.book": "BookVal",
            "source.title": "TitleVal",
            "source.author": "AuthorVal",
            "source.where": "WhereVal",
            kizia: "true",
            status: "Good",
        });

        const fakeRecipes: Recipe[] = [
            {
                _id: "1",
                title: "Test",
                cuisine: ["italian"],
                tags: [],
                dietary: [],
                products: [],
                source: {},
                _createdAt: "",
                _updatedAt: "",
                status: Status.Good,
            },
        ];

        mockedGetRecipesForCards.mockResolvedValueOnce(fakeRecipes);

        const element = await RecipesPage({ searchParams });
        render(element as React.ReactElement);

        const calledFilters = mockedGetRecipesForCards.mock.calls[0]?.[0];
        if (!calledFilters) throw new Error("Filters not called");

        expect(calledFilters.title).toBe("pasta");
        expect(calledFilters.cuisine).toEqual(["italian"]);
        expect(calledFilters.tags).toEqual(["vegan", "quick"]);
        expect(calledFilters.dietary).toEqual(["gluten-free"]);
        expect(calledFilters.products).toEqual(["tomato"]);
        expect(calledFilters["source.url"]).toBe("httpval");
        expect(calledFilters["source.book"]).toBe("bookval");
        expect(calledFilters["source.title"]).toBe("titleval");
        expect(calledFilters["source.author"]).toBe("authorval");
        expect(calledFilters["source.where"]).toBe("whereval");
        expect(calledFilters.kizia).toBe(true);
        expect(calledFilters.status).toEqual(["Good"]);

        const client = screen.getByTestId("recipes-client");
        const props = JSON.parse(client.getAttribute("data-props")!);

        expect(props.initialRecipes).toEqual(fakeRecipes);
        expect(props.hasActiveFilters).toBe(true);
        expect(props.recipesError).toBe(false);
    });

    test("handles missing or empty searchParams correctly", async () => {
        const searchParams = Promise.resolve({});

        mockedGetRecipesForCards.mockResolvedValueOnce([]);

        const element = await RecipesPage({ searchParams });
        render(element as React.ReactElement);

        const calledFilters = mockedGetRecipesForCards.mock.calls[0]?.[0];
        if (!calledFilters) throw new Error("Filters not called");

        expect(calledFilters.title).toBeUndefined();
        expect(calledFilters.cuisine).toEqual([]);
        expect(calledFilters.tags).toEqual([]);
        expect(calledFilters.dietary).toEqual([]);
        expect(calledFilters.products).toEqual([]);
        expect(calledFilters.kizia).toBeUndefined();
        expect(calledFilters.status).toBeUndefined();

        const client = screen.getByTestId("recipes-client");
        const props = JSON.parse(client.getAttribute("data-props")!);

        expect(props.hasActiveFilters).toBe(false);
        expect(props.recipesError).toBe(false);
    });

    test("renders RecipesClient even if getRecipesForCards throws", async () => {
        const searchParams = Promise.resolve({});

        mockedGetRecipesForCards.mockRejectedValueOnce(new Error("DB failure"));

        const element = await RecipesPage({ searchParams });
        render(element as React.ReactElement);

        const client = screen.getByTestId("recipes-client");
        const props = JSON.parse(client.getAttribute("data-props")!);

        expect(props.initialRecipes).toEqual([]);
        expect(props.recipesError).toBe(true);
    });
    // 4. Przekazuje błąd pobierania ulubionych do RecipesClient.
    test("passes favorites loading error to RecipesClient", async () => {
        const searchParams = Promise.resolve({});
        const error = new Error("Favorites fetch failed");

        mockedGetRecipesForCards.mockResolvedValueOnce([]);
        mockedGetUserIdFromCookies.mockResolvedValueOnce("user-1");
        mockedGetUserFavorites.mockRejectedValueOnce(error);

        const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        try {
            const element = await RecipesPage({ searchParams });
            render(element as React.ReactElement);

            const client = screen.getByTestId("recipes-client");
            const props = JSON.parse(client.getAttribute("data-props")!);

            expect(props.initialFavorites).toEqual([]);
            expect(props.favoritesLoadError).toEqual(USER_FAVORITES_LOAD_ERROR);

            expect(consoleErrorSpy).toHaveBeenCalledWith("Error fetching favorites:", error);
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });
});
