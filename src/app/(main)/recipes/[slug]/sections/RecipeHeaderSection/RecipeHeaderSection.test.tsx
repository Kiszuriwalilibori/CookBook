/*
================================================================================
TESTY KOMPONENTU RecipeHeaderSection
================================================================================

1. Renderowanie podkomponentów
   - Renderowanie komponentu RecipeHero.
2. Renderowanie podkomponentów
   - Renderowanie komponentu RecipeMetadata.
3. Renderowanie podkomponentów
   - Renderowanie komponentu RecipeDescription.
4. Renderowanie podkomponentów
   - Renderowanie komponentu RecipeRatingSection.

5. Renderowanie separatorów
   - Renderowanie trzech separatorów.

6. Przekazywanie danych
   - Przekazanie przepisu do RecipeHero.
7. Przekazywanie danych
   - Przekazanie metadanych do RecipeMetadata.
8. Przekazywanie danych
   - Przekazanie przepisu do RecipeDescription.
9. Przekazywanie danych
   - Przekazanie identyfikatora przepisu do RecipeRatingSection.
10. Przekazywanie danych
    - Przekazanie średniej oceny do RecipeRatingSection.
11. Przekazywanie danych
    - Przekazanie liczby ocen do RecipeRatingSection.

================================================================================
*/

import { render, screen } from "@testing-library/react";

import type { Recipe } from "@/types";

import { RecipeHeaderSection } from ".";
import RecipeHero from "./RecipeHero";
import RecipeMetadata from "./RecipeMetadata/RecipeMetadata";
import { RecipeDescription } from "./RecipeDescription";
import { RecipeRatingSection } from "./RecipeRatingSection";
import type { RecipeMetadataFlat } from "./RecipeMetadata/RecipeMetadata.types";

jest.mock("@/components", () => ({
    Separator: jest.fn(() => <div data-testid="recipe-header-separator" />),
}));

jest.mock("./RecipeHero", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-hero" />),
}));

jest.mock("./RecipeMetadata/RecipeMetadata", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-metadata" />),
}));

jest.mock("./RecipeDescription", () => ({
    RecipeDescription: jest.fn(() => <div data-testid="recipe-description" />),
}));

jest.mock("./RecipeRatingSection", () => ({
    RecipeRatingSection: jest.fn(() => <div data-testid="recipe-rating-section" />),
}));

const recipe = {
    _id: "recipe-1",
    title: "Testowy przepis",
    ratingSummary: {
        average: 4.5,
        count: 12,
    },
} as unknown as Recipe;

const metadata = {
    prepTime: 15,
    cookTime: 30,
    recipeYield: 4,
} as RecipeMetadataFlat;

const renderSection = () => render(<RecipeHeaderSection recipe={recipe} metadata={metadata} />);

describe("RecipeHeaderSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders RecipeHero", () => {
        renderSection();

        expect(screen.getByTestId("recipe-hero")).toBeInTheDocument();
    });

    it("renders RecipeMetadata", () => {
        renderSection();

        expect(screen.getByTestId("recipe-metadata")).toBeInTheDocument();
    });

    it("renders RecipeDescription", () => {
        renderSection();

        expect(screen.getByTestId("recipe-description")).toBeInTheDocument();
    });

    it("renders RecipeRatingSection", () => {
        renderSection();

        expect(screen.getByTestId("recipe-rating-section")).toBeInTheDocument();
    });

    it("renders three separators", () => {
        renderSection();

        expect(screen.getAllByTestId("recipe-header-separator")).toHaveLength(3);
    });

    it("passes the recipe to RecipeHero", () => {
        renderSection();

        expect(jest.mocked(RecipeHero).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes metadata to RecipeMetadata", () => {
        renderSection();

        expect(jest.mocked(RecipeMetadata).mock.calls[0][0].metadata).toBe(metadata);
    });

    it("passes the recipe to RecipeDescription", () => {
        renderSection();

        expect(jest.mocked(RecipeDescription).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes the recipe ID to RecipeRatingSection", () => {
        renderSection();

        expect(jest.mocked(RecipeRatingSection).mock.calls[0][0].recipeId).toBe("recipe-1");
    });

    it("passes the average rating to RecipeRatingSection", () => {
        renderSection();

        expect(jest.mocked(RecipeRatingSection).mock.calls[0][0].averageRating).toBe(4.5);
    });

    it("passes the total ratings count to RecipeRatingSection", () => {
        renderSection();

        expect(jest.mocked(RecipeRatingSection).mock.calls[0][0].totalRatings).toBe(12);
    });
});
