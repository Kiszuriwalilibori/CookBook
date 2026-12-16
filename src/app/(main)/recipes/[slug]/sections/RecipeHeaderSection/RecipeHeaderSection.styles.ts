import { design } from "@/themes/design";
const { radius } = design;

export const styles = {
    heroImageContainer: {
        position: "relative",
        height: 384,
        mb: 3,
        borderRadius: radius.sm,
        overflow: "hidden",
    },

    mainTitle: {
        fontSize: { xs: "2rem", md: "3rem" },
        fontFamily: "Playfair Display, Georgia, serif",
        fontWeight: 500,
        mb: 3,
    },

    descriptionContainer: {
        mb: 4,
    },

    descriptionTitle: {
        // fontSize: "1.25rem",
        fontStyle: "italic",
        fontFamily: "Playfair Display, Georgia, serif",
        fontWeight: 500,
        mb: 3,
        mt: 3,
    },

    descriptionNotes: {
        color: "text.secondary",
        mb: 2,
        fontStyle: "italic",
    },

    metadata: {
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
        gap: 2,
        mb: 3,
        mt: 3,
        fontSize: "0.875rem",
    },
};
