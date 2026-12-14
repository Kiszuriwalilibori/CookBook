/*
TESTY KOMPONENTU ActiveRecipeFilters

1. Sprawdzamy, czy komponent przekazuje filtry do FilterSummary.

2. Sprawdzamy, czy podsumowanie filtrów jest ukrywane,
   gdy nie ma aktywnych filtrów.

3. Sprawdzamy, czy po ukryciu podsumowania filtrów zachowana jest
   zarezerwowana wysokość kontenera.

4. Sprawdzamy, czy podsumowanie jest widoczne,
   gdy filtry są aktywne.

5. Sprawdzamy, czy przy braku aktywnych filtrów
   przycisk czyszczenia nie jest renderowany.

6. Sprawdzamy, czy kliknięcie przycisku czyszczenia:
   - usuwa zapisane filtry z RecipeSearchFiltersStorage,
   - czyści ostatnio zapamiętany adres w LastRecipes,
   - nawiguje do strony /recipes.
*/

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ActiveRecipeFilters from "./ActiveRecipeFilters";

import type { FilterState } from "@/models/filters";
import { LastRecipes } from "@/utils/LastRecipes";
import { RecipeSearchFiltersStorage } from "@/utils/RecipeSearchFilterStorage";

jest.mock("@/components/RecipeFilters/parts", () => ({
    FilterSummary: ({ filters }: { filters: object }) => <div data-testid="filter-summary">{JSON.stringify(filters)}</div>,
}));

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}));

jest.mock("@/utils/LastRecipes", () => ({
    LastRecipes: {
        clear: jest.fn(),
    },
}));

jest.mock("@/utils/RecipeSearchFilterStorage", () => ({
    RecipeSearchFiltersStorage: {
        clear: jest.fn(),
    },
}));

const emptyFilters: Partial<FilterState> = {
    title: "",
    cuisine: [],
    tags: [],
};

const activeFilters: Partial<FilterState> = {
    title: "Pizza",
    cuisine: ["italian"],
};

describe("ActiveRecipeFilters", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("passes filters to FilterSummary", () => {
        render(<ActiveRecipeFilters filters={activeFilters} hasActiveFilters={true} />);

        expect(screen.getByTestId("filter-summary")).toHaveTextContent(JSON.stringify(activeFilters));
    });

    it("hides the summary when there are no active filters", () => {
        render(<ActiveRecipeFilters filters={emptyFilters} hasActiveFilters={false} />);

        const summary = screen.getByTestId("filter-summary");
        const container = summary.parentElement;

        expect(container).toHaveAttribute("aria-hidden", "true");
        expect(container).toHaveStyle({
            visibility: "hidden",
            minHeight: "36px",
        });
    });

    it("displays the summary when filters are active", () => {
        render(<ActiveRecipeFilters filters={activeFilters} hasActiveFilters={true} />);

        const summary = screen.getByTestId("filter-summary");
        const container = summary.parentElement;

        expect(container).toHaveAttribute("aria-hidden", "false");
        expect(container).toHaveStyle({
            visibility: "visible",
            minHeight: "36px",
        });
    });

    it("does not render the clear filters button when there are no active filters", () => {
        render(<ActiveRecipeFilters filters={emptyFilters} hasActiveFilters={false} />);

        expect(screen.queryByRole("button", { name: /wyczyść filtry/i })).not.toBeInTheDocument();
    });

    it("clears saved filters and last recipe URL before navigating to /recipes", async () => {
        const user = userEvent.setup();

        render(<ActiveRecipeFilters filters={activeFilters} hasActiveFilters={true} />);

        await user.click(screen.getByRole("button", { name: /wyczyść filtry/i }));

        expect(RecipeSearchFiltersStorage.clear).toHaveBeenCalledTimes(1);
        expect(LastRecipes.clear).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith("/recipes");
    });
});
