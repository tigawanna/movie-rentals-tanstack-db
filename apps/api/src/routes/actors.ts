import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { actor } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const actorsRoutes = new Elysia({ prefix: "/actors", tags: ["Actors"] })
  // Get all actors
  .get("/", async () => {
    const actors = await db.select().from(actor).all();
    return actors;
  }, {
    detail: {
      tags: ["Actors"],
      summary: "Get all actors",
      description: "Retrieve a list of all actors in the database"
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
        .get();

      if (!result) {
        throw new Error("Actor not found");
      }

      return result;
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
        .get();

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
        .get();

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
        .get();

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
