/*
================================================================================
TESTY KOMPONENTU DiscussionSection
================================================================================

1. Renderowanie separatora
   - Separator jest obecny w komponencie.

2. Renderowanie komentarzy
   - Komponent Comments jest obecny.

3. Przekazywanie danych
   - Przekazanie identyfikatora przepisu do Comments.

4. Przekazywanie danych
   - Przekazanie początkowej listy komentarzy do Comments.

5. Przekazywanie danych
   - Przekazanie całkowitej liczby komentarzy do Comments.

6. Przekazywanie danych
   - Przekazanie całkowitej liczby wątków do Comments.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import type { RecipeComment } from "@/types";

import { DiscussionSection } from "./DiscussionSection";
import Comments from "./Comments";

jest.mock("@/components", () => ({
    Separator: jest.fn(() => <div data-testid="discussion-separator" />),
}));

jest.mock("./Comments", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="discussion-comments" />),
}));

const initialComments = [] as RecipeComment[];

const defaultProps = {
    recipeId: "recipe-1",
    initialComments,
    totalComments: 12,
    totalThreads: 5,
};

const renderSection = () => render(<DiscussionSection {...defaultProps} />);

describe("DiscussionSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders the separator", () => {
        renderSection();

        expect(screen.getByTestId("discussion-separator")).toBeInTheDocument();
    });

    it("renders the comments component", () => {
        renderSection();

        expect(screen.getByTestId("discussion-comments")).toBeInTheDocument();
    });

    it("passes the recipe ID to Comments", () => {
        renderSection();

        expect(jest.mocked(Comments).mock.calls[0][0].recipeId).toBe("recipe-1");
    });

    it("passes initial comments to Comments", () => {
        renderSection();

        expect(jest.mocked(Comments).mock.calls[0][0].initialComments).toBe(initialComments);
    });

    it("passes total comments count to Comments", () => {
        renderSection();

        expect(jest.mocked(Comments).mock.calls[0][0].totalComments).toBe(12);
    });

    it("passes total threads count to Comments", () => {
        renderSection();

        expect(jest.mocked(Comments).mock.calls[0][0].totalThreads).toBe(5);
    });
});
