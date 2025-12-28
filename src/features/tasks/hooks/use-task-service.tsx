import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as TaskRepo from "../services/task-repository";
import * as UsageRepo from "@features/usage-logs/services/usage-repository";
import * as BatchRepo from "@features/recipe-batches/services/recipe-batch-repository";
import ExecuteRecipeBatch from "@features/recipe-batches/screens/execute-recipe-batch";
import { CreateRecipeBatchParams, ExecuteRecipe } from "../services/recipe-tasks";
import { CreateCultureBatchParams, ExecuteCultureBatch } from "../services/culture-tasks";

export interface TaskType {
  id: number;
  name: string;
  start: number;
  end: number;
  notes: string;
}

export interface UsageEntry {
  type: string;
  item_id: number;
  usage_amout: number; // kept the repo typo
  usage_unit: string;
  notes?: string;
}

type CreateTaskParams = {
  name: string;
  start: number;
  end: number;
  notes?: string;
};

export function useTaskService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (name: string, start: number, end: number, notes: string) => {
    return TaskRepo.create(db, name, start, end, notes);
  }, [db]);

  const readAll = useCallback(async (): Promise<TaskType[]> => {
    return TaskRepo.readAll(db) as Promise<TaskType[]>;
  }, [db]);

  const getById = useCallback(async (id: number): Promise<TaskType | null> => {
    return TaskRepo.getById(db, id) as Promise<TaskType | null>;
  }, [db]);

  const getByName = useCallback(async (name: string): Promise<TaskType | null> => {
    return TaskRepo.getByName(db, name) as Promise<TaskType | null>;
  }, [db]);

  const update = useCallback(async (id: number, name: string, start: number, end: number, notes: string) => {
    return TaskRepo.update(db, name, start, end, notes);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return TaskRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return TaskRepo.exists(db, id);
  }, [db]);

  const createRecipeBatch = useCallback(async (
    params: CreateRecipeBatchParams
	) => {
    return ExecuteRecipe(db, params);
  }, [db]);

  const createCultureBatch = useCallback(async (
    params: CreateCultureBatchParams
	) => {
		return ExecuteCultureBatch(db, params);
	}, [db])


  return { create, readAll, getById, getByName, update, destroy, exists, createRecipeBatch, createCultureBatch };
}

export default useTaskService;
