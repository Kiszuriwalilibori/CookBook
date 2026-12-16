/**
 * Testy komponentu CommentForm.
 *
 * 1. Sprawdza renderowanie pola autora dla użytkownika niebędącego administratorem.
 * 2. Sprawdza brak pola autora dla administratora.
 * 3. Sprawdza renderowanie opcji krótkiego komentarza dla administratora odpowiadającego na istniejący komentarz.
 * 4. Sprawdza brak opcji krótkiego komentarza dla administratora tworzącego nowy komentarz.
 * 5. Sprawdza brak opcji krótkiego komentarza dla zwykłego użytkownika odpowiadającego na istniejący komentarz.
 * 6. Sprawdza obecność pola treści komentarza.
 * 7. Sprawdza obecność pola honeypot.
 */

import { render, screen } from "@testing-library/react";
import CommentForm from "./CommentForm";

jest.mock("@/stores", () => ({
    useIsAdminLogged: jest.fn(),
}));

jest.mock("@/hooks", () => ({
    useMessage: () => ({
        error: jest.fn(),
        success: jest.fn(),
    }),
}));

import { useIsAdminLogged } from "@/stores";

const mockedUseIsAdminLogged = useIsAdminLogged as jest.MockedFunction<typeof useIsAdminLogged>;

describe("CommentForm", () => {
    const defaultProps = {
        onSubmitNormalComment: jest.fn().mockResolvedValue(undefined),
        renderAsModal: true,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders the author field for a non-admin user", () => {
        mockedUseIsAdminLogged.mockReturnValue(false);

        render(<CommentForm {...defaultProps} />);

        expect(document.getElementById("Author Text Field Row")).toBeInTheDocument();
    });

    it("does not render the author field for an admin", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(<CommentForm {...defaultProps} />);

        expect(document.getElementById("Author Text Field Row")).not.toBeInTheDocument();
    });

    it("renders the short comment option for an admin replying to an existing comment", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(<CommentForm {...defaultProps} commentId="comment-1" />);

        expect(screen.getByRole("checkbox")).toBeInTheDocument();
    });

    it("does not render the short comment option for an admin creating a new comment", () => {
        mockedUseIsAdminLogged.mockReturnValue(true);

        render(<CommentForm {...defaultProps} />);

        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });

    it("does not render the short comment option for a non-admin user", () => {
        mockedUseIsAdminLogged.mockReturnValue(false);

        render(<CommentForm {...defaultProps} commentId="comment-1" />);

        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });

    it("always renders the content field and honeypot", () => {
        mockedUseIsAdminLogged.mockReturnValue(false);

        render(<CommentForm {...defaultProps} />);

        expect(document.getElementById("Content Text Field Row")).toBeInTheDocument();
        expect(document.querySelector('input[name="website"]')).toBeInTheDocument();
    });
});
