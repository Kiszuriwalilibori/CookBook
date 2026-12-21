"use client";
import { useCallback, useRef, useEffect, useState } from "react";
const LIKE_VIBRATION_DURATION_MS = 10;
const DEFAULT_LIKE_ANIMATION_DURATION_MS = 300;
export function useLikeAnimation(duration: number = DEFAULT_LIKE_ANIMATION_DURATION_MS) {
    const [animateLike, setAnimateLike] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const triggerLikeAnimation = useCallback(() => {
        // Wyczyść poprzedni timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        setAnimateLike(true);
        navigator.vibrate?.(LIKE_VIBRATION_DURATION_MS);

        timeoutRef.current = setTimeout(() => {
            setAnimateLike(false);
            timeoutRef.current = null;
        }, duration);
    }, [duration]);

    // Cleanup
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return { animateLike, triggerLikeAnimation } as const;
}
