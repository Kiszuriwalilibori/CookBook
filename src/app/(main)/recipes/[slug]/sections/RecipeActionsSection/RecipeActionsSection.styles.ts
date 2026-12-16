import { SxProps, Theme } from "@mui/material";
import { design } from "@/themes/design";

const { radius } = design;

export const styles: { [key: string]: SxProps<Theme> } = {
    copyButtonContainer: {
        width: "100%",
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 1,
        mb: 2,
    },
    recipeButtonIcon: {
        fontSize: "48px",
    },
    recipeButton: {
        color: theme => theme.palette.secondary.main,

        fontSize: { xs: "0.875rem", sm: "1rem" },
        py: { xs: 1, sm: 1.5 },
        px: { xs: 2, sm: 3 },
        minHeight: "44px",
        borderRadius: radius.sm,

        borderColor: theme => theme.palette.secondary.main,
        transition: "all 0.2s ease-in-out",
        "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
        },
        "&:hover": {
            borderColor: theme => theme.palette.secondary.light,
            color: theme => theme.palette.secondary.light,
            backgroundColor: "transparent",
        },
    },
};
