/*
================================================================================
TESTY KOMPONENTU ShortCommentItem
================================================================================

1. Wyświetla komponent, gdy komentarz zawiera shortComment.

2. Wyświetla treść krótkiego komentarza.

3. Nie wyświetla komponentu, gdy komentarz nie zawiera shortComment.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import { RecipeComment } from "@/types";
import ShortCommentItem from "./ShortCommentItem";

const comment = {
    _id: "comment-1",
    recipeId: "recipe-1",
    parentId: null,
    content: "Treść zwykłego komentarza",
    author: "Testowy użytkownik",
    createdAt: "2026-12-16T12:00:00.000Z",
    fingerprint: "test-fingerprint",
    likes: [],
    shortComment: {
        content: "Krótki komentarz autora",
        createdAt: "2026-12-16T12:00:00.000Z",
    },
} as RecipeComment;

describe("ShortCommentItem", () => {
    it("renders the component when comment contains shortComment", () => {
        render(<ShortCommentItem comment={comment} />);

        expect(screen.getByTestId("short-comment-item")).toBeInTheDocument();
    });

    it("renders the short comment content", () => {
        render(<ShortCommentItem comment={comment} />);

        expect(screen.getByText("Krótki komentarz autora")).toBeInTheDocument();
    });

    it("does not render the component when comment has no shortComment", () => {
        render(<ShortCommentItem comment={{ ...comment, shortComment: undefined }} />);

        expect(screen.queryByTestId("short-comment-item")).not.toBeInTheDocument();
    });
});
