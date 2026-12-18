import { act, cleanup, render, screen } from "@testing-library/react";

import GoogleSignInButton, { GOOGLE_INITIALIZATION_POLL_INTERVAL_MS, GOOGLE_SIGN_IN_BUTTON_TIMEOUT_MS } from "./GoogleSignInButton";

import { useIsAdminLogged } from "@/stores/useAdminStore";

jest.mock("@/stores/useAdminStore", () => ({
    useIsAdminLogged: jest.fn(),
}));

jest.mock("@/hooks", () => ({
    useGoogleSignIn: jest.fn(),
}));

jest.mock("@mui/material", () => ({
    Box: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => <div {...props}>{children}</div>,
    Button: ({ children, onClick, ...props }: React.PropsWithChildren<{ onClick?: () => void }>) => (
        <button onClick={onClick} {...props}>
            {children}
        </button>
    ),
    Paper: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
}));

jest.mock("@mui/icons-material/ArrowForward", () => () => null);

const mockedUseIsAdminLogged = useIsAdminLogged as jest.MockedFunction<typeof useIsAdminLogged>;

describe("GoogleSignInButton", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.clearAllMocks();
        mockedUseIsAdminLogged.mockReturnValue(false);

        delete (window as typeof window & { googleInitialized?: boolean }).googleInitialized;
    });

    afterEach(() => {
        cleanup();
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    it("checks Google initialization using the configured polling interval", () => {
        render(<GoogleSignInButton />);

        act(() => {
            jest.advanceTimersByTime(GOOGLE_INITIALIZATION_POLL_INTERVAL_MS - 1);
        });

        expect(screen.queryByText("Opcja kontynuacji bez logowania jest dostępna")).not.toBeInTheDocument();

        act(() => {
            window.googleInitialized = true;
            jest.advanceTimersByTime(1);
        });

        expect(screen.getByText("Opcja kontynuacji bez logowania jest dostępna")).toBeInTheDocument();
    });

    it("hides the button after the configured timeout", () => {
        render(<GoogleSignInButton />);

        expect(screen.getByRole("button", { name: "Kontynuuj bez logowania" })).toBeInTheDocument();

        act(() => {
            jest.advanceTimersByTime(GOOGLE_SIGN_IN_BUTTON_TIMEOUT_MS - 1);
        });

        expect(screen.getByRole("button", { name: "Kontynuuj bez logowania" })).toBeInTheDocument();

        act(() => {
            jest.advanceTimersByTime(1);
        });

        expect(screen.queryByRole("button", { name: "Kontynuuj bez logowania" })).not.toBeInTheDocument();
    });
});
