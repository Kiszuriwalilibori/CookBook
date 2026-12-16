/*
================================================================================
TESTY KOMPONENTU RecipeCommentsButton
================================================================================

1. Renderowanie
   - Renderowanie przycisku komentarzy.

2. Nawigacja do komentarzy
   - Przewinięcie strony do sekcji komentarzy po kliknięciu przycisku.
3. Nawigacja do komentarzy
   - Zastosowanie płynnego przewijania.
4. Nawigacja do komentarzy
   - Brak błędu, gdy sekcja komentarzy nie istnieje.

================================================================================
*/

import { fireEvent, render } from "@testing-library/react";
import { RecipeCommentsButton } from "./RecipeCommentsButton";

describe("RecipeCommentsButton", () => {
    beforeEach(() => {
        jest.restoreAllMocks();
    });

    it("renders the comments button", () => {
        const { container } = render(<RecipeCommentsButton />);

        expect(container.querySelector("#RecipeCommentsButton")).toBeInTheDocument();
    });

    it("scrolls to the comments section after clicking the button", () => {
        const comments = document.createElement("div");
        comments.id = "comments";
        comments.scrollIntoView = jest.fn();

        document.body.appendChild(comments);

        const { container } = render(<RecipeCommentsButton />);

        fireEvent.click(container.querySelector("#RecipeCommentsButton")!);

        expect(comments.scrollIntoView).toHaveBeenCalled();

        comments.remove();
    });

    it("uses smooth scrolling", () => {
        const comments = document.createElement("div");
        comments.id = "comments";
        comments.scrollIntoView = jest.fn();

        document.body.appendChild(comments);

        const { container } = render(<RecipeCommentsButton />);

        fireEvent.click(container.querySelector("#RecipeCommentsButton")!);

        expect(comments.scrollIntoView).toHaveBeenCalledWith({
            behavior: "smooth",
        });

        comments.remove();
    });

    it("does not throw an error when the comments section does not exist", () => {
        const { container } = render(<RecipeCommentsButton />);

        expect(() => {
            fireEvent.click(container.querySelector("#RecipeCommentsButton")!);
        }).not.toThrow();
    });
});
