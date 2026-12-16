/*
================================================================================
TESTY KOMPONENTU RecipeActionsSection
================================================================================

1. Renderowanie przycisków akcji
   - Renderowanie przycisku kopiowania przepisu.
2. Renderowanie przycisków akcji
   - Renderowanie przycisku drukowania przepisu.
3. Renderowanie przycisków akcji
   - Renderowanie przycisku eksportu do PDF.
4. Renderowanie przycisków akcji
   - Renderowanie przycisku zapobiegania wygaszaniu ekranu.
5. Renderowanie przycisków akcji
   - Renderowanie przycisku udostępniania przepisu.
6. Renderowanie przycisków akcji
   - Renderowanie przycisku notatek.
7. Renderowanie przycisków akcji
   - Renderowanie przycisku komentarzy.

8. Przekazywanie danych
   - Przekazanie obiektu przepisu do przycisku kopiowania.
9. Przekazywanie danych
   - Przekazanie obiektu przepisu do przycisku PDF.
10. Przekazywanie danych
    - Przekazanie adresu slug do przycisku PDF.
11. Przekazywanie danych
    - Przekazanie tytułu przepisu do przycisku udostępniania.
12. Przekazywanie danych
    - Przekazanie identyfikatora przepisu do przycisku notatek.
13. Przekazywanie danych
    - Przekazanie początkowych notatek do przycisku notatek.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { Recipe } from "@/types";

import { RecipeActionsSection } from "./RecipeActionsSection";
import { RecipeCopyButton } from "./RecipeCopyButton";
import RecipeNotesButton from "./RecipeNotesButton";
import { RecipePdfButton } from "./RecipePdfButton";
import { RecipeShareButton } from "./RecipeShareButton";

jest.mock("./RecipeCopyButton", () => ({
    RecipeCopyButton: jest.fn(() => <div data-testid="recipe-copy-button" />),
}));

jest.mock("./RecipeCommentsButton", () => ({
    RecipeCommentsButton: jest.fn(() => <div data-testid="recipe-comments-button" />),
}));

jest.mock("./RecipeKeepAwakeButton", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-keep-awake-button" />),
}));

jest.mock("./RecipeNotesButton", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-notes-button" />),
}));

jest.mock("./RecipePdfButton", () => ({
    RecipePdfButton: jest.fn(() => <div data-testid="recipe-pdf-button" />),
}));

jest.mock("./RecipePrintButton", () => ({
    RecipePrintButton: jest.fn(() => <div data-testid="recipe-print-button" />),
}));

jest.mock("./RecipeShareButton", () => ({
    RecipeShareButton: jest.fn(() => <div data-testid="recipe-share-button" />),
}));

const mockedRecipe = {
    _id: "recipe-1",
    title: "Testowy przepis",
    slug: {
        current: "testowy-przepis",
    },
} as Recipe;

const initialRecipeNotes = "Moje początkowe notatki";

const renderSection = () => render(<RecipeActionsSection recipe={mockedRecipe} slug="testowy-przepis" initialRecipeNotes={initialRecipeNotes} />);

describe("RecipeActionsSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders the copy button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-copy-button")).toBeInTheDocument();
    });

    it("renders the print button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-print-button")).toBeInTheDocument();
    });

    it("renders the PDF button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-pdf-button")).toBeInTheDocument();
    });

    it("renders the keep awake button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-keep-awake-button")).toBeInTheDocument();
    });

    it("renders the share button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-share-button")).toBeInTheDocument();
    });

    it("renders the notes button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-notes-button")).toBeInTheDocument();
    });

    it("renders the comments button", () => {
        renderSection();

        expect(screen.getByTestId("recipe-comments-button")).toBeInTheDocument();
    });

    it("passes the recipe to the copy button", () => {
        renderSection();

        expect(jest.mocked(RecipeCopyButton).mock.calls[0][0].recipe).toBe(mockedRecipe);
    });

    it("passes the recipe to the PDF button", () => {
        renderSection();

        expect(jest.mocked(RecipePdfButton).mock.calls[0][0].recipe).toBe(mockedRecipe);
    });

    it("passes the slug to the PDF button", () => {
        renderSection();

        expect(jest.mocked(RecipePdfButton).mock.calls[0][0].slug).toBe("testowy-przepis");
    });

    it("passes the recipe title to the share button", () => {
        renderSection();

        expect(jest.mocked(RecipeShareButton).mock.calls[0][0].title).toBe("Testowy przepis");
    });

    it("passes the recipe ID to the notes button", () => {
        renderSection();

        expect(jest.mocked(RecipeNotesButton).mock.calls[0][0].recipeId).toBe("recipe-1");
    });

    it("passes initial notes to the notes button", () => {
        renderSection();

        expect(jest.mocked(RecipeNotesButton).mock.calls[0][0].initialRecipeNotes).toBe(initialRecipeNotes);
    });
});
