/*
================================================================================
TESTY KOMPONENTU RecipeMetadata
================================================================================

1. Brak dostępnych metadanych
   - Sprawdzamy, czy kontener metadanych jest renderowany.
2. Brak dostępnych metadanych
   - Sprawdzamy, czy żaden element metadanych nie jest renderowany.

3. Dostępny czas przygotowania
   - Sprawdzamy, czy element metadanych jest renderowany, gdy podano prepTime.

4. Dostępne metadane w tablicy
   - Sprawdzamy, czy element metadanych jest renderowany, gdy podano cuisine.

5. Pusta tablica metadanych
   - Sprawdzamy, czy element metadanych nie jest renderowany, gdy cuisine jest
     pustą tablicą.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import RecipeMetadata from "./RecipeMetadata";
import type { RecipeMetadataFlat } from "./RecipeMetadata.types";

describe("RecipeMetadata", () => {
    it("renders the metadata container when no metadata is available", () => {
        render(<RecipeMetadata metadata={{}} />);

        expect(document.getElementById("RecipeMetadata")).toBeInTheDocument();
    });

    it("does not render metadata items when no metadata is available", () => {
        render(<RecipeMetadata metadata={{}} />);

        expect(screen.queryAllByTestId("recipe-metadata-item")).toHaveLength(0);
    });

    it("renders a metadata item when preparation time is provided", () => {
        const metadata: RecipeMetadataFlat = {
            prepTime: 20,
        };

        render(<RecipeMetadata metadata={metadata} />);

        expect(screen.getAllByTestId("recipe-metadata-item")).toHaveLength(1);
    });

    it("renders a metadata item when cuisine is provided", () => {
        const metadata: RecipeMetadataFlat = {
            cuisine: ["Polska"],
        };

        render(<RecipeMetadata metadata={metadata} />);

        expect(screen.getAllByTestId("recipe-metadata-item")).toHaveLength(1);
    });

    it("does not render an item when cuisine is an empty array", () => {
        const metadata: RecipeMetadataFlat = {
            cuisine: [],
        };

        render(<RecipeMetadata metadata={metadata} />);

        expect(screen.queryAllByTestId("recipe-metadata-item")).toHaveLength(0);
    });
});
