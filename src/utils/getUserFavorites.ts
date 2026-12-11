// import { writeClient } from "@/utils/writeClient";
// export async function getUserFavorites(userId: string): Promise<string[]> {
//     if (!userId) return [];

//     return writeClient.fetch(`*[_type == "favorite" && userId == $userId].recipe._ref`, { userId });
// }

import type { ApiErrorPayload } from "@/models/apiResponse";
import { writeClient } from "@/utils/writeClient";

export const USER_FAVORITES_LOAD_ERROR: ApiErrorPayload = {
    code: "USER_FAVORITES_FETCH_FAILED",
    message: "Nie udało się pobrać Twoich ulubionych przepisów. Spróbuj ponownie później.",
};

export async function getUserFavorites(userId: string): Promise<string[]> {
    if (!userId) return [];

    return writeClient.fetch(`*[_type == "favorite" && userId == $userId].recipe._ref`, { userId });
}
