import { Box } from "@mui/material";

import { Recipe } from "@/types";

import { styles } from "./RecipeActionsSection.styles";
import { RecipeCopyButton } from "./RecipeCopyButton";
import { RecipeCommentsButton } from "./RecipeCommentsButton";
import RecipeKeepAwakeButton from "./RecipeKeepAwakeButton";
import RecipeNotesButton from "./RecipeNotesButton";
import { RecipePdfButton } from "./RecipePdfButton";
import { RecipePrintButton } from "./RecipePrintButton";
import { RecipeShareButton } from "./RecipeShareButton";

interface RecipeActionsSectionProps {
    recipe: Recipe;
    slug: string;
    initialRecipeNotes?: string;
}

export function RecipeActionsSection({ recipe, slug, initialRecipeNotes }: RecipeActionsSectionProps) {
    return (
        <Box sx={styles.copyButtonContainer}>
            <RecipeCopyButton recipe={recipe} />
            <RecipePrintButton />
            <RecipePdfButton recipe={recipe} slug={slug} />
            <RecipeKeepAwakeButton />
            <RecipeShareButton title={recipe.title} />
            <RecipeNotesButton recipeId={recipe._id} initialRecipeNotes={initialRecipeNotes} />
            <RecipeCommentsButton />
        </Box>
    );
}
