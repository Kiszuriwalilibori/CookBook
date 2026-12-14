import { fireEvent, render, screen } from "@testing-library/react";
import GlobalError, { GLOBAL_ERROR_PAGE_TITLE, GLOBAL_ERROR_PAGE_DESCRIPTION, GLOBAL_ERROR_DIGEST_LABEL, GLOBAL_ERROR_RETRY_LABEL } from "./global-error";

describe("GlobalError", () => {
    const error = Object.assign(new Error("Test error"), { digest: "test-digest" });

    beforeEach(() => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("renders the error message and retry button", () => {
        render(<GlobalError error={error} reset={jest.fn()} />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: GLOBAL_ERROR_PAGE_TITLE })).toBeInTheDocument();
        expect(screen.getByText(GLOBAL_ERROR_PAGE_DESCRIPTION)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: GLOBAL_ERROR_RETRY_LABEL })).toBeInTheDocument();
    });

    it("renders the error digest when provided", () => {
        render(<GlobalError error={error} reset={jest.fn()} />);

        expect(screen.getByText(`${GLOBAL_ERROR_DIGEST_LABEL} ${error.digest}`)).toBeInTheDocument();
    });

    it("does not render the error digest when it is missing", () => {
        render(<GlobalError error={new Error("Test error")} reset={jest.fn()} />);

        expect(screen.queryByText(GLOBAL_ERROR_DIGEST_LABEL)).not.toBeInTheDocument();
    });

    it("calls reset when the retry button is clicked", () => {
        const reset = jest.fn();

        render(<GlobalError error={error} reset={reset} />);

        fireEvent.click(screen.getByRole("button", { name: GLOBAL_ERROR_RETRY_LABEL }));

        expect(reset).toHaveBeenCalledTimes(1);
    });

    it("logs the error when rendered", () => {
        render(<GlobalError error={error} reset={jest.fn()} />);

        expect(console.error).toHaveBeenCalledWith(
            "Critical application error:",
            expect.objectContaining({
                message: error.message,
                digest: error.digest,
                error,
            })
        );
    });
});
