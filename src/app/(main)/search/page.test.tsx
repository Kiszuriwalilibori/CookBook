// /**
//  * SearchPage wywołuje fetchSummary podczas renderowania strony.
//  *
//  * SearchPage przekazuje pobrane summary do SearchFilters.
//  *
//  * SearchPage nie renderuje SearchFilters, gdy summary jest niedostępne.
//  */

// import { render, screen } from "@testing-library/react";

// import SearchPage from "./page";

// import { fetchSummary } from "@/utils/fetchSummary";

// import type { RecipeFilter } from "@/types";

// jest.mock("@/utils/fetchSummary", () => ({
//     fetchSummary: jest.fn(),
// }));

// jest.mock("./SearchFilters", () => ({
//     __esModule: true,
//     default: ({ options }: { options: RecipeFilter }) => (
//         <div data-testid="search-filters">
//             SearchFilters
//             <span data-testid="search-filters-options">{JSON.stringify(options)}</span>
//         </div>
//     ),
// }));

// describe("SearchPage", () => {
//     const summary: RecipeFilter = {
//         title: ["Adżapsandali", "Leczo"],
//         products: ["Kurczak", "Bakłażan"],
//         tags: ["Obiad", "Szybkie"],
//         dietary: ["Wegetariańskie"],
//         cuisine: ["Polska", "Gruzińska"],
//         "source.title": ["Facetznożem"],
//         "source.url": ["https://example.com"],
//         "source.book": ["Książka kucharska"],
//         "source.author": ["Autor"],
//         "source.where": ["Warszawa"],
//     };

//     beforeEach(() => {
//         jest.clearAllMocks();
//     });

//     it("calls fetchSummary when rendering the page", async () => {
//         (fetchSummary as jest.Mock).mockResolvedValue({
//             summary,
//         });

//         await SearchPage();

//         expect(fetchSummary).toHaveBeenCalledTimes(1);
//     });

//     it("passes the fetched summary to SearchFilters", async () => {
//         (fetchSummary as jest.Mock).mockResolvedValue({
//             summary,
//         });

//         render(await SearchPage());

//         expect(screen.getByTestId("search-filters-options")).toHaveTextContent(JSON.stringify(summary));
//     });

//     it("does not render SearchFilters when summary is unavailable", async () => {
//         (fetchSummary as jest.Mock).mockResolvedValue({
//             summary: null,
//         });

//         render(await SearchPage());

//         expect(screen.queryByTestId("search-filters")).not.toBeInTheDocument();
//     });
// });

/**
 * Testy sprawdzają:
 * - wywołanie fetchSummary podczas renderowania strony,
 * - przekazanie podsumowania do SearchFilters,
 * - brak SearchFilters, gdy summary jest niedostępne,
 * - przekazanie błędu pobierania do ShowSnackbar,
 * - przekazanie błędu oczyszczania danych do ShowSnackbar,
 * - brak błędu w ShowSnackbar przy prawidłowym pobraniu.
 */

import { render, screen } from "@testing-library/react";

import SearchPage from "./page";

import { fetchSummary } from "@/utils/fetchSummary";

import type { RecipeFilter } from "@/types";
import type { ApiErrorPayload } from "@/models/apiResponse";

jest.mock("@/utils/fetchSummary", () => ({
    fetchSummary: jest.fn(),
}));

jest.mock("./SearchFilters", () => ({
    __esModule: true,
    default: ({ options }: { options: RecipeFilter }) => (
        <div data-testid="search-filters">
            SearchFilters
            <span data-testid="search-filters-options">{JSON.stringify(options)}</span>
        </div>
    ),
}));

jest.mock("@/components/ShowSnackBar", () => ({
    __esModule: true,
    default: ({ error }: { error: ApiErrorPayload | null }) => <div data-testid="show-snackbar">{JSON.stringify(error)}</div>,
}));

describe("SearchPage", () => {
    const summary: RecipeFilter = {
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
        jest.clearAllMocks();
    });

    it("calls fetchSummary when rendering the page", async () => {
        (fetchSummary as jest.Mock).mockResolvedValue({
            summary,
            error: null,
        });

        await SearchPage();

        expect(fetchSummary).toHaveBeenCalledTimes(1);
    });

    it("passes the fetched summary to SearchFilters", async () => {
        (fetchSummary as jest.Mock).mockResolvedValue({
            summary,
            error: null,
        });

        render(await SearchPage());

        expect(screen.getByTestId("search-filters-options")).toHaveTextContent(JSON.stringify(summary));
    });

    it("does not render SearchFilters when summary is unavailable", async () => {
        (fetchSummary as jest.Mock).mockResolvedValue({
            summary: null,
            error: null,
        });

        render(await SearchPage());

        expect(screen.queryByTestId("search-filters")).not.toBeInTheDocument();
    });

    it("passes fetching error to ShowSnackbar", async () => {
        const error: ApiErrorPayload = {
            code: "RECIPES_SUMMARY_FETCH_FAILED",
            message: "Nie udało się pobrać podsumowania przepisów",
        };

        (fetchSummary as jest.Mock).mockResolvedValue({
            summary,
            error,
        });

        render(await SearchPage());

        expect(screen.getByTestId("show-snackbar")).toHaveTextContent(JSON.stringify(error));
    });

    it("passes sanitization error to ShowSnackbar", async () => {
        const error: ApiErrorPayload = {
            code: "RECIPES_SUMMARY_SANITIZED",
            message: "Niektóre dane zawierały błędy i zostały oczyszczone.",
        };

        (fetchSummary as jest.Mock).mockResolvedValue({
            summary,
            error,
        });

        render(await SearchPage());

        expect(screen.getByTestId("show-snackbar")).toHaveTextContent(JSON.stringify(error));
    });

    it("passes null to ShowSnackbar when there is no error", async () => {
        (fetchSummary as jest.Mock).mockResolvedValue({
            summary,
            error: null,
        });

        render(await SearchPage());

        expect(screen.getByTestId("show-snackbar")).toHaveTextContent("null");
    });
});
