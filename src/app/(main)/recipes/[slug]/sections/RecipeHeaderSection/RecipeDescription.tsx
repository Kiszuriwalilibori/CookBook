// app/recipes/[slug]/parts/RecipeDescription.tsx
import { Box, Typography } from "@mui/material";
import { PortableText } from "@portabletext/react";
import { Recipe } from "@/types";
import { styles } from "./RecipeHeaderSection.styles";
import { RecipePortableTextComponents } from "../../shared/RecipePortableTextComponents";

interface RecipeDescriptionProps {
    recipe: Recipe;
}

export function RecipeDescription({ recipe }: RecipeDescriptionProps) {
    return (
        <Box sx={styles.descriptionContainer} id="RecipeDescription">
            {recipe.description && (
                <>
                    {recipe.description.title && (
                        <Typography variant="h2" sx={styles.descriptionTitle} data-testid="recipe-description-title">
                            {recipe.description.title}
                        </Typography>
                    )}
                    {recipe.description.notes && (
                        <Typography variant="body2" sx={styles.descriptionNotes} data-testid="recipe-description-notes">
                            {recipe.description.notes}
                        </Typography>
                    )}
                    {recipe.description.content && <PortableText data-testid="recipe-description-content" value={recipe.description.content} components={RecipePortableTextComponents} />}
                </>
            )}
        </Box>
    );
}
