import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as PurchRepo from "../services/purchase-log-repository";
import { PurchaseLogData, PurchaseLogType } from "../types";

type CreatePurchaseParams = {
  type: PurchaseLogType<string>;
  item_id: number;
  created_at: number;
  purchase_date: number | string;
  purchase_unit: string;
  purchase_amount: number;
  inventory_unit?: string | null;
  inventory_amount?: number | null;
  vendor_id?: number | null;
  brand_id?: number | null;
  receipt_uri?: string | null;
  cost?: number | null;
};

type UpdatePurchaseParams = {
  id: number;
  type: PurchaseLogType<string>;
  item_id: number;
  created_at: number;
  purchase_date: number | string;
  purchase_unit: string;
  purchase_amount: number;
  inventory_unit?: string | null;
  inventory_amount?: number | null;
  vendor_id?: number | null;
  brand_id?: number | null;
  receipt_uri?: string | null;
  cost?: number | null;
};

export function usePurchaseLogService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreatePurchaseParams) => {
    const {
      type,
      item_id,
      created_at,
      purchase_date,
      purchase_unit,
      purchase_amount,
      inventory_unit = null,
      inventory_amount = null,
      vendor_id = null,
      brand_id = null,
      receipt_uri = null,
      cost = null,
    } = params;

    return PurchRepo.create(
      db,
      type as string,
      item_id,
      created_at,
      (purchase_date as any),
      purchase_unit,
      purchase_amount,
      inventory_unit as any,
      inventory_amount as any,
      vendor_id as any,
      brand_id as any,
      receipt_uri as any,
      cost as any
    );
  }, [db]);

  const readAll = useCallback(async (): Promise<PurchaseLogData[]> => {
    return PurchRepo.readAll<PurchaseLogData>(db);
  }, [db]);

  const getAllByType = useCallback(async (type: PurchaseLogType<string>): Promise<PurchaseLogData[]> => {
    return PurchRepo.getAllByType<PurchaseLogData>(db, type as string);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<PurchaseLogData | null> => {
    return PurchRepo.getById(db, id);
  }, [db]);

  const getByItemId = useCallback(async (type: PurchaseLogType<string>, item_id: number): Promise<PurchaseLogData[]> => {
    return PurchRepo.getByItemId(db, type, item_id);
  }, [db]);

  const update = useCallback(async (params: UpdatePurchaseParams) => {
    const {
      type,
      id,
      item_id,
      created_at,
      purchase_date,
      purchase_unit,
      purchase_amount,
      inventory_unit = null,
      inventory_amount = null,
      vendor_id = null,
      brand_id = null,
      receipt_uri = null,
      cost = null,
    } = params;

    return PurchRepo.update(
      db,
      type as string,
      id,
      item_id,
      created_at,
      (purchase_date as any),
      purchase_unit,
      purchase_amount,
      inventory_unit as any,
      inventory_amount as any,
      vendor_id as any,
      brand_id as any,
      receipt_uri as any,
      cost as any
    );
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return PurchRepo.destroy(db, "", id); // repo signature has type param but deletes by id only; passing empty type
  }, [db]);

  const exists = useCallback(async (type: PurchaseLogType<string>, id: number) => {
    return PurchRepo.exists(db, type as string, id);
  }, [db]);

  return { create, readAll, getAllByType, getById, getByItemId, update, destroy, exists };
}

export default usePurchaseLogService;
