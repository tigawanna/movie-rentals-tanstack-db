import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { filmCategory } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

export const filmCategoriesRoutes = new Elysia({ prefix: "/film-categories", tags: ["Film-Category Relationships"] })
  // Get all film-category relationships
  .get("/", async () => {
    const filmCategories = await db.select().from(filmCategory).all();
    return filmCategories;
  }, {
    detail: {
      tags: ["Film-Category Relationships"],
      summary: "Get all film-category relationships",
      description: "Retrieve all film-category associations in the database"
    }
  })

  // Get all categories for a specific film
  .get(
    "/by-film/:filmId",
    async ({ params: { filmId } }) => {
      const categories = await db
        .select()
        .from(filmCategory)
        .where(eq(filmCategory.filmId, filmId))
        .all();
      return categories;
    },
    {
      params: t.Object({
        filmId: t.Numeric(),
      }),
      detail: {
        tags: ["Film-Category Relationships"],
        summary: "Get categories by film",
        description: "Retrieve all categories associated with a specific film"
      }
    }
  )

  // Get all films for a specific category
  .get(
    "/by-category/:categoryId",
    async ({ params: { categoryId } }) => {
      const films = await db
        .select()
        .from(filmCategory)
        .where(eq(filmCategory.categoryId, categoryId))
        .all();
      return films;
    },
    {
      params: t.Object({
        categoryId: t.Numeric(),
      }),
      detail: {
        tags: ["Film-Category Relationships"],
        summary: "Get films by category",
        description: "Retrieve all films in a specific category"
      }
    }
  )

  // Create film-category relationship
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(filmCategory)
        .values({
          filmId: body.filmId,
          categoryId: body.categoryId,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        .get();

      return result;
    },
    {
      body: t.Object({
        filmId: t.Number(),
        categoryId: t.Number(),
      }),
      detail: {
        tags: ["Film-Category Relationships"],
        summary: "Create film-category relationship",
        description: "Assign a category to a film"
      }
    }
  )

  // Delete film-category relationship
  .delete(
    "/",
    async ({ body }) => {
      const result = await db
        .delete(filmCategory)
        .where(
          and(
            eq(filmCategory.filmId, body.filmId),
            eq(filmCategory.categoryId, body.categoryId)
          )
        )
        .returning()
        .get();

      if (!result) {
        throw new Error("Film-Category relationship not found");
      }

      return { success: true, deleted: result };
    },
    {
      body: t.Object({
        filmId: t.Number(),
        categoryId: t.Number(),
      }),
      detail: {
        tags: ["Film-Category Relationships"],
        summary: "Delete film-category relationship",
        description: "Remove the association between a film and a category"
      }
    }
  );
