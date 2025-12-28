import { iconTypes } from "@components/bottom-tabs/types";

export const tabs: {name: string, icon: iconTypes}[] = [
    { name: "Recipe List", icon: "book" },
    { name: "New Recipe", icon: "add-circle" },
    { name: "Batches", icon: "list" },
    { name: "Batch Inventory", icon: "checkbox-outline" },
];

export interface recipeProps {
    id: number;
    name: string;
    type: string;
    ingredients: string;
    yield_amount: number;
    yield_unit: string;
    nute_concentration: number;
    created_at: number;
}


export interface ingredientProps {
    ingredientName: string;
    ingredientId: number;
    amount: number;
    unit: string;
}
