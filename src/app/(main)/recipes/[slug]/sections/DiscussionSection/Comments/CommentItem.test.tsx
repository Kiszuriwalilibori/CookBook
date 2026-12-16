/*
================================================================================
TESTY KOMPONENTU CommentItem
================================================================================

1. Wyświetlanie autora komentarza.
2. Wyświetlanie treści komentarza.
3. Przekazywanie danych komentarza do hooka useLikeComment.
4. Przekazywanie fingerprintu użytkownika do checkIsOwnComment.
5. Wyświetlanie prawidłowej liczby polubień.
6. Wywoływanie handleLike po kliknięciu przycisku polubienia.
7. Wyświetlanie skróconego komentarza, gdy istnieje.
8. Niewyświetlanie skróconego komentarza, gdy jest pusty.
9. Wyświetlanie formularza odpowiedzi po jego otwarciu.
10. Niewyświetlanie formularza odpowiedzi, gdy jest zamknięty.
11. Wyświetlanie wskaźnika ładowania podczas dodawania odpowiedzi.
12. Wyświetlanie wskaźnika ładowania podczas dodawania skróconego komentarza.
13. Wyświetlanie przycisku rozwijania ukrytych odpowiedzi.
14. Ustawianie aria-expanded na false, gdy odpowiedzi są ukryte.
15. Ustawianie aria-controls na identyfikator kontenera odpowiedzi.
16. Wywoływanie toggleRepliesVisibility po kliknięciu przycisku.
17. Niewyświetlanie komentarza, gdy fingerprint użytkownika jest niedostępny.

================================================================================
*/

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useFingerprint } from "@/hooks";
import { RecipeComment } from "@/types";

import CommentItem from "./CommentItem";

import { checkIsOwnComment, getAbsoluteCommentDate, getRelativeTime, useLikeAnimation, useLikeComment, useReplyComment, useSetInitialFocusInCommentItem, useShortComment } from "./utils";

import { useRepliesVisibility } from "./utils/useRepliesVisibility";

jest.mock("@/hooks", () => ({
    useFingerprint: jest.fn(),
}));

jest.mock("@/components", () => ({
    LoadingIndicator: ({ open, prompt }: { open: boolean; prompt: string }) => (open ? <div role="status">{prompt}</div> : null),
}));

jest.mock("./CommentItemHeader", () => ({
    __esModule: true,
    default: ({ author }: { author: string }) => <div data-testid="comment-header">{author}</div>,
}));

jest.mock("./LikeItButton", () => ({
    __esModule: true,
    default: ({ alreadyLiked, likesCount, isLiking, onLike }: { alreadyLiked: boolean; likesCount: number; isLiking: boolean; animate: boolean; onLike: () => void }) => (
        <button type="button" data-testid="like-button" data-already-liked={alreadyLiked} data-likes-count={likesCount} data-is-liking={isLiking} onClick={onLike}>
            Like
        </button>
    ),
}));

jest.mock("./ReplyButton", () => ({
    ReplyButton: ({ onToggle, author }: { onToggle: () => void; commentId: string; author: string }) => (
        <button type="button" onClick={onToggle}>
            Odpowiedz {author}
        </button>
    ),
}));

jest.mock("./ReplyCollapse", () => ({
    __esModule: true,
    default: ({ open, children }: { open: boolean; children: React.ReactNode; commentId: string }) => (open ? <div data-testid="reply-collapse">{children}</div> : null),
}));

jest.mock("./CommentForm/CommentForm", () => ({
    __esModule: true,
    default: () => <div data-testid="comment-form">Comment form</div>,
}));

jest.mock("./utils", () => ({
    checkIsOwnComment: jest.fn(),
    getAbsoluteCommentDate: jest.fn(),
    getRelativeTime: jest.fn(),
    useLikeAnimation: jest.fn(),
    useLikeComment: jest.fn(),
    useReplyComment: jest.fn(),
    useSetInitialFocusInCommentItem: jest.fn(),
    useShortComment: jest.fn(),
}));

jest.mock("./utils/useRepliesVisibility", () => ({
    useRepliesVisibility: jest.fn(),
}));

const mockUseFingerprint = useFingerprint as jest.Mock;

const mockCheckIsOwnComment = checkIsOwnComment as jest.Mock;
const mockGetAbsoluteCommentDate = getAbsoluteCommentDate as jest.Mock;
const mockGetRelativeTime = getRelativeTime as jest.Mock;

const mockUseLikeAnimation = useLikeAnimation as jest.Mock;
const mockUseLikeComment = useLikeComment as jest.Mock;
const mockUseReplyComment = useReplyComment as jest.Mock;
const mockUseSetInitialFocus = useSetInitialFocusInCommentItem as jest.Mock;
const mockUseShortComment = useShortComment as jest.Mock;
const mockUseRepliesVisibility = useRepliesVisibility as jest.Mock;

const mockHandleAddComment = jest.fn();

const comment: RecipeComment = {
    _id: "comment-1",
    recipeId: "recipe-1",
    parentId: null,
    author: "Jan",
    content: "Świetny przepis!",
    createdAt: "2026-08-24T12:00:00Z",
    fingerprint: "other-fingerprint",
    likes: ["fingerprint-2", "fingerprint-3"],
    isAdmin: false,
    replies: [],
    shortComment: undefined,
};

function renderComment(commentOverride?: Partial<RecipeComment>) {
    return render(<CommentItem comment={{ ...comment, ...commentOverride }} recipeId="recipe-1" handleAddComment={mockHandleAddComment} />);
}

beforeEach(() => {
    jest.clearAllMocks();

    mockUseFingerprint.mockReturnValue("user-fingerprint");

    mockUseSetInitialFocus.mockReturnValue({
        current: null,
    });

    mockCheckIsOwnComment.mockReturnValue(false);
    mockGetRelativeTime.mockReturnValue("wczoraj");
    mockGetAbsoluteCommentDate.mockReturnValue("24 sierpnia 2026");

    mockUseLikeAnimation.mockReturnValue({
        animateLike: false,
        triggerLikeAnimation: jest.fn(),
    });

    mockUseLikeComment.mockReturnValue({
        likes: ["fingerprint-2", "fingerprint-3"],
        setLikes: jest.fn(),
        alreadyLiked: false,
        isLiking: false,
        handleLike: jest.fn(),
    });

    mockUseReplyComment.mockReturnValue({
        formOpen: false,
        isReplySubmitting: false,
        handleReplySubmit: jest.fn(),
        handleReplyCancel: jest.fn(),
        toggleReplyForm: jest.fn(),
    });

    mockUseShortComment.mockReturnValue({
        shortComment: "",
        setShortComment: jest.fn(),
        isShortCommentSubmitting: false,
        handleAddShortComment: jest.fn(),
    });

    mockUseRepliesVisibility.mockReturnValue({
        showReplies: false,
        visibleReplies: [],
        hiddenRepliesCount: 0,
        toggleRepliesVisibility: jest.fn(),
    });
});

describe("CommentItem", () => {
    it("renders the comment author", () => {
        renderComment();

        expect(screen.getByTestId("comment-header")).toHaveTextContent("Jan");
    });

    it("renders the comment content", () => {
        renderComment();

        expect(screen.getByText("Świetny przepis!")).toBeInTheDocument();
    });

    it("passes comment data to useLikeComment", () => {
        renderComment();

        expect(mockUseLikeComment).toHaveBeenCalledWith({
            commentId: "comment-1",
            fingerprint: "user-fingerprint",
            initialLikes: comment.likes,
            onLikeAnimation: expect.any(Function),
        });
    });

    it("checks comment ownership using the current user's fingerprint", () => {
        renderComment();

        expect(mockCheckIsOwnComment).toHaveBeenCalledWith("user-fingerprint", "other-fingerprint");
    });

    it("renders the correct number of likes", () => {
        renderComment();

        expect(screen.getByTestId("like-button")).toHaveAttribute("data-likes-count", "2");
    });

    it("calls handleLike when the like button is clicked", async () => {
        const user = userEvent.setup();
        const handleLike = jest.fn();

        mockUseLikeComment.mockReturnValue({
            likes: ["fingerprint-2"],
            setLikes: jest.fn(),
            alreadyLiked: false,
            isLiking: false,
            handleLike,
        });

        renderComment();

        await user.click(screen.getByTestId("like-button"));

        expect(handleLike).toHaveBeenCalledTimes(1);
    });

    it("renders the short comment when it exists", () => {
        mockUseShortComment.mockReturnValue({
            shortComment: "Krótki komentarz",
            setShortComment: jest.fn(),
            isShortCommentSubmitting: false,
            handleAddShortComment: jest.fn(),
        });

        renderComment();

        expect(screen.getByText("Krótki komentarz")).toBeInTheDocument();
    });

    it("does not render the short comment when it is empty", () => {
        renderComment();

        expect(screen.queryByRole("img", { name: "Piotr" })).not.toBeInTheDocument();
    });

    it("renders the reply form when formOpen is true", () => {
        mockUseReplyComment.mockReturnValue({
            formOpen: true,
            isReplySubmitting: false,
            handleReplySubmit: jest.fn(),
            handleReplyCancel: jest.fn(),
            toggleReplyForm: jest.fn(),
        });

        renderComment();

        expect(screen.getByTestId("reply-collapse")).toBeInTheDocument();
    });

    it("does not render the reply form when formOpen is false", () => {
        renderComment();

        expect(screen.queryByTestId("reply-collapse")).not.toBeInTheDocument();
    });

    it("renders the comment form when the reply form is open", () => {
        mockUseReplyComment.mockReturnValue({
            formOpen: true,
            isReplySubmitting: false,
            handleReplySubmit: jest.fn(),
            handleReplyCancel: jest.fn(),
            toggleReplyForm: jest.fn(),
        });

        renderComment();

        expect(screen.getByTestId("comment-form")).toBeInTheDocument();
    });

    it("does not render the comment form when the reply form is closed", () => {
        renderComment();

        expect(screen.queryByTestId("comment-form")).not.toBeInTheDocument();
    });

    it("renders the reply submitting indicator", () => {
        mockUseReplyComment.mockReturnValue({
            formOpen: false,
            isReplySubmitting: true,
            handleReplySubmit: jest.fn(),
            handleReplyCancel: jest.fn(),
            toggleReplyForm: jest.fn(),
        });

        renderComment();

        expect(screen.getByRole("status")).toHaveTextContent("Dodawanie odpowiedzi w toku");
    });

    it("renders the short comment submitting indicator", () => {
        mockUseShortComment.mockReturnValue({
            shortComment: "",
            setShortComment: jest.fn(),
            isShortCommentSubmitting: true,
            handleAddShortComment: jest.fn(),
        });

        renderComment();

        expect(screen.getByRole("status")).toHaveTextContent("Dodawanie krótkiego komentarza w toku");
    });

    it("renders the button for expanding hidden replies", () => {
        mockUseRepliesVisibility.mockReturnValue({
            showReplies: false,
            visibleReplies: [],
            hiddenRepliesCount: 3,
            toggleRepliesVisibility: jest.fn(),
        });

        renderComment();

        expect(
            screen.getByRole("button", {
                name: "Pokaż jeszcze 3 odpowiedzi",
            })
        ).toBeInTheDocument();
    });

    it("sets aria-expanded to false when replies are hidden", () => {
        mockUseRepliesVisibility.mockReturnValue({
            showReplies: false,
            visibleReplies: [],
            hiddenRepliesCount: 3,
            toggleRepliesVisibility: jest.fn(),
        });

        renderComment();

        expect(
            screen.getByRole("button", {
                name: "Pokaż jeszcze 3 odpowiedzi",
            })
        ).toHaveAttribute("aria-expanded", "false");
    });

    it("sets aria-controls to the replies container identifier", () => {
        mockUseRepliesVisibility.mockReturnValue({
            showReplies: false,
            visibleReplies: [],
            hiddenRepliesCount: 3,
            toggleRepliesVisibility: jest.fn(),
        });

        renderComment();

        expect(
            screen.getByRole("button", {
                name: "Pokaż jeszcze 3 odpowiedzi",
            })
        ).toHaveAttribute("aria-controls", "replies-comment-1");
    });

    it("calls toggleRepliesVisibility when the hidden replies button is clicked", async () => {
        const user = userEvent.setup();
        const toggleRepliesVisibility = jest.fn();

        mockUseRepliesVisibility.mockReturnValue({
            showReplies: false,
            visibleReplies: [],
            hiddenRepliesCount: 2,
            toggleRepliesVisibility,
        });

        renderComment();

        await user.click(
            screen.getByRole("button", {
                name: "Pokaż jeszcze 2 odpowiedzi",
            })
        );

        expect(toggleRepliesVisibility).toHaveBeenCalledTimes(1);
    });

    it("does not render the comment when the user fingerprint is unavailable", () => {
        mockUseFingerprint.mockReturnValue(null);

        renderComment();

        expect(screen.queryByTestId("comment-header")).not.toBeInTheDocument();
    });
});
