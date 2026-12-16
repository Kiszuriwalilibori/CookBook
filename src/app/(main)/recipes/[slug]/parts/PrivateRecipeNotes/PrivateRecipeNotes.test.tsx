/*
================================================================================
TESTY KOMPONENTU PrivateRecipeNotes
================================================================================

1. Renderowanie
   - Renderowanie kontenera prywatnych notatek.
2. Renderowanie
   - Wyświetlenie nagłówka sekcji.
3. Renderowanie
   - Wyświetlenie treści prywatnych notatek.
4. Renderowanie
   - Wyświetlenie całej treści notatek bez jej modyfikowania.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import PrivateRecipeNotes from "./PrivateRecipeNotes";

describe("PrivateRecipeNotes", () => {
    const recipeNotes = "Moje prywatne notatki do przepisu.";

    it("renders the notes container", () => {
        const { container } = render(<PrivateRecipeNotes recipeNotes={recipeNotes} />);

        expect(container.querySelector(".MuiBox-root")).toBeInTheDocument();
    });

    it("renders the section heading", () => {
        render(<PrivateRecipeNotes recipeNotes={recipeNotes} />);

        expect(screen.getByRole("heading", { name: "Twoje notatki" })).toBeInTheDocument();
    });

    it("renders the private notes content", () => {
        render(<PrivateRecipeNotes recipeNotes={recipeNotes} />);

        expect(screen.getByText(recipeNotes)).toBeInTheDocument();
    });

    it("preserves the complete notes content", () => {
        const notes = "Pierwsza linia.\nDruga linia.\nTrzecia linia.";

        const { container } = render(<PrivateRecipeNotes recipeNotes={notes} />);

        expect(container.querySelector("p")?.textContent).toBe(notes);
    });
});
