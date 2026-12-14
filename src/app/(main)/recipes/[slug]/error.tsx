"use client";

import { useEffect } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

export const RECIPE_ERROR_PAGE_TITLE = "Nie udało się wyświetlić przepisu";
export const RECIPE_ERROR_PAGE_DESCRIPTION = "Wystąpił nieoczekiwany błąd podczas wyświetlania przepisu. Spróbuj ponownie.";
export const RECIPE_ERROR_DIGEST_LABEL = "Identyfikator błędu:";
export const RECIPE_ERROR_RETRY_LABEL = "Spróbuj ponownie";

const ERROR_CONTENT_SX: SxProps<Theme> = {
    minHeight: "60vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: 2,
    py: 6,
};

type RecipeErrorProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function RecipeError({ error, reset }: RecipeErrorProps) {
    useEffect(() => {
        console.error("Recipe route error:", {
            message: error.message,
            digest: error.digest,
            error,
        });
    }, [error]);

    return (
        <Container maxWidth="sm">
            <Box component="section" role="alert" sx={ERROR_CONTENT_SX}>
                <Typography component="h1" variant="h4">
                    {RECIPE_ERROR_PAGE_TITLE}
                </Typography>

                <Typography color="text.secondary">{RECIPE_ERROR_PAGE_DESCRIPTION}</Typography>

                {error.digest ? (
                    <Typography variant="body2" color="text.secondary">
                        {RECIPE_ERROR_DIGEST_LABEL} {error.digest}
                    </Typography>
                ) : null}

                <Button variant="contained" onClick={reset}>
                    {RECIPE_ERROR_RETRY_LABEL}
                </Button>
            </Box>
        </Container>
    );
}
