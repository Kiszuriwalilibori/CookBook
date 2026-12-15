/*
 * Testy sprawdzają:
 * - renderowanie menu nawigacyjnego i przycisku wylogowania Google,
 * - przekazywanie elementów nawigacji z useNavItems do komponentu Menu,
 * - wywołanie hooka useRememberAdminLoginReturnTo.
 */

import { render, screen } from "@testing-library/react";
import { Menu } from "@/components";
import { useNavItems } from "@/hooks";
import Header from "./Header";
import { useRememberAdminLoginReturnTo } from "./useRememberAdminLoginReturnTo";

jest.mock("@/components", () => ({
    Menu: jest.fn(() => <div data-testid="menu" />),
}));

jest.mock("@/hooks", () => ({
    useNavItems: jest.fn(),
}));

jest.mock("@/app/(main)/kiszuriwalilibori-admin-jestem/GoogleLogoutButton", () => ({
    __esModule: true,
    default: jest.fn(() => <div data-testid="google-logout-button" />),
}));

jest.mock("./useRememberAdminLoginReturnTo", () => ({
    useRememberAdminLoginReturnTo: jest.fn(),
}));

describe("Header", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        (useNavItems as jest.Mock).mockReturnValue([
            { label: "Home", href: "/" },
            { label: "Recipes", href: "/recipes" },
        ]);
    });

    it("renders the navigation menu and Google logout button", () => {
        render(<Header />);

        expect(screen.getByTestId("menu")).toBeInTheDocument();
        expect(screen.getByTestId("google-logout-button")).toBeInTheDocument();
    });

    it("passes navigation items to Menu", () => {
        const navItems = [
            { label: "Home", href: "/" },
            { label: "Recipes", href: "/recipes" },
        ];

        (useNavItems as jest.Mock).mockReturnValue(navItems);

        render(<Header />);

        expect(Menu).toHaveBeenCalledWith(
            expect.objectContaining({
                navItems,
            }),
            undefined
        );
    });

    it("calls useRememberAdminLoginReturnTo", () => {
        render(<Header />);

        expect(useRememberAdminLoginReturnTo).toHaveBeenCalledTimes(1);
    });
});
