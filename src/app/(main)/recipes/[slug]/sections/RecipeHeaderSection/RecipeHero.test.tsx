/*
================================================================================
TESTY KOMPONENTU RecipeHero
================================================================================

1. Brak obrazu przepisu
   - Sprawdzamy, czy kontener obrazu nie jest renderowany, gdy przepis nie
     zawiera adresu URL obrazu.

2. Obraz przepisu
   - Sprawdzamy, czy kontener obrazu jest renderowany, gdy przepis zawiera
     adres URL obrazu.

3. Tytuł przepisu
   - Sprawdzamy, czy tytuł jest renderowany niezależnie od obecności obrazu.

================================================================================
*/

import { render } from "@testing-library/react";
import type { Recipe } from "@/types";
import RecipeHero from "./RecipeHero";

jest.mock("next/image", () => ({
    __esModule: true,
    default: (props: React.ComponentProps<"img">) => <img {...props} />,
}));

describe("RecipeHero", () => {
    it("does not render the image container when the recipe has no image URL", () => {
        const recipe = {
            title: "Testowy przepis",
        } as Recipe;

        render(<RecipeHero recipe={recipe} />);

        expect(document.getElementById("RecipeHero")).not.toBeInTheDocument();
    });

    it("renders the image container when the recipe has an image URL", () => {
        const recipe = {
            title: "Testowy przepis",
            description: {
                image: {
                    asset: {
                        _id: "image-1",
                        url: "https://example.com/image.jpg",
                    },
                },
            },
        } as Recipe;

        render(<RecipeHero recipe={recipe} />);

        expect(document.getElementById("RecipeHero")).toBeInTheDocument();
    });

    it("renders the recipe title regardless of image presence", () => {
        const recipe = {
            title: "Testowy przepis",
        } as Recipe;

        render(<RecipeHero recipe={recipe} />);

        expect(document.getElementById("Main Title")).toBeInTheDocument();
    });
});
