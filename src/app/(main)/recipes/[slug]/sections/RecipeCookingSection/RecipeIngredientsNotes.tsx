import { Typography } from "@mui/material";

import { Recipe } from "@/types";
import { styles } from "./RecipeIngredientsNotes.styles";

interface RecipeIngredientsNotesProps {
    recipe: Recipe;
}

export function RecipeIngredientsNotes({ recipe }: RecipeIngredientsNotesProps) {
    if (!recipe.ingredientsNotes) return null;

    return (
        <Typography data-testid="recipe-ingredients-notes" sx={styles.notes}>
            {recipe.ingredientsNotes}
        </Typography>
    );
}
