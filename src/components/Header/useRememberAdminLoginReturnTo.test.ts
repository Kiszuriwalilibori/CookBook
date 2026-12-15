/*
 * Testy sprawdzają:
 * - zapisywanie aktualnej ścieżki w sessionStorage,
 * - pomijanie strony logowania administratora i zachowanie wcześniej zapisanej ścieżki powrotnej.
 */

import { renderHook } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { useRememberAdminLoginReturnTo } from "./useRememberAdminLoginReturnTo";

jest.mock("next/navigation", () => ({
    usePathname: jest.fn(),
}));

describe("useRememberAdminLoginReturnTo", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
    });

    it("saves the current pathname in sessionStorage", () => {
        (usePathname as jest.Mock).mockReturnValue("/recipes/test-recipe");

        renderHook(() => useRememberAdminLoginReturnTo());

        expect(sessionStorage.getItem("adminLoginReturnTo")).toBe("/recipes/test-recipe");
    });

    it("does not overwrite the saved pathname on the admin login page", () => {
        sessionStorage.setItem("adminLoginReturnTo", "/recipes/test-recipe");
        (usePathname as jest.Mock).mockReturnValue("/kiszuriwalilibori-admin-jestem");

        renderHook(() => useRememberAdminLoginReturnTo());

        expect(sessionStorage.getItem("adminLoginReturnTo")).toBe("/recipes/test-recipe");
    });
});
