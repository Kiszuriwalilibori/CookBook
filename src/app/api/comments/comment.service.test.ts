/**
 * @jest-environment node
 */

/**
 * Tests for the comment service.
 *
 * Covers:
 * - rejecting spam submissions,
 * - validating required input fields,
 * - validating parent comment existence and recipe ownership,
 * - enforcing comment cooldown for non-admin users,
 * - skipping cooldown checks for administrators,
 * - rejecting comments that fail moderation,
 * - creating comments with trimmed content and the submitted fingerprint.
 *
 * External dependencies (Sanity, moderation, cooldown and authentication)
 * are mocked to test the service logic independently.
 */

import { ApiError } from "@/models/apiResponse";
import { createComment, type CreateCommentInput } from "./comment.service";

const mockCreate = jest.fn();
const mockGetDocument = jest.fn();
const mockAnalyzeComment = jest.fn();
const mockCheckCommentCooldown = jest.fn();
const mockGetUserFromCookies = jest.fn();

jest.mock("@/utils", () => ({
    writeClient: {
        create: (...args: unknown[]) => mockCreate(...args),
        getDocument: (...args: unknown[]) => mockGetDocument(...args),
    },
    analyzeComment: (...args: unknown[]) => mockAnalyzeComment(...args),
}));

jest.mock("@/app/(main)/recipes/[slug]/sections/DiscussionSection/Comments/utils", () => ({
    checkCommentCooldown: (...args: unknown[]) => mockCheckCommentCooldown(...args),
}));

jest.mock("@/utils/server/getUserFromCookies", () => ({
    getUserFromCookies: (...args: unknown[]) => mockGetUserFromCookies(...args),
}));

const validInput: CreateCommentInput = {
    recipeId: "recipe-1",
    content: "  Bardzo dobry przepis!  ",
    author: "Jan",
    fingerprint: "fingerprint-1",
};

describe("createComment", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockCreate.mockResolvedValue({});
        mockGetDocument.mockResolvedValue(null);
        mockAnalyzeComment.mockResolvedValue({ valid: true });
        mockCheckCommentCooldown.mockResolvedValue({
            allowed: true,
            remainingSeconds: 0,
        });
        mockGetUserFromCookies.mockResolvedValue({ isAdmin: false });
    });

    it("rejects spam when the website field is filled", async () => {
        await expect(
            createComment({
                ...validInput,
                website: "spam.example",
            })
        ).rejects.toMatchObject({
            code: "SPAM_DETECTED",
            status: 400,
        });

        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects input with missing required fields", async () => {
        await expect(
            createComment({
                ...validInput,
                fingerprint: "",
            })
        ).rejects.toMatchObject({
            code: "MISSING_FIELDS",
            status: 400,
        });

        expect(mockGetUserFromCookies).not.toHaveBeenCalled();
    });

    it("rejects a reply when the parent comment does not exist", async () => {
        mockGetDocument.mockResolvedValue(null);

        await expect(
            createComment({
                ...validInput,
                parentId: "parent-1",
            })
        ).rejects.toMatchObject({
            code: "INVALID_PARENT",
            status: 400,
        });

        expect(mockGetDocument).toHaveBeenCalledWith("parent-1");
        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects a reply when the parent belongs to another recipe", async () => {
        mockGetDocument.mockResolvedValue({
            recipeId: "another-recipe",
        });

        await expect(
            createComment({
                ...validInput,
                parentId: "parent-1",
            })
        ).rejects.toBeInstanceOf(ApiError);

        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects a comment when the cooldown is active", async () => {
        mockCheckCommentCooldown.mockResolvedValue({
            allowed: false,
            remainingSeconds: 30,
        });

        await expect(createComment(validInput)).rejects.toMatchObject({
            code: "COMMENT_COOLDOWN",
            status: 429,
        });

        expect(mockCheckCommentCooldown).toHaveBeenCalledWith("fingerprint-1");
        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("does not check cooldown for an administrator", async () => {
        mockGetUserFromCookies.mockResolvedValue({ isAdmin: true });

        await createComment(validInput);

        expect(mockCheckCommentCooldown).not.toHaveBeenCalled();
        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                isAdmin: true,
                fingerprint: "fingerprint-1",
            })
        );
    });

    it("rejects a comment that fails moderation", async () => {
        mockAnalyzeComment.mockResolvedValue({ valid: false });

        await expect(createComment(validInput)).rejects.toMatchObject({
            code: "COMMENT_REJECTED",
            status: 400,
        });

        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("creates a comment with trimmed content and fingerprint", async () => {
        const result = await createComment(validInput);

        expect(mockAnalyzeComment).toHaveBeenCalledWith(validInput.content);

        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                _type: "recipeComment",
                recipeId: "recipe-1",
                parentId: null,
                content: "Bardzo dobry przepis!",
                author: "Jan",
                fingerprint: "fingerprint-1",
                isAdmin: false,
                likes: [],
            })
        );

        expect(result.comment).toEqual(mockCreate.mock.calls[0][0]);
    });
    describe("input validation", () => {
        it("rejects a non-object input", async () => {
            await expect(createComment(null as unknown as CreateCommentInput)).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });

            expect(mockGetUserFromCookies).not.toHaveBeenCalled();
        });

        it("rejects a non-string content", async () => {
            await expect(
                createComment({
                    ...validInput,
                    content: 123 as unknown as string,
                })
            ).rejects.toMatchObject({
                code: "MISSING_FIELDS",
                status: 400,
            });

            expect(mockGetUserFromCookies).not.toHaveBeenCalled();
        });

        it("rejects an author shorter than the minimum", async () => {
            await expect(
                createComment({
                    ...validInput,
                    author: "A",
                })
            ).rejects.toMatchObject({
                code: "INVALID_COMMENT",
                status: 400,
            });

            expect(mockGetUserFromCookies).not.toHaveBeenCalled();
        });

        it("rejects an author longer than the maximum", async () => {
            await expect(
                createComment({
                    ...validInput,
                    author: "A".repeat(41),
                })
            ).rejects.toMatchObject({
                code: "INVALID_COMMENT",
                status: 400,
            });
        });

        it("rejects content longer than the maximum", async () => {
            await expect(
                createComment({
                    ...validInput,
                    content: "abcde".repeat(201),
                })
            ).rejects.toMatchObject({
                code: "INVALID_COMMENT",
                status: 400,
            });

            expect(mockAnalyzeComment).not.toHaveBeenCalled();
            expect(mockCreate).not.toHaveBeenCalled();
        });

        it("rejects content containing HTML", async () => {
            await expect(
                createComment({
                    ...validInput,
                    content: "Dobry przepis <script>alert(1)</script>",
                })
            ).rejects.toMatchObject({
                code: "INVALID_COMMENT",
                status: 400,
            });
        });

        it("rejects content containing a banned word", async () => {
            await expect(
                createComment({
                    ...validInput,
                    content: "To jest casino",
                })
            ).rejects.toMatchObject({
                code: "INVALID_COMMENT",
                status: 400,
            });
        });

        it("rejects a non-string parentId", async () => {
            await expect(
                createComment({
                    ...validInput,
                    parentId: 123 as unknown as string,
                })
            ).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });

            expect(mockGetDocument).not.toHaveBeenCalled();
        });

        it("rejects a non-string website", async () => {
            await expect(
                createComment({
                    ...validInput,
                    website: 123 as unknown as string,
                })
            ).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });
        });
    });
});
