/*
================================================================================
TESTY KOMPONENTU CommentFormCancelButton
================================================================================

1. Komponent wyświetla przycisk „Anuluj”.

2. Kliknięcie przycisku „Anuluj” wywołuje przekazaną funkcję onReset dokładnie raz.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CommentFormCancelButton } from "./CommentFormCancelButton";

describe("CommentFormCancelButton", () => {
    it("renders the cancel button", () => {
        render(<CommentFormCancelButton onReset={jest.fn()} />);

        expect(screen.getByRole("button", { name: "Anuluj" })).toBeInTheDocument();
    });

    it("calls onReset when the cancel button is clicked", async () => {
        const user = userEvent.setup();
        const onReset = jest.fn();

        render(<CommentFormCancelButton onReset={onReset} />);

        await user.click(screen.getByRole("button", { name: "Anuluj" }));

        expect(onReset).toHaveBeenCalledTimes(1);
    });
});
