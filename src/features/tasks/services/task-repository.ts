
import { safeRun, safeSelectOne, safeSelectAll } from "@db/utils";
import { SQLiteDatabase } from 'expo-sqlite'
import * as cnv from '@utils/unitConversion'


export async function create(
    db: SQLiteDatabase,
    name: string,
    start: number,
    end: number,
    notes: string
   
 
) {
    const result = await safeRun(db,
        "INSERT INTO tasks (name, start, end, notes) VALUES (?, ?, ?, ?)",
            [
                name,
                start,
                end,
                notes
            ]
    );

    return result.lastInsertRowId;
}

export async function readAll(db: SQLiteDatabase) {
    return await safeSelectAll(db, "SELECT * FROM tasks ORDER BY id ASC");
}

export async function getById(
    db: SQLiteDatabase,
    id: number
) {
    return await safeSelectOne<{
        id: number;
        name: string,
        start: number,
        end: number,
        notes: string
  }>(db, "SELECT * FROM tasks WHERE id = ?", [id]);
}

export async function getByName(
    db: SQLiteDatabase,
    name: string
) {
    return await safeSelectOne<{
        id: number;
        name: string,
        start: number,
        end: number,
        notes: string
  }>(db, "SELECT * FROM tasks WHERE name = ?", [name]);
}

export async function update(
    db: SQLiteDatabase,
    name: string,
    start: number,
    end: number,
    notes: string
) {
  const result = await safeRun(
    db,
    `UPDATE tasks
       SET name = ?, start = ?, send = ?, notes = ?
       WHERE id = ?`,
    [
            name,
            start,
            end,
            notes
        ]
  );

  return result.changes; // number of rows updated
}

export async function destroy(db: SQLiteDatabase, id: number) {
  const result = await safeRun(
    db,
    "DELETE FROM tasks WHERE id = ?",
    [id]
  );

  return result.changes; // rows deleted
}

export async function exists(db: SQLiteDatabase, id: number) {
  const row = await safeSelectOne<{ count: number }>(
    db,
    "SELECT COUNT(*) as count FROM tasks WHERE id = ?",
    [id]
  );

  return row?.count === 1;
}




export function add_usage (total_usage: number, total_usage_unit: string, new_usage_base: number, final_unit?: string): number {
    let one = cnv.convertToBase({ value: total_usage, from: total_usage_unit })
    let two = new_usage_base
    let three = one + two
    let four = cnv.convertFromBase({ value: three, to: final_unit? final_unit : total_usage_unit })

    return four
} 
