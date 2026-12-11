import { writeClient } from "@/utils/writeClient";
import { getUserFavorites } from "./getUserFavorites";

jest.mock("@/utils/writeClient", () => ({
    writeClient: {
        fetch: jest.fn(),
    },
}));

const mockedFetch = writeClient.fetch as jest.Mock;

describe("getUserFavorites", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // 1. Pobiera identyfikatory ulubionych przepisów użytkownika.
    test("returns favorite recipe IDs", async () => {
        const favoriteIds = ["recipe-1", "recipe-2"];

        mockedFetch.mockResolvedValueOnce(favoriteIds);

        const result = await getUserFavorites("user-1");

        expect(result).toEqual(favoriteIds);
        expect(mockedFetch).toHaveBeenCalledTimes(1);
        expect(mockedFetch).toHaveBeenCalledWith(expect.stringContaining('_type == "favorite"'), { userId: "user-1" });
    });

    // 2. Zwraca pustą tablicę, gdy nie podano identyfikatora użytkownika.
    test("returns empty array when userId is empty", async () => {
        const result = await getUserFavorites("");

        expect(result).toEqual([]);
        expect(mockedFetch).not.toHaveBeenCalled();
    });

    // 3. Przekazuje dalej błąd pobierania danych.
    test("propagates fetch errors", async () => {
        const error = new Error("Sanity fetch failed");

        mockedFetch.mockRejectedValueOnce(error);

        await expect(getUserFavorites("user-1")).rejects.toBe(error);
    });
});
