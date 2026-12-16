/*
================================================================================
TESTY KOMPONENTU RecipeNutrition
================================================================================

1. Brak danych żywieniowych
   - Sprawdzamy, czy komponent nie jest renderowany, gdy nutrition jest undefined.

2. Puste dane żywieniowe
   - Sprawdzamy, czy komponent nie jest renderowany, gdy wszystkie wartości
     makro- i mikroskładników są zerowe.

3. Zerowe wartości żywieniowe
   - Sprawdzamy, czy komponent nie jest renderowany, gdy wszystkie wartości
     makro- i mikroskładników wynoszą zero.

4. Dodatnia wartość makroskładnika
   - Sprawdzamy, czy komponent jest renderowany, gdy występuje dodatnia wartość
     makroskładnika.

5. Dodatnia wartość mikroskładnika
   - Sprawdzamy, czy komponent jest renderowany, gdy występuje dodatnia wartość
     mikroskładnika.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { RecipeNutrition } from "./RecipeNutrition";

describe("RecipeNutrition", () => {
    it("does not render when nutrition is undefined", () => {
        render(<RecipeNutrition nutrition={undefined} />);

        expect(screen.queryByTestId("recipe-nutrition")).not.toBeInTheDocument();
    });

    it("does not render when nutrition has no positive values", () => {
        render(
            <RecipeNutrition
                nutrition={{
                    totalWeight: 100,
                    per100g: {
                        calories: 0,
                        protein: 0,
                        fat: 0,
                        carbohydrate: 0,
                    },
                    micronutrients: {},
                }}
            />
        );

        expect(screen.queryByTestId("recipe-nutrition")).not.toBeInTheDocument();
    });

    it("does not render when all nutritional values are zero", () => {
        render(
            <RecipeNutrition
                nutrition={{
                    totalWeight: 100,
                    per100g: {
                        calories: 0,
                        protein: 0,
                        fat: 0,
                        carbohydrate: 0,
                    },
                    micronutrients: {
                        vitaminC: 0,
                    },
                }}
            />
        );

        expect(screen.queryByTestId("recipe-nutrition")).not.toBeInTheDocument();
    });

    it("renders when a positive macronutrient value exists", () => {
        render(
            <RecipeNutrition
                nutrition={{
                    totalWeight: 100,
                    per100g: {
                        calories: 100,
                        protein: 0,
                        fat: 0,
                        carbohydrate: 0,
                    },
                    micronutrients: {},
                }}
            />
        );

        expect(screen.getByTestId("recipe-nutrition")).toBeInTheDocument();
    });

    it("renders when a positive micronutrient value exists", () => {
        render(
            <RecipeNutrition
                nutrition={{
                    totalWeight: 100,
                    per100g: {
                        calories: 0,
                        protein: 0,
                        fat: 0,
                        carbohydrate: 0,
                    },
                    micronutrients: {
                        vitaminC: 10,
                    },
                }}
            />
        );

        expect(screen.getByTestId("recipe-nutrition")).toBeInTheDocument();
    });
});
