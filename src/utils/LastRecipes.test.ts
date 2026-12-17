/*
 * Testy sprawdzają:
 * - zapisywanie względnych adresów URL sekcji przepisów,
 * - zapisywanie pełnych adresów URL z własnej domeny,
 * - zachowanie parametrów query string,
 * - odrzucanie adresów URL z obcej domeny,
 * - odrzucanie ścieżek spoza sekcji przepisów,
 * - zwracanie zapisanego URL przez get(),
 * - czyszczenie zapisanego URL przez clear().
 */

import { LastRecipes } from "./LastRecipes";
import { useLastRecipesStore } from "@/stores/useLastRecipesStore";

describe("LastRecipes", () => {
    beforeEach(() => {
        useLastRecipesStore.setState({
            lastRecipesListUrl: null,
            lastRecipeDetailUrl: null,
            lastRecipesView: null,
        });
    });

    describe("saveList", () => {
        it("saves a relative recipes list URL", () => {
            LastRecipes.saveList("/recipes?tags=vegetarian");

            expect(useLastRecipesStore.getState().lastRecipesListUrl).toBe("/recipes?tags=vegetarian");
            expect(useLastRecipesStore.getState().lastRecipesView).toBe("list");
        });

        it("preserves query parameters", () => {
            LastRecipes.saveList("/recipes?tags=vegetarian&cuisine=italian");

            expect(LastRecipes.getList()).toBe("/recipes?tags=vegetarian&cuisine=italian");
        });

        it("accepts an absolute URL from the current origin", () => {
            LastRecipes.saveList(`${window.location.origin}/recipes?tags=vegetarian`);

            expect(LastRecipes.getList()).toBe("/recipes?tags=vegetarian");
        });

        it("does not save a detail URL as a list URL", () => {
            LastRecipes.saveList("/recipes/example-recipe");

            expect(LastRecipes.getList()).toBeNull();
        });
    });

    describe("saveDetail", () => {
        it("saves a recipe detail URL", () => {
            LastRecipes.saveDetail("/recipes/example-recipe");

            expect(useLastRecipesStore.getState().lastRecipeDetailUrl).toBe("/recipes/example-recipe");
            expect(useLastRecipesStore.getState().lastRecipesView).toBe("detail");
        });

        it("preserves query parameters", () => {
            LastRecipes.saveDetail("/recipes/example-recipe?source=search");

            expect(LastRecipes.getDetail()).toBe("/recipes/example-recipe?source=search");
        });

        it("does not save a list URL as a detail URL", () => {
            LastRecipes.saveDetail("/recipes?tags=vegetarian");

            expect(LastRecipes.getDetail()).toBeNull();
        });
    });

    describe("save", () => {
        it("recognizes and saves a list URL", () => {
            LastRecipes.save("/recipes?tags=vegetarian");

            expect(LastRecipes.getList()).toBe("/recipes?tags=vegetarian");
            expect(useLastRecipesStore.getState().lastRecipesView).toBe("list");
        });

        it("recognizes and saves a detail URL", () => {
            LastRecipes.save("/recipes/example-recipe");

            expect(LastRecipes.getDetail()).toBe("/recipes/example-recipe");
            expect(useLastRecipesStore.getState().lastRecipesView).toBe("detail");
        });

        it("does not save a URL from another origin", () => {
            LastRecipes.save("https://example.com/recipes/example-recipe");

            expect(LastRecipes.getList()).toBeNull();
            expect(LastRecipes.getDetail()).toBeNull();
        });

        it("does not save paths outside the recipes section", () => {
            LastRecipes.save("/blog/example-article");

            expect(LastRecipes.getList()).toBeNull();
            expect(LastRecipes.getDetail()).toBeNull();
        });

        it("does not overwrite saved data when an invalid URL is provided", () => {
            LastRecipes.save("/recipes/example-recipe");

            LastRecipes.save("https://example.com/recipes/another-recipe");

            expect(LastRecipes.getDetail()).toBe("/recipes/example-recipe");
            expect(useLastRecipesStore.getState().lastRecipesView).toBe("detail");
        });
    });

    it("clears both URLs and the last visited view", () => {
        LastRecipes.saveList("/recipes?tags=vegetarian");
        LastRecipes.saveDetail("/recipes/example-recipe");

        LastRecipes.clear();

        expect(LastRecipes.getList()).toBeNull();
        expect(LastRecipes.getDetail()).toBeNull();
        expect(useLastRecipesStore.getState().lastRecipesView).toBeNull();
    });
});
