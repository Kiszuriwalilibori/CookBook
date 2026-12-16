import { Separator } from "@/components";
import type { Recipe } from "@/types";
import RecipeHero from "./RecipeHero";
import RecipeMetadata from "./RecipeMetadata/RecipeMetadata";
import { RecipeDescription } from "./RecipeDescription";
import { RecipeRatingSection } from "./RecipeRatingSection";
import type { RecipeMetadataFlat } from "./RecipeMetadata/RecipeMetadata.types";

interface RecipeHeaderSectionProps {
    recipe: Recipe;
    metadata: RecipeMetadataFlat;
}

export function RecipeHeaderSection({ recipe, metadata }: RecipeHeaderSectionProps) {
    return (
        <>
            <RecipeHero recipe={recipe} />
            <RecipeMetadata metadata={metadata} />
            <Separator />
            <RecipeDescription recipe={recipe} />
            <Separator />
            <RecipeRatingSection recipeId={recipe._id} averageRating={recipe.ratingSummary?.average ?? null} totalRatings={recipe.ratingSummary?.count ?? 0} />
            <Separator />
        </>
    );
}
