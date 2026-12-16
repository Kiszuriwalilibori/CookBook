/*
================================================================================
TESTY KOMPONENTU RecipeKeepAwakeButton
================================================================================

1. Sprawdza renderowanie przycisku.
2. Sprawdza początkowy stan przycisku jako nieaktywny.
3. Sprawdza aktywowanie blokady wygaszania ekranu.
4. Sprawdza wywołanie Wake Lock API z trybem screen.
5. Sprawdza wyłączanie blokady wygaszania ekranu.
6. Sprawdza zwalnianie blokady Wake Lock.
7. Sprawdza zachowanie komponentu, gdy Wake Lock API nie jest obsługiwane.
8. Sprawdza zwalnianie blokady podczas odmontowania komponentu.

================================================================================
*/

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecipeKeepAwakeButton } from "./RecipeKeepAwakeButton";

describe("RecipeKeepAwakeButton", () => {
    let requestMock: jest.Mock;
    let releaseMock: jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();

        releaseMock = jest.fn().mockResolvedValue(undefined);

        requestMock = jest.fn().mockResolvedValue({
            released: Promise.resolve(),
            release: releaseMock,
        });

        Object.defineProperty(navigator, "wakeLock", {
            configurable: true,
            value: {
                request: requestMock,
            },
        });
    });

    afterEach(() => {
        Object.defineProperty(navigator, "wakeLock", {
            configurable: true,
            value: undefined,
        });
    });

    it("renders the button", () => {
        render(<RecipeKeepAwakeButton />);

        expect(document.getElementById("RecipeKeepAwakeButton")).toBeInTheDocument();
    });

    it("initially renders the button as inactive", () => {
        render(<RecipeKeepAwakeButton />);

        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
    });

    it("activates screen wake lock after clicking the button", async () => {
        render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
        });
    });

    it("requests screen wake lock using screen mode", async () => {
        render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(requestMock).toHaveBeenCalledWith("screen");
        });
    });

    it("deactivates screen wake lock after clicking the active button", async () => {
        render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
        });

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
        });
    });

    it("releases wake lock when deactivating it", async () => {
        render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
        });

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(releaseMock).toHaveBeenCalledTimes(1);
        });
    });

    it("does not activate when Wake Lock API is unavailable", async () => {
        Object.defineProperty(navigator, "wakeLock", {
            configurable: true,
            value: undefined,
        });

        render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
        });
    });

    it("releases wake lock when the component is unmounted", async () => {
        const { unmount } = render(<RecipeKeepAwakeButton />);

        fireEvent.click(screen.getByRole("button"));

        await waitFor(() => {
            expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
        });

        unmount();

        await waitFor(() => {
            expect(releaseMock).toHaveBeenCalledTimes(1);
        });
    });
});
