import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { film } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const filmsRoutes = new Elysia({ prefix: "/films", tags: ["Films"] })
  // Get all films
  .get("/", async () => {
    const films = await db.select().from(film).all();
    return films;
  }, {
    detail: {
      tags: ["Films"],
      summary: "Get all films",
      description: "Retrieve a list of all films in the database"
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
        .get();

      if (!result) {
        throw new Error("Film not found");
      }

      return result;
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
        .get();

      return result;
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
        .get();

      if (!result) {
        throw new Error("Film not found");
      }

      return result;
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
        .get();

      if (!result) {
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
