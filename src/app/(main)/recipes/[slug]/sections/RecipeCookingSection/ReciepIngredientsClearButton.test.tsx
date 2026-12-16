/*
================================================================================
TESTY KOMPONENTU RecipeIngredientsClearButton
================================================================================

1. Przycisk jest nieaktywny, gdy żaden składnik przepisu nie jest zaznaczony.

2. Przycisk jest aktywny, gdy przynajmniej jeden składnik przepisu jest zaznaczony.

3. Kliknięcie przycisku odznacza składniki wskazanego przepisu, nie zmieniając
   zaznaczeń składników pozostałych przepisów.

================================================================================
*/

import { fireEvent, render, screen } from "@testing-library/react";
import { useIngredientChecksStore } from "@/stores";
import { RecipeIngredientsClearButton } from "./RecipeIngredientsClearButton";

describe("RecipeIngredientsClearButton", () => {
    beforeEach(() => {
        useIngredientChecksStore.setState({
            checks: {},
        });
    });

    it("renders a disabled button when no ingredient of the recipe is checked", () => {
        useIngredientChecksStore.setState({
            checks: {
                "recipe-1-ingredient-1": false,
                "recipe-2-ingredient-1": true,
            },
        });

        render(<RecipeIngredientsClearButton recipeId="recipe-1" />);

        expect(screen.getByRole("button", { name: "Odznacz wszystkie" })).toBeDisabled();
    });

    it("renders an enabled button when at least one ingredient of the recipe is checked", () => {
        useIngredientChecksStore.setState({
            checks: {
                "recipe-1-ingredient-1": true,
                "recipe-1-ingredient-2": false,
            },
        });

        render(<RecipeIngredientsClearButton recipeId="recipe-1" />);

        expect(screen.getByRole("button", { name: "Odznacz wszystkie" })).toBeEnabled();
    });

    it("clears checked ingredients only for the specified recipe after clicking the button", () => {
        useIngredientChecksStore.setState({
            checks: {
                "recipe-1-ingredient-1": true,
                "recipe-1-ingredient-2": true,
                "recipe-2-ingredient-1": true,
            },
        });

        render(<RecipeIngredientsClearButton recipeId="recipe-1" />);

        fireEvent.click(screen.getByRole("button", { name: "Odznacz wszystkie" }));

        expect(useIngredientChecksStore.getState().checks).toEqual({
            "recipe-2-ingredient-1": true,
        });
    });
});
