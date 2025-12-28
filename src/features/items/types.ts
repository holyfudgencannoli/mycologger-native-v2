import { iconTypes } from "@shared/components/bottom-tabs/types";

export type ItemType = {
    id: number;
    name: string;
    category: string;
    subcategory: string;
    type: string;
    created_at: number;
    amount_on_hand?: number;
    inventory_unit?: string;
    par?: number;
    last_updated: number;
    total_usage?: number;
    usage_unit?: string;		
}



export const tabs: {name: string, icon: iconTypes}[] = [
    { name: "New Item", icon: "add-circle" },
    { name: "New Purchase Log", icon: "receipt" },
];