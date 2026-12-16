import type { SxProps, Theme } from "@mui/material";

export const recipeCardSkeletonStyles = {
    card: {
        minWidth: "330px",
        minHeight: "400px",
        backgroundColor: "secondary.light",
        position: "relative",
        overflow: "hidden",
    },
    placeholder: {
        height: "50%",
        backgroundColor: "grey",
    },
} satisfies Record<string, SxProps<Theme>>;
