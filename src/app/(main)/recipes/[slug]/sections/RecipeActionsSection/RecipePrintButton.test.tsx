/*
================================================================================
TESTY KOMPONENTU RecipePrintButton
================================================================================

1. Renderowanie
   - Renderowanie przycisku drukowania.

2. Drukowanie
   - Wywołanie window.print() po kliknięciu przycisku.

================================================================================
*/

import { fireEvent, render } from "@testing-library/react";
import { RecipePrintButton } from "./RecipePrintButton";

describe("RecipePrintButton", () => {
    it("renders the print button", () => {
        const { container } = render(<RecipePrintButton />);

        expect(container.querySelector("#RecipePrintButton")).toBeInTheDocument();
    });

    it("calls window.print after clicking the button", () => {
        const printMock = jest.spyOn(window, "print").mockImplementation(() => {});

        const { container } = render(<RecipePrintButton />);

        fireEvent.click(container.querySelector("#RecipePrintButton")!);

        expect(printMock).toHaveBeenCalledTimes(1);

        printMock.mockRestore();
    });
});
