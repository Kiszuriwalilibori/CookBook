// import { create } from "zustand";
// import { createJSONStorage, persist } from "zustand/middleware";

// interface LastRecipesState {
//     lastRecipesUrl: string | null;
//     setLastRecipesUrl: (url: string | null) => void;
// }

// export const useLastRecipesStore = create<LastRecipesState>()(
//     persist(
//         set => ({
//             lastRecipesUrl: null,

//             setLastRecipesUrl: url => set({ lastRecipesUrl: url }),
//         }),
//         {
//             name: "last-recipes-store",
//             storage: createJSONStorage(() => sessionStorage),
//             skipHydration: true,
//         }
//     )
// );

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface LastRecipesState {
    lastRecipesListUrl: string | null;
    lastRecipeDetailUrl: string | null;
    setLastRecipesListUrl: (url: string | null) => void;
    setLastRecipeDetailUrl: (url: string | null) => void;
}

export const useLastRecipesStore = create<LastRecipesState>()(
    persist(
        set => ({
            lastRecipesListUrl: null,
            lastRecipeDetailUrl: null,

            setLastRecipesListUrl: url => set({ lastRecipesListUrl: url }),
            setLastRecipeDetailUrl: url => set({ lastRecipeDetailUrl: url }),
        }),
        {
            name: "last-recipes-store",
            storage: createJSONStorage(() => sessionStorage),
            skipHydration: true,
        }
    )
);
