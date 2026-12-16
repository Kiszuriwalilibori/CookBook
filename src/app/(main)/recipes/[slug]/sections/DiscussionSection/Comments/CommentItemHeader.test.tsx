/*
================================================================================
TESTY KOMPONENTU CommentItemHeader
================================================================================

1. Sprawdza wyświetlanie autora komentarza.
2. Sprawdza wyświetlanie daty jako elementu semantycznego time.
3. Sprawdza przekazanie daty utworzenia do atrybutu datetime.
4. Sprawdza wyświetlanie avatara administratora.
5. Sprawdza wyświetlanie oznaczenia autora dla komentarza administratora.
6. Sprawdza brak avatara dla komentarza zwykłego użytkownika.
7. Sprawdza brak oznaczenia autora dla komentarza zwykłego użytkownika.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import CommentItemHeader from "./CommentItemHeader";

describe("CommentItemHeader", () => {
    const defaultProps = {
        author: "Jan Kowalski",
        createdAt: "2026-12-16T12:00:00.000Z",
        isAdminComment: false,
        relativeTime: "wartość względna",
        absoluteDate: "wartość bezwzględna",
        isOwnComment: false,
    };

    it("renders the comment author", () => {
        render(<CommentItemHeader {...defaultProps} />);

        expect(screen.getByTestId("comment-item-author")).toHaveTextContent(defaultProps.author);
    });

    it("renders the comment date as a time element", () => {
        render(<CommentItemHeader {...defaultProps} />);

        expect(screen.getByTestId("comment-item-date").tagName).toBe("TIME");
    });

    it("sets the comment creation date as the datetime attribute", () => {
        render(<CommentItemHeader {...defaultProps} />);

        expect(screen.getByTestId("comment-item-date")).toHaveAttribute("datetime", defaultProps.createdAt);
    });

    it("renders the administrator avatar", () => {
        render(<CommentItemHeader {...defaultProps} isAdminComment />);

        expect(screen.getByTestId("comment-admin-avatar")).toBeInTheDocument();
    });

    it("renders the administrator author badge", () => {
        render(<CommentItemHeader {...defaultProps} isAdminComment />);

        expect(screen.getByTestId("comment-admin-chip")).toBeInTheDocument();
    });

    it("does not render the administrator avatar for a regular comment", () => {
        render(<CommentItemHeader {...defaultProps} />);

        expect(screen.queryByTestId("comment-admin-avatar")).not.toBeInTheDocument();
    });

    it("does not render the administrator badge for a regular comment", () => {
        render(<CommentItemHeader {...defaultProps} />);

        expect(screen.queryByTestId("comment-admin-chip")).not.toBeInTheDocument();
    });
});
