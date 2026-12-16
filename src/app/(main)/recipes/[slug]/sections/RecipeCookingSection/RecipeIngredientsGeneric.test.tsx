/*
================================================================================
TESTY KOMPONENTU RecipeIngredientsGeneric
================================================================================

1. Brak danych o składnikach
   - Sprawdzamy, czy komponent niczego nie renderuje, gdy ingredients jest undefined.

2. Pusta lista składników
   - Sprawdzamy, czy komponent niczego nie renderuje, gdy ingredients jest pustą tablicą.

3. Lista składników
   - Sprawdzamy, czy komponent renderuje sekcję składników i jej elementy,
     gdy otrzyma niepustą listę składników.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import type { Recipe } from "@/types";
import { RecipeIngredientsGeneric } from "./RecipeIngredientsGeneric";

jest.mock("./RecipeIngredientsItem", () => ({
    RecipeIngredientItem: () => <li data-testid="recipe-ingredient-item" />,
}));

const recipe = { _id: "recipe-1" } as Recipe;

describe("RecipeIngredientsGeneric", () => {
    it("does not render when ingredients are undefined", () => {
        const { container } = render(<RecipeIngredientsGeneric recipe={recipe} title="Składniki" id="ingredients" ingredients={undefined} />);

        expect(container.firstChild).not.toBeInTheDocument();
    });

    it("does not render when ingredients are empty", () => {
        const { container } = render(<RecipeIngredientsGeneric recipe={recipe} title="Składniki" id="ingredients" ingredients={[]} />);

        expect(container.firstChild).not.toBeInTheDocument();
    });

    it("renders the ingredients section when ingredients are provided", () => {
        render(<RecipeIngredientsGeneric recipe={recipe} title="Składniki" id="ingredients" ingredients={[{ _key: "ingredient-1", name: "Mąka", quantity: 200, unit: "g" }]} />);

        expect(document.getElementById("ingredients")).toBeInTheDocument();
        expect(screen.getByTestId("recipe-ingredient-item")).toBeInTheDocument();
    });
});
