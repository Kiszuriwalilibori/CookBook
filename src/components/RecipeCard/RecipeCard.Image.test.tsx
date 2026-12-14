import { fireEvent, render, screen } from "@testing-library/react";

import { RecipeCardImage } from "./RecipeCard.Image";

jest.mock("next/image", () => ({
    __esModule: true,
    default: (props: React.ComponentProps<"img">) => <img {...props} />,
}));

describe("RecipeCardImage", () => {
    it("renders the provided image", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        expect(screen.getByRole("img")).toHaveAttribute("src", "/recipe.jpg");
    });

    it("uses placeholder image when loading the provided image fails", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        const image = screen.getByRole("img");

        fireEvent.error(image);

        expect(image).toHaveAttribute("src", "/placeholder-image.jpg");
    });

    it("keeps placeholder image when its loading also fails", () => {
        render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        const image = screen.getByRole("img");

        fireEvent.error(image);
        fireEvent.error(image);

        expect(image).toHaveAttribute("src", "/placeholder-image.jpg");
    });

    it("uses a new image URL when the component receives a different image", () => {
        const { rerender } = render(<RecipeCardImage imageUrl="/recipe.jpg" title="Kurczak z imbirem" />);

        fireEvent.error(screen.getByRole("img"));

        rerender(<RecipeCardImage imageUrl="/another-recipe.jpg" title="Inny przepis" />);

        expect(screen.getByRole("img")).toHaveAttribute("src", "/another-recipe.jpg");
    });
});
