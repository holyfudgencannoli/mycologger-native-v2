import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as UsageRepo from "../services/usage-repository";

export interface UsageLog {
  id: number;
  type: string;
  item_id: number;
  task_id: number;
  usage_amout: number;
  usage_unit: string;
  notes: string;
  last_updated: number;
}

type CreateUsageParams = {
  type: string;
  item_id: number;
  task_id: number;
  usage_amout: number;
  usage_unit: string;
  notes?: string;
  last_updated: number;
};

type UpdateUsageParams = {
  id: number;
  type: string;
  item_id: number;
  task_id: number;
  usage_amout: number;
  usage_unit: string;
  notes?: string;
  last_updated: number;
};

export function useUsageService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreateUsageParams) => {
    const { type, item_id, task_id, usage_amout, usage_unit, notes = "", last_updated } = params;
    return UsageRepo.create(db, type, item_id, task_id, usage_amout, usage_unit, notes, last_updated);
  }, [db]);

  const readAll = useCallback(async (): Promise<UsageLog[]> => {
    return UsageRepo.readAll(db) as Promise<UsageLog[]>;
  }, [db]);

  const getById = useCallback(async (id: number): Promise<UsageLog | null> => {
    return UsageRepo.getById(db, id) as Promise<UsageLog | null>;
  }, [db]);

  const getByType = useCallback(async (type: string): Promise<UsageLog[]> => {
    return UsageRepo.getByType(db, type) as Promise<UsageLog[]>;
  }, [db]);

  const update = useCallback(async (params: UpdateUsageParams) => {
    const { id, type, item_id, task_id, usage_amout, usage_unit, notes = "", last_updated } = params;
    return UsageRepo.update(db, id, type, item_id, task_id, usage_amout, usage_unit, notes, last_updated);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return UsageRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return UsageRepo.exists(db, id);
  }, [db]);

  return { create, readAll, getById, getByType, update, destroy, exists };
}

export default useUsageService;
