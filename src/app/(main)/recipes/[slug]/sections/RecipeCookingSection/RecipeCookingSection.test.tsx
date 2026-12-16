/*
================================================================================
TESTY KOMPONENTU RecipeCookingSection
================================================================================

1. Renderowanie podkomponentów
   - Renderowanie sekcji składników.
2. Renderowanie podkomponentów
   - Renderowanie sekcji przygotowania.
3. Renderowanie podkomponentów
   - Renderowanie przycisku odznaczania składników.
4. Renderowanie podkomponentów
   - Renderowanie notatek dotyczących składników.
5. Renderowanie podkomponentów
   - Renderowanie kroków przygotowania.
6. Renderowanie podkomponentów
   - Renderowanie wartości odżywczych.

7. Przekazywanie danych
   - Przekazanie przepisu do sekcji składników.
8. Przekazywanie danych
   - Przekazanie identyfikatora sekcji składników.
9. Przekazywanie danych
   - Przekazanie tytułu sekcji składników.
10. Przekazywanie danych
    - Przekazanie składników do sekcji składników.
11. Przekazywanie danych
    - Przekazanie identyfikatora sekcji składników opcjonalnych.
12. Przekazywanie danych
    - Przekazanie tytułu sekcji składników opcjonalnych.
13. Przekazywanie danych
    - Przekazanie składników opcjonalnych do sekcji składników.
14. Przekazywanie danych
    - Przekazanie identyfikatora przepisu do przycisku odznaczania.
15. Przekazywanie danych
    - Przekazanie przepisu do notatek składników.
16. Przekazywanie danych
    - Przekazanie przepisu do kroków przygotowania.
17. Przekazywanie danych
    - Przekazanie wartości odżywczych do komponentu RecipeNutrition.

================================================================================
*/

import { render, screen } from "@testing-library/react";

import type { Recipe } from "@/types";

import { RecipeCookingSection } from "./RecipeCookingSection";
import { RecipeIngredientsGeneric } from "./RecipeIngredientsGeneric";
import { RecipeIngredientsClearButton } from "./RecipeIngredientsClearButton";
import { RecipeIngredientsNotes } from "./RecipeIngredientsNotes";
import { RecipePreparationSteps } from "./RecipePreparationSteps";
import { RecipeNutrition } from "./RecipeNutrition";

jest.mock("./RecipeIngredientsGeneric", () => ({
    RecipeIngredientsGeneric: jest.fn(({ id }: { id: string }) => <div data-testid={`ingredients-${id}`} />),
}));

jest.mock("./RecipeIngredientsClearButton", () => ({
    RecipeIngredientsClearButton: jest.fn(() => <div data-testid="ingredients-clear-button" />),
}));

jest.mock("./RecipeIngredientsNotes", () => ({
    RecipeIngredientsNotes: jest.fn(() => <div data-testid="ingredients-notes" />),
}));

jest.mock("./RecipePreparationSteps", () => ({
    RecipePreparationSteps: jest.fn(() => <div data-testid="preparation-steps" />),
}));

jest.mock("./RecipeNutrition", () => ({
    RecipeNutrition: jest.fn(() => <div data-testid="recipe-nutrition" />),
}));

const ingredients = [
    { name: "Mąka", quantity: 200, unit: "g" },
    { name: "Cukier", quantity: 100, unit: "g" },
] as Recipe["ingredients"];

const optionalIngredients = [{ name: "Cynamon", quantity: 1, unit: "łyżeczka" }] as Recipe["optionalIngredients"];

const nutrition = {
    per100g: {
        calories: 250,
        protein: 10,
    },
};

const recipe = {
    _id: "recipe-1",
    ingredients,
    optionalIngredients,
    ingredientsNotes: "Notatki do składników",
    preparationSteps: [],
    nutrition,
} as unknown as Recipe;

const renderSection = () => render(<RecipeCookingSection recipe={recipe} />);

describe("RecipeCookingSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders the ingredients section", () => {
        renderSection();

        expect(screen.getByTestId("ingredients-RecipeIngredients")).toBeInTheDocument();
    });

    it("renders the optional ingredients section", () => {
        renderSection();

        expect(screen.getByTestId("ingredients-RecipeOptionalIngredients")).toBeInTheDocument();
    });

    it("renders the clear ingredients button", () => {
        renderSection();

        expect(screen.getByTestId("ingredients-clear-button")).toBeInTheDocument();
    });

    it("renders the ingredients notes", () => {
        renderSection();

        expect(screen.getByTestId("ingredients-notes")).toBeInTheDocument();
    });

    it("renders the preparation steps", () => {
        renderSection();

        expect(screen.getByTestId("preparation-steps")).toBeInTheDocument();
    });

    it("renders the nutrition component", () => {
        renderSection();

        expect(screen.getByTestId("recipe-nutrition")).toBeInTheDocument();
    });

    it("passes the recipe to the ingredients section", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes the ingredients section ID", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[0][0].id).toBe("RecipeIngredients");
    });

    it("passes the ingredients section title", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[0][0].title).toBe("Składniki");
    });

    it("passes ingredients to the ingredients section", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[0][0].ingredients).toBe(ingredients);
    });

    it("passes the optional ingredients section ID", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[1][0].id).toBe("RecipeOptionalIngredients");
    });

    it("passes the optional ingredients section title", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[1][0].title).toBe("Składniki opcjonalne");
    });

    it("passes optional ingredients to the ingredients section", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsGeneric).mock.calls[1][0].ingredients).toBe(optionalIngredients);
    });

    it("passes the recipe ID to the clear ingredients button", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsClearButton).mock.calls[0][0].recipeId).toBe("recipe-1");
    });

    it("passes the recipe to ingredients notes", () => {
        renderSection();

        expect(jest.mocked(RecipeIngredientsNotes).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes the recipe to preparation steps", () => {
        renderSection();

        expect(jest.mocked(RecipePreparationSteps).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes nutrition data to RecipeNutrition", () => {
        renderSection();

        expect(jest.mocked(RecipeNutrition).mock.calls[0][0].nutrition).toBe(nutrition);
    });
});
