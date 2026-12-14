"use client";

import { useEffect, type CSSProperties } from "react";

export const GLOBAL_ERROR_PAGE_TITLE = "Wystąpił krytyczny błąd";
export const GLOBAL_ERROR_PAGE_DESCRIPTION = "Aplikacja nie mogła się poprawnie uruchomić. Spróbuj ponownie.";
export const GLOBAL_ERROR_DIGEST_LABEL = "Identyfikator błędu:";
export const GLOBAL_ERROR_RETRY_LABEL = "Spróbuj ponownie";

const BODY_STYLES: CSSProperties = {
    margin: 0,
    fontFamily: "Arial, Helvetica, sans-serif",
    color: "#171717",
    background: "#ffffff",
};

const MAIN_STYLES: CSSProperties = {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    padding: "24px",
    boxSizing: "border-box",
    textAlign: "center",
};

const DIGEST_STYLES: CSSProperties = {
    fontSize: "0.875rem",
};

const BUTTON_STYLES: CSSProperties = {
    padding: "10px 18px",
    border: 0,
    borderRadius: "8px",
    background: "#BC5A3C",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "1rem",
};

type GlobalErrorProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
    useEffect(() => {
        console.error("Critical application error:", {
            message: error.message,
            digest: error.digest,
            error,
        });
    }, [error]);

    return (
        <html lang="pl">
            <body style={BODY_STYLES}>
                <main role="alert" style={MAIN_STYLES}>
                    <h1>{GLOBAL_ERROR_PAGE_TITLE}</h1>

                    <p>{GLOBAL_ERROR_PAGE_DESCRIPTION}</p>

                    {error.digest ? (
                        <p style={DIGEST_STYLES}>
                            {GLOBAL_ERROR_DIGEST_LABEL} {error.digest}
                        </p>
                    ) : null}

                    <button type="button" onClick={reset} style={BUTTON_STYLES}>
                        {GLOBAL_ERROR_RETRY_LABEL}
                    </button>
                </main>
            </body>
        </html>
    );
}
