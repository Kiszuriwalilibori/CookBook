import { Card, Box } from "@mui/material";
import { recipeCardSkeletonStyles } from "./RecipeCard.Skeleton.style";

export function RecipeCardSkeleton() {
    return (
        <Card sx={recipeCardSkeletonStyles.card}>
            <Box sx={recipeCardSkeletonStyles.placeholder} />
        </Card>
    );
}

export default RecipeCardSkeleton;
