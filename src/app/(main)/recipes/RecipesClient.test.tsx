// /*
//  * Testy sprawdzają:
//  * - wyświetlanie EmptyState, gdy aktywne filtry nie zwracają przepisów,
//  * - wyświetlanie domyślnego komunikatu, gdy nie ma przepisów i aktywnych filtrów,
//  * - wyświetlanie EmptyState w przypadku błędu pobierania przepisów,
//  * - zapisywanie aktualnego URL strony przepisów wraz z parametrami query string w LastRecipes.
//  */
// import { afterEach, beforeEach } from "@jest/globals";
// import { render, screen } from "@testing-library/react";

// import RecipesClient from "./RecipesClient";
// import { useFavoritesStore } from "@/stores/useFavoritesStore";
// import { LastRecipes } from "@/utils/LastRecipes";
// import type { FilterState } from "@/models/filters";

// jest.mock("@/components", () => ({
//     PageTitle: () => null,
// }));

// jest.mock("@/components/EmptyState", () => ({
//     EmptyState: () => <div data-testid="empty-state" />,
// }));

// jest.mock("./effects", () => ({
//     useHydrateSSR: jest.fn(),
//     useNonAdminRefetch: jest.fn(),
//     useAdminRefetch: jest.fn(),
// }));

// jest.mock("next/navigation", () => ({
//     useRouter: () => ({
//         push: jest.fn(),
//     }),
// }));

// jest.mock("@/components/RecipeCard/RecipeCard", () => ({
//     RecipeCard: () => null,
// }));

// jest.mock("@/utils/LastRecipes", () => ({
//     LastRecipes: {
//         save: jest.fn(),
//         get: jest.fn(),
//         clear: jest.fn(),
//     },
// }));

// const emptyFilters: FilterState = {
//     title: "",
//     cuisine: [],
//     tags: [],
//     dietary: [],
//     products: [],
//     kizia: false,
//     status: [],
//     "source.url": "",
//     "source.book": "",
//     "source.title": "",
//     "source.author": "",
//     "source.where": "",
// };

// const activeFilters: FilterState = {
//     ...emptyFilters,
//     cuisine: ["italian"],
//     tags: ["vegetarian"],
// };

// describe("RecipesClient", () => {
//     beforeEach(() => {
//         jest.clearAllMocks();
//         useFavoritesStore.getState().reset();
//     });

//     afterEach(() => {
//         window.history.replaceState({}, "", "/");
//     });

//     it("renders EmptyState when active filters return no recipes", () => {
//         render(<RecipesClient filters={activeFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

//         expect(screen.getByTestId("empty-state")).toBeInTheDocument();
//     });

//     it("renders the default empty message when there are no active filters", () => {
//         render(<RecipesClient filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={false} recipesError={false} />);

//         expect(screen.getByText("Brak przepisów do wyświetlenia.")).toBeInTheDocument();
//         expect(screen.queryByTestId("empty-state")).not.toBeInTheDocument();
//     });

//     it("renders EmptyState when loading recipes fails", () => {
//         render(<RecipesClient filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={true} />);

//         expect(screen.getByTestId("empty-state")).toBeInTheDocument();
//     });

//     it("saves the current recipes URL including query parameters", () => {
//         window.history.replaceState({}, "", "/recipes?tags=vegetarian&cuisine=italian");

//         render(<RecipesClient filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

//         expect(LastRecipes.save).toHaveBeenCalledWith("/recipes?tags=vegetarian&cuisine=italian");
//     });
// });

/*
TESTY KOMPONENTU RecipesClient

1. Sprawdzamy wyświetlanie EmptyState, gdy aktywne filtry
   nie zwracają przepisów.

2. Sprawdzamy wyświetlanie domyślnego komunikatu,
   gdy nie ma przepisów i aktywnych filtrów.

3. Sprawdzamy wyświetlanie EmptyState w przypadku
   błędu pobierania przepisów.

4. Sprawdzamy zapisywanie aktualnego URL strony przepisów
   wraz z parametrami query string w LastRecipes.

5. Sprawdzamy aktualizowanie zapisanego URL w LastRecipes
   po zmianie filtrów.
*/

import { afterEach, beforeEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import RecipesClient from "./RecipesClient";

import { useFavoritesStore } from "@/stores/useFavoritesStore";
import { LastRecipes } from "@/utils/LastRecipes";

import type { FilterState } from "@/models/filters";

jest.mock("@/components", () => ({
    PageTitle: () => null,
}));

jest.mock("@/components/EmptyState", () => ({
    EmptyState: () => <div data-testid="empty-state" />,
}));

jest.mock("@/components/ShowSnackBar", () => ({
    __esModule: true,
    default: () => null,
}));

jest.mock("./effects", () => ({
    useHydrateSSR: jest.fn(),
    useNonAdminRefetch: jest.fn(),
    useAdminRefetch: jest.fn(),
}));

jest.mock("next/navigation", () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

jest.mock("@/components/RecipeCard/RecipeCard", () => ({
    RecipeCard: () => null,
}));

jest.mock("@/utils/LastRecipes", () => ({
    LastRecipes: {
        save: jest.fn(),
        get: jest.fn(),
        clear: jest.fn(),
    },
}));

const emptyFilters: FilterState = {
    title: "",
    cuisine: [],
    tags: [],
    dietary: [],
    products: [],
    kizia: false,
    status: [],
    "source.url": "",
    "source.book": "",
    "source.title": "",
    "source.author": "",
    "source.where": "",
};

const activeFilters: FilterState = {
    ...emptyFilters,
    cuisine: ["italian"],
    tags: ["vegetarian"],
};

describe("RecipesClient", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useFavoritesStore.getState().reset();
    });

    afterEach(() => {
        window.history.replaceState({}, "", "/");
    });

    it("renders EmptyState when active filters return no recipes", () => {
        render(<RecipesClient favoritesLoadError={null} filters={activeFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

        expect(screen.getByTestId("empty-state")).toBeInTheDocument();
    });

    it("renders the default empty message when there are no active filters", () => {
        render(<RecipesClient favoritesLoadError={null} filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={false} recipesError={false} />);

        expect(screen.getByText("Brak przepisów do wyświetlenia.")).toBeInTheDocument();
        expect(screen.queryByTestId("empty-state")).not.toBeInTheDocument();
    });

    it("renders EmptyState when loading recipes fails", () => {
        render(<RecipesClient favoritesLoadError={null} filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={true} />);

        expect(screen.getByTestId("empty-state")).toBeInTheDocument();
    });

    it("saves the current recipes URL including query parameters", () => {
        window.history.replaceState({}, "", "/recipes?tags=vegetarian&cuisine=italian");

        render(<RecipesClient favoritesLoadError={null} filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

        expect(LastRecipes.save).toHaveBeenCalledWith("/recipes?tags=vegetarian&cuisine=italian");
    });

    it("updates the saved recipes URL when filters change", () => {
        window.history.replaceState({}, "", "/recipes?tags=vegetarian");

        const { rerender } = render(<RecipesClient favoritesLoadError={null} filters={emptyFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

        expect(LastRecipes.save).toHaveBeenLastCalledWith("/recipes?tags=vegetarian");

        window.history.replaceState({}, "", "/recipes?tags=vegetarian&cuisine=italian");

        const changedFilters: FilterState = {
            ...emptyFilters,
            tags: ["vegetarian"],
            cuisine: ["italian"],
        };

        rerender(<RecipesClient favoritesLoadError={null} filters={changedFilters} initialRecipes={[]} initialFavorites={[]} hasActiveFilters={true} recipesError={false} />);

        expect(LastRecipes.save).toHaveBeenLastCalledWith("/recipes?tags=vegetarian&cuisine=italian");
    });
});
