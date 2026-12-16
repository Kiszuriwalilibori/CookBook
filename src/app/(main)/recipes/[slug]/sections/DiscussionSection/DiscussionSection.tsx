import { Separator } from "@/components";
import type { RecipeComment } from "@/types";

import Comments from "./Comments";

interface DiscussionSectionProps {
    recipeId: string;
    initialComments: RecipeComment[];
    totalComments: number;
    totalThreads: number;
}

export function DiscussionSection({ recipeId, initialComments, totalComments, totalThreads }: DiscussionSectionProps) {
    return (
        <>
            <Separator />
            <Comments recipeId={recipeId} initialComments={initialComments} totalComments={totalComments} totalThreads={totalThreads} />
        </>
    );
}
