import { SxProps, Theme } from "@mui/material";
import { FONT_SIZE } from "../shared/RecipeTypography.constants";

export const portableTextSx: { [key: string]: SxProps<Theme> } = {
    block: {
        mb: 0,
        fontSize: FONT_SIZE,
        lineHeight: 1.3,
    },
    list: {
        ml: 3,
        mb: 0.5,
        listStyleType: "disc",
    },
    listItem: {
        px: 0,
        py: 0,
    },
    strong: {
        fontWeight: "bold",
    },
    em: {
        fontStyle: "italic",
    },
    link: {
        color: "primary.main",
        textDecoration: "underline",
        "&:hover": { textDecoration: "none" },
    },
};
