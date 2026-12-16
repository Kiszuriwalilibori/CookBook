import type { CSSProperties } from "react";
import type { SxProps, Theme } from "@mui/material";
import { design } from "@/themes/design";

const { radius } = design;

export const styles: Record<string, SxProps<Theme>> = {
    preparationContainer: {
        mb: 4,
    },
    preparationTitle: {
        fontFamily: "Playfair Display, Georgia, serif",
        fontWeight: 500,
        mb: 2,
    },
    recipeStepAccordion: {
        boxShadow: 0,
        border: "none",

        "&:before": {
            display: "none",
        },

        "& .MuiAccordionSummary-root": {
            px: 0,
            minHeight: "auto",
        },

        "& .MuiAccordionSummary-content": {
            margin: 0,
        },

        "&.Mui-expanded": {
            margin: 0,
        },
    },
    recipeStepAccordionSummary: {
        justifyContent: "flex-start",
        alignItems: "center",
        px: 0,
        minHeight: "auto",
        py: 0.5,

        "& .MuiAccordionSummary-content": {
            ml: 0,
        },

        "& .MuiAccordionSummary-content.Mui-expanded": {
            margin: "8px 0",
        },
    },
    recipeStepIndex: {
        fontWeight: 600,
        fontSize: {
            xs: "18px",
            sm: "19px",
            md: "20px",
        },
        mb: 0,
        lineHeight: 1,
    },
    recipeStepExpandIcon: {
        color: "grey.800",
        ml: 1,
        transform: "translateY(0px)",
    },
    recipeStepAccordionDetails: {
        p: 0,
        mt: -0.5,
    },
    stepImageContainer: {
        width: "100%",
        height: "auto",
        mt: 1,
        mb: 0.5,
        borderRadius: radius.sm,
        overflow: "hidden",
    },
    stepNotes: {
        color: "text.secondary",
        mt: 0.5,
        fontStyle: "italic",
    },
};

export const imageStyle: CSSProperties = {
    display: "block",
    width: "100%",
    height: "auto",
};
