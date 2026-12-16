/*
================================================================================
TESTY KOMPONENTU RecipePreparationProgressBar
================================================================================

1. Wyświetla numer aktualnego kroku i liczbę wszystkich kroków.

2. Wyświetla pasek postępu z wartością odpowiadającą aktualnemu krokowi.

3. Ustawia postęp na 100%, gdy wyświetlany jest ostatni krok.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { RecipePreparationProgressBar } from "./RecipePreparationProgressBar";

describe("RecipePreparationProgressBar", () => {
    it("renders the current step and total number of steps", () => {
        render(<RecipePreparationProgressBar activeStep={1} totalSteps={4} />);

        expect(screen.getByText("Krok 2 / 4")).toBeInTheDocument();
    });

    it("renders the progress bar with the value corresponding to the current step", () => {
        render(<RecipePreparationProgressBar activeStep={1} totalSteps={4} />);

        expect(
            screen.getByRole("progressbar", {
                name: "Postęp przygotowania: krok 2 z 4",
            })
        ).toHaveAttribute("aria-valuenow", "50");
    });

    it("sets progress to 100 percent on the last step", () => {
        render(<RecipePreparationProgressBar activeStep={3} totalSteps={4} />);

        expect(
            screen.getByRole("progressbar", {
                name: "Postęp przygotowania: krok 4 z 4",
            })
        ).toHaveAttribute("aria-valuenow", "100");
    });
});
