import { useCallback } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import * as BrandRepo from "../services/brand-repository";
import { BrandType } from "../types";

type CreateBrandParams = {
  name: string;
  website?: string | null;
  last_updated: number;
};

export function useBrandService() {
  const db = useSQLiteContext() as unknown as SQLiteDatabase;

  const create = useCallback(async (params: CreateBrandParams) => {
    const { name, website = null, last_updated } = params;
    return BrandRepo.create(db, name, website as any, last_updated);
  }, [db]);

  const readAll = useCallback(async (): Promise<BrandType[]> => {
    return BrandRepo.readAll(db);
  }, [db]);

  const getById = useCallback(async (id: number): Promise<BrandType | null> => {
    return BrandRepo.getById(db, id);
  }, [db]);

  const getByName = useCallback(async (name: string): Promise<BrandType | null> => {
    return BrandRepo.getByName(db, name);
  }, [db]);

  const update = useCallback(async (id: number, name: string, website: string | null, last_updated: number) => {
    return BrandRepo.update(db, id, name, website as any, last_updated);
  }, [db]);

  const destroy = useCallback(async (id: number) => {
    return BrandRepo.destroy(db, id);
  }, [db]);

  const exists = useCallback(async (id: number) => {
    return BrandRepo.exists(db, id);
  }, [db]);

  return { create, readAll, getById, getByName, update, destroy, exists };
}

export default useBrandService;
