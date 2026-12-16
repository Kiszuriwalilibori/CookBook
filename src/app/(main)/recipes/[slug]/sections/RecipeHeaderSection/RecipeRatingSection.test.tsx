/*
================================================================================
TESTY KOMPONENTU RecipeRatingSection
================================================================================

1. Inicjalizacja danych
   - Przekazanie recipeId do RecipeRatingWidget.
   - Przekazanie początkowej średniej oceny.
   - Przekazanie początkowej liczby ocen.

2. Aktualizacja ocen
   - Wywołanie fetch po aktualizacji oceny.
   - Aktualizacja średniej i liczby ocen po poprawnej odpowiedzi API.
   - Brak aktualizacji przy błędnej odpowiedzi API.

3. Obsługa błędów
   - Zalogowanie błędu zwróconego przez API.

================================================================================
*/

import { render, waitFor, act } from "@testing-library/react";
import { RecipeRatingSection } from "./RecipeRatingSection";
import RecipeRatingWidget from "./RecipeRatingWidget/RecipeRatingWidget";

jest.mock("./RecipeRatingWidget/RecipeRatingWidget", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-rating-widget" />),
}));

const mockedWidget = jest.mocked(RecipeRatingWidget);

describe("RecipeRatingSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    it("passes recipeId to RecipeRatingWidget", () => {
        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        expect(mockedWidget.mock.calls[0][0].recipeId).toBe("recipe-123");
    });

    it("passes initial average rating to RecipeRatingWidget", () => {
        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        expect(mockedWidget.mock.calls[0][0].averageRating).toBe(4.5);
    });

    it("passes initial total ratings to RecipeRatingWidget", () => {
        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        expect(mockedWidget.mock.calls[0][0].totalRatings).toBe(10);
    });

    it("fetches ratings when onRatingUpdated is called", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: true,
                data: { average: 4.8, count: 15 },
            }),
        });

        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        const onRatingUpdated = mockedWidget.mock.calls[0][0].onRatingUpdated;
        await act(async () => {
            await onRatingUpdated?.();
        });

        expect(global.fetch).toHaveBeenCalledWith("/api/recipe-ratings?recipeId=recipe-123");
    });

    it("updates average rating after successful response", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: true,
                data: { average: 4.8, count: 15 },
            }),
        });

        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        const onRatingUpdated = mockedWidget.mock.calls[0][0].onRatingUpdated;
        await act(async () => {
            await onRatingUpdated?.();
        });

        await waitFor(() => {
            expect(mockedWidget.mock.calls.at(-1)?.[0].averageRating).toBe(4.8);
        });
    });

    it("updates total ratings after successful response", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: true,
                data: { average: 4.8, count: 15 },
            }),
        });

        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        const onRatingUpdated = mockedWidget.mock.calls[0][0].onRatingUpdated;
        await act(async () => {
            await onRatingUpdated?.();
        });

        await waitFor(() => {
            expect(mockedWidget.mock.calls.at(-1)?.[0].totalRatings).toBe(15);
        });
    });

    it("does not update ratings after unsuccessful response", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: false,
                error: "Request failed",
            }),
        });

        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        const onRatingUpdated = mockedWidget.mock.calls[0][0].onRatingUpdated;
        await act(async () => {
            await onRatingUpdated?.();
        });

        expect(mockedWidget.mock.calls.at(-1)?.[0].averageRating).toBe(4.5);

        consoleError.mockRestore();
    });

    it("logs API error when response is unsuccessful", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: false,
                error: "Request failed",
            }),
        });

        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

        render(<RecipeRatingSection recipeId="recipe-123" averageRating={4.5} totalRatings={10} />);

        const onRatingUpdated = mockedWidget.mock.calls[0][0].onRatingUpdated;
        await act(async () => {
            await onRatingUpdated?.();
        });

        expect(consoleError).toHaveBeenCalledWith("Request failed");

        consoleError.mockRestore();
    });
});
