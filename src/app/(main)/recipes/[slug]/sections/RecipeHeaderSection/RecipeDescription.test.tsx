/*
================================================================================
TESTY KOMPONENTU RecipeDescription
================================================================================

1. Kontener opisu przepisu
   - Jest renderowany również wtedy, gdy opis nie istnieje.

2. Tytuł opisu
   - Jest renderowany, gdy został przekazany.
   - Nie jest renderowany, gdy nie został przekazany.

3. Notatki opisu
   - Są renderowane, gdy zostały przekazane.
   - Nie są renderowane, gdy nie zostały przekazane.

4. Treść Portable Text
   - Jest renderowana, gdy została przekazana.
   - Nie jest renderowana, gdy nie została przekazana.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { RecipeDescription } from "./RecipeDescription";
import { Recipe } from "@/types";

const baseRecipe = {
    _id: "recipe-1",
    _createdAt: "",
    _updatedAt: "",
    title: "Test recipe",
    status: "Good",
} as Recipe;

describe("RecipeDescription", () => {
    it("renders the description container when description is missing", () => {
        render(<RecipeDescription recipe={baseRecipe} />);

        expect(document.getElementById("RecipeDescription")).toBeInTheDocument();
    });

    it("renders the description title when provided", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: { title: "Description title" },
                }}
            />
        );

        expect(screen.getByTestId("recipe-description-title")).toBeInTheDocument();
    });

    it("does not render the description title when missing", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: {},
                }}
            />
        );

        expect(screen.queryByTestId("recipe-description-title")).not.toBeInTheDocument();
    });

    it("renders the description notes when provided", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: { notes: "Description notes" },
                }}
            />
        );

        expect(screen.getByTestId("recipe-description-notes")).toBeInTheDocument();
    });

    it("does not render the description notes when missing", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: {},
                }}
            />
        );

        expect(screen.queryByTestId("recipe-description-notes")).not.toBeInTheDocument();
    });

    it("renders Portable Text content when provided", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: {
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
                                        text: "Description content",
                                    },
                                ],
                            },
                        ],
                    },
                }}
            />
        );

        expect(screen.getByTestId("recipe-description-content")).toBeInTheDocument();
    });

    it("does not render Portable Text content when missing", () => {
        render(
            <RecipeDescription
                recipe={{
                    ...baseRecipe,
                    description: {},
                }}
            />
        );

        expect(screen.queryByTestId("recipe-description-content")).not.toBeInTheDocument();
    });
});
