/*
================================================================================
TESTY KOMPONENTU RecipeShareMenu
================================================================================

1. Sprawdza renderowanie menu, gdy anchorEl jest ustawiony.
2. Sprawdza brak menu, gdy anchorEl jest null.
3. Sprawdza otwieranie okna udostępniania na Facebooku.
4. Sprawdza otwieranie okna udostępniania na X.
5. Sprawdza otwieranie okna udostępniania na WhatsApp.
6. Sprawdza otwieranie okna udostępniania na Telegramie.
7. Sprawdza kopiowanie adresu URL do schowka.
8. Sprawdza wyświetlenie powiadomienia po skopiowaniu linku.
9. Sprawdza wywołanie onClose po skopiowaniu linku.
10. Sprawdza wywołanie onClose po wybraniu serwisu udostępniania.
11. Sprawdza wywołanie onClose po zamknięciu menu.

================================================================================
*/

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecipeShareMenu } from "./RecipeShareMenu";

const mockEnqueueSnackbar = jest.fn();

jest.mock("notistack", () => ({
    useSnackbar: () => ({
        enqueueSnackbar: mockEnqueueSnackbar,
    }),
}));

describe("RecipeShareMenu", () => {
    const url = "https://example.com/recipes/test";
    const title = "Testowy przepis";

    let anchorEl: HTMLButtonElement;
    let onClose: jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();

        anchorEl = document.createElement("button");
        document.body.appendChild(anchorEl);

        onClose = jest.fn();

        Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: {
                writeText: jest.fn().mockResolvedValue(undefined),
            },
        });

        window.open = jest.fn();
    });

    afterEach(() => {
        anchorEl.remove();
    });

    it("renders the menu when anchorEl is provided", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        expect(screen.getByText("Facebook")).toBeInTheDocument();
    });

    it("does not render the menu when anchorEl is null", () => {
        render(<RecipeShareMenu anchorEl={null} url={url} title={title} onClose={onClose} />);

        expect(screen.queryByText("Facebook")).not.toBeInTheDocument();
    });

    it("opens the Facebook sharing window", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Facebook"));

        expect(window.open).toHaveBeenCalledWith(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=700,height=700");
    });

    it("opens the X sharing window", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("X (Twitter)"));

        expect(window.open).toHaveBeenCalledWith(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, "_blank", "noopener,noreferrer,width=700,height=700");
    });

    it("opens the WhatsApp sharing window", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("WhatsApp"));

        expect(window.open).toHaveBeenCalledWith(`https://wa.me/?text=${encodeURIComponent(title)}%20${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=700,height=700");
    });

    it("opens the Telegram sharing window", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Telegram"));

        expect(window.open).toHaveBeenCalledWith(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, "_blank", "noopener,noreferrer,width=700,height=700");
    });

    it("copies the URL to the clipboard", async () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Kopiuj link"));

        await waitFor(() => {
            expect(navigator.clipboard.writeText).toHaveBeenCalledWith(url);
        });
    });

    it("displays a success notification after copying the link", async () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Kopiuj link"));

        await waitFor(() => {
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith("Link skopiowany do schowka", {
                variant: "success",
            });
        });
    });

    it("calls onClose after copying the link", async () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Kopiuj link"));

        await waitFor(() => {
            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    it("calls onClose after selecting a sharing service", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.click(screen.getByText("Facebook"));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when the menu is closed", () => {
        render(<RecipeShareMenu anchorEl={anchorEl} url={url} title={title} onClose={onClose} />);

        fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

        expect(onClose).toHaveBeenCalled();
    });
});
