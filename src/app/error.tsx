"use client";

import { useEffect } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

export const ERROR_PAGE_TITLE = "Coś poszło nie tak";
export const ERROR_PAGE_DESCRIPTION = "Wystąpił nieoczekiwany błąd podczas wyświetlania tej strony. Spróbuj ponownie.";
export const ERROR_DIGEST_LABEL = "Identyfikator błędu:";
export const ERROR_RETRY_LABEL = "Spróbuj ponownie";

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

type ErrorPageProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    useEffect(() => {
        console.error("Application route error:", {
            message: error.message,
            digest: error.digest,
            error,
        });
    }, [error]);

    return (
        <Container maxWidth="sm">
            <Box component="section" role="alert" sx={ERROR_CONTENT_SX}>
                <Typography component="h1" variant="h4">
                    {ERROR_PAGE_TITLE}
                </Typography>

                <Typography color="text.secondary">{ERROR_PAGE_DESCRIPTION}</Typography>

                {error.digest ? (
                    <Typography variant="body2" color="text.secondary">
                        {ERROR_DIGEST_LABEL} {error.digest}
                    </Typography>
                ) : null}

                <Button variant="contained" onClick={reset}>
                    {ERROR_RETRY_LABEL}
                </Button>
            </Box>
        </Container>
    );
}
