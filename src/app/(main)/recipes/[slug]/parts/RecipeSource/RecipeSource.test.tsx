/*
 * Testy sprawdzają:
 * - wyświetlanie źródła przepisu,
 * - uzależnienie widoczności informacji o źródle od uprawnień użytkownika,
 * - zachowanie komponentu w przypadku braku lub nieprawidłowych danych źródłowych.
 * - dodano wyświetlanie prywatnych notatek do przepisu dla administratora
 * - sprawdzono widoczność notatek wyłącznie dla administratora
 * - sprawdzono wyświetlanie notatek bez dostępnego źródła przepisu
 * - sprawdzono jednoczesne wyświetlanie notatek i źródła
 * - sprawdzono pomijanie pustych notatek
 * - zachowano dotychczasowe wyświetlanie źródła przepisu
 */

import { render, screen } from "@testing-library/react";

import { Recipe, Status } from "@/types";

// Mockujemy cały moduł store z named exportami
jest.mock("@/stores/useAdminStore", () => ({
    useIsAdminLogged: jest.fn(),
}));

import { useIsAdminLogged } from "@/stores/useAdminStore";
import RecipeSource from "./RecipeSource";
const mockedUseIsAdminLogged = useIsAdminLogged as jest.MockedFunction<typeof useIsAdminLogged>;

describe("RecipeSource", () => {
    const baseRecipe: Recipe = {
        _id: "test-id",
        _createdAt: "2024-01-01T00:00:00Z",
        _updatedAt: "2024-01-01T00:00:00Z",
        title: "Test Recipe",
        status: Status.Good,
        source: undefined,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("returns null if admin is not logged in", () => {
        mockedUseIsAdminLogged.mockReturnValue(false);

        const { container } = render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: { url: "http://example.com" },
                }}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it("returns null when no source is provided", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        const { container } = render(<RecipeSource recipe={baseRecipe} />);

        expect(container.firstChild).toBeNull();
    });

    it("renders HTTP source", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: { url: "http://example.com" },
                }}
            />
        );
        expect(screen.getByTestId("recipe-source-content")).toBeInTheDocument();
        expect(screen.getByText("Źródło: http://example.com")).toBeInTheDocument();
    });

    it("renders private recipe notes for admin", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    notes: "Moje prywatne uwagi do przepisu",
                }}
            />
        );

        expect(screen.getByTestId("recipe-private-notes")).toHaveTextContent("Moje prywatne uwagi do przepisu");
    });

    it("does not render private notes for non-admin", () => {
        mockedUseIsAdminLogged.mockReturnValue(false);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    notes: "Moje prywatne uwagi do przepisu",
                }}
            />
        );

        expect(screen.queryByTestId("recipe-private-notes")).not.toBeInTheDocument();
    });

    it("renders private notes without recipe source", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    notes: "Notatki bez źródła",
                }}
            />
        );

        expect(screen.getByTestId("recipe-private-notes")).toBeInTheDocument();
        expect(screen.queryByTestId("recipe-source-content")).not.toBeInTheDocument();
    });

    it("renders both private notes and recipe source", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    notes: "Prywatne notatki",
                    source: {
                        url: "https://example.com",
                    },
                }}
            />
        );

        expect(screen.getByTestId("recipe-private-notes")).toBeInTheDocument();
        expect(screen.getByTestId("recipe-source-content")).toBeInTheDocument();
    });

    it("renders combined source when no valid HTTP exists", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: {
                        url: "",
                        title: "Grandma's Book",
                        book: "Cookbook",
                        author: "Anna",
                        where: "Kitchen",
                    },
                }}
            />
        );

        expect(screen.getByText("Źródło: Grandma's Book | autor: Anna | książka: Cookbook | gdzie: Kitchen")).toBeInTheDocument();
    });

    it("returns null when source is empty", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        const { container } = render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: {
                        url: "",
                        title: "",
                        book: "",
                        author: "",
                        where: "",
                    },
                }}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it("handles whitespace in HTTP correctly", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        // url: "   " -> trim() === "" -> hasValidURL = false
        // Wszystkie pozostałe pola puste -> parts.length === 0 -> return null
        const { container } = render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: {
                        url: "   ",
                        title: "",
                        book: "",
                        author: "",
                        where: "",
                    },
                }}
            />
        );

        expect(container.firstChild).toBeNull();
    });

    it("handles partial source fields", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(
            <RecipeSource
                recipe={{
                    ...baseRecipe,
                    source: {
                        url: "",
                        title: "Title Only",
                        book: "",
                        author: "",
                        where: "",
                    },
                }}
            />
        );

        expect(screen.getByText("Źródło: Title Only")).toBeInTheDocument();
    });
});
