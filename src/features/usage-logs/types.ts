import { iconTypes } from "@components/bottom-tabs/types";

export const tabs: {name: string, icon: iconTypes}[] = [
    { name: "Raw Materials", icon: "square" },
    { name: "Bio Materials", icon: "egg" },
    { name: "Recipe Batches", icon: "book" },
    { name: "Supplies", icon: "eyedrop" },
];

export interface UsageLogType {
    id: number;
    type: string;
    item_id: number,
    task_id: number,
    usage_amout: number,
    usage_unit: string,
    notes: string,
    last_updated: number,
}