/**
 * @jest-environment node
 */

/**
 * Tests for the comment like service.
 *
 * Covers:
 * - rejecting requests without a comment ID or fingerprint,
 * - rejecting likes for comments that do not exist,
 * - adding a fingerprint to the likes list,
 * - removing an existing fingerprint from the likes list.
 *
 * Sanity operations are mocked to test the service logic independently.
 */

const mockGetDocument = jest.fn();
const mockPatch = jest.fn();
const mockCommit = jest.fn();

jest.mock("@/utils", () => ({
    writeClient: {
        getDocument: (...args: unknown[]) => mockGetDocument(...args),
        patch: (...args: unknown[]) => mockPatch(...args),
    },
}));

import { ApiError } from "@/models/apiResponse";
import { handleLike } from "./like.service";

describe("handleLike", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockCommit.mockResolvedValue({});
        mockPatch.mockReturnValue({
            set: jest.fn().mockReturnValue({
                commit: mockCommit,
            }),
            setIfMissing: jest.fn().mockReturnValue({
                append: jest.fn().mockReturnValue({
                    commit: mockCommit,
                }),
            }),
        });
    });

    it("rejects a request without a fingerprint", async () => {
        await expect(
            handleLike({
                commentId: "comment-1",
                fingerprint: "",
            })
        ).rejects.toMatchObject({
            code: "INVALID_INPUT",
            status: 400,
        });

        expect(mockGetDocument).not.toHaveBeenCalled();
    });

    it("rejects a request without a comment ID", async () => {
        await expect(
            handleLike({
                commentId: "",
                fingerprint: "fingerprint-1",
            })
        ).rejects.toBeInstanceOf(ApiError);

        expect(mockGetDocument).not.toHaveBeenCalled();
    });

    it("rejects a like when the comment does not exist", async () => {
        mockGetDocument.mockResolvedValue(null);

        await expect(
            handleLike({
                commentId: "comment-1",
                fingerprint: "fingerprint-1",
            })
        ).rejects.toMatchObject({
            code: "COMMENT_NOT_FOUND",
            status: 404,
        });

        expect(mockGetDocument).toHaveBeenCalledWith("comment-1");
        expect(mockPatch).not.toHaveBeenCalled();
    });

    it("adds the fingerprint when the comment has not been liked yet", async () => {
        mockGetDocument.mockResolvedValue({
            likes: ["other-fingerprint"],
        });

        const result = await handleLike({
            commentId: "comment-1",
            fingerprint: "fingerprint-1",
        });

        expect(result).toEqual({
            commentId: "comment-1",
            likes: ["other-fingerprint", "fingerprint-1"],
            liked: true,
        });

        expect(mockPatch).toHaveBeenCalledWith("comment-1");
        expect(mockCommit).toHaveBeenCalledTimes(1);
    });

    it("removes the fingerprint when the comment has already been liked", async () => {
        mockGetDocument.mockResolvedValue({
            likes: ["fingerprint-1", "other-fingerprint"],
        });

        const result = await handleLike({
            commentId: "comment-1",
            fingerprint: "fingerprint-1",
        });

        expect(result).toEqual({
            commentId: "comment-1",
            likes: ["other-fingerprint"],
            liked: false,
        });

        expect(mockPatch).toHaveBeenCalledWith("comment-1");
        expect(mockCommit).toHaveBeenCalledTimes(1);
    });
});
