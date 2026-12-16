import type { SxProps, Theme } from "@mui/material";
import { FONT_SIZE } from "../../shared/RecipeTypography.constants";

export const styles: Record<string, SxProps<Theme>> = {
    notes: {
        mt: 2,
        fontSize: FONT_SIZE,
        color: "text.primary",
    },
};
