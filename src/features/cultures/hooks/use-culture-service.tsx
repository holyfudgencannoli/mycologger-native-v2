import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as CultureRepo from "../services/culture-repository";
import { CultureObject } from "../types";

type CreateCultureParams = {
  type: string;
  recipe_batch_id: number;
  volume_amount: number;
  volume_unit: string;
  last_updated?: number;
  sterilized_id?: number;
  inoculated_id?: number;
  germinated_id?: number;
  colonized_id?: number;
  contaminated_id?: number;
  harvested_id?: number;
  created_at: number;
};

export function useCultureService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreateCultureParams) => {
    const payload = {
      db,
      type: params.type,
      recipe_batch_id: params.recipe_batch_id,
      volume_amount: params.volume_amount,
      volume_unit: params.volume_unit,
      last_updated: params.last_updated ?? params.created_at,
      sterilized_id: params.sterilized_id,
      inoculated_id: params.inoculated_id,
      germinated_id: params.germinated_id,
      colonized_id: params.colonized_id,
      contaminated_id: params.contaminated_id,
      harvested_id: params.harvested_id,
      created_at: params.created_at,
    };

    return CultureRepo.create(payload);
  }, [db]);

  const readAll = useCallback(async (): Promise<CultureObject[]> => {
    return CultureRepo.readAll<CultureObject>(db);
  }, [db]);

  const readTByType = useCallback(async (type: string): Promise<CultureObject[]> => {
    return CultureRepo.readTByType<CultureObject>(db, type);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<CultureObject | null> => {
    return CultureRepo.getById(db, id);
  }, [db]);

  const update = useCallback(async (data: { id: number; [key: string]: any }) => {
    return CultureRepo.update(db, data);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return CultureRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return CultureRepo.exists(db, id);
  }, [db]);

  return { create, readAll, readTByType, getById, update, destroy, exists };
}

export default useCultureService;
