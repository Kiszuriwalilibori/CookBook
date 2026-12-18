import { ApiError } from "@/models/apiResponse";
import { writeClient, client } from "@/utils";
import { COMMENT_VALIDATION_RULES } from "@/utils/commentValidation.ts/commentValidationRules";
import { validateCommentContent } from "@/utils/commentValidation.ts/validateComments";
import { getUserFromCookies } from "@/utils/server/getUserFromCookies";

export type HandleShortCommentArgs = {
    commentId: string;
    shortContent: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateArgs(args: unknown): asserts args is HandleShortCommentArgs {
    if (!isRecord(args)) {
        throw new ApiError("INVALID_INPUT", "Nieprawidłowe dane krótkiego komentarza", 400);
    }

    const { commentId, shortContent } = args;

    if (typeof commentId !== "string" || !commentId.trim() || typeof shortContent !== "string") {
        throw new ApiError("INVALID_INPUT", "Brak commentId lub shortContent", 400);
    }

    const validation = validateCommentContent({
        content: shortContent,
        isShortComment: true,
    });

    if (!validation.isValid) {
        const errors = validation.contentErrors;

        if (errors.includes("empty_content")) {
            throw new ApiError("EMPTY_SHORT_COMMENT", "Skrócony komentarz nie może być pusty", 400);
        }

        if (errors.includes("content_too_long")) {
            throw new ApiError("SHORT_COMMENT_TOO_LONG", `Skrócony komentarz jest za długi (max ${COMMENT_VALIDATION_RULES.shortContent.maxLength} znaków)`, 400);
        }

        throw new ApiError("INVALID_SHORT_COMMENT", `Skrócony komentarz nie spełnia wymagań walidacji: ${errors.join(", ")}`, 400);
    }
}

async function assertIsAdmin() {
    const user = await getUserFromCookies();

    if (!user?.isAdmin) {
        throw new ApiError("FORBIDDEN", "Tylko administrator może dodawać short comment", 403);
    }
}

async function getComment(commentId: string) {
    const comment = await client.getDocument(commentId);

    if (!comment) {
        throw new ApiError("COMMENT_NOT_FOUND", "Nie znaleziono komentarza", 404);
    }

    return comment;
}

function buildShortComment(shortContent: string) {
    return {
        content: shortContent.trim(),
        createdAt: new Date().toISOString(),
    };
}

async function saveShortComment(commentId: string, shortComment: object) {
    await writeClient.patch(commentId).set({ shortComment }).commit();
}

export async function handleShortComment(args: HandleShortCommentArgs) {
    validateArgs(args);

    await assertIsAdmin();
    await getComment(args.commentId);

    const shortComment = buildShortComment(args.shortContent);

    await saveShortComment(args.commentId, shortComment);

    return {
        commentId: args.commentId,
        shortComment,
    };
}
