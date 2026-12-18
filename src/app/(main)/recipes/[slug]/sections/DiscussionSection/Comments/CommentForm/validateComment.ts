// import { COMMENT_VALIDATION_RULES } from "./commentValidationRules";

// export function validateComment({ author, content }: { author: string; content: string }) {
//     const authorErrors: string[] = [];
//     const contentErrors: string[] = [];

//     const trimmedAuthor = author.trim();
//     const trimmedContent = content.trim();

//     const { author: authorRules, content: contentRules } = COMMENT_VALIDATION_RULES;

//     // ==================== AUTHOR ====================
//     if (trimmedAuthor.length < authorRules.minLength) {
//         authorErrors.push("author_too_short");
//     }

//     if (trimmedAuthor.length > authorRules.maxLength) {
//         authorErrors.push("author_too_long");
//     }

//     // ==================== CONTENT ====================
//     if (trimmedContent.length < contentRules.minLength) {
//         contentErrors.push("content_too_short");
//     }

//     if (trimmedContent.length > contentRules.maxLength) {
//         contentErrors.push("content_too_long");
//     }

//     // whitespace only
//     if (!trimmedContent) {
//         contentErrors.push("empty_content");
//     }

//     // repeated chars
//     const repeatedCharsPattern = new RegExp(`(.)\\1{${contentRules.maxRepeatedCharsAfterFirst},}`);

//     if (repeatedCharsPattern.test(trimmedContent)) {
//         contentErrors.push("too_many_repeated_chars");
//     }

//     // links
//     const urlMatches = trimmedContent.match(/https?:\/\/|www\./gi) || [];

//     if (urlMatches.length > contentRules.maxLinks) {
//         contentErrors.push("too_many_links");
//     }

//     // html
//     if (/<[^>]+>/.test(trimmedContent)) {
//         contentErrors.push("html_detected");
//     }

//     // uppercase ratio
//     const letters = trimmedContent.replace(/[^a-zA-Z]/g, "");

//     if (letters.length > contentRules.minLettersForCapsCheck) {
//         const upper = letters.replace(/[^A-Z]/g, "").length;

//         if (upper / letters.length > contentRules.maxUppercaseRatio) {
//             contentErrors.push("too_much_caps");
//         }
//     }

//     // blacklist
//     const banned = ["viagra", "casino", "crypto", "bitcoin", "xxx"];
//     const lower = trimmedContent.toLowerCase();

//     if (banned.some(word => lower.includes(word))) {
//         contentErrors.push("banned_word");
//     }

//     const isValid = authorErrors.length === 0 && contentErrors.length === 0;

//     return {
//         isValid,
//         authorErrors,
//         contentErrors,
//     };
// }

// export default validateComment;

import { COMMENT_VALIDATION_RULES } from "./commentValidationRules";

type ValidateCommentArgs = {
    author: string;
    content: string;
    isShortComment?: boolean;
};

export function validateComment({ author, content, isShortComment = false }: ValidateCommentArgs) {
    const authorErrors: string[] = [];
    const contentErrors: string[] = [];

    const trimmedAuthor = author.trim();
    const trimmedContent = content.trim();

    const { author: authorRules, content: contentRules, shortContent: shortContentRules } = COMMENT_VALIDATION_RULES;

    const maxContentLength = isShortComment ? shortContentRules.maxLength : contentRules.maxLength;

    // ==================== AUTHOR ====================
    if (trimmedAuthor.length < authorRules.minLength) {
        authorErrors.push("author_too_short");
    }

    if (trimmedAuthor.length > authorRules.maxLength) {
        authorErrors.push("author_too_long");
    }

    // ==================== CONTENT ====================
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

    const isValid = authorErrors.length === 0 && contentErrors.length === 0;

    return {
        isValid,
        authorErrors,
        contentErrors,
    };
}

export default validateComment;
