import { fireEvent, render, screen } from "@testing-library/react";
import RecipeError, { RECIPE_ERROR_PAGE_TITLE, RECIPE_ERROR_PAGE_DESCRIPTION, RECIPE_ERROR_DIGEST_LABEL, RECIPE_ERROR_RETRY_LABEL } from "./error";

describe("RecipeError", () => {
    const error = Object.assign(new Error("Test error"), { digest: "test-digest" });

    beforeEach(() => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("renders the error message and retry button", () => {
        render(<RecipeError error={error} reset={jest.fn()} />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: RECIPE_ERROR_PAGE_TITLE })).toBeInTheDocument();
        expect(screen.getByText(RECIPE_ERROR_PAGE_DESCRIPTION)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: RECIPE_ERROR_RETRY_LABEL })).toBeInTheDocument();
    });

    it("renders the error digest when provided", () => {
        render(<RecipeError error={error} reset={jest.fn()} />);

        expect(screen.getByText(`${RECIPE_ERROR_DIGEST_LABEL} ${error.digest}`)).toBeInTheDocument();
    });

    it("does not render the error digest when it is missing", () => {
        render(<RecipeError error={new Error("Test error")} reset={jest.fn()} />);

        expect(screen.queryByText(RECIPE_ERROR_DIGEST_LABEL)).not.toBeInTheDocument();
    });

    it("calls reset when the retry button is clicked", () => {
        const reset = jest.fn();

        render(<RecipeError error={error} reset={reset} />);

        fireEvent.click(screen.getByRole("button", { name: RECIPE_ERROR_RETRY_LABEL }));

        expect(reset).toHaveBeenCalledTimes(1);
    });

    it("logs the error when rendered", () => {
        render(<RecipeError error={error} reset={jest.fn()} />);

        expect(console.error).toHaveBeenCalledWith(
            "Recipe route error:",
            expect.objectContaining({
                message: error.message,
                digest: error.digest,
                error,
            })
        );
    });
});
