import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable } from "@workspace/db";
import { eq, ilike, and, inArray } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);
    res.json(categories);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/subcategories", async (req, res) => {
  try {
    const { categoryId } = req.query;
    let query = db.select({
      id: masterSkillSubcategoriesTable.id,
      name: masterSkillSubcategoriesTable.name,
      categoryId: masterSkillSubcategoriesTable.categoryId,
    }).from(masterSkillSubcategoriesTable);

    if (categoryId) {
      query = query.where(eq(masterSkillSubcategoriesTable.categoryId, parseInt(categoryId as string))) as any;
    }

    const subcategories = await query.orderBy(masterSkillSubcategoriesTable.name);
    res.json(subcategories);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/search", async (req, res) => {
  try {
    const { q, categoryId, subcategoryId, limit } = req.query;
    const conditions = [];

    if (q && typeof q === "string" && q.trim()) {
      conditions.push(ilike(masterSkillsTable.name, `%${q.trim()}%`));
    }
    if (categoryId) {
      conditions.push(eq(masterSkillsTable.categoryId, parseInt(categoryId as string)));
    }
    if (subcategoryId) {
      conditions.push(eq(masterSkillsTable.subcategoryId, parseInt(subcategoryId as string)));
    }

    const maxResults = limit ? Math.min(parseInt(limit as string), 100) : 100;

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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(masterSkillsTable.name)
    .limit(maxResults);

    res.json(skills);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/tree", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);
    const subcategories = await db.select().from(masterSkillSubcategoriesTable).orderBy(masterSkillSubcategoriesTable.name);
    const skills = await db.select().from(masterSkillsTable).orderBy(masterSkillsTable.name);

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
