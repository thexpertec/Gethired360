import { db } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function insertAndReturn(table: any, values: any) {
  const result: any = await db.insert(table).values(values);
  const insertId = result[0]?.insertId;
  if (!insertId) return null;
  const [row] = await db.select().from(table).where(eq(table.id, insertId));
  return row || null;
}

export async function updateAndReturn(table: any, setValues: any, condition: any) {
  await db.update(table).set(setValues).where(condition);
  const [row] = await db.select().from(table).where(condition);
  return row || null;
}
