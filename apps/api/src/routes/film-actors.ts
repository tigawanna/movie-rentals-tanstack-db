import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { filmActor } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

export const filmActorsRoutes = new Elysia({ prefix: "/film-actors", tags: ["Film-Actor Relationships"] })
  // Get all film-actor relationships
  .get("/", async () => {
    const filmActors = await db.select().from(filmActor).all();
    return filmActors;
  }, {
    detail: {
      tags: ["Film-Actor Relationships"],
      summary: "Get all film-actor relationships",
      description: "Retrieve all film-actor associations in the database"
    }
  })

  // Get all actors for a specific film
  .get(
    "/by-film/:filmId",
    async ({ params: { filmId } }) => {
      const actors = await db
        .select()
        .from(filmActor)
        .where(eq(filmActor.filmId, filmId))
        .all();
      return actors;
    },
    {
      params: t.Object({
        filmId: t.Numeric(),
      }),
      detail: {
        tags: ["Film-Actor Relationships"],
        summary: "Get actors by film",
        description: "Retrieve all actors associated with a specific film"
      }
    }
  )

  // Get all films for a specific actor
  .get(
    "/by-actor/:actorId",
    async ({ params: { actorId } }) => {
      const films = await db
        .select()
        .from(filmActor)
        .where(eq(filmActor.actorId, actorId))
        .all();
      return films;
    },
    {
      params: t.Object({
        actorId: t.Numeric(),
      }),
      detail: {
        tags: ["Film-Actor Relationships"],
        summary: "Get films by actor",
        description: "Retrieve all films associated with a specific actor"
      }
    }
  )

  // Create film-actor relationship
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(filmActor)
        .values({
          filmId: body.filmId,
          actorId: body.actorId,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        .get();

      return result;
    },
    {
      body: t.Object({
        filmId: t.Number(),
        actorId: t.Number(),
      }),
      detail: {
        tags: ["Film-Actor Relationships"],
        summary: "Create film-actor relationship",
        description: "Associate an actor with a film"
      }
    }
  )

  // Delete film-actor relationship
  .delete(
    "/",
    async ({ body }) => {
      const result = await db
        .delete(filmActor)
        .where(
          and(
            eq(filmActor.filmId, body.filmId),
            eq(filmActor.actorId, body.actorId)
          )
        )
        .returning()
        .get();

      if (!result) {
        throw new Error("Film-Actor relationship not found");
      }

      return { success: true, deleted: result };
    },
    {
      body: t.Object({
        filmId: t.Number(),
        actorId: t.Number(),
      }),
      detail: {
        tags: ["Film-Actor Relationships"],
        summary: "Delete film-actor relationship",
        description: "Remove the association between a film and an actor"
      }
    }
  );
