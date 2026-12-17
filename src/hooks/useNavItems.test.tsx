import { act, renderHook } from "@testing-library/react";

import { useNavItems } from "./useNavItems";
import { useFavoritesStore } from "@/stores/useFavoritesStore";
import { useLastRecipesStore } from "@/stores/useLastRecipesStore";

const mockUsePathname = jest.fn();

jest.mock("next/navigation", () => ({
    usePathname: () => mockUsePathname(),
}));

describe("useNavItems", () => {
    beforeEach(() => {
        sessionStorage.clear();

        mockUsePathname.mockReturnValue("/");

        useLastRecipesStore.setState({
            lastRecipesListUrl: null,
            lastRecipeDetailUrl: null,
            lastRecipesView: null,
        });

        useFavoritesStore.getState().reset();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("uses /recipes as the default href when no URL is saved", () => {
        const { result } = renderHook(() => useNavItems());

        const recipesItem = result.current.find(item => item.label === "Przepisy");

        expect(recipesItem?.href).toBe("/recipes");
    });

    it("uses the last visited detail URL outside the recipes section", () => {
        useLastRecipesStore.setState({
            lastRecipesListUrl: "/recipes?category=dinner",
            lastRecipeDetailUrl: "/recipes/example-recipe",
            lastRecipesView: "detail",
        });

        const { result } = renderHook(() => useNavItems());

        const recipesItem = result.current.find(item => item.label === "Przepisy");

        expect(recipesItem?.href).toBe("/recipes/example-recipe");
    });

    it("uses the last visited list URL outside the recipes section", () => {
        useLastRecipesStore.setState({
            lastRecipesListUrl: "/recipes?category=dinner",
            lastRecipeDetailUrl: "/recipes/example-recipe",
            lastRecipesView: "list",
        });

        const { result } = renderHook(() => useNavItems());

        const recipesItem = result.current.find(item => item.label === "Przepisy");

        expect(recipesItem?.href).toBe("/recipes?category=dinner");
    });

    it("uses the list URL when currently inside the recipes section", () => {
        mockUsePathname.mockReturnValue("/recipes/example-recipe");

        useLastRecipesStore.setState({
            lastRecipesListUrl: "/recipes?category=dinner",
            lastRecipeDetailUrl: "/recipes/example-recipe",
            lastRecipesView: "detail",
        });

        const { result } = renderHook(() => useNavItems());

        const recipesItem = result.current.find(item => item.label === "Przepisy");

        expect(recipesItem?.href).toBe("/recipes?category=dinner");
    });

    it("updates the recipes href when the store changes", () => {
        const { result } = renderHook(() => useNavItems());

        act(() => {
            useLastRecipesStore.setState({
                lastRecipesListUrl: "/recipes?category=lunch",
                lastRecipeDetailUrl: "/recipes/example-recipe",
                lastRecipesView: "detail",
            });
        });

        const recipesItem = result.current.find(item => item.label === "Przepisy");

        expect(recipesItem?.href).toBe("/recipes/example-recipe");
    });

    it("rehydrates the last recipes store after mounting", () => {
        const rehydrateSpy = jest.spyOn(useLastRecipesStore.persist, "rehydrate");

        renderHook(() => useNavItems());

        expect(rehydrateSpy).toHaveBeenCalledTimes(1);
    });
});
