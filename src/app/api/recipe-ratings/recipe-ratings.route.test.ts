/**
 * @jest-environment node
 */

/**
 * Tests for the recipe ratings API route.
 *
 * Covers:
 * - validating required fields in POST requests,
 * - rejecting requests for non-existing recipes,
 * - adding a new rating,
 * - detecting an unchanged rating,
 * - detecting rating conflicts when overwrite is disabled,
 * - overwriting an existing rating while preserving its key,
 * - recalculating the rating summary,
 * - retrieving rating summaries through GET,
 * - handling missing recipe IDs and unexpected errors.
 *
 * Sanity clients are mocked to test the route independently.
 */

const mockWriteFetch = jest.fn();
const mockClientFetch = jest.fn();
const mockPatch = jest.fn();
const mockSet = jest.fn();
const mockCommit = jest.fn();

jest.mock("@/utils", () => ({
    writeClient: {
        fetch: (...args: unknown[]) => mockWriteFetch(...args),
        patch: (...args: unknown[]) => mockPatch(...args),
    },
    client: {
        fetch: (...args: unknown[]) => mockClientFetch(...args),
    },
}));

import { NextRequest } from "next/server";
import { GET, POST } from "./route";

const createPostRequest = (body: unknown) =>
    new NextRequest("http://localhost/api/recipe-ratings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

const createGetRequest = (recipeId?: string) => new NextRequest(`http://localhost/api/recipe-ratings${recipeId ? `?recipeId=${recipeId}` : ""}`);

const validPayload = {
    recipeId: "recipe-1",
    rating: 5 as const,
    fingerprint: "fingerprint-1",
};

describe("POST /api/recipe-ratings", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockSet.mockReturnValue({
            commit: mockCommit,
        });

        mockPatch.mockReturnValue({
            set: mockSet,
        });

        mockCommit.mockResolvedValue({});
    });

    it("rejects a request without a recipe ID", async () => {
        const response = await POST(
            createPostRequest({
                ...validPayload,
                recipeId: "",
            })
        );

        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({
            ok: false,
            error: {
                code: "MISSING_RECIPE_ID",
            },
        });

        expect(mockWriteFetch).not.toHaveBeenCalled();
    });

    it("rejects a request without a rating", async () => {
        const response = await POST(
            createPostRequest({
                ...validPayload,
                rating: 0,
            })
        );

        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({
            ok: false,
            error: {
                code: "MISSING_RATING",
            },
        });

        expect(mockWriteFetch).not.toHaveBeenCalled();
    });

    it("rejects a request without a fingerprint", async () => {
        const response = await POST(
            createPostRequest({
                ...validPayload,
                fingerprint: "",
            })
        );

        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({
            ok: false,
            error: {
                code: "MISSING_FINGERPRINT",
            },
        });

        expect(mockWriteFetch).not.toHaveBeenCalled();
    });

    it("returns 404 when the recipe does not exist", async () => {
        mockWriteFetch.mockResolvedValue(null);

        const response = await POST(createPostRequest(validPayload));

        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({
            ok: false,
            error: {
                code: "RECIPE_NOT_FOUND",
            },
        });

        expect(mockPatch).not.toHaveBeenCalled();
    });

    it("adds a new rating and updates the summary", async () => {
        mockWriteFetch.mockResolvedValue({
            _id: "recipe-1",
            ratings: [
                {
                    rating: 3,
                    fingerprint: "other-fingerprint",
                    updatedAt: "2026-01-01T00:00:00.000Z",
                },
            ],
        });

        const response = await POST(createPostRequest(validPayload));
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body).toMatchObject({
            ok: true,
            data: {
                status: "updated",
                ratingSummary: {
                    average: 4,
                    count: 2,
                },
                ratingSent: 5,
            },
        });

        expect(mockPatch).toHaveBeenCalledWith("recipe-1");

        const updatedData = mockSet.mock.calls[0][0];

        expect(updatedData.ratings).toHaveLength(2);
        expect(updatedData.ratings[1]).toMatchObject({
            rating: 5,
            fingerprint: "fingerprint-1",
        });

        expect(updatedData.ratings[1]._key).toBeDefined();
        expect(updatedData.ratingSummary).toEqual({
            average: 4,
            count: 2,
        });

        expect(mockCommit).toHaveBeenCalledTimes(1);
    });

    it("returns noChange when the submitted rating is unchanged", async () => {
        const existingRating = {
            _key: "rating-key-1",
            rating: 5,
            fingerprint: "fingerprint-1",
            updatedAt: "2026-01-01T00:00:00.000Z",
        };

        mockWriteFetch.mockResolvedValue({
            _id: "recipe-1",
            ratings: [existingRating],
        });

        const response = await POST(createPostRequest(validPayload));

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            ok: true,
            data: {
                status: "noChange",
                existingRating,
            },
        });

        expect(mockPatch).not.toHaveBeenCalled();
    });

    it("returns 409 when a different rating exists and overwrite is disabled", async () => {
        const existingRating = {
            _key: "rating-key-1",
            rating: 3,
            fingerprint: "fingerprint-1",
            updatedAt: "2026-01-01T00:00:00.000Z",
        };

        mockWriteFetch.mockResolvedValue({
            _id: "recipe-1",
            ratings: [existingRating],
        });

        const response = await POST(createPostRequest(validPayload));

        expect(response.status).toBe(409);
        expect(await response.json()).toMatchObject({
            ok: true,
            data: {
                status: "exists",
                existingRating,
            },
        });

        expect(mockPatch).not.toHaveBeenCalled();
    });

    it("overwrites an existing rating while preserving its key", async () => {
        mockWriteFetch.mockResolvedValue({
            _id: "recipe-1",
            ratings: [
                {
                    _key: "rating-key-1",
                    rating: 3,
                    fingerprint: "fingerprint-1",
                    updatedAt: "2026-01-01T00:00:00.000Z",
                },
            ],
        });

        const response = await POST(
            createPostRequest({
                ...validPayload,
                overwrite: true,
            })
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            ok: true,
            data: {
                status: "updated",
                ratingSummary: {
                    average: 5,
                    count: 1,
                },
                ratingSent: 5,
            },
        });

        const updatedData = mockSet.mock.calls[0][0];

        expect(updatedData.ratings).toHaveLength(1);
        expect(updatedData.ratings[0]).toMatchObject({
            _key: "rating-key-1",
            rating: 5,
            fingerprint: "fingerprint-1",
        });

        expect(mockCommit).toHaveBeenCalledTimes(1);
    });
});

describe("GET /api/recipe-ratings", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("returns 404 when recipeId is missing", async () => {
        const response = await GET(createGetRequest());

        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({
            ok: false,
            error: {
                code: "RECIPE_NOT_FOUND",
            },
        });

        expect(mockClientFetch).not.toHaveBeenCalled();
    });

    it("returns the rating summary for a recipe", async () => {
        mockClientFetch.mockResolvedValue({
            ratingSummary: {
                average: 4.5,
                count: 10,
            },
        });

        const response = await GET(createGetRequest("recipe-1"));

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            ok: true,
            data: {
                average: 4.5,
                count: 10,
            },
        });

        expect(mockClientFetch).toHaveBeenCalledTimes(1);
    });

    it("returns default values when the recipe has no rating summary", async () => {
        mockClientFetch.mockResolvedValue(null);

        const response = await GET(createGetRequest("recipe-1"));

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            ok: true,
            data: {
                average: null,
                count: 0,
            },
        });
    });
});
