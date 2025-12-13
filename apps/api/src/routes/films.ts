import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { film } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";

export const filmsRoutes = new Elysia({ prefix: "/films", tags: ["Films"] })
  // Get all films with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let films;
    
    if (cursor) {
      // Decode cursor (format: "id:timestamp")
      const [cursorId, cursorTimestamp] = cursor.split(':');
      
      films = await db
        .select()
        .from(film)
        .where(
          sql`(${film.lastUpdate}, ${film.filmId}) > (${cursorTimestamp}, ${Number(cursorId)})`
        )
        .orderBy(film.lastUpdate, film.filmId)
        .limit(limit)
        ;
    } else {
      films = await db
        .select()
        .from(film)
        .orderBy(film.lastUpdate, film.filmId)
        .limit(limit)
        ;
    }

    // Generate next cursor from last item
    const nextCursor = films.length === limit && films.length > 0
      ? `${films[films.length - 1].filmId}:${films[films.length - 1].lastUpdate}`
      : null;

    return {
      data: films,
      nextCursor,
      hasMore: films.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Films"],
      summary: "Get all films",
      description: "Retrieve a paginated list of films using cursor-based pagination (id + timestamp)"
    }
  })

  // Get film by ID
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .select()
        .from(film)
        .where(eq(film.filmId, id))
        ;

      if (!result || result.length === 0) {
        throw new Error("Film not found");
      }

      return result[0];
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Films"],
        summary: "Get film by ID",
        description: "Retrieve a specific film by its ID"
      }
    }
  )

  // Create new film
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(film)
        .values({
          ...body,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        ;
        ;

      return result[0];
    },
    {
      body: t.Object({
        title: t.String({ minLength: 1 }),
        description: t.Optional(t.String()),
        releaseYear: t.Optional(t.Number()),
        languageId: t.Number(),
        rentalDuration: t.Optional(t.Number()),
        rentalRate: t.Optional(t.String()),
        length: t.Optional(t.Number()),
        replacementCost: t.Optional(t.String()),
        rating: t.Optional(t.String()),
        specialFeatures: t.Optional(t.String()),
      }),
      detail: {
        tags: ["Films"],
        summary: "Create new film",
        description: "Add a new film to the database"
      }
    }
  )

  // Update film
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      const result = await db
        .update(film)
        .set({
          ...body,
          lastUpdate: new Date().toISOString(),
        })
        .where(eq(film.filmId, id))
        .returning()
        ;
        ;

      if (!result || result.length === 0) {
        throw new Error("Film not found");
      }

      return result[0];
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      body: t.Object({
        title: t.Optional(t.String({ minLength: 1 })),
        description: t.Optional(t.String()),
        releaseYear: t.Optional(t.Number()),
        languageId: t.Optional(t.Number()),
        rentalDuration: t.Optional(t.Number()),
        rentalRate: t.Optional(t.String()),
        length: t.Optional(t.Number()),
        replacementCost: t.Optional(t.String()),
        rating: t.Optional(t.String()),
        specialFeatures: t.Optional(t.String()),
      }),
      detail: {
        tags: ["Films"],
        summary: "Update film",
        description: "Update an existing film's information"
      }
    }
  )

  // Delete film
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .delete(film)
        .where(eq(film.filmId, id))
        .returning()
        ;
        ;

      if (!result || result.length === 0) {
        throw new Error("Film not found");
      }

      return { success: true, deleted: result };
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Films"],
        summary: "Delete film",
        description: "Remove a film from the database"
      }
    }
  );
