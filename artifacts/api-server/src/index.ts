import app from "./app";
import { db } from "@workspace/db";
import { adminUsersTable, masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable } from "@workspace/db";
import { eq, like } from "drizzle-orm";
import bcrypt from "bcryptjs";
import skillsSeedData from "./skills-seed-data.json" with { type: "json" };
import { ensureSalesOfficerRole } from "./lib/leadAssignment";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedAdminUsers() {
  try {
    const existing = await db.select().from(adminUsersTable);
    if (existing.length > 0) return;
    const hash = await bcrypt.hash("Abdul@9233!", 10);
    await db.insert(adminUsersTable).values([
      { fullName: "Admin User", email: "admin@gethired360.com", passwordHash: hash, role: "admin" },
      { fullName: "Zain Ahmed", email: "zain@gethired360.com", passwordHash: hash, role: "recruiter" },
      { fullName: "Hira Khan", email: "hira@gethired360.com", passwordHash: hash, role: "recruiter" },
    ]);
    console.log("Seeded default admin users");
  } catch (e) {
    console.error("Admin seed error:", e);
  }
}

async function seedSkillsData() {
  try {
    const [existing] = await db.select().from(masterSkillCategoriesTable).limit(1);
    if (existing) return;

    console.log("Seeding skills data...");
    const records = skillsSeedData as { category: string; subcategory: string; skill: string }[];
    const catCache: Record<string, number> = {};
    const subCache: Record<string, number> = {};

    for (const record of records) {
      const catKey = record.category;
      if (!catCache[catKey]) {
        let [cat] = await db.select().from(masterSkillCategoriesTable).where(like(masterSkillCategoriesTable.name, catKey));
        if (!cat) {
          const catResult: any = await db.insert(masterSkillCategoriesTable).values({ name: catKey });
          [cat] = await db.select().from(masterSkillCategoriesTable).where(eq(masterSkillCategoriesTable.id, catResult[0].insertId));
        }
        catCache[catKey] = cat.id;
      }

      const subKey = `${catCache[catKey]}:${record.subcategory}`;
      if (!subCache[subKey]) {
        let [sub] = await db.select().from(masterSkillSubcategoriesTable).where(eq(masterSkillSubcategoriesTable.categoryId, catCache[catKey]));
        const matchSub = await db.select().from(masterSkillSubcategoriesTable).where(like(masterSkillSubcategoriesTable.name, record.subcategory));
        const found = matchSub.find(s => s.categoryId === catCache[catKey]);
        if (found) {
          subCache[subKey] = found.id;
        } else {
          const subResult: any = await db.insert(masterSkillSubcategoriesTable).values({ name: record.subcategory, categoryId: catCache[catKey] });
          const [newSub] = await db.select().from(masterSkillSubcategoriesTable).where(eq(masterSkillSubcategoriesTable.id, subResult[0].insertId));
          subCache[subKey] = newSub.id;
        }
      }

      try {
        await db.insert(masterSkillsTable).values({
          name: record.skill,
          categoryId: catCache[catKey],
          subcategoryId: subCache[subKey],
        });
      } catch (e: any) {
        if (e?.code !== "ER_DUP_ENTRY" && e?.code !== "23505") throw e;
      }
    }
    console.log(`Seeded ${records.length} skills`);
  } catch (e) {
    console.error("Skills seed error:", e);
  }
}

app.listen(port, async () => {
  console.log(`Server listening on port ${port}`);
  try { await ensureSalesOfficerRole(); } catch (e) { console.error("Sales Officer role seed failed:", e); }
  await seedAdminUsers();
  await seedSkillsData();
});
