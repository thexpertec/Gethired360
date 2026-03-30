import { db } from "../../../db/index";
import { eq } from "drizzle-orm";

export async function insertAndReturn(table: any, values: any) {
  const [row] = await db.insert(table).values(values).returning();
  return row || null;
}

export async function updateAndReturn(table: any, setValues: any, condition: any) {
  const [row] = await db.update(table).set(setValues).where(condition).returning();
  return row || null;
}
