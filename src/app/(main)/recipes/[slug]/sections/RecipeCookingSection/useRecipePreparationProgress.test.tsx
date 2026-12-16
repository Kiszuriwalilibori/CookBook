/*
================================================================================
TESTY HOOKA useRecipePreparationProgress
================================================================================

1. Zwraca aktywny krok o wartości początkowej zero.

2. Obserwuje elementy reprezentujące kroki przygotowania.

3. Aktualizuje aktywny krok na podstawie widocznych kroków.

4. Rozłącza obserwator po odmontowaniu komponentu.

================================================================================
*/

import { act, render, screen } from "@testing-library/react";
import { useRecipePreparationProgress } from "./useRecipePreparationProgress";

class MockIntersectionObserver {
    static instance: MockIntersectionObserver;

    callback: IntersectionObserverCallback;
    observe = jest.fn();
    disconnect = jest.fn();
    unobserve = jest.fn();
    takeRecords = jest.fn(() => []);

    constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
        MockIntersectionObserver.instance = this;
    }
}

function TestComponent({ totalSteps }: { totalSteps: number }) {
    const { activeStep, stepRefs } = useRecipePreparationProgress(totalSteps);

    return (
        <>
            <span data-testid="active-step">{activeStep}</span>

            {Array.from({ length: totalSteps }, (_, index) => (
                <div
                    key={index}
                    ref={element => {
                        stepRefs.current[index] = element;
                    }}
                    data-step-index={index}
                />
            ))}
        </>
    );
}

describe("useRecipePreparationProgress", () => {
    beforeEach(() => {
        Object.defineProperty(globalThis, "IntersectionObserver", {
            writable: true,
            configurable: true,
            value: MockIntersectionObserver,
        });
    });

    it("returns zero as the initial active step", () => {
        render(<TestComponent totalSteps={3} />);

        expect(screen.getByTestId("active-step")).toHaveTextContent("0");
    });

    it("observes elements representing preparation steps", () => {
        render(<TestComponent totalSteps={3} />);

        expect(MockIntersectionObserver.instance.observe).toHaveBeenCalledTimes(3);
    });

    it("updates the active step based on visible steps", () => {
        render(<TestComponent totalSteps={3} />);

        const step = document.querySelector('[data-step-index="2"]');

        act(() => {
            MockIntersectionObserver.instance.callback(
                [
                    {
                        target: step!,
                        isIntersecting: true,
                    } as IntersectionObserverEntry,
                ],
                MockIntersectionObserver.instance as unknown as IntersectionObserver
            );
        });

        expect(screen.getByTestId("active-step")).toHaveTextContent("2");
    });

    it("disconnects the observer when the component is unmounted", () => {
        const { unmount } = render(<TestComponent totalSteps={3} />);

        unmount();

        expect(MockIntersectionObserver.instance.disconnect).toHaveBeenCalledTimes(1);
    });
});
