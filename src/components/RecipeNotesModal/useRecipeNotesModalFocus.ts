import { useCallback, useRef } from "react";

export const useRecipeNotesModalFocus = () => {
    const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

    const focusInput = useCallback(() => {
        const input = inputRef.current;

        if (!input) {
            return;
        }

        input.focus();

        const length = input.value.length;
        input.setSelectionRange(length, length);
    }, []);

    return { inputRef, focusInput };
};
