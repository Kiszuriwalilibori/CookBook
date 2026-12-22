import { design } from "@/themes/design";
import { SxProps, Theme } from "@mui/material";
export const styles: { [key: string]: SxProps<Theme> } = {
    sourceContainer: {
        mt: 4,
        pt: 2,
        borderTop: 1,
        borderColor: "divider",
    },
    sourceText: {
        color: "text.secondary",
        textAlign: "center",
    },
    notesContainer: {
        mt: 4,
    },
    notesText: {
        mt: 1,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        backgroundColor: "background.paper",
        borderRadius: design.radius.md,
        padding: 2,
        color: "text.primary",
    },
};
