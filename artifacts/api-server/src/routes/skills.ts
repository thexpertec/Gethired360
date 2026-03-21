import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable } from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable)
      .where(eq(masterSkillCategoriesTable.status, "active"))
      .orderBy(masterSkillCategoriesTable.name);
    res.json(categories);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

function parsePositiveInt(val: unknown): number | null {
  if (!val) return null;
  const n = parseInt(val as string);
  return Number.isFinite(n) && n > 0 ? n : null;
}

router.get("/subcategories", async (req, res) => {
  try {
    const { categoryId } = req.query;
    const conditions = [eq(masterSkillSubcategoriesTable.status, "active")];

    if (categoryId) {
      const catId = parsePositiveInt(categoryId);
      if (!catId) return res.status(400).json({ error: "Invalid categoryId" });
      conditions.push(eq(masterSkillSubcategoriesTable.categoryId, catId));
    }

    const subcategories = await db.select({
      id: masterSkillSubcategoriesTable.id,
      name: masterSkillSubcategoriesTable.name,
      categoryId: masterSkillSubcategoriesTable.categoryId,
    }).from(masterSkillSubcategoriesTable)
      .innerJoin(masterSkillCategoriesTable, eq(masterSkillSubcategoriesTable.categoryId, masterSkillCategoriesTable.id))
      .where(and(eq(masterSkillCategoriesTable.status, "active"), ...conditions))
      .orderBy(masterSkillSubcategoriesTable.name);

    res.json(subcategories);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/search", async (req, res) => {
  try {
    const { q, categoryId, subcategoryId, limit } = req.query;
    const conditions = [
      eq(masterSkillsTable.status, "active"),
      eq(masterSkillCategoriesTable.status, "active"),
      eq(masterSkillSubcategoriesTable.status, "active"),
    ];

    if (q && typeof q === "string" && q.trim()) {
      conditions.push(ilike(masterSkillsTable.name, `%${q.trim()}%`));
    }
    if (categoryId) {
      const catId = parsePositiveInt(categoryId);
      if (!catId) return res.status(400).json({ error: "Invalid categoryId" });
      conditions.push(eq(masterSkillsTable.categoryId, catId));
    }
    if (subcategoryId) {
      const subId = parsePositiveInt(subcategoryId);
      if (!subId) return res.status(400).json({ error: "Invalid subcategoryId" });
      conditions.push(eq(masterSkillsTable.subcategoryId, subId));
    }

    const parsedLimit = limit ? parsePositiveInt(limit) : null;
    const maxResults = parsedLimit ? Math.min(parsedLimit, 100) : 100;

    const skills = await db.select({
      id: masterSkillsTable.id,
      name: masterSkillsTable.name,
      categoryId: masterSkillsTable.categoryId,
      subcategoryId: masterSkillsTable.subcategoryId,
      categoryName: masterSkillCategoriesTable.name,
      subcategoryName: masterSkillSubcategoriesTable.name,
    })
    .from(masterSkillsTable)
    .innerJoin(masterSkillCategoriesTable, eq(masterSkillsTable.categoryId, masterSkillCategoriesTable.id))
    .innerJoin(masterSkillSubcategoriesTable, eq(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id))
    .where(and(...conditions))
    .orderBy(masterSkillsTable.name)
    .limit(maxResults);

    res.json(skills);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/tree", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable)
      .where(eq(masterSkillCategoriesTable.status, "active"))
      .orderBy(masterSkillCategoriesTable.name);
    const subcategories = await db.select().from(masterSkillSubcategoriesTable)
      .where(eq(masterSkillSubcategoriesTable.status, "active"))
      .orderBy(masterSkillSubcategoriesTable.name);
    const skills = await db.select().from(masterSkillsTable)
      .where(eq(masterSkillsTable.status, "active"))
      .orderBy(masterSkillsTable.name);

    const tree = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      subcategories: subcategories
        .filter(sub => sub.categoryId === cat.id)
        .map(sub => ({
          id: sub.id,
          name: sub.name,
          skills: skills.filter(sk => sk.subcategoryId === sub.id).map(sk => ({ id: sk.id, name: sk.name })),
        })),
    }));

    res.json(tree);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
