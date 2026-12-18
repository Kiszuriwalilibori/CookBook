// import { nanoid } from "nanoid";
// import { analyzeComment, writeClient } from "@/utils";
// import { checkCommentCooldown } from "@/app/(main)/recipes/[slug]/sections/DiscussionSection/Comments/utils";
// import { getUserFromCookies } from "@/utils/server/getUserFromCookies";
// import { ApiError } from "@/models/apiResponse";

// export type CreateCommentInput = {
//     recipeId: string;
//     content: string;
//     author: string;
//     fingerprint: string;
//     parentId?: string;
//     website?: string;
// };

// function assertNotSpam(website?: string) {
//     if (website) {
//         throw new ApiError("SPAM_DETECTED", "Wykryto próbę spamu", 400);
//     }
// }

// function validateInput(input: CreateCommentInput) {
//     const { recipeId, content, author, fingerprint } = input;

//     if (!recipeId || !content?.trim() || !author || !fingerprint) {
//         throw new ApiError("MISSING_FIELDS", "Brak wymaganych pól", 400);
//     }
// }

// async function assertParentValid(parentId?: string, recipeId?: string) {
//     if (!parentId) return;

//     const parent = await writeClient.getDocument(parentId);

//     if (!parent || parent.recipeId !== recipeId) {
//         throw new ApiError("INVALID_PARENT", "Nieprawidłowy komentarz nadrzędny", 400);
//     }
// }

// async function assertCooldown(fingerprint: string) {
//     const cooldown = await checkCommentCooldown(fingerprint);

//     if (!cooldown.allowed) {
//         throw new ApiError("COMMENT_COOLDOWN", `Odczekaj ${cooldown.remainingSeconds} sekund`, 429);
//     }
// }

// async function moderate(content: string) {
//     const result = await analyzeComment(content);

//     if (!result.valid) {
//         throw new ApiError("COMMENT_REJECTED", "Komentarz nie przeszedł moderacji", 400);
//     }

//     // return result;
// }

// function buildComment(input: CreateCommentInput, isAdmin: boolean) {
//     return {
//         _type: "recipeComment",
//         _id: `comment-${nanoid()}`,

//         recipeId: input.recipeId,
//         parentId: input.parentId || null,

//         content: input.content.trim(),
//         author: input.author,
//         isAdmin,

//         createdAt: new Date().toISOString(),
//         fingerprint: input.fingerprint,
//         likes: [],
//     };
// }

// export async function createComment(input: CreateCommentInput) {
//     // 1. spam
//     assertNotSpam(input.website);

//     // 2. validation
//     validateInput(input);

//     // 3. relations
//     await assertParentValid(input.parentId, input.recipeId);

//     // 4. auth
//     const currentUser = await getUserFromCookies();
//     const isAdmin = currentUser?.isAdmin ?? false;

//     // 5. rate limit
//     if (!isAdmin) {
//         await assertCooldown(input.fingerprint);
//     }

//     // 6. moderation
//     await moderate(input.content);

//     // 7. build entity
//     const comment = buildComment(input, isAdmin);

//     // 8. persist
//     await writeClient.create(comment);

//     return { comment };
// }
import { nanoid } from "nanoid";
import { analyzeComment, writeClient } from "@/utils";
import { checkCommentCooldown } from "@/app/(main)/recipes/[slug]/sections/DiscussionSection/Comments/utils";
import { getUserFromCookies } from "@/utils/server/getUserFromCookies";
import { ApiError } from "@/models/apiResponse";
import validateComment from "@/utils/commentValidation.ts/validateComments";

export type CreateCommentInput = {
    recipeId: string;
    content: string;
    author: string;
    fingerprint: string;
    parentId?: string | null;
    website?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateInput(input: unknown): asserts input is CreateCommentInput {
    if (!isRecord(input)) {
        throw new ApiError("INVALID_INPUT", "Nieprawidłowe dane komentarza", 400);
    }

    const { recipeId, content, author, fingerprint, parentId, website } = input;

    if (typeof recipeId !== "string" || !recipeId.trim() || typeof content !== "string" || !content.trim() || typeof author !== "string" || !author.trim() || typeof fingerprint !== "string" || !fingerprint.trim()) {
        throw new ApiError("MISSING_FIELDS", "Brak wymaganych pól", 400);
    }

    if ((parentId !== undefined && parentId !== null && typeof parentId !== "string") || (website !== undefined && typeof website !== "string")) {
        throw new ApiError("INVALID_INPUT", "Nieprawidłowy format danych komentarza", 400);
    }

    if (parentId !== undefined && parentId !== null && !parentId.trim()) {
        throw new ApiError("INVALID_INPUT", "Nieprawidłowy identyfikator komentarza nadrzędnego", 400);
    }

    const validation = validateComment({ author, content });

    if (!validation.isValid) {
        throw new ApiError("INVALID_COMMENT", `Komentarz nie spełnia wymagań walidacji: ${[...validation.authorErrors, ...validation.contentErrors].join(", ")}`, 400);
    }
}

function assertNotSpam(website?: string) {
    if (website) {
        throw new ApiError("SPAM_DETECTED", "Wykryto próbę spamu", 400);
    }
}

async function assertParentValid(parentId?: string | null, recipeId?: string) {
    if (!parentId) return;

    const parent = await writeClient.getDocument(parentId);

    if (!parent || parent.recipeId !== recipeId) {
        throw new ApiError("INVALID_PARENT", "Nieprawidłowy komentarz nadrzędny", 400);
    }
}

async function assertCooldown(fingerprint: string) {
    const cooldown = await checkCommentCooldown(fingerprint);

    if (!cooldown.allowed) {
        throw new ApiError("COMMENT_COOLDOWN", `Odczekaj ${cooldown.remainingSeconds} sekund`, 429);
    }
}

async function moderate(content: string) {
    const result = await analyzeComment(content);

    if (!result.valid) {
        throw new ApiError("COMMENT_REJECTED", "Komentarz nie przeszedł moderacji", 400);
    }
}

function buildComment(input: CreateCommentInput, isAdmin: boolean) {
    return {
        _type: "recipeComment",
        _id: `comment-${nanoid()}`,

        recipeId: input.recipeId,
        parentId: input.parentId || null,

        content: input.content.trim(),
        author: input.author.trim(),
        isAdmin,

        createdAt: new Date().toISOString(),
        fingerprint: input.fingerprint,
        likes: [],
    };
}

export async function createComment(input: CreateCommentInput) {
    // 1. validation
    validateInput(input);

    // 2. spam
    assertNotSpam(input.website);

    // 3. relations
    await assertParentValid(input.parentId, input.recipeId);

    // 4. auth
    const currentUser = await getUserFromCookies();
    const isAdmin = currentUser?.isAdmin ?? false;

    // 5. rate limit
    if (!isAdmin) {
        await assertCooldown(input.fingerprint);
    }

    // 6. moderation
    await moderate(input.content);

    // 7. build entity
    const comment = buildComment(input, isAdmin);

    // 8. persist
    await writeClient.create(comment);

    return { comment };
}
