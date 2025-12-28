import { iconTypes } from "@components/bottom-tabs/types";

export const tabs: {name: string, icon: iconTypes}[] = [
    { name: "New Recipe", icon: "add-circle" },
    { name: "Recipe List", icon: "book" },
    { name: "Batches", icon: "list" },
    { name: "Batch Inventory", icon: "checkbox-outline" },
];

export interface RecipeBatchType {
    id: number;
    recipe_id: number,
    real_item_id: number,
    real_volume: number,
    real_volume_unit: string,
    real_weight: number,
    real_weight_unit: string,
    loss: number,
    name: string,
    notes: string,
    created_at: number
}