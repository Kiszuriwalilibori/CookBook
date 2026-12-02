import type { SxProps, Theme } from "@mui/material";
import { touchableSx } from "@/styles/utilityStyles";

export const containerSx = (hasActiveFilters: boolean): SxProps<Theme> => ({
    minHeight: 36,
    visibility: hasActiveFilters ? "visible" : "hidden",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 1,
    mb: 2,
});

export const clearButtonSx: SxProps<Theme> = {
    ...touchableSx,
};
