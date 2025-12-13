import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { category } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";

export const categoriesRoutes = new Elysia({ prefix: "/categories", tags: ["Categories"] })
  // Get all categories with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let categories;
    
    if (cursor) {
      // Decode cursor (format: "id:timestamp")
      const [cursorId, cursorTimestamp] = cursor.split(':');
      
      categories = await db
        .select()
        .from(category)
        .where(
          sql`(${category.lastUpdate}, ${category.categoryId}) > (${cursorTimestamp}, ${Number(cursorId)})`
        )
        .orderBy(category.lastUpdate, category.categoryId)
        .limit(limit)
        ;
    } else {
      categories = await db
        .select()
        .from(category)
        .orderBy(category.lastUpdate, category.categoryId)
        .limit(limit)
        ;
    }

    // Generate next cursor from last item
    const nextCursor = categories.length === limit && categories.length > 0
      ? `${categories[categories.length - 1].categoryId}:${categories[categories.length - 1].lastUpdate}`
      : null;

    return {
      data: categories,
      nextCursor,
      hasMore: categories.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Categories"],
      summary: "Get all categories",
      description: "Retrieve a paginated list of film categories using cursor-based pagination (id + timestamp)"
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
        ;

      if (!result || result.length === 0) {
        throw new Error("Category not found");
      }

      return result[0];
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
        ;
        ;

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
        throw new Error("Category not found");
      }

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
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
