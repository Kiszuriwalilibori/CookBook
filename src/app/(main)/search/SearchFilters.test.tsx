/*
TESTY KOMPONENTU SearchFilters

1. Sprawdzamy, czy SearchFilters renderuje RecipeFilters po zakończeniu
   inicjalizacji.

2. Sprawdzamy, czy do RecipeFilters przekazywane są opcje filtrów
   otrzymane przez SearchFilters.

3. Sprawdzamy, czy zapisane filtry są odczytywane ze storage i łączone
   z wartościami domyślnymi.

4. Sprawdzamy, czy przy braku zapisanych filtrów przekazywane są
   wartości domyślne.

5. Sprawdzamy, czy zmiany filtrów są zapisywane w storage przez callback
   onFiltersChange.

6. Sprawdzamy, czy do RecipeFilters przekazywane są wyłącznie
   oczekiwane propsy.
*/

import { render, screen } from "@testing-library/react";

import SearchFilters from "./SearchFilters";

import { initialFilters } from "@/hooks/useFilters";
import { RecipeSearchFiltersStorage } from "@/utils/RecipeSearchFilterStorage";

import type { FilterState } from "@/models/filters";
import type { RecipeFilter } from "@/types";

const mockRecipeFilters = jest.fn();

jest.mock("@/components", () => ({
    RecipeFilters: (props: { options: RecipeFilter; initialValues: FilterState; onFiltersChange: (filters: FilterState) => void }) => {
        mockRecipeFilters(props);

        return <div data-testid="recipe-filters">RecipeFilters</div>;
    },
}));

jest.mock("@/utils/RecipeSearchFilterStorage", () => ({
    RecipeSearchFiltersStorage: {
        get: jest.fn(),
        set: jest.fn(),
        clear: jest.fn(),
    },
}));

describe("SearchFilters", () => {
    const options: RecipeFilter = {
        title: ["Adżapsandali", "Leczo"],
        products: ["Kurczak", "Bakłażan"],
        tags: ["Obiad", "Szybkie"],
        dietary: ["Wegetariańskie"],
        cuisine: ["Polska", "Gruzińska"],
        "source.title": ["Facetznożem"],
        "source.url": ["https://example.com"],
        "source.book": ["Książka kucharska"],
        "source.author": ["Autor"],
        "source.where": ["Warszawa"],
    };

    beforeEach(() => {
        mockRecipeFilters.mockClear();

        jest.mocked(RecipeSearchFiltersStorage.get).mockReset().mockReturnValue(null);
        jest.mocked(RecipeSearchFiltersStorage.set).mockReset();
        jest.mocked(RecipeSearchFiltersStorage.clear).mockReset();
    });

    it("renders the recipe filters after initialization", async () => {
        render(<SearchFilters options={options} />);

        expect(await screen.findByTestId("recipe-filters")).toBeInTheDocument();
    });

    it("passes the provided options to RecipeFilters", async () => {
        render(<SearchFilters options={options} />);

        await screen.findByTestId("recipe-filters");

        expect(mockRecipeFilters).toHaveBeenCalledWith(
            expect.objectContaining({
                options,
            })
        );
    });

    it("loads saved filters and merges them with the default values", async () => {
        const savedFilters: Partial<FilterState> = {
            title: "leczo",
            tags: ["obiad"],
        };

        jest.mocked(RecipeSearchFiltersStorage.get).mockReturnValue(savedFilters);

        render(<SearchFilters options={options} />);

        await screen.findByTestId("recipe-filters");

        expect(RecipeSearchFiltersStorage.get).toHaveBeenCalledTimes(1);

        const props = mockRecipeFilters.mock.calls[0][0];

        expect(props.initialValues).toEqual({
            ...initialFilters,
            ...savedFilters,
        });
    });

    it("passes default filter values when no saved filters exist", async () => {
        render(<SearchFilters options={options} />);

        await screen.findByTestId("recipe-filters");

        expect(RecipeSearchFiltersStorage.get).toHaveBeenCalledTimes(1);

        const props = mockRecipeFilters.mock.calls[0][0];

        expect(props.initialValues).toEqual(initialFilters);
    });

    it("saves changed filters through onFiltersChange", async () => {
        render(<SearchFilters options={options} />);

        await screen.findByTestId("recipe-filters");

        const changedFilters: FilterState = {
            ...initialFilters,
            title: "leczo",
        };

        const props = mockRecipeFilters.mock.calls[0][0];

        props.onFiltersChange(changedFilters);

        expect(RecipeSearchFiltersStorage.set).toHaveBeenCalledTimes(1);
        expect(RecipeSearchFiltersStorage.set).toHaveBeenCalledWith(changedFilters);
    });

    it("passes only the expected props to RecipeFilters", async () => {
        render(<SearchFilters options={options} />);

        await screen.findByTestId("recipe-filters");

        const props = mockRecipeFilters.mock.calls[0][0];

        expect(props).toEqual({
            options,
            initialValues: initialFilters,
            onFiltersChange: expect.any(Function),
        });
    });
});
