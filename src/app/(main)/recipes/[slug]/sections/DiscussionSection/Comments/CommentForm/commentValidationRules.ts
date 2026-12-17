export const COMMENT_VALIDATION_RULES = {
    author: {
        minLength: 2,
        maxLength: 40,
    },
    content: {
        minLength: 3,
        maxLength: 1000,
        maxRepeatedCharsAfterFirst: 5,
        maxLinks: 1,
        minLettersForCapsCheck: 10,
        maxUppercaseRatio: 0.7,
    },
    shortContent: {
        maxLength: 300,
    },
} as const;
