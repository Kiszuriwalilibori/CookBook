/*
================================================================================
TESTY KOMPONENTU RecipePdfButton
================================================================================

1. Renderowanie
   - Renderowanie przycisku eksportu do PDF.

2. Eksport przepisu
   - Pobranie biblioteki jsPDF.
3. Eksport przepisu
   - Pobranie fontu Roboto.
4. Eksport przepisu
   - Rejestracja fontu Roboto w dokumencie PDF.
5. Eksport przepisu
   - Umieszczenie tytułu przepisu w dokumencie.
6. Eksport przepisu
   - Umieszczenie podstawowych składników w dokumencie.
7. Eksport przepisu
   - Umieszczenie składników opcjonalnych w dokumencie.
8. Eksport przepisu
   - Umieszczenie kroków przygotowania wraz z notatkami.
9. Eksport przepisu
   - Umieszczenie adresu źródła przepisu.
10. Eksport przepisu
    - Zapisanie dokumentu pod nazwą wynikającą ze sluga.

11. Obsługa błędów
    - Wyświetlenie komunikatu o błędzie w przypadku nieudanego eksportu.

================================================================================
*/

import { fireEvent, render, waitFor } from "@testing-library/react";
import { Recipe, Status } from "@/types";
import { RecipePdfButton } from "./RecipePdfButton";

const mockDoc = {
    addFileToVFS: jest.fn(),
    addFont: jest.fn(),
    setFont: jest.fn(),
    setFontSize: jest.fn(),
    text: jest.fn(),
    splitTextToSize: jest.fn((text: string) => [text]),
    addPage: jest.fn(),
    save: jest.fn(),
    internal: {
        pageSize: {
            getWidth: jest.fn(() => 595),
            getHeight: jest.fn(() => 842),
        },
    },
};

jest.mock("jspdf", () => ({
    __esModule: true,
    default: jest.fn(() => mockDoc),
}));

const recipe: Recipe = {
    _id: "recipe-1",
    _createdAt: "2026-01-01T00:00:00Z",
    _updatedAt: "2026-01-01T00:00:00Z",
    status: Status.Good,
    title: "Testowy przepis",
    slug: {
        current: "testowy-przepis",
    },
    ingredients: [
        {
            name: "Mąka",
            quantity: 200,
            unit: "g",
            _key: "ingredient-1",
        },
    ],
    optionalIngredients: [
        {
            name: "Cukier",
            quantity: 50,
            unit: "g",
            _key: "optional-ingredient-1",
        },
    ],
    preparationSteps: [
        {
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
                            text: "Wymieszaj składniki.",
                        },
                    ],
                },
            ],
            notes: "Dokładnie wymieszaj.",
        },
    ],
};

describe("RecipePdfButton", () => {
    const originalFetch = global.fetch;
    const alertMock = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();

        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
        });

        jest.spyOn(window, "alert").mockImplementation(alertMock);
    });

    afterEach(() => {
        global.fetch = originalFetch;
        jest.restoreAllMocks();
    });

    it("renders the PDF export button", () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        expect(container.querySelector("#RecipePdfButton")).toBeInTheDocument();
    });

    it("loads the jsPDF library", async () => {
        const { default: jsPDF } = await import("jspdf");

        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(jsPDF).toHaveBeenCalledTimes(1);
        });
    });

    it("loads the Roboto font", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith("/fonts/Roboto-Regular.ttf");
        });
    });

    it("registers the Roboto font in the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.addFont).toHaveBeenCalledWith("Roboto-Regular.ttf", "Roboto", "normal");
        });
    });

    it("adds the recipe title to the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.text).toHaveBeenCalledWith("Testowy przepis", 20, 25);
        });
    });

    it("adds basic ingredients to the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.text).toHaveBeenCalledWith("Mąka - 200 g", 20, expect.any(Number));
        });
    });

    it("adds optional ingredients to the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.text).toHaveBeenCalledWith("Cukier - 50 g", 20, expect.any(Number));
        });
    });

    it("adds preparation steps and their notes to the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.text).toHaveBeenCalledWith("1. Wymieszaj składniki. (Dokładnie wymieszaj.)", 20, expect.any(Number));
        });
    });

    it("adds the recipe source URL to the PDF document", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.text).toHaveBeenCalledWith("Źródło: https://cook-book-inky.vercel.app/recipes/testowy-przepis", 20, expect.any(Number));
        });
    });

    it("saves the PDF using the recipe slug as the filename", async () => {
        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(mockDoc.save).toHaveBeenCalledWith("testowy-przepis.pdf");
        });
    });

    it("displays an alert when PDF generation fails", async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: false,
        });

        jest.spyOn(console, "error").mockImplementation(() => {});

        const { container } = render(<RecipePdfButton recipe={recipe} slug="testowy-przepis" />);

        fireEvent.click(container.querySelector("#RecipePdfButton")!);

        await waitFor(() => {
            expect(alertMock).toHaveBeenCalledWith("Wystąpił błąd podczas generowania PDF. Spróbuj ponownie.");
        });
    });
});
