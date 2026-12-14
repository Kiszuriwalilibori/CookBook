import { getOptions } from "./getOptions";
import { client } from "../client";

jest.mock("../client", () => ({
    client: {
        fetch: jest.fn(),
    },
}));

const mockFetch = client.fetch as jest.Mock;

describe("getOptions", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("should return sanitized and sorted summaries when fetching succeeds", async () => {
        mockFetch.mockResolvedValue({
            fullSummary: {
                title: ["Zupa", "Bigos"],
            },
            goodSummary: {
                title: ["Makaron", "Barszcz"],
            },
        });

        const result = await getOptions();

        expect(result.fetchError).toBe(false);
        expect(result.sanitizeIssues).toEqual([]);
        expect(result.fullSummary.title).toEqual(["Bigos", "Zupa"]);
        expect(result.publicSummary.title).toEqual(["Barszcz", "Makaron"]);
    });

    it("should return initial summaries without fetch error when the document does not exist", async () => {
        mockFetch.mockResolvedValue(null);

        const result = await getOptions();

        expect(result.fetchError).toBe(false);
        expect(result.sanitizeIssues).toEqual([]);
        expect(result.fullSummary).toEqual(result.publicSummary);
    });

    it("should return initial summaries and fetchError when fetching fails", async () => {
        const error = new Error("Sanity connection failed");
        mockFetch.mockRejectedValue(error);

        const result = await getOptions();

        expect(result.fetchError).toBe(true);
        expect(result.fullSummary).toEqual(result.publicSummary);
        expect(result.sanitizeIssues).toEqual([]);
        expect(console.error).toHaveBeenCalledWith("Error fetching recipes summary:", error);
    });
});
