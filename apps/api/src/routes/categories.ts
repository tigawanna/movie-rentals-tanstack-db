import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { category } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const categoriesRoutes = new Elysia({ prefix: "/categories", tags: ["Categories"] })
  // Get all categories
  .get("/", async () => {
    const categories = await db.select().from(category).all();
    return categories;
  }, {
    detail: {
      tags: ["Categories"],
      summary: "Get all categories",
      description: "Retrieve a list of all film categories"
    }
  })

  // Get category by ID
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .select()
        .from(category)
        .where(eq(category.categoryId, id))
        .get();

      if (!result) {
        throw new Error("Category not found");
      }

      return result;
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Categories"],
        summary: "Get category by ID",
        description: "Retrieve a specific category by its ID"
      }
    }
  )

  // Create new category
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(category)
        .values({
          name: body.name,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        .get();

      return result;
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Categories"],
        summary: "Create new category",
        description: "Add a new film category"
      }
    }
  )

  // Update category
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      const result = await db
        .update(category)
        .set({
          name: body.name,
          lastUpdate: new Date().toISOString(),
        })
        .where(eq(category.categoryId, id))
        .returning()
        .get();

      if (!result) {
        throw new Error("Category not found");
      }

      return result;
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      body: t.Object({
        name: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Categories"],
        summary: "Update category",
        description: "Update an existing category's information"
      }
    }
  )

  // Delete category
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .delete(category)
        .where(eq(category.categoryId, id))
        .returning()
        .get();

      if (!result) {
        throw new Error("Category not found");
      }

      return { success: true, deleted: result };
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Categories"],
        summary: "Delete category",
        description: "Remove a category from the database"
      }
    }
  );
