import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { actor } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";

export const actorsRoutes = new Elysia({ prefix: "/actors", tags: ["Actors"] })
  // Get all actors with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let actors;
    
    if (cursor) {
      // Decode cursor (format: "id:timestamp")
      const [cursorId, cursorTimestamp] = cursor.split(':');
      
      actors = await db
        .select()
        .from(actor)
        .where(
          sql`(${actor.lastUpdate}, ${actor.actorId}) > (${cursorTimestamp}, ${Number(cursorId)})`
        )
        .orderBy(actor.lastUpdate, actor.actorId)
        .limit(limit);
    } else {
      actors = await db
        .select()
        .from(actor)
        .orderBy(actor.lastUpdate, actor.actorId)
        .limit(limit);
    }

    // Generate next cursor from last item
    const nextCursor = actors.length === limit && actors.length > 0
      ? `${actors[actors.length - 1].actorId}:${actors[actors.length - 1].lastUpdate}`
      : null;

    return {
      data: actors,
      nextCursor,
      hasMore: actors.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Actors"],
      summary: "Get all actors",
      description: "Retrieve a paginated list of actors using cursor-based pagination (id + timestamp)"
    }
  })

  // Get actor by ID
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .select()
        .from(actor)
        .where(eq(actor.actorId, id))
        ;

      if (!result || result.length === 0) {
        throw new Error("Actor not found");
      }

      return result[0];
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Actors"],
        summary: "Get actor by ID",
        description: "Retrieve a specific actor by their ID"
      }
    }
  )

  // Create new actor
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(actor)
        .values({
          firstName: body.firstName,
          lastName: body.lastName,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        ;

      return result;
    },
    {
      body: t.Object({
        firstName: t.String({ minLength: 1 }),
        lastName: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Actors"],
        summary: "Create new actor",
        description: "Add a new actor to the database"
      }
    }
  )

  // Update actor
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      const result = await db
        .update(actor)
        .set({
          ...body,
          lastUpdate: new Date().toISOString(),
        })
        .where(eq(actor.actorId, id))
        .returning()
        ;

      if (!result) {
        throw new Error("Actor not found");
      }

      return result;
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      body: t.Object({
        firstName: t.Optional(t.String({ minLength: 1 })),
        lastName: t.Optional(t.String({ minLength: 1 })),
      }),
      detail: {
        tags: ["Actors"],
        summary: "Update actor",
        description: "Update an existing actor's information"
      }
    }
  )

  // Delete actor
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .delete(actor)
        .where(eq(actor.actorId, id))
        .returning()
        ;

      if (!result) {
        throw new Error("Actor not found");
      }

      return { success: true, deleted: result };
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Actors"],
        summary: "Delete actor",
        description: "Remove an actor from the database"
      }
    }
  );
