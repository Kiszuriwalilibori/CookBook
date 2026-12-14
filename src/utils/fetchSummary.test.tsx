import { fetchSummary } from "./fetchSummary";
import { getOptions } from "./getOptions";
import { useAdminStore } from "@/stores";
import { initialSummary } from "./getOptions/helpers";

jest.mock("./getOptions", () => ({
    getOptions: jest.fn(),
}));

jest.mock("@/stores", () => ({
    useAdminStore: {
        getState: jest.fn(),
    },
}));

const mockGetOptions = getOptions as jest.Mock;
const mockGetState = useAdminStore.getState as jest.Mock;

describe("fetchSummary", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockGetState.mockReturnValue({ loginStatus: "user" });

        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("should return fullSummary for an admin", async () => {
        const fullSummary = {
            ...initialSummary,
            title: ["Admin recipe"],
        };

        const publicSummary = {
            ...initialSummary,
            title: ["Public recipe"],
        };

        mockGetState.mockReturnValue({ loginStatus: "admin" });
        mockGetOptions.mockResolvedValue({
            fullSummary,
            publicSummary,
            sanitizeIssues: [],
            fetchError: false,
        });

        const result = await fetchSummary();

        expect(result.summary).toEqual(fullSummary);
        expect(result.error).toBeNull();
    });

    it("should return publicSummary for a regular user", async () => {
        const fullSummary = {
            ...initialSummary,
            title: ["Admin recipe"],
        };

        const publicSummary = {
            ...initialSummary,
            title: ["Public recipe"],
        };

        mockGetOptions.mockResolvedValue({
            fullSummary,
            publicSummary,
            sanitizeIssues: [],
            fetchError: false,
        });

        const result = await fetchSummary();

        expect(result.summary).toEqual(publicSummary);
        expect(result.error).toBeNull();
    });

    it("should return a fetch error when getOptions reports a fetch failure", async () => {
        mockGetOptions.mockResolvedValue({
            fullSummary: initialSummary,
            publicSummary: initialSummary,
            sanitizeIssues: [],
            fetchError: true,
        });

        const result = await fetchSummary();

        expect(result.error).toEqual({
            code: "RECIPES_SUMMARY_FETCH_FAILED",
            message: "Nie udało się pobrać podsumowania przepisów",
        });
    });

    it("should return a sanitization error when sanitizeIssues are present", async () => {
        mockGetOptions.mockResolvedValue({
            fullSummary: initialSummary,
            publicSummary: initialSummary,
            sanitizeIssues: ["Invalid title value"],
            fetchError: false,
        });

        const result = await fetchSummary();

        expect(result.error).toEqual({
            code: "RECIPES_SUMMARY_SANITIZED",
            message: "Niektóre dane zawierały błędy i zostały oczyszczone.",
        });

        expect(console.warn).toHaveBeenCalled();
    });

    it("should return initialSummary and an error when an unexpected exception occurs", async () => {
        const error = new Error("Unexpected error");

        mockGetOptions.mockRejectedValue(error);

        const result = await fetchSummary();

        expect(result.summary).toEqual(initialSummary);
        expect(result.error).toEqual({
            code: "RECIPES_SUMMARY_FETCH_FAILED",
            message: "Nie udało się pobrać podsumowania przepisów",
        });

        expect(console.error).toHaveBeenCalledWith("❌ Failed to fetch recipes summary:", error);
    });
});
