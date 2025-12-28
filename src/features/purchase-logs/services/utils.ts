import { Alert } from "react-native";
import * as cnv from '@utils/unitConversion'
import { BrandFormState } from "@app/context/brand-form-context";
import { VendorFormState } from "@app/context/vendor-form-context";
import * as brandService from '@features/brands/services/brand-repository'
import * as vendorService from '@features/vendors/services/vendor-repository'
import { SQLiteDatabase } from "expo-sqlite";


const NEW_ID = 999_999;   // value used by the picker for “New …”
const SELF_ID = 0;        // value used by the picker for “Self”




/**
 * Show an alert and return true if we should abort the submit flow.
 */
export function abortWithAlert(title: string, message: string): boolean {
    Alert.alert(title, message);
    return true;
}

/**
 * Check if a name already exists in a list of objects that have a `name` field.
 */
export function isDuplicateName<T extends { name: string }>(
    items: T[],
    nameToCheck: string
): boolean {
    return items.some((item) => item.name.toLowerCase() === nameToCheck.trim().toLowerCase());
}

/**
 * Convert purchase + inventory quantities into the unit used by the item.
 */
export function calculateAmount(
    baseUnit: string,
    purchaseQty: number,
    inventoryQty: number,
    initialAmount: number,
    inventoryUnit: string
): { amount: number; unit: string } {
    const raw = purchaseQty * inventoryQty;
    // If we already have an inventory unit, convert to that unit.
    if (baseUnit) {
        return {
            amount: cnv.convertFromBase({
                value: cnv.convertToBase({ value: raw, from: inventoryUnit }) + cnv.convertToBase({ value: initialAmount, from: inventoryUnit }),
                to: baseUnit,
            }),
            unit: baseUnit,
        };
    }
    // No existing unit – keep the inventory unit.
    return { amount: raw, unit: inventoryUnit };
}

/**
 * Persist a brand if it is new; otherwise just return its id.
 */
export async function getOrCreateBrand(
    db: SQLiteDatabase,
    state: BrandFormState,
    currentId?: number
): Promise<number> {
    if (currentId && currentId !== NEW_ID && currentId !== SELF_ID) return currentId;

    // New brand – create it in the DB.
    const brandId = await brandService.create(
        db,
        state.brandName,
        state.brandWebsite,
        Date.now()
    );
    return brandId;
}

/**
 * Persist a vendor if it is new; otherwise just return its id.
 */
export async function getOrCreateVendor(
    db: SQLiteDatabase,
    state: VendorFormState,
    currentId?: number
): Promise<number> {
    if (currentId && currentId !== NEW_ID && currentId !== SELF_ID) return currentId;

    const vendorId = await vendorService.create(
        db,
        state.name,
        state.email,
        state.phone,
        state.address,
        state.contactName,
        state.website,
        Date.now(),
    );
return vendorId;
}

