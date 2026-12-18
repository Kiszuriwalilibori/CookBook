import { COMMENT_VALIDATION_RULES } from "./commentValidationRules";

export type CommentContentError = "content_too_short" | "content_too_long" | "empty_content" | "too_many_repeated_chars" | "too_many_links" | "html_detected" | "too_much_caps" | "banned_word";

export type CommentAuthorError = "author_too_short" | "author_too_long";

type ValidateCommentArgs = {
    author: string;
    content: string;
    isShortComment?: boolean;
};

type ValidateCommentContentArgs = {
    content: string;
    isShortComment?: boolean;
};

export function validateCommentContent({ content, isShortComment = false }: ValidateCommentContentArgs) {
    const contentErrors: CommentContentError[] = [];
    const trimmedContent = content.trim();

    const { content: contentRules, shortContent: shortContentRules } = COMMENT_VALIDATION_RULES;

    const maxContentLength = isShortComment ? shortContentRules.maxLength : contentRules.maxLength;

    if (trimmedContent.length < contentRules.minLength) {
        contentErrors.push("content_too_short");
    }

    if (trimmedContent.length > maxContentLength) {
        contentErrors.push("content_too_long");
    }

    if (!trimmedContent) {
        contentErrors.push("empty_content");
    }

    const repeatedCharsPattern = new RegExp(`(.)\\1{${contentRules.maxRepeatedCharsAfterFirst},}`);

    if (repeatedCharsPattern.test(trimmedContent)) {
        contentErrors.push("too_many_repeated_chars");
    }

    const urlMatches = trimmedContent.match(/https?:\/\/|www\./gi) || [];

    if (urlMatches.length > contentRules.maxLinks) {
        contentErrors.push("too_many_links");
    }

    if (/<[^>]+>/.test(trimmedContent)) {
        contentErrors.push("html_detected");
    }

    const letters = trimmedContent.replace(/[^a-zA-Z]/g, "");

    if (letters.length > contentRules.minLettersForCapsCheck) {
        const upper = letters.replace(/[^A-Z]/g, "").length;

        if (upper / letters.length > contentRules.maxUppercaseRatio) {
            contentErrors.push("too_much_caps");
        }
    }

    const banned = ["viagra", "casino", "crypto", "bitcoin", "xxx"];
    const lower = trimmedContent.toLowerCase();

    if (banned.some(word => lower.includes(word))) {
        contentErrors.push("banned_word");
    }

    return {
        isValid: contentErrors.length === 0,
        contentErrors,
    };
}

export function validateComment({ author, content, isShortComment = false }: ValidateCommentArgs) {
    const authorErrors: CommentAuthorError[] = [];
    const trimmedAuthor = author.trim();

    const { author: authorRules } = COMMENT_VALIDATION_RULES;

    if (trimmedAuthor.length < authorRules.minLength) {
        authorErrors.push("author_too_short");
    }

    if (trimmedAuthor.length > authorRules.maxLength) {
        authorErrors.push("author_too_long");
    }

    const contentValidation = validateCommentContent({
        content,
        isShortComment,
    });

    return {
        isValid: authorErrors.length === 0 && contentValidation.isValid,
        authorErrors,
        contentErrors: contentValidation.contentErrors,
    };
}

export default validateComment;
