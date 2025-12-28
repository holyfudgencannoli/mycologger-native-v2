import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as RecipeRepo from "../services/recipe-repository";
import { recipeProps } from "../types";

type CreateRecipeParams = {
  name: string;
  type: string;
  ingredients: JSON[];
  yield_amount: number;
  yield_unit: string;
  nute_concentration: number;
  created_at: number;
};

type UpdateRecipeParams = {
  id: number;
  name: string;
  type: string;
  ingredients: JSON;
  yield_amount: number;
  yield_unit: string;
  nute_concentration: number;
};

export function useRecipeService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreateRecipeParams) => {
    return RecipeRepo.create(db, params.name, params.type, params.ingredients, params.yield_amount, params.yield_unit, params.nute_concentration, params.created_at);
  }, [db]);

  const readAll = useCallback(async (): Promise<recipeProps[]> => {
    return RecipeRepo.readAll(db);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<recipeProps | null> => {
    return RecipeRepo.getById(db, id);
  }, [db]);

  const getByName = useCallback(async (name: string): Promise<recipeProps | null> => {
    return RecipeRepo.getByName(db, name);
  }, [db]);

  const update = useCallback(async (params: UpdateRecipeParams) => {
    const { id, name, type, ingredients, yield_amount, yield_unit, nute_concentration } = params;
    return RecipeRepo.update(db, name, type, ingredients, yield_amount, yield_unit, nute_concentration);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return RecipeRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return RecipeRepo.exists(db, id);
  }, [db]);

  return { create, readAll, getById, getByName, update, destroy, exists };
}

export default useRecipeService;
