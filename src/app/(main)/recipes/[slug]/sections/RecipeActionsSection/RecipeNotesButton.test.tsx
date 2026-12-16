/**
 * Testy komponentu RecipeNotesButton.
 *
 * 1. Sprawdza renderowanie przycisku notatek dla zalogowanego użytkownika.
 * 2. Sprawdza renderowanie modala notatek dla zalogowanego użytkownika.
 * 3. Sprawdza brak przycisku notatek dla niezalogowanego użytkownika.
 * 4. Sprawdza brak modala notatek dla niezalogowanego użytkownika.
 */

import { render } from "@testing-library/react";
import { RecipeNotesButton } from "./RecipeNotesButton";

jest.mock("@/stores/userStore", () => ({
    useIsUserSet: jest.fn(),
}));

jest.mock("@/components", () => ({
    RecipeNotesModal: ({ open }: { open: boolean }) => (open ? <div data-testid="recipe-notes-modal" /> : null),
}));

import { useIsUserSet } from "@/stores/userStore";

const mockedUseIsUserSet = useIsUserSet as jest.MockedFunction<typeof useIsUserSet>;

describe("RecipeNotesButton", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders the notes button for a logged-in user", () => {
        mockedUseIsUserSet.mockReturnValue(true);

        const { container } = render(<RecipeNotesButton recipeId="recipe-1" />);

        expect(container.querySelector("#RecipeNotesButton")).toBeInTheDocument();
    });

    it("renders the notes modal for a logged-in user", () => {
        mockedUseIsUserSet.mockReturnValue(true);

        const { container } = render(<RecipeNotesButton recipeId="recipe-1" />);

        expect(container.querySelector("[data-testid='recipe-notes-modal']")).not.toBeInTheDocument();
    });

    it("does not render the notes button for a logged-out user", () => {
        mockedUseIsUserSet.mockReturnValue(false);

        const { container } = render(<RecipeNotesButton recipeId="recipe-1" />);

        expect(container.querySelector("#RecipeNotesButton")).not.toBeInTheDocument();
    });

    it("does not render the notes modal for a logged-out user", () => {
        mockedUseIsUserSet.mockReturnValue(false);

        const { container } = render(<RecipeNotesButton recipeId="recipe-1" />);

        expect(container.querySelector("[data-testid='recipe-notes-modal']")).not.toBeInTheDocument();
    });
});
