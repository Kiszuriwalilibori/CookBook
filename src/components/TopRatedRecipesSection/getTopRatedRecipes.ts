import { Status, type Recipe } from "@/types";
import client from "../../utils/client";

const RECIPE_FETCH_BUFFER_MULTIPLIER = 3;
const DEFAULT_RECIPES_LIMIT = 6;

export default async function getTopRatedRecipes(limit = DEFAULT_RECIPES_LIMIT): Promise<Recipe[]> {
    // 🔥 Pobieramy WIĘCEJ niż potrzebujemy (buffer)
    const bufferSize = limit * RECIPE_FETCH_BUFFER_MULTIPLIER;
    const recipes: Recipe[] = await client.fetch(
        `
        *[
            _type == "recipe" &&
            defined(description.image.asset->url) &&
            defined(ratingSummary.average)
        ]
        | order(ratingSummary.average desc)[0...$buffer]
        {
            _id,
            title,
            slug,
            status,
            description {
                title,
                firstBlockText,
                image {
                    asset,
                    alt
}
            },
            ratingSummary {
                average,
                count
            }
        }
        `,
        { buffer: bufferSize }
    );

    // 🔥 Filtr analogiczny do getLatestRecipes
    const filtered: Recipe[] = [];

    for (const r of recipes) {
        if (r.status === Status.Good || r.status === Status.Acceptable) {
            filtered.push(r);
        }

        if (filtered.length === limit) break;
    }
    return filtered;
}
