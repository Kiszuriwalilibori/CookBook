import type { RecipeComment } from "@/types";
import { writeClient } from "@/utils/writeClient";
import type { ApiErrorPayload } from "@/models/apiResponse";

const INITIAL_THREADS_COUNT = 3;

export interface InitialRecipeComments {
    comments: RecipeComment[];
    totalComments: number;
    totalThreads: number;
    commentsLoadError: ApiErrorPayload | null;
}
export const INITIAL_RECIPE_COMMENTS_LOAD_ERROR: ApiErrorPayload = {
    code: "INITIAL_RECIPE_COMMENTS_FETCH_FAILED",
    message: "Nie udało się pobrać komentarzy do tego przepisu. Spróbuj ponownie później.",
};

export async function getInitialRecipeComments(recipeId: string): Promise<InitialRecipeComments> {
    try {
        const [rootComments, totalComments, totalThreads] = await Promise.all([
            writeClient.fetch<RecipeComment[]>(
                `*[
                    _type == "recipeComment" &&
                    recipeId == $recipeId &&
                    (!defined(parentId) || parentId == null)
                ] | order(createdAt desc)[0...${INITIAL_THREADS_COUNT}]`,
                { recipeId }
            ),
            writeClient.fetch<number>(`count(*[_type == "recipeComment" && recipeId == $recipeId])`, { recipeId }),
            writeClient.fetch<number>(
                `count(*[
                    _type == "recipeComment" &&
                    recipeId == $recipeId &&
                    (!defined(parentId) || parentId == null)
                ])`,
                { recipeId }
            ),
        ]);

        const comments = [...rootComments];
        let parentIds = rootComments.map(comment => comment._id);

        // Pobieramy kolejne poziomy odpowiedzi, aż nie będzie już potomków.
        while (parentIds.length > 0) {
            const replies = await writeClient.fetch<RecipeComment[]>(
                `*[
                    _type == "recipeComment" &&
                    recipeId == $recipeId &&
                    parentId in $parentIds
                ] | order(createdAt asc)`,
                { recipeId, parentIds }
            );

            if (replies.length === 0) break;

            comments.push(...replies);
            parentIds = replies.map(comment => comment._id);
        }

        return {
            comments,
            totalComments,
            totalThreads,
            commentsLoadError: null,
        };
    } catch (error) {
        console.error("Error loading initial recipe comments:", error);

        return {
            comments: [],
            totalComments: 0,
            totalThreads: 0,
            commentsLoadError: INITIAL_RECIPE_COMMENTS_LOAD_ERROR,
        };
    }
}
