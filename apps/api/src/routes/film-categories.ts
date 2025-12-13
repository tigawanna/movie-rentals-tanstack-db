import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { filmCategory } from "../db/schema.js";
import { and, eq, sql } from "drizzle-orm";

export const filmCategoriesRoutes = new Elysia({ prefix: "/film-categories", tags: ["Film-Category Relationships"] })
  // Get all film-category relationships with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let filmCategories;
    
    if (cursor) {
      // Decode cursor (format: "filmId:categoryId:timestamp")
      const [cursorFilmId, cursorCategoryId, cursorTimestamp] = cursor.split(':');
      
      filmCategories = await db
        .select()
        .from(filmCategory)
        .where(
          sql`(${filmCategory.lastUpdate}, ${filmCategory.filmId}, ${filmCategory.categoryId}) > (${cursorTimestamp}, ${Number(cursorFilmId)}, ${Number(cursorCategoryId)})`
        )
        .orderBy(filmCategory.lastUpdate, filmCategory.filmId, filmCategory.categoryId)
        .limit(limit)
        ;
    } else {
      filmCategories = await db
        .select()
        .from(filmCategory)
        .orderBy(filmCategory.lastUpdate, filmCategory.filmId, filmCategory.categoryId)
        .limit(limit)
        ;
    }

    // Generate next cursor from last item
    const nextCursor = filmCategories.length === limit && filmCategories.length > 0
      ? `${filmCategories[filmCategories.length - 1].filmId}:${filmCategories[filmCategories.length - 1].categoryId}:${filmCategories[filmCategories.length - 1].lastUpdate}`
      : null;

    return {
      data: filmCategories,
      nextCursor,
      hasMore: filmCategories.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Film-Category Relationships"],
      summary: "Get all film-category relationships",
      description: "Retrieve a paginated list of film-category associations using cursor-based pagination (filmId + categoryId + timestamp)"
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
        ;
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
        ;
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
        ;
        ;

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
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
