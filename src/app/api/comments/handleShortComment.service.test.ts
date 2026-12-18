/**
 * @jest-environment node
 */

/**
 * Tests for short comment handling.
 *
 * Covers:
 * - validating the input shape,
 * - validating short comment content,
 * - enforcing the short comment length limit,
 * - checking administrator permissions,
 * - checking whether the target comment exists,
 * - saving a valid short comment.
 *
 * External dependencies (Sanity and authentication)
 * are mocked to test the service logic independently.
 */

import { handleShortComment, type HandleShortCommentArgs } from "./handleShortComment.service";
const mockGetDocument = jest.fn();
const mockGetUserFromCookies = jest.fn();
const mockPatch = jest.fn();
const mockSet = jest.fn();
const mockCommit = jest.fn();

jest.mock("@/utils", () => ({
    client: {
        getDocument: (...args: unknown[]) => mockGetDocument(...args),
    },
    writeClient: {
        patch: (...args: unknown[]) => mockPatch(...args),
    },
}));

jest.mock("@/utils/server/getUserFromCookies", () => ({
    getUserFromCookies: (...args: unknown[]) => mockGetUserFromCookies(...args),
}));

const validArgs: HandleShortCommentArgs = {
    commentId: "comment-1",
    shortContent: "Bardzo dobry komentarz!",
};

describe("handleShortComment", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockGetDocument.mockResolvedValue({ _id: "comment-1" });
        mockGetUserFromCookies.mockResolvedValue({ isAdmin: true });

        mockPatch.mockReturnValue({ set: mockSet });
        mockSet.mockReturnValue({ commit: mockCommit });
        mockCommit.mockResolvedValue({});
    });

    describe("input validation", () => {
        it("rejects a non-object input", async () => {
            await expect(handleShortComment(null as unknown as HandleShortCommentArgs)).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });
        });

        it("rejects an empty commentId", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    commentId: "",
                })
            ).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });
        });

        it("rejects a non-string shortContent", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: 123 as unknown as string,
                })
            ).rejects.toMatchObject({
                code: "INVALID_INPUT",
                status: 400,
            });
        });

        it("rejects whitespace-only content", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: "   ",
                })
            ).rejects.toMatchObject({
                code: "EMPTY_SHORT_COMMENT",
                status: 400,
            });
        });

        it("accepts content at the maximum length", async () => {
            await handleShortComment({
                ...validArgs,
                shortContent: "abcde".repeat(60),
            });

            expect(mockCommit).toHaveBeenCalled();
        });

        it("rejects content longer than the maximum length", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: "abcde".repeat(60) + "a",
                })
            ).rejects.toMatchObject({
                code: "SHORT_COMMENT_TOO_LONG",
                status: 400,
            });

            expect(mockCommit).not.toHaveBeenCalled();
        });

        it("rejects too many repeated characters", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: "aaaaaa",
                })
            ).rejects.toMatchObject({
                code: "INVALID_SHORT_COMMENT",
                status: 400,
            });
        });

        it("rejects HTML content", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: "<b>Dobry komentarz</b>",
                })
            ).rejects.toMatchObject({
                code: "INVALID_SHORT_COMMENT",
                status: 400,
            });
        });

        it("rejects content containing a banned word", async () => {
            await expect(
                handleShortComment({
                    ...validArgs,
                    shortContent: "To jest casino",
                })
            ).rejects.toMatchObject({
                code: "INVALID_SHORT_COMMENT",
                status: 400,
            });
        });
    });

    describe("authorization", () => {
        it("rejects a non-administrator", async () => {
            mockGetUserFromCookies.mockResolvedValue({ isAdmin: false });

            await expect(handleShortComment(validArgs)).rejects.toMatchObject({
                code: "FORBIDDEN",
                status: 403,
            });

            expect(mockGetDocument).not.toHaveBeenCalled();
            expect(mockCommit).not.toHaveBeenCalled();
        });
    });

    describe("comment existence", () => {
        it("rejects a short comment when the target comment does not exist", async () => {
            mockGetDocument.mockResolvedValue(null);

            await expect(handleShortComment(validArgs)).rejects.toMatchObject({
                code: "COMMENT_NOT_FOUND",
                status: 404,
            });

            expect(mockCommit).not.toHaveBeenCalled();
        });
    });

    describe("saving", () => {
        it("saves a short comment with trimmed content", async () => {
            const result = await handleShortComment({
                ...validArgs,
                shortContent: "  Bardzo dobry komentarz!  ",
            });

            expect(mockGetDocument).toHaveBeenCalledWith("comment-1");
            expect(mockPatch).toHaveBeenCalledWith("comment-1");

            expect(mockSet).toHaveBeenCalledWith({
                shortComment: expect.objectContaining({
                    content: "Bardzo dobry komentarz!",
                }),
            });

            expect(mockCommit).toHaveBeenCalled();

            expect(result).toEqual({
                commentId: "comment-1",
                shortComment: expect.objectContaining({
                    content: "Bardzo dobry komentarz!",
                }),
            });
        });
    });
});
