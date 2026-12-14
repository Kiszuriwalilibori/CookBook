import { useAdminStore } from "@/stores";
import { getOptions } from "./getOptions";
import type { RecipeFilter } from "@/types";
import { initialSummary } from "./getOptions/helpers";
import type { ApiErrorPayload } from "@/models/apiResponse";

/**
 * Fetches recipes summary from Sanity safely.
 * Ensures data is always valid, cleans faulty values,
 * and returns both summary and potential error message.
 */

const SUMMARY_FETCH_ERROR = "Nie udało się pobrać podsumowania przepisów";

export async function fetchSummary(): Promise<{
    summary: RecipeFilter;
    error: ApiErrorPayload | null;
}> {
    try {
        const isAdminLogged = useAdminStore.getState().loginStatus === "admin";

        const { fullSummary, publicSummary, sanitizeIssues, fetchError } = await getOptions();
        // Select summary depending on admin mode
        const effectiveSummary = isAdminLogged ? fullSummary : publicSummary;
        if (fetchError) {
            return {
                summary: effectiveSummary,
                error: {
                    code: "RECIPES_SUMMARY_FETCH_FAILED",
                    message: SUMMARY_FETCH_ERROR,
                },
            };
        }

        // Warn about sanitize issues if any
        if (sanitizeIssues.length > 0) {
            console.warn("⚠️ Faulty values found in recipes summary:", sanitizeIssues);
            return {
                summary: effectiveSummary,
                error: {
                    code: "RECIPES_SUMMARY_SANITIZED",
                    message: "Niektóre dane zawierały błędy i zostały oczyszczone.",
                },
            };
        }

        return { summary: effectiveSummary, error: null };
    } catch (err) {
        console.error("❌ Failed to fetch recipes summary:", err);
        return {
            summary: initialSummary,
            error: {
                code: "RECIPES_SUMMARY_FETCH_FAILED",
                message: SUMMARY_FETCH_ERROR,
            },
        };
    }
}

export default fetchSummary;
