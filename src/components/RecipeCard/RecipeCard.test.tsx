import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";

import RecipeCard from "./RecipeCard";

import type { Recipe } from "@/types";

import { useFavorites } from "@/hooks";
import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { useUserStore } from "@/stores/userStore";

jest.mock("../../lib/sanity/imageUrl", () => ({
    urlFor: jest.fn(() => ({
        url: jest.fn(() => "/mock-recipe-image.jpg"),
    })),
}));

jest.mock("next/link", () => {
    return function MockLink({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        );
    };
});

jest.mock("@/hooks", () => ({
    useFavorites: jest.fn(),
}));

jest.mock("@/hooks/useConfirmDialog", () => ({
    useConfirmDialog: jest.fn(),
}));

const mockedUseFavorites = jest.mocked(useFavorites);
const mockedUseConfirmDialog = jest.mocked(useConfirmDialog);

const recipe = {
    _id: "recipe-123",
    title: "Kurczak z imbirem",
    slug: {
        current: "kurczak-z-imbirem",
    },
    description: {
        title: "Łatwy i aromatyczny kurczak.",
        firstBlockText: {
            children: [
                {
                    text: "Opis przepisu.",
                },
            ],
        },
        image: undefined,
    },
} as Recipe;

describe("RecipeCard", () => {
    const addFavorite = jest.fn();
    const removeFavorite = jest.fn();

    const openDialog = jest.fn();
    const cancel = jest.fn();
    const confirm = jest.fn();
    const afterClose = jest.fn();

    const onRemoved = jest.fn();

    let isFavorite: boolean;
    let isLoading: boolean;
    let dialogOpen: boolean;
    let dialogLoading: boolean;

    const setupMocks = () => {
        mockedUseFavorites.mockReturnValue({
            isFavorite,
            isLoading,
            addFavorite,
            removeFavorite,
        });

        mockedUseConfirmDialog.mockReturnValue({
            isOpen: dialogOpen,
            payload: dialogOpen ? recipe : null,
            loading: dialogLoading,
            openDialog,
            cancel,
            confirm,
            afterClose,
        });
    };

    const renderComponent = () => render(<RecipeCard recipe={recipe} onRemoved={onRemoved} />);

    beforeEach(() => {
        jest.clearAllMocks();

        isFavorite = false;
        isLoading = false;
        dialogOpen = false;
        dialogLoading = false;

        addFavorite.mockResolvedValue(undefined);
        removeFavorite.mockResolvedValue(undefined);

        useUserStore.setState({
            userId: "test-user",
        });

        setupMocks();
    });

    it("renders the recipe title and description", () => {
        renderComponent();

        expect(screen.getByRole("heading", { name: recipe.title })).toBeInTheDocument();
        expect(screen.getByText("Łatwy i aromatyczny kurczak.")).toBeInTheDocument();
    });

    it("renders the recipe image with its accessible name", () => {
        renderComponent();

        expect(
            screen.getByRole("img", {
                name: `${recipe.title} - zdjęcie przepisu`,
            })
        ).toBeInTheDocument();
    });

    it("uses the placeholder image when the recipe has no image", () => {
        renderComponent();

        const image = screen.getByRole("img", {
            name: `${recipe.title} - zdjęcie przepisu`,
        });

        expect(image).toHaveAttribute("src", expect.stringContaining("placeholder-image.jpg"));
    });

    it("links to the recipe page", () => {
        renderComponent();

        expect(screen.getByRole("link")).toHaveAttribute("href", "/recipes/kurczak-z-imbirem");
    });

    it("renders the favorite button when a user is logged in", () => {
        renderComponent();

        expect(
            screen.getByRole("button", {
                name: "Dodaj do ulubionych",
            })
        ).toBeInTheDocument();
    });

    it("does not render the favorite button when no user is logged in", () => {
        useUserStore.setState({
            userId: null,
        });

        renderComponent();

        expect(
            screen.queryByRole("button", {
                name: "Dodaj do ulubionych",
            })
        ).not.toBeInTheDocument();
    });

    it("adds the recipe to favorites when it is not already a favorite", () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole("button", {
                name: "Dodaj do ulubionych",
            })
        );

        expect(addFavorite).toHaveBeenCalledTimes(1);
        expect(openDialog).not.toHaveBeenCalled();
        expect(removeFavorite).not.toHaveBeenCalled();
    });

    it("opens the confirmation dialog when removing a favorite", () => {
        isFavorite = true;
        setupMocks();

        renderComponent();

        fireEvent.click(
            screen.getByRole("button", {
                name: "Usuń z ulubionych",
            })
        );

        expect(openDialog).toHaveBeenCalledTimes(1);
        expect(openDialog).toHaveBeenCalledWith(recipe);

        expect(addFavorite).not.toHaveBeenCalled();
        expect(removeFavorite).not.toHaveBeenCalled();
    });

    it("does not trigger favorite actions while loading", () => {
        isLoading = true;
        setupMocks();

        renderComponent();

        const favoriteButton = screen.getByRole("button", {
            name: "Aktualizacja ulubionych",
        });

        expect(favoriteButton).toBeDisabled();

        expect(addFavorite).not.toHaveBeenCalled();
        expect(openDialog).not.toHaveBeenCalled();
        expect(removeFavorite).not.toHaveBeenCalled();
    });

    it("renders the confirmation dialog when it is open", () => {
        dialogOpen = true;
        setupMocks();

        renderComponent();

        const dialog = screen.getByRole("dialog");

        expect(dialog).toBeInTheDocument();
        expect(within(dialog).getByText("Potwierdzenie usunięcia")).toBeInTheDocument();
        expect(within(dialog).getByText(recipe.title)).toBeInTheDocument();
    });

    it("does not render the confirmation dialog when it is closed", () => {
        renderComponent();

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("calls the confirmation handler when removal is confirmed", () => {
        dialogOpen = true;
        setupMocks();

        renderComponent();

        fireEvent.click(
            within(screen.getByRole("dialog")).getByRole("button", {
                name: "Usuń",
            })
        );

        expect(confirm).toHaveBeenCalledTimes(1);
    });

    it("calls the cancellation handler when removal is cancelled", () => {
        dialogOpen = true;
        setupMocks();

        renderComponent();

        fireEvent.click(
            within(screen.getByRole("dialog")).getByRole("button", {
                name: "Anuluj",
            })
        );

        expect(cancel).toHaveBeenCalledTimes(1);
    });

    it("disables confirmation dialog actions while removal is loading", () => {
        dialogOpen = true;
        dialogLoading = true;
        setupMocks();

        renderComponent();

        const dialog = screen.getByRole("dialog");

        expect(
            within(dialog).getByRole("button", {
                name: "Anuluj",
            })
        ).toBeDisabled();

        expect(
            within(dialog).getByRole("button", {
                name: "Usuwanie...",
            })
        ).toBeDisabled();
    });

    it("renders the favorite button outside the recipe link", () => {
        isFavorite = true;
        setupMocks();

        renderComponent();

        const link = screen.getByRole("link");
        const favoriteButton = screen.getByRole("button", {
            name: "Usuń z ulubionych",
        });

        expect(link).not.toContainElement(favoriteButton);
        expect(favoriteButton).toBeInTheDocument();
    });
});
