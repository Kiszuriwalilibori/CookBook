/*
================================================================================
TESTY KOMPONENTU RecipeCopyButton
================================================================================

1. Renderowanie
   - Renderowanie przycisku kopiowania przepisu.

2. Kopiowanie przepisu
   - Pobranie prywatnych notatek dla zalogowanego użytkownika.
3. Kopiowanie przepisu
   - Umieszczenie tytułu przepisu w skopiowanym tekście.
4. Kopiowanie przepisu
   - Umieszczenie składników w skopiowanym tekście.
5. Kopiowanie przepisu
   - Umieszczenie składników opcjonalnych w skopiowanym tekście.
6. Kopiowanie przepisu
   - Umieszczenie kroków przygotowania w skopiowanym tekście.
7. Kopiowanie przepisu
   - Umieszczenie prywatnych notatek w skopiowanym tekście.
8. Kopiowanie przepisu
   - Dodanie adresu źródła dla administratora.
9. Kopiowanie przepisu
   - Pominięcie pobierania notatek dla niezalogowanego użytkownika.

10. Obsługa błędów
    - Wyświetlenie komunikatu o błędzie przy nieudanym kopiowaniu.

================================================================================
*/

import { fireEvent, render, waitFor } from "@testing-library/react";
import { Recipe, Status } from "@/types";
import { RecipeCopyButton } from "./RecipeCopyButton";

jest.mock("@/stores/useAdminStore", () => ({
    useIsAdminLogged: jest.fn(),
}));

jest.mock("@/stores/userStore", () => ({
    useIsUserSet: jest.fn(),
}));

import { useIsAdminLogged } from "@/stores/useAdminStore";
import { useIsUserSet } from "@/stores/userStore";

const mockedUseIsAdminLogged = jest.mocked(useIsAdminLogged);
const mockedUseIsUserSet = jest.mocked(useIsUserSet);

const recipe: Recipe = {
    _id: "recipe-1",
    _createdAt: "2026-01-01T00:00:00Z",
    _updatedAt: "2026-01-01T00:00:00Z",
    status: Status.Good,
    title: "Testowy przepis",
    slug: {
        current: "testowy-przepis",
    },
    ingredients: [
        {
            name: "Mąka",
            quantity: 200,
            unit: "g",
            _key: "ingredient-1",
        },
    ],
    optionalIngredients: [
        {
            name: "Cukier",
            quantity: 50,
            unit: "g",
            _key: "optional-ingredient-1",
        },
    ],
    preparationSteps: [
        {
            content: [
                {
                    _key: "block-1",
                    _type: "block",
                    style: "normal",
                    children: [
                        {
                            _key: "span-1",
                            _type: "span",
                            marks: [],
                            text: "Wymieszaj składniki.",
                        },
                    ],
                },
            ],
            notes: "Dokładnie wymieszaj.",
        },
    ],
};

describe("RecipeCopyButton", () => {
    const writeText = jest.fn();
    const alertMock = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();

        mockedUseIsAdminLogged.mockReturnValue(false);
        mockedUseIsUserSet.mockReturnValue(false);

        Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: { writeText },
        });

        jest.spyOn(window, "alert").mockImplementation(alertMock);
        writeText.mockResolvedValue(undefined);

        global.fetch = jest.fn();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("renders the copy button", () => {
        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        expect(container.querySelector("#RecipeCopyButton")).toBeInTheDocument();
    });

    it("loads private notes for a logged-in user", async () => {
        mockedUseIsUserSet.mockReturnValue(true);

        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: true,
                data: {
                    notes: "Moje prywatne notatki",
                },
            }),
        });

        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith("/api/recipe-notes?recipeId=recipe-1");
        });
    });

    it("copies the recipe title", async () => {
        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Testowy przepis"));
        });
    });

    it("copies the ingredients", async () => {
        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("- 200 g Mąka"));
        });
    });

    it("copies optional ingredients", async () => {
        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("- 50 g Cukier"));
        });
    });

    it("copies preparation steps and their notes", async () => {
        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("1. Wymieszaj składniki. (Dokładnie wymieszaj.)"));
        });
    });

    it("copies private notes when available", async () => {
        mockedUseIsUserSet.mockReturnValue(true);

        (global.fetch as jest.Mock).mockResolvedValue({
            json: async () => ({
                ok: true,
                data: {
                    notes: "Moje prywatne notatki",
                },
            }),
        });

        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Moje prywatne notatki"));
        });
    });

    it("adds the recipe source for an administrator", async () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith(expect.stringContaining("/recipes/testowy-przepis"));
        });
    });

    it("does not load private notes for a logged-out user", async () => {
        mockedUseIsUserSet.mockReturnValue(false);

        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(global.fetch).not.toHaveBeenCalled();
        });
    });

    it("displays an alert when copying fails", async () => {
        writeText.mockRejectedValue(new Error("Clipboard error"));
        jest.spyOn(console, "error").mockImplementation(() => {});

        const { container } = render(<RecipeCopyButton recipe={recipe} />);

        fireEvent.click(container.querySelector("#RecipeCopyButton")!);

        await waitFor(() => {
            expect(alertMock).toHaveBeenCalledWith("Nie udało się skopiować. Spróbuj ponownie.");
        });
    });
});
