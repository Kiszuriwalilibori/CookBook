/*
================================================================================
TESTY KOMPONENTU RecipeIngredientItem
================================================================================

1. Wyświetla nazwę składnika.

2. Wyświetla ilość i jednostkę składnika.

3. Wyświetla składnik bez ilości, gdy ilość wynosi zero.

4. Wyświetla jednostkę „szczypta” bez ilości.

5. Wyświetla jednostkę „odrobina” bez ilości.

6. Checkbox jest zaznaczony, gdy składnik znajduje się w store jako zaznaczony.

7. Checkbox jest niezaznaczony, gdy składnik nie znajduje się w store.

8. Kliknięcie checkboxa zmienia stan zaznaczenia składnika w store.

================================================================================
*/

import { fireEvent, render, screen } from "@testing-library/react";
import { useIngredientChecksStore } from "@/stores";
import { RecipeIngredient } from "@/types";
import { RecipeIngredientItem } from "./RecipeIngredientsItem";

const ingredient: RecipeIngredient = {
    _key: "ingredient-1",
    name: "Mąka",
    quantity: 200,
    unit: "g",
};

describe("RecipeIngredientItem", () => {
    beforeEach(() => {
        useIngredientChecksStore.setState({
            checks: {},
        });
    });

    it("renders the ingredient name", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={ingredient} />);

        expect(screen.getByText("Mąka")).toBeInTheDocument();
    });

    it("renders the ingredient quantity and unit", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={ingredient} />);

        expect(screen.getByText("200 g")).toBeInTheDocument();
    });

    it("renders no quantity when ingredient quantity is zero", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={{ ...ingredient, quantity: 0 }} />);

        expect(screen.queryByText("0 g")).not.toBeInTheDocument();
    });

    it("renders the unit szczypta without quantity", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={{ ...ingredient, quantity: 0, unit: "szczypta" }} />);

        expect(screen.getByText("szczypta")).toBeInTheDocument();
    });

    it("renders the unit odrobina without quantity", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={{ ...ingredient, quantity: 0, unit: "odrobina" }} />);

        expect(screen.getByText("odrobina")).toBeInTheDocument();
    });

    it("renders a checked checkbox when the ingredient is checked in the store", () => {
        useIngredientChecksStore.setState({
            checks: {
                "recipe-1-ingredient-1": true,
            },
        });

        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={ingredient} />);

        expect(
            screen.getByRole("checkbox", {
                name: "Dostępny składnik: Mąka",
            })
        ).toBeChecked();
    });

    it("renders an unchecked checkbox when the ingredient is not checked in the store", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={ingredient} />);

        expect(
            screen.getByRole("checkbox", {
                name: "Dostępny składnik: Mąka",
            })
        ).not.toBeChecked();
    });

    it("toggles the ingredient checked state after clicking the checkbox", () => {
        render(<RecipeIngredientItem recipeId="recipe-1" ingredient={ingredient} />);

        fireEvent.click(
            screen.getByRole("checkbox", {
                name: "Dostępny składnik: Mąka",
            })
        );

        expect(useIngredientChecksStore.getState().checks["recipe-1-ingredient-1"]).toBe(true);
    });
});
