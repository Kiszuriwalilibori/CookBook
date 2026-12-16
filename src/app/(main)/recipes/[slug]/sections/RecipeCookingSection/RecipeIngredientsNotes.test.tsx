/*
================================================================================
TESTY KOMPONENTU RecipeIngredientsNotes
================================================================================

1. Wyświetla komponent notatek, gdy przepis zawiera notatki do składników.

2. Wyświetla treść notatek przekazaną w przepisie.

3. Nie wyświetla komponentu notatek, gdy przepis nie zawiera notatek.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { Recipe } from "@/types";
import { RecipeIngredientsNotes } from "./RecipeIngredientsNotes";

const recipe = {
    _id: "recipe-1",
    ingredientsNotes: "Notatki dotyczące składników",
} as Recipe;

describe("RecipeIngredientsNotes", () => {
    it("renders the notes component when recipe contains ingredient notes", () => {
        render(<RecipeIngredientsNotes recipe={recipe} />);

        expect(screen.getByTestId("recipe-ingredients-notes")).toBeInTheDocument();
    });

    it("renders the ingredient notes content", () => {
        render(<RecipeIngredientsNotes recipe={recipe} />);

        expect(screen.getByTestId("recipe-ingredients-notes")).toHaveTextContent("Notatki dotyczące składników");
    });

    it("does not render the notes component when recipe has no ingredient notes", () => {
        render(<RecipeIngredientsNotes recipe={{ ...recipe, ingredientsNotes: "" }} />);

        expect(screen.queryByTestId("recipe-ingredients-notes")).not.toBeInTheDocument();
    });
});
