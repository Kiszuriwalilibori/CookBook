import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface LastRecipesState {
    lastRecipesListUrl: string | null;
    lastRecipeDetailUrl: string | null;
    lastRecipesView: "list" | "detail" | null;
    setLastRecipesListUrl: (url: string | null) => void;
    setLastRecipeDetailUrl: (url: string | null) => void;
    setLastRecipesView: (view: "list" | "detail" | null) => void;
}

export const useLastRecipesStore = create<LastRecipesState>()(
    persist(
        set => ({
            lastRecipesListUrl: null,
            lastRecipeDetailUrl: null,
            lastRecipesView: null,

            setLastRecipesListUrl: url => set({ lastRecipesListUrl: url }),
            setLastRecipeDetailUrl: url => set({ lastRecipeDetailUrl: url }),
            setLastRecipesView: view => set({ lastRecipesView: view }),
        }),
        {
            name: "last-recipes-store",
            storage: createJSONStorage(() => sessionStorage),
            skipHydration: true,
        }
    )
);
