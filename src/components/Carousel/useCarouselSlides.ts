import { useApiResponseErrorHandler } from "@/hooks/useApiResponseErrorHandler";
import { useState, useEffect } from "react";
import { Slide } from "./Carousel.types";
import { ApiResponse } from "@/models/apiResponse";

export const CAROUSEL_PARSE_ERROR = {
    type: "PARSE_ERROR",
    message: "Invalid JSON response",
} as const;

interface UseCarouselSlidesProps {
    count: number;
    initialSlides?: Slide[] | null;
}
async function parseApiResponse<T>(res: Response): Promise<ApiResponse<T>> {
    try {
        return await res.json();
    } catch {
        throw CAROUSEL_PARSE_ERROR;
    }
}

export function useCarouselSlides({ count, initialSlides }: UseCarouselSlidesProps) {
    const [items, setItems] = useState<Slide[] | null>(initialSlides ?? null);

    const [status, setStatus] = useState<"loading" | "success" | "empty" | "error">(initialSlides === undefined || initialSlides === null ? "loading" : initialSlides.length === 0 ? "empty" : "success");

    const handleApiError = useApiResponseErrorHandler();

    useEffect(() => {
        if (initialSlides !== null) return;

        let mounted = true;

        async function load() {
            try {
                const res = await fetch(`/api/recipes/random?count=${count}`, {
                    cache: "no-store",
                });

                const result = await parseApiResponse<Slide[]>(res);

                if (!mounted) return;

                if (!result.ok) {
                    handleApiError(result.error);
                    setItems([]);
                    setStatus("error");
                    return;
                }

                setItems(result.data);
                setStatus(result.data.length ? "success" : "empty");
            } catch (error) {
                if (!mounted) return;

                handleApiError(error);
                setItems([]);
                setStatus("error");
            }
        }

        load();

        return () => {
            mounted = false;
        };
    }, [count, initialSlides, handleApiError]);

    return {
        items,
        status,
    };
}
