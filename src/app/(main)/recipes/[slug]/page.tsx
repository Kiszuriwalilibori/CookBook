import { Box } from "@mui/material";
import { notFound, redirect } from "next/navigation";
import { getInitialRecipeComments } from "@/utils/getInitialRecipeComments";
import ShowSnackbar from "@/components/ShowSnackBar";
import { RecipeCookingSection } from "./sections/RecipeCookingSection";

import { Separator } from "@/components";

import { RecipeSource } from "./parts";

import Comments from "./parts/Comments";

import { styles } from "./styles";
import { mapRecipeToMetadata } from "./sections/RecipeHeaderSection/RecipeMetadata/RecipeMetadata.utils";

import { generateRecipeMetadata, generateRecipeSchema, getRecipeById, resolveRecipeIdFromSlug } from "@/utils";

import { getUserIdFromCookies } from "@/utils/server/getUserIdFromCookies";

import PrivateRecipeNotes from "./parts/Comments/PrivateRecipeNotes";
import { getInitialRecipeNotes } from "./parts/Comments/utils/getInitialRecipeNotes";
import LastRecipesTracker from "@/components/LastRecipesTracker";
import { RecipeActionsSection } from "./sections/RecipeActionsSection";
import { RecipeHeaderSection } from "./sections/RecipeHeaderSection";

interface Params {
    slug: string;
}

export const dynamic = "force-dynamic";

//
// ─────────────────────────────────────────────────────────────
// Metadata (SEO)
// ─────────────────────────────────────────────────────────────
//
export async function generateMetadata({ params }: { params: Promise<Params> }) {
    const { slug } = await params;

    const id = await resolveRecipeIdFromSlug(slug);
    if (!id) {
        return { title: "Nie znaleziono przepisu" };
    }

    const recipe = await getRecipeById(id);
    if (!recipe) {
        return { title: "Nie znaleziono przepisu" };
    }

    return generateRecipeMetadata(recipe);
}

//
// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────
//
export default async function RecipePage({ params }: { params: Promise<Params> }) {
    const { slug } = await params;

    // 1️⃣ slug → _id
    const id = await resolveRecipeIdFromSlug(slug);
    if (!id) notFound();

    // 2️⃣ _id → recipe

    const [recipe, userId] = await Promise.all([getRecipeById(id), getUserIdFromCookies()]);
    if (!recipe) notFound();

    const { recipeNotes, recipeNotesLoadError } = await getInitialRecipeNotes(userId, recipe._id);
    // 3️⃣ SEO canonical redirect
    const canonicalSlug = recipe.slug?.current;
    if (canonicalSlug && canonicalSlug !== slug) {
        redirect(`/recipes/${canonicalSlug}`);
    }
    // 4️⃣ initial comments
    // const initialComments = await getInitialRecipeComments(recipe._id);

    const { comments, totalComments, totalThreads, commentsLoadError } = await getInitialRecipeComments(recipe._id);
    // 4️ schema.org
    const jsonLd = generateRecipeSchema(recipe);
    const metadata = mapRecipeToMetadata(recipe);

    return (
        <>
            {recipeNotesLoadError && <ShowSnackbar error={recipeNotesLoadError} />}
            {commentsLoadError && <ShowSnackbar error={commentsLoadError} />}
            {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
            <LastRecipesTracker />
            <Box id="RecipePage" sx={styles.root}>
                <RecipeHeaderSection recipe={recipe} metadata={metadata} />
                {/* <RecipeHero recipe={recipe} />
                <RecipeMetadata metadata={metadata} />
                <Separator />
                <RecipeDescription recipe={recipe} />
                <Separator />
                <RecipeRatingSection recipeId={recipe._id} averageRating={recipe.ratingSummary?.average ?? null} totalRatings={recipe.ratingSummary?.count ?? 0} />
                <Separator /> */}
                <RecipeCookingSection recipe={recipe} />

                <RecipeSource recipe={recipe} />

                <Separator />
                {userId && recipeNotes?.trim() && <PrivateRecipeNotes recipeNotes={recipeNotes} />}
                <RecipeActionsSection recipe={recipe} slug={slug} initialRecipeNotes={recipeNotes} />

                <Separator />
                <Comments recipeId={recipe._id} initialComments={comments} totalComments={totalComments} totalThreads={totalThreads} />
            </Box>
        </>
    );
}
