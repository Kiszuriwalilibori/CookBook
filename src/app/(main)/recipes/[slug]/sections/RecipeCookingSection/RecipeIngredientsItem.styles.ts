import type { SxProps, Theme } from "@mui/material";
import { FONT_SIZE } from "../../shared/RecipeTypography.constants";

export const styles: Record<string, SxProps<Theme>> = {
    item: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        width: "100%",
        padding: 0,
        px: 1,
        py: 0.75,
        borderRadius: 1,
        listStyle: "none",

        "&:nth-of-type(even)": {
            backgroundColor: "action.hover",
        },
    },
    name: {
        fontSize: FONT_SIZE,
        flex: 1,
        textAlign: "left",
        pr: 2,
    },
    quantity: {
        fontSize: FONT_SIZE,
        textAlign: "right",
        whiteSpace: "nowrap",
    },
    checkbox: {
        p: 0,
        mr: 1,
    },
};
