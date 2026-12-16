import { Box } from "@mui/material";
import { notFound, redirect } from "next/navigation";

import { Separator } from "@/components";
import ShowSnackbar from "@/components/ShowSnackBar";
import LastRecipesTracker from "@/components/LastRecipesTracker";
import { generateRecipeMetadata, generateRecipeSchema, getRecipeById, resolveRecipeIdFromSlug } from "@/utils";
import { getInitialRecipeComments } from "@/utils/getInitialRecipeComments";
import { getUserIdFromCookies } from "@/utils/server/getUserIdFromCookies";

import { RecipeActionsSection } from "./sections/RecipeActionsSection";
import { RecipeCookingSection } from "./sections/RecipeCookingSection";
import { RecipeHeaderSection } from "./sections/RecipeHeaderSection";
import { DiscussionSection } from "./sections/DiscussionSection";
import { mapRecipeToMetadata } from "./sections/RecipeHeaderSection/RecipeMetadata/RecipeMetadata.utils";

import PrivateRecipeNotes from "./parts/PrivateRecipeNotes";
import { getInitialRecipeNotes } from "./parts/PrivateRecipeNotes/getInitialRecipeNotes";

import { styles } from "./RecipePage.styles";
import RecipeSource from "./parts/RecipeSource";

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
                <RecipeCookingSection recipe={recipe} />
                <RecipeSource recipe={recipe} />
                <Separator />
                {userId && recipeNotes?.trim() && <PrivateRecipeNotes recipeNotes={recipeNotes} />}
                <RecipeActionsSection recipe={recipe} slug={slug} initialRecipeNotes={recipeNotes} />
                <DiscussionSection recipeId={recipe._id} initialComments={comments} totalComments={totalComments} totalThreads={totalThreads} />
            </Box>
        </>
    );
}
