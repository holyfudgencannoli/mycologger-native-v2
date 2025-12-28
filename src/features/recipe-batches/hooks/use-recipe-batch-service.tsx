import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as BatchRepo from "../services/recipe-batch-repository";
import { RecipeBatchType } from "../types";

export type CreateBatchParams = {
  recipe_id: number;
  real_item_id: number;
  quantity: number;
  real_volume: number;
  real_volume_unit: string;
  real_weight: number;
  real_weight_unit: string;
  loss: number;
  name: string;
  notes?: string | null;
  created_at: number;
};

export type UpdateBatchParams = {
  id: number;
  recipe_id: number;
  quantity: number;
  real_volume: number;
  real_volume_unit: string;
  real_weight: number;
  real_weight_unit: string;
  loss: number;
  name: string;
  notes?: string | null;
  created_at: number;
};

export function useRecipeBatchService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreateBatchParams) => {
    return BatchRepo.create(
      db,
      params.quantity,
      params.recipe_id,
      params.real_item_id,
      params.real_volume,
      params.real_volume_unit,
      params.real_weight,
      params.real_weight_unit,
      params.loss,
      params.name,
      params.notes ?? "",
      params.created_at
    );
  }, [db]);

  const readAll = useCallback(async (): Promise<RecipeBatchType[]> => {
    return BatchRepo.readAll<RecipeBatchType>(db);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<RecipeBatchType | null> => {
    return BatchRepo.getById(db, id);
  }, [db]);

  const getByName = useCallback(async (name: string): Promise<RecipeBatchType | null> => {
    return BatchRepo.getByName(db, name);
  }, [db]);

  const update = useCallback(async (params: UpdateBatchParams) => {
    const {
      id,
      recipe_id,
      quantity,
      real_volume,
      real_volume_unit,
      real_weight,
      real_weight_unit,
      loss,
      name,
      notes = "",
      created_at,
    } = params;

    return BatchRepo.update(db, recipe_id, real_volume, real_volume_unit, real_weight, real_weight_unit, loss, name, notes, created_at);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return BatchRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return BatchRepo.exists(db, id);
  }, [db]);

  return { create, readAll, getById, getByName, update, destroy, exists };
}

export default useRecipeBatchService;
