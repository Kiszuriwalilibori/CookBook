/**
 * Tests for comment validation.
 *
 * Covers:
 * - author length validation,
 * - regular and short comment content length limits,
 * - repeated character detection,
 * - link validation,
 * - uppercase ratio validation,
 * - empty content validation.
 */
import { COMMENT_VALIDATION_RULES } from "./commentValidationRules";
import { validateComment } from "./validateComment";

const { author: authorRules, content: contentRules, shortContent: shortContentRules } = COMMENT_VALIDATION_RULES;

const validAuthor = "A".repeat(authorRules.minLength);
const validContent = "a".repeat(contentRules.minLength);

const createValidContent = (length: number) => "abcde".repeat(Math.ceil(length / 5)).slice(0, length);

describe("validateComment", () => {
    describe("author length", () => {
        it("rejects an author shorter than the minimum", () => {
            const result = validateComment({
                author: "A".repeat(authorRules.minLength - 1),
                content: validContent,
            });

            expect(result.authorErrors).toContain("author_too_short");
        });

        it("accepts an author at the minimum length", () => {
            const result = validateComment({
                author: validAuthor,
                content: validContent,
            });

            expect(result.authorErrors).not.toContain("author_too_short");
        });

        it("accepts an author at the maximum length", () => {
            const result = validateComment({
                author: "A".repeat(authorRules.maxLength),
                content: validContent,
            });

            expect(result.authorErrors).not.toContain("author_too_long");
        });

        it("rejects an author longer than the maximum", () => {
            const result = validateComment({
                author: "A".repeat(authorRules.maxLength + 1),
                content: validContent,
            });

            expect(result.authorErrors).toContain("author_too_long");
        });
    });

    describe("content length", () => {
        describe("regular comment", () => {
            it("rejects content shorter than the minimum", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: "a".repeat(contentRules.minLength - 1),
                });

                expect(result.contentErrors).toContain("content_too_short");
            });

            it("accepts content at the minimum length", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: validContent,
                });

                expect(result.contentErrors).not.toContain("content_too_short");
            });

            it("accepts content at the maximum length", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: createValidContent(contentRules.maxLength),
                });

                expect(result.contentErrors).not.toContain("content_too_long");
                expect(result.isValid).toBe(true);
            });

            it("rejects content longer than the maximum", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: createValidContent(contentRules.maxLength + 1),
                });

                expect(result.contentErrors).toContain("content_too_long");
                expect(result.isValid).toBe(false);
            });
        });

        describe("short comment", () => {
            it("accepts content at the short comment maximum length", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: createValidContent(shortContentRules.maxLength),
                    isShortComment: true,
                });

                expect(result.contentErrors).not.toContain("content_too_long");
                expect(result.isValid).toBe(true);
            });

            it("rejects content longer than the short comment maximum", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: createValidContent(shortContentRules.maxLength + 1),
                    isShortComment: true,
                });

                expect(result.contentErrors).toContain("content_too_long");
                expect(result.isValid).toBe(false);
            });

            it("accepts content longer than the short comment limit when regular mode is used", () => {
                const result = validateComment({
                    author: validAuthor,
                    content: createValidContent(shortContentRules.maxLength + 1),
                });

                expect(result.contentErrors).not.toContain("content_too_long");
                expect(result.isValid).toBe(true);
            });
        });
    });

    describe("repeated characters", () => {
        it("accepts repetitions below the configured threshold", () => {
            const result = validateComment({
                author: validAuthor,
                content: "a".repeat(contentRules.maxRepeatedCharsAfterFirst),
            });

            expect(result.contentErrors).not.toContain("too_many_repeated_chars");
        });

        it("rejects repetitions at the configured threshold", () => {
            const result = validateComment({
                author: validAuthor,
                content: "a".repeat(contentRules.maxRepeatedCharsAfterFirst + 1),
            });

            expect(result.contentErrors).toContain("too_many_repeated_chars");
        });
    });

    describe("links", () => {
        it("accepts the configured maximum number of links", () => {
            const content = Array.from({ length: contentRules.maxLinks }, (_, index) => `https://example${index}.com`).join(" ");

            const result = validateComment({
                author: validAuthor,
                content,
            });

            expect(result.contentErrors).not.toContain("too_many_links");
        });

        it("rejects more links than configured", () => {
            const content = Array.from({ length: contentRules.maxLinks + 1 }, (_, index) => `https://example${index}.com`).join(" ");

            const result = validateComment({
                author: validAuthor,
                content,
            });

            expect(result.contentErrors).toContain("too_many_links");
        });
    });

    describe("uppercase ratio", () => {
        it("does not check uppercase ratio below the minimum letter threshold", () => {
            const result = validateComment({
                author: validAuthor,
                content: "A".repeat(contentRules.minLettersForCapsCheck),
            });

            expect(result.contentErrors).not.toContain("too_much_caps");
        });

        it("rejects content exceeding the configured uppercase ratio", () => {
            const totalLetters = contentRules.minLettersForCapsCheck + 1;
            const uppercaseLetters = Math.floor(totalLetters * contentRules.maxUppercaseRatio) + 1;

            const content = "A".repeat(uppercaseLetters) + "a".repeat(totalLetters - uppercaseLetters);

            const result = validateComment({
                author: validAuthor,
                content,
            });

            expect(result.contentErrors).toContain("too_much_caps");
        });
    });

    describe("empty content", () => {
        it("rejects whitespace-only content", () => {
            const result = validateComment({
                author: validAuthor,
                content: "   ",
            });

            expect(result.contentErrors).toContain("empty_content");
        });
    });
});
