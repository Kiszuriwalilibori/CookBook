/*
 * Testy sprawdzają:
 * - renderowanie przekazanego adresu zdjęcia,
 * - wyświetlanie placeholdera po błędzie ładowania zdjęcia,
 * - zachowanie placeholdera, gdy również jego ładowanie zakończy się błędem,
 * - użycie nowego adresu zdjęcia po zmianie propsów komponentu.
 */

import { fireEvent, render, screen } from "@testing-library/react";

import { RecipeCardImage } from "./RecipeCard.Image";

interface MockImageProps {
    src: string;
    alt: string;
    onError?: () => void;
}

jest.mock("next/image", () => ({
    __esModule: true,
    default: ({ src, alt, onError }: MockImageProps) => <div data-testid="recipe-card-image" data-src={src} aria-label={alt} role="img" onClick={onError} />,
}));

describe("RecipeCardImage", () => {
    it("renders the provided image", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        expect(screen.getByTestId("recipe-card-image")).toHaveAttribute("data-src", "/recipe.jpg");
    });

    it("uses placeholder image when loading the provided image fails", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        fireEvent.click(screen.getByTestId("recipe-card-image"));

        expect(screen.getByTestId("recipe-card-image")).toHaveAttribute("data-src", "/placeholder-image.jpg");
    });

    it("keeps placeholder image when its loading also fails", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        const image = screen.getByTestId("recipe-card-image");

        fireEvent.click(image);
        fireEvent.click(image);

        expect(image).toHaveAttribute("data-src", "/placeholder-image.jpg");
    });

    it("uses a new image URL when the component receives a different image", () => {
        const { rerender } = render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        fireEvent.click(screen.getByTestId("recipe-card-image"));

        rerender(<RecipeCardImage imageUrl="/another-recipe.jpg" title="Inny przepis" />);

        expect(screen.getByTestId("recipe-card-image")).toHaveAttribute("data-src", "/another-recipe.jpg");
    });
});
