/*
 * Testy sprawdzają:
 * - inicjalizację store'a z wartością lastRecipesUrl równą null,
 * - zapisywanie zmienionego URL w sessionStorage,
 * - odtwarzanie zapisanego URL po ręcznym wywołaniu rehydrate(),
 * - brak automatycznej hydratacji przy skipHydration,
 * - czyszczenie zapamiętanego URL.
 */

import { act } from "@testing-library/react";

import { useLastRecipesStore } from "./useLastRecipesStore";

const STORAGE_KEY = "last-recipes-store";

describe("useLastRecipesStore", () => {
    beforeEach(() => {
        sessionStorage.clear();

        useLastRecipesStore.setState({
            lastRecipesListUrl: null,
            lastRecipeDetailUrl: null,
            lastRecipesView: null,
        });

        sessionStorage.clear();
    });

    it("initializes with null values", () => {
        const state = useLastRecipesStore.getState();

        expect(state.lastRecipesListUrl).toBeNull();
        expect(state.lastRecipeDetailUrl).toBeNull();
        expect(state.lastRecipesView).toBeNull();
    });

    it("persists all recipes navigation data in sessionStorage", () => {
        act(() => {
            const store = useLastRecipesStore.getState();

            store.setLastRecipesListUrl("/recipes?tags=vegetarian");
            store.setLastRecipeDetailUrl("/recipes/example-recipe");
            store.setLastRecipesView("detail");
        });

        const storedValue = sessionStorage.getItem(STORAGE_KEY);

        expect(storedValue).not.toBeNull();

        const persistedState = JSON.parse(storedValue!).state;

        expect(persistedState.lastRecipesListUrl).toBe("/recipes?tags=vegetarian");
        expect(persistedState.lastRecipeDetailUrl).toBe("/recipes/example-recipe");
        expect(persistedState.lastRecipesView).toBe("detail");
    });

    it("restores all navigation data after manual rehydration", async () => {
        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                state: {
                    lastRecipesListUrl: "/recipes?tags=vegetarian",
                    lastRecipeDetailUrl: "/recipes/example-recipe",
                    lastRecipesView: "detail",
                },
                version: 0,
            })
        );

        expect(useLastRecipesStore.getState().lastRecipesListUrl).toBeNull();

        await act(async () => {
            await useLastRecipesStore.persist.rehydrate();
        });

        const state = useLastRecipesStore.getState();

        expect(state.lastRecipesListUrl).toBe("/recipes?tags=vegetarian");
        expect(state.lastRecipeDetailUrl).toBe("/recipes/example-recipe");
        expect(state.lastRecipesView).toBe("detail");
    });

    it("does not automatically rehydrate the store", () => {
        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                state: {
                    lastRecipesListUrl: "/recipes?tags=vegetarian",
                    lastRecipeDetailUrl: null,
                    lastRecipesView: "list",
                },
                version: 0,
            })
        );

        expect(useLastRecipesStore.getState().lastRecipesListUrl).toBeNull();
    });

    it("clears all navigation data and persists the cleared state", () => {
        act(() => {
            const store = useLastRecipesStore.getState();

            store.setLastRecipesListUrl("/recipes?tags=vegetarian");
            store.setLastRecipeDetailUrl("/recipes/example-recipe");
            store.setLastRecipesView("detail");
        });

        act(() => {
            const store = useLastRecipesStore.getState();

            store.setLastRecipesListUrl(null);
            store.setLastRecipeDetailUrl(null);
            store.setLastRecipesView(null);
        });

        const state = useLastRecipesStore.getState();

        expect(state.lastRecipesListUrl).toBeNull();
        expect(state.lastRecipeDetailUrl).toBeNull();
        expect(state.lastRecipesView).toBeNull();

        const storedValue = sessionStorage.getItem(STORAGE_KEY);
        const persistedState = JSON.parse(storedValue!).state;

        expect(persistedState.lastRecipesListUrl).toBeNull();
        expect(persistedState.lastRecipeDetailUrl).toBeNull();
        expect(persistedState.lastRecipesView).toBeNull();
    });
});
