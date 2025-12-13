import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { filmActor } from "../db/schema.js";
import { and, eq, sql } from "drizzle-orm";

export const filmActorsRoutes = new Elysia({ prefix: "/film-actors", tags: ["Film-Actor Relationships"] })
  // Get all film-actor relationships with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let filmActors;
    
    if (cursor) {
      // Decode cursor (format: "filmId:actorId:timestamp")
      const [cursorFilmId, cursorActorId, cursorTimestamp] = cursor.split(':');
      
      filmActors = await db
        .select()
        .from(filmActor)
        .where(
          sql`(${filmActor.lastUpdate}, ${filmActor.filmId}, ${filmActor.actorId}) > (${cursorTimestamp}, ${Number(cursorFilmId)}, ${Number(cursorActorId)})`
        )
        .orderBy(filmActor.lastUpdate, filmActor.filmId, filmActor.actorId)
        .limit(limit)
        ;
    } else {
      filmActors = await db
        .select()
        .from(filmActor)
        .orderBy(filmActor.lastUpdate, filmActor.filmId, filmActor.actorId)
        .limit(limit)
        ;
    }

    // Generate next cursor from last item
    const nextCursor = filmActors.length === limit && filmActors.length > 0
      ? `${filmActors[filmActors.length - 1].filmId}:${filmActors[filmActors.length - 1].actorId}:${filmActors[filmActors.length - 1].lastUpdate}`
      : null;

    return {
      data: filmActors,
      nextCursor,
      hasMore: filmActors.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Film-Actor Relationships"],
      summary: "Get all film-actor relationships",
      description: "Retrieve a paginated list of film-actor associations using cursor-based pagination (filmId + actorId + timestamp)"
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
        ;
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
        ;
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
        ;
        ;

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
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
