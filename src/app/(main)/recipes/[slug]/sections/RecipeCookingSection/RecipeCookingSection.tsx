import { Box } from "@mui/material";

import type { Recipe } from "@/types";
import { RecipeIngredientsClearButton } from "./RecipeIngredientsClearButton";
import { RecipeNutrition } from "./RecipeNutrition";
import { RecipeIngredientsGeneric } from "./RecipeIngredientsGeneric";
import { RecipeIngredientsNotes } from "./RecipeIngredientsNotes";
import { RecipePreparationSteps } from "./RecipePreparationSteps";
import { styles } from "./RecipeCookingSection.styles";

interface RecipeCookingSectionProps {
    recipe: Recipe;
}

export function RecipeCookingSection({ recipe }: RecipeCookingSectionProps) {
    return (
        <>
            <Box sx={styles.ingredientsPrepWrapper}>
                <Box component="section" sx={styles.ingredientsWrapper}>
                    <RecipeIngredientsGeneric recipe={recipe} id="RecipeIngredients" title="Składniki" ingredients={recipe.ingredients} />

                    <RecipeIngredientsGeneric recipe={recipe} id="RecipeOptionalIngredients" title="Składniki opcjonalne" ingredients={recipe.optionalIngredients} />

                    <RecipeIngredientsClearButton recipeId={recipe._id} />

                    <RecipeIngredientsNotes recipe={recipe} />
                </Box>

                <Box component="section" sx={styles.preparationSectionWrapper}>
                    <RecipePreparationSteps recipe={recipe} />
                    <RecipeNutrition nutrition={recipe.nutrition} />
                </Box>
            </Box>
        </>
    );
}
