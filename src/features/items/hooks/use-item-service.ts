import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as ItemRepo from "../services/item-repository";
import { ItemType } from "../types";

type CreateItemParams = {
  name: string;
  category: string;
  subcategory: string;
  type: string;
  created_at: number;
  amount_on_hand?: number | null;
  inventory_unit?: string | null;
  par?: number | null;
  last_updated: number;
  total_usage?: number | null;
  usage_unit?: string | null;
};

export function useItemService() {
  const db = useSQLiteContext() as SQLiteDatabase;

  const create = useCallback(async (params: CreateItemParams) => {
    const {
      name,
      category,
      subcategory,
      type,
      created_at,
      amount_on_hand = null,
      inventory_unit = null,
      par = null,
      last_updated,
      total_usage = null,
      usage_unit = null,
    } = params;

    return ItemRepo.create(
      db,
      name,
      category,
      subcategory,
      type,
      created_at,
      amount_on_hand as any,
      inventory_unit as any,
      par as any,
      last_updated,
      total_usage as any,
      usage_unit as any
    );
  }, [db]);

  const readAll = useCallback(async (): Promise<ItemType[]> => {
    return ItemRepo.readAll(db);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<ItemType | null> => {
    return ItemRepo.getById(db, id);
  }, [db]);

  const getAllByType = useCallback(async (type: string): Promise<ItemType[]> => {
    return ItemRepo.getAllByType(db, type);
  }, [db]);

  const getByName = useCallback(async (name: string): Promise<ItemType | null> => {
    return ItemRepo.getByName(db, name);
  }, [db]);

  const update = useCallback(async (data: { id: number; [key: string]: any }) => {
    return ItemRepo.update(db, data);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return ItemRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return ItemRepo.exists(db, id);
  }, [db]);

  return { create, readAll, getById, getAllByType, getByName, update, destroy, exists };
}

export default useItemService;
