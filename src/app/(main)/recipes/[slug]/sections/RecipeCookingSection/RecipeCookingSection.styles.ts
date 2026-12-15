// RecipeCookingSection.styles.ts;

import type { SxProps, Theme } from "@mui/material";

export const styles: Record<string, SxProps<Theme>> = {
    ingredientsPrepWrapper: {
        display: { xs: "block", md: "flex" },
        alignItems: "stretch",
        mb: 4,
        mt: 4,
    },
    ingredientsWrapper: {
        width: { md: "25%" },
        pr: { md: 2 },
        borderRight: { md: 1 },
        borderColor: "divider",
    },
    preparationSectionWrapper: {
        flex: 1,
        pl: { md: 2 },
        mt: { xs: 2, md: 0 },
    },
};
