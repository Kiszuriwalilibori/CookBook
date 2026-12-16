/*
================================================================================
TESTY KOMPONENTU RecipePage
================================================================================

1. Obsługa nieistniejącego sluga
   - Wywołanie notFound, gdy nie można ustalić ID przepisu.

2. Obsługa nieistniejącego przepisu
   - Wywołanie notFound, gdy przepis nie istnieje.

3. Obsługa sluga kanonicznego
   - Przekierowanie, gdy slug różni się od kanonicznego.

4. Renderowanie powiadomienia
   - Renderowanie ShowSnackbar przy błędzie pobierania notatek.

5. Renderowanie powiadomienia
   - Renderowanie ShowSnackbar przy błędzie pobierania komentarzy.

6. Renderowanie danych strukturalnych
   - Renderowanie JSON-LD, gdy schema jest dostępna.

7. Renderowanie danych strukturalnych
   - Brak JSON-LD, gdy schema nie jest dostępna.

8. Renderowanie komponentów
   - Renderowanie LastRecipesTracker.

9. Renderowanie komponentów
   - Renderowanie RecipeHeaderSection.

10. Renderowanie komponentów
    - Renderowanie RecipeCookingSection.

11. Renderowanie komponentów
    - Renderowanie RecipeSource.

12. Renderowanie komponentów
    - Renderowanie RecipeActionsSection.

13. Renderowanie komponentów
    - Renderowanie DiscussionSection.

14. Warunkowe renderowanie notatek
    - Renderowanie PrivateRecipeNotes dla zalogowanego użytkownika z notatkami.

15. Warunkowe renderowanie notatek
    - Brak PrivateRecipeNotes dla niezalogowanego użytkownika.

16. Warunkowe renderowanie notatek
    - Brak PrivateRecipeNotes przy pustych notatkach.

17. Przekazywanie danych
    - Przekazanie przepisu do RecipeHeaderSection.

18. Przekazywanie danych
    - Przekazanie przepisu do RecipeCookingSection.

19. Przekazywanie danych
    - Przekazanie przepisu do RecipeSource.

20. Przekazywanie danych
    - Przekazanie przepisu i sluga do RecipeActionsSection.

21. Przekazywanie danych
    - Przekazanie komentarzy do DiscussionSection.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import RecipePage from "./page";

import { notFound, redirect } from "next/navigation";

import { generateRecipeSchema, getRecipeById, resolveRecipeIdFromSlug } from "@/utils";

import { getInitialRecipeComments, type InitialRecipeComments } from "@/utils/getInitialRecipeComments";

import { getUserIdFromCookies } from "@/utils/server/getUserIdFromCookies";

import { getInitialRecipeNotes, type InitialRecipeNotes } from "./parts/PrivateRecipeNotes/getInitialRecipeNotes";

import { mapRecipeToMetadata } from "./sections/RecipeHeaderSection/RecipeMetadata/RecipeMetadata.utils";

import { RecipeHeaderSection } from "./sections/RecipeHeaderSection";
import { RecipeCookingSection } from "./sections/RecipeCookingSection";
import { RecipeActionsSection } from "./sections/RecipeActionsSection";
import { DiscussionSection } from "./sections/DiscussionSection";
import RecipeSource from "./parts/RecipeSource";
import type { ApiErrorPayload } from "@/models/apiResponse";

jest.mock("next/navigation", () => ({
    notFound: jest.fn(() => {
        throw new Error("NOT_FOUND");
    }),
    redirect: jest.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    }),
}));

jest.mock("@/utils", () => ({
    generateRecipeMetadata: jest.fn(),
    generateRecipeSchema: jest.fn(),
    getRecipeById: jest.fn(),
    resolveRecipeIdFromSlug: jest.fn(),
}));

jest.mock("@/utils/getInitialRecipeComments", () => ({
    getInitialRecipeComments: jest.fn(),
}));

jest.mock("@/utils/server/getUserIdFromCookies", () => ({
    getUserIdFromCookies: jest.fn(),
}));

jest.mock("./parts/PrivateRecipeNotes/getInitialRecipeNotes", () => ({
    getInitialRecipeNotes: jest.fn(),
}));

jest.mock("./sections/RecipeHeaderSection/RecipeMetadata/RecipeMetadata.utils", () => ({
    mapRecipeToMetadata: jest.fn(),
}));

jest.mock("@/components", () => ({
    Separator: () => <div data-testid="page-separator" />,
}));

jest.mock("@/components/ShowSnackBar", () => ({
    __esModule: true,
    default: jest.fn(({ error }: { error: ApiErrorPayload }) => <div data-testid="page-snackbar" />),
}));

jest.mock("@/components/LastRecipesTracker", () => ({
    __esModule: true,
    default: () => <div data-testid="last-recipes-tracker" />,
}));

jest.mock("./sections/RecipeHeaderSection", () => ({
    RecipeHeaderSection: jest.fn(() => <div data-testid="recipe-header-section" />),
}));

jest.mock("./sections/RecipeCookingSection", () => ({
    RecipeCookingSection: jest.fn(() => <div data-testid="recipe-cooking-section" />),
}));

jest.mock("./sections/RecipeActionsSection", () => ({
    RecipeActionsSection: jest.fn(() => <div data-testid="recipe-actions-section" />),
}));

jest.mock("./sections/DiscussionSection", () => ({
    DiscussionSection: jest.fn(() => <div data-testid="discussion-section" />),
}));

jest.mock("./parts/RecipeSource", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="recipe-source" />),
}));

jest.mock("./parts/PrivateRecipeNotes", () => ({
    __esModule: true,
    default: jest.fn(({ recipeNotes }: { recipeNotes: string }) => <div data-testid="private-recipe-notes">{recipeNotes}</div>),
}));

const recipe = {
    _id: "recipe-1",
    title: "Testowy przepis",
    slug: {
        current: "testowy-przepis",
    },
    ingredients: [],
    optionalIngredients: [],
};

const metadata = {
    prepTime: 15,
    cookTime: 30,
};

const comments = [
    {
        _id: "comment-1",
        recipeId: "recipe-1",
        parentId: null,
        content: "Testowy komentarz",
        author: "Testowy użytkownik",
        createdAt: "2026-12-16T12:00:00.000Z",
        fingerprint: "test-fingerprint",
        likes: [],
    },
];

const schema = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: "Testowy przepis",
};

const defaultNotes: InitialRecipeNotes = {
    recipeNotes: "Moje prywatne notatki",
    recipeNotesLoadError: null,
};

const defaultComments: InitialRecipeComments = {
    comments,
    totalComments: 1,
    totalThreads: 1,
    commentsLoadError: null,
};

const setupMocks = ({
    userId = "user-1",
    recipeNotes = defaultNotes,
    initialComments = defaultComments,
    jsonLd = schema,
}: {
    userId?: string | null;
    recipeNotes?: InitialRecipeNotes;
    initialComments?: InitialRecipeComments;
    jsonLd?: typeof schema | null;
} = {}) => {
    jest.mocked(resolveRecipeIdFromSlug).mockResolvedValue("recipe-1");
    jest.mocked(getRecipeById).mockResolvedValue(recipe as never);
    jest.mocked(getUserIdFromCookies).mockResolvedValue(userId as never);
    jest.mocked(getInitialRecipeNotes).mockResolvedValue(recipeNotes);
    jest.mocked(getInitialRecipeComments).mockResolvedValue(initialComments);
    jest.mocked(generateRecipeSchema).mockReturnValue(jsonLd as never);
    jest.mocked(mapRecipeToMetadata).mockReturnValue(metadata as never);
};

const renderPage = async (slug = "testowy-przepis") => {
    const result = await RecipePage({
        params: Promise.resolve({ slug }),
    });

    return render(result);
};

describe("RecipePage", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        setupMocks();
    });

    it("calls notFound when slug cannot be resolved", async () => {
        jest.mocked(resolveRecipeIdFromSlug).mockResolvedValue(null as never);

        await expect(renderPage()).rejects.toThrow("NOT_FOUND");

        expect(notFound).toHaveBeenCalledTimes(1);
    });

    it("calls notFound when recipe does not exist", async () => {
        jest.mocked(getRecipeById).mockResolvedValue(null as never);

        await expect(renderPage()).rejects.toThrow("NOT_FOUND");

        expect(notFound).toHaveBeenCalledTimes(1);
    });

    it("redirects when slug differs from canonical slug", async () => {
        await expect(renderPage("stary-slug")).rejects.toThrow("REDIRECT:/recipes/testowy-przepis");

        expect(redirect).toHaveBeenCalledWith("/recipes/testowy-przepis");
    });

    it("renders snackbar when notes loading fails", async () => {
        setupMocks({
            recipeNotes: {
                recipeNotes: "",
                recipeNotesLoadError: {
                    code: "NOTES_LOAD_FAILED",
                    message: "Błąd notatek",
                },
            },
        });

        const { getAllByTestId } = await renderPage();

        expect(getAllByTestId("page-snackbar")).toHaveLength(1);
    });

    it("renders snackbar when comments loading fails", async () => {
        setupMocks({
            initialComments: {
                ...defaultComments,
                commentsLoadError: {
                    code: "COMMENTS_LOAD_FAILED",
                    message: "Błąd komentarzy",
                },
            },
        });

        const { getAllByTestId } = await renderPage();

        expect(getAllByTestId("page-snackbar")).toHaveLength(1);
    });

    it("renders JSON-LD when schema is available", async () => {
        const { container } = await renderPage();

        expect(container.querySelector('script[type="application/ld+json"]')).toBeInTheDocument();
    });

    it("does not render JSON-LD when schema is unavailable", async () => {
        setupMocks({ jsonLd: null });

        const { container } = await renderPage();

        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
    });

    it("renders LastRecipesTracker", async () => {
        await renderPage();

        expect(screen.getByTestId("last-recipes-tracker")).toBeInTheDocument();
    });

    it("renders RecipeHeaderSection", async () => {
        await renderPage();

        expect(screen.getByTestId("recipe-header-section")).toBeInTheDocument();
    });

    it("renders RecipeCookingSection", async () => {
        await renderPage();

        expect(screen.getByTestId("recipe-cooking-section")).toBeInTheDocument();
    });

    it("renders RecipeSource", async () => {
        await renderPage();

        expect(screen.getByTestId("recipe-source")).toBeInTheDocument();
    });

    it("renders RecipeActionsSection", async () => {
        await renderPage();

        expect(screen.getByTestId("recipe-actions-section")).toBeInTheDocument();
    });

    it("renders DiscussionSection", async () => {
        await renderPage();

        expect(screen.getByTestId("discussion-section")).toBeInTheDocument();
    });

    it("renders private notes for logged-in user with notes", async () => {
        await renderPage();

        expect(screen.getByTestId("private-recipe-notes")).toBeInTheDocument();
    });

    it("does not render private notes for anonymous user", async () => {
        setupMocks({ userId: null });

        await renderPage();

        expect(screen.queryByTestId("private-recipe-notes")).not.toBeInTheDocument();
    });

    it("does not render private notes when notes are empty", async () => {
        setupMocks({
            recipeNotes: {
                recipeNotes: "   ",
                recipeNotesLoadError: null,
            },
        });

        await renderPage();

        expect(screen.queryByTestId("private-recipe-notes")).not.toBeInTheDocument();
    });

    it("passes recipe to RecipeHeaderSection", async () => {
        await renderPage();

        expect(jest.mocked(RecipeHeaderSection).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes recipe to RecipeCookingSection", async () => {
        await renderPage();

        expect(jest.mocked(RecipeCookingSection).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes recipe to RecipeSource", async () => {
        await renderPage();

        expect(jest.mocked(RecipeSource).mock.calls[0][0].recipe).toBe(recipe);
    });

    it("passes recipe and slug to RecipeActionsSection", async () => {
        await renderPage();

        expect(jest.mocked(RecipeActionsSection).mock.calls[0][0]).toEqual(
            expect.objectContaining({
                recipe,
                slug: "testowy-przepis",
            })
        );
    });

    it("passes comments data to DiscussionSection", async () => {
        await renderPage();

        expect(jest.mocked(DiscussionSection).mock.calls[0][0]).toEqual(
            expect.objectContaining({
                recipeId: "recipe-1",
                initialComments: comments,
                totalComments: 1,
                totalThreads: 1,
            })
        );
    });
});
