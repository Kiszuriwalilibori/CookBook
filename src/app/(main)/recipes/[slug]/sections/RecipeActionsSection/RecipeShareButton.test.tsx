/*
================================================================================
TESTY KOMPONENTU RecipeShareButton
================================================================================

1. Sprawdza renderowanie przycisku udostępniania.
2. Sprawdza wywołanie navigator.share z tytułem przepisu i aktualnym adresem URL.
3. Sprawdza otwarcie menu udostępniania, gdy navigator.share jest niedostępne.
4. Sprawdza otwarcie menu udostępniania, gdy navigator.share odrzuci obietnicę.
5. Sprawdza zamknięcie menu udostępniania.

================================================================================
*/

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecipeShareButton } from "./RecipeShareButton";

jest.mock("./RecipeShareMenu", () => ({
    RecipeShareMenu: ({ anchorEl, onClose }: { anchorEl: HTMLElement | null; onClose: () => void }) =>
        anchorEl ? (
            <div data-testid="recipe-share-menu">
                <button onClick={onClose}>Zamknij</button>
            </div>
        ) : null,
}));

describe("RecipeShareButton", () => {
    const recipeTitle = "Testowy przepis";

    beforeEach(() => {
        jest.clearAllMocks();

        Object.defineProperty(navigator, "share", {
            configurable: true,
            value: undefined,
        });
    });

    it("renders the share button", () => {
        render(<RecipeShareButton title={recipeTitle} />);

        expect(screen.getByRole("button", { name: "Udostępnij przepis" })).toBeInTheDocument();
    });

    it("calls navigator.share with the recipe title and current URL", async () => {
        const shareMock = jest.fn().mockResolvedValue(undefined);

        Object.defineProperty(navigator, "share", {
            configurable: true,
            value: shareMock,
        });

        render(<RecipeShareButton title={recipeTitle} />);

        fireEvent.click(screen.getByRole("button", { name: "Udostępnij przepis" }));

        await waitFor(() => {
            expect(shareMock).toHaveBeenCalledWith({
                title: recipeTitle,
                text: recipeTitle,
                url: window.location.href,
            });
        });
    });

    it("opens the share menu when navigator.share is unavailable", async () => {
        render(<RecipeShareButton title={recipeTitle} />);

        fireEvent.click(screen.getByRole("button", { name: "Udostępnij przepis" }));

        expect(await screen.findByTestId("recipe-share-menu")).toBeInTheDocument();
    });

    it("opens the share menu when native sharing is rejected", async () => {
        const shareMock = jest.fn().mockRejectedValue(new Error("Sharing failed"));

        Object.defineProperty(navigator, "share", {
            configurable: true,
            value: shareMock,
        });

        render(<RecipeShareButton title={recipeTitle} />);

        fireEvent.click(screen.getByRole("button", { name: "Udostępnij przepis" }));

        await waitFor(() => {
            expect(shareMock).toHaveBeenCalled();
        });

        expect(await screen.findByTestId("recipe-share-menu")).toBeInTheDocument();
    });

    it("closes the share menu when its close button is clicked", async () => {
        render(<RecipeShareButton title={recipeTitle} />);

        fireEvent.click(screen.getByRole("button", { name: "Udostępnij przepis" }));

        expect(await screen.findByTestId("recipe-share-menu")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Zamknij" }));

        await waitFor(() => {
            expect(screen.queryByTestId("recipe-share-menu")).not.toBeInTheDocument();
        });
    });
});
