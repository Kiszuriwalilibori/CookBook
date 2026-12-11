import type { RecipeComment } from "@/types";
import { writeClient } from "@/utils/writeClient";
import { getInitialRecipeComments, INITIAL_RECIPE_COMMENTS_LOAD_ERROR } from "./getInitialRecipeComments";

// Testy sprawdzają:
// - pobieranie komentarzy głównych i liczników komentarzy oraz wątków,
// - pobieranie odpowiedzi na kolejnych poziomach zagnieżdżenia,
// - obsługę błędu podczas pobierania początkowych danych,
// - obsługę błędu podczas pobierania odpowiedzi.

jest.mock("@/utils/writeClient", () => ({
    writeClient: {
        fetch: jest.fn(),
    },
}));

const mockedFetch = writeClient.fetch as jest.Mock;

const createComment = (id: string, parentId: string | null = null): RecipeComment => ({
    _id: id,
    recipeId: "recipe-1",
    parentId,
    content: `Comment ${id}`,
    author: "Test User",
    createdAt: "2026-01-01T12:00:00Z",
    fingerprint: `fingerprint-${id}`,
    likes: [],
});

describe("getInitialRecipeComments", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        consoleErrorSpy.mockRestore();
    });

    // 1. Pobiera komentarze główne oraz liczniki.
    test("returns root comments and comment counts", async () => {
        const rootComments = [createComment("comment-1"), createComment("comment-2")];

        mockedFetch.mockResolvedValueOnce(rootComments).mockResolvedValueOnce(5).mockResolvedValueOnce(2).mockResolvedValueOnce([]);

        const result = await getInitialRecipeComments("recipe-1");

        expect(result).toEqual({
            comments: rootComments,
            totalComments: 5,
            totalThreads: 2,
            commentsLoadError: null,
        });

        expect(mockedFetch).toHaveBeenCalledTimes(4);
        expect(mockedFetch).toHaveBeenNthCalledWith(1, expect.stringContaining("order(createdAt desc)"), { recipeId: "recipe-1" });
        expect(mockedFetch).toHaveBeenNthCalledWith(2, expect.stringContaining("count("), { recipeId: "recipe-1" });
        expect(mockedFetch).toHaveBeenNthCalledWith(3, expect.stringContaining("parentId"), { recipeId: "recipe-1" });
    });

    // 2. Pobiera odpowiedzi na kolejnych poziomach zagnieżdżenia.
    test("returns root comments and replies from all nesting levels", async () => {
        const rootComment = createComment("root");
        const firstReply = createComment("reply-1", "root");
        const secondReply = createComment("reply-2", "reply-1");

        mockedFetch.mockResolvedValueOnce([rootComment]).mockResolvedValueOnce(3).mockResolvedValueOnce(1).mockResolvedValueOnce([firstReply]).mockResolvedValueOnce([secondReply]).mockResolvedValueOnce([]);

        const result = await getInitialRecipeComments("recipe-1");

        expect(result).toEqual({
            comments: [rootComment, firstReply, secondReply],
            totalComments: 3,
            totalThreads: 1,
            commentsLoadError: null,
        });

        expect(mockedFetch).toHaveBeenCalledTimes(6);

        expect(mockedFetch).toHaveBeenNthCalledWith(4, expect.stringContaining("parentId in $parentIds"), { recipeId: "recipe-1", parentIds: ["root"] });

        expect(mockedFetch).toHaveBeenNthCalledWith(5, expect.stringContaining("parentId in $parentIds"), { recipeId: "recipe-1", parentIds: ["reply-1"] });

        expect(mockedFetch).toHaveBeenNthCalledWith(6, expect.stringContaining("parentId in $parentIds"), { recipeId: "recipe-1", parentIds: ["reply-2"] });
    });

    // 3. Obsługuje błąd jednego z początkowych zapytań.
    test("returns empty data and error when an initial query fails", async () => {
        const error = new Error("Sanity fetch failed");

        mockedFetch
            .mockResolvedValueOnce([createComment("root")])
            .mockRejectedValueOnce(error)
            .mockResolvedValueOnce(1);

        const result = await getInitialRecipeComments("recipe-1");

        expect(result).toEqual({
            comments: [],
            totalComments: 0,
            totalThreads: 0,
            commentsLoadError: INITIAL_RECIPE_COMMENTS_LOAD_ERROR,
        });

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error loading initial recipe comments:", error);
    });

    // 4. Obsługuje błąd pobierania odpowiedzi.
    test("returns empty data and error when fetching replies fails", async () => {
        const error = new Error("Replies fetch failed");

        mockedFetch
            .mockResolvedValueOnce([createComment("root")])
            .mockResolvedValueOnce(2)
            .mockResolvedValueOnce(1)
            .mockRejectedValueOnce(error);

        const result = await getInitialRecipeComments("recipe-1");

        expect(result).toEqual({
            comments: [],
            totalComments: 0,
            totalThreads: 0,
            commentsLoadError: INITIAL_RECIPE_COMMENTS_LOAD_ERROR,
        });

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error loading initial recipe comments:", error);
    });
});
