/*
 * Testy sprawdzają:
 * - przekazywanie filtrów do komponentu FilterSummary,
 * - ukrywanie podsumowania, gdy nie ma aktywnych filtrów,
 * - zachowanie zarezerwowanego miejsca po ukryciu podsumowania,
 * - wyświetlanie podsumowania, gdy filtry są aktywne.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ActiveRecipeFilters from "./ActiveRecipeFilters";
import type { FilterState } from "@/models/filters";

jest.mock("@/components/RecipeFilters/parts", () => ({
    FilterSummary: ({ filters }: { filters: object }) => <div data-testid="filter-summary">{JSON.stringify(filters)}</div>,
}));

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
    useRouter: () => ({
        push: mockPush,
    }),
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

    it("navigates to /recipes when the clear filters button is clicked", async () => {
        const user = userEvent.setup();

        render(<ActiveRecipeFilters filters={activeFilters} hasActiveFilters={true} />);

        await user.click(screen.getByRole("button", { name: /wyczyść filtry/i }));

        expect(mockPush).toHaveBeenCalledWith("/recipes");
    });
});
